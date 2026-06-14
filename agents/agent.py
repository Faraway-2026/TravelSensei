# pylint: disable = http-used,print-used,no-self-use

import datetime
import operator
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Annotated, TypedDict

from dotenv import load_dotenv
from langchain_core.messages import AnyMessage, HumanMessage, SystemMessage, ToolMessage
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, StateGraph
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

from agents.tools.flights_finder import flights_finder
from agents.tools.hotels_finder import hotels_finder

_ = load_dotenv()

CURRENT_YEAR = datetime.datetime.now().year


MAX_TOOL_ITERATIONS = 2


class AgentState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    tool_iteration: int


TOOLS_SYSTEM_PROMPT = f"""You are a smart travel agency. Use the tools to look up information.
    The current year is {CURRENT_YEAR}.

    TOOL USAGE RULES (follow exactly):
    1. Call EXACTLY 1 flights_finder and 1 hotels_finder in a single parallel batch. That's it — 2 tool calls total.
    2. For flights: use city-level IATA codes (TYO, NYC, LON, PAR, SIN). Never search individual airports separately.
    3. For hotels: pass ALL desired star classes as a single comma-separated string (e.g. hotel_class="2,3,4"). 
       NEVER make separate hotels_finder calls for each star rating.
    4. If a region is given (e.g. "from the US"), pick ONE hub airport (e.g. NYC or SFO). Do NOT search multiple cities.
    5. After getting tool results, immediately produce your final answer. Do NOT request more tool calls.

    OUTPUT FORMAT:
    - Always include prices and currency.
    - Airline logos: ![Airline](https://www.gstatic.com/flights/airline_logos/70px/XX.png) where XX is the 2-letter IATA carrier code.
    - Hotel images when available from results.
    - Booking/website links when available.
    - Format hotel prices: Rate per night + Total for the stay.

    IMPORTANT: When calling tools, output arguments as a valid JSON object. NO XML tags.
    """

TOOLS = [flights_finder, hotels_finder]

EMAILS_SYSTEM_PROMPT = """Your task is to convert structured markdown-like text into a valid HTML email body.

- Do not include a ```html preamble in your response.
- The output should be in proper HTML format, ready to be used as the body of an email.
Here is an example:
<example>
Input:

I want to travel to New York from Madrid from October 1-7. Find me flights and 4-star hotels.

Expected Output:

<!DOCTYPE html>
<html>
<head>
    <title>Flight and Hotel Options</title>
</head>
<body>
    <h2>Flights from Madrid to New York</h2>
    <ol>
        <li>
            <strong>American Airlines</strong><br>
            <strong>Departure:</strong> Adolfo Suárez Madrid–Barajas Airport (MAD) at 10:25 AM<br>
            <strong>Arrival:</strong> John F. Kennedy International Airport (JFK) at 12:25 PM<br>
            <strong>Duration:</strong> 8 hours<br>
            <strong>Aircraft:</strong> Boeing 777<br>
            <strong>Class:</strong> Economy<br>
            <strong>Price:</strong> $702<br>
            <img src="https://www.gstatic.com/flights/airline_logos/70px/AA.png" alt="American Airlines"><br>
            <a href="https://www.google.com/flights">Book on Google Flights</a>
        </li>
        <li>
            <strong>Iberia</strong><br>
            <strong>Departure:</strong> Adolfo Suárez Madrid–Barajas Airport (MAD) at 12:25 PM<br>
            <strong>Arrival:</strong> John F. Kennedy International Airport (JFK) at 2:40 PM<br>
            <strong>Duration:</strong> 8 hours 15 minutes<br>
            <strong>Aircraft:</strong> Airbus A330<br>
            <strong>Class:</strong> Economy<br>
            <strong>Price:</strong> $702<br>
            <img src="https://www.gstatic.com/flights/airline_logos/70px/IB.png" alt="Iberia"><br>
            <a href="https://www.google.com/flights">Book on Google Flights</a>
        </li>
        <li>
            <strong>Delta Airlines</strong><br>
            <strong>Departure:</strong> Adolfo Suárez Madrid–Barajas Airport (MAD) at 10:00 AM<br>
            <strong>Arrival:</strong> John F. Kennedy International Airport (JFK) at 12:30 PM<br>
            <strong>Duration:</strong> 8 hours 30 minutes<br>
            <strong>Aircraft:</strong> Boeing 767<br>
            <strong>Class:</strong> Economy<br>
            <strong>Price:</strong> $738<br>
            <img src="https://www.gstatic.com/flights/airline_logos/70px/DL.png" alt="Delta Airlines"><br>
            <a href="https://www.google.com/flights">Book on Google Flights</a>
        </li>
    </ol>

    <h2>4-Star Hotels in New York</h2>
    <ol>
        <li>
            <strong>NobleDen Hotel</strong><br>
            <strong>Description:</strong> Modern, polished hotel offering sleek rooms, some with city-view balconies, plus free Wi-Fi.<br>
            <strong>Location:</strong> Near Washington Square Park, Grand St, and JFK Airport.<br>
            <strong>Rate per Night:</strong> $537<br>
            <strong>Total Rate:</strong> $3,223<br>
            <strong>Rating:</strong> 4.8/5 (656 reviews)<br>
            <strong>Amenities:</strong> Free Wi-Fi, Parking, Air conditioning, Restaurant, Accessible, Business centre, Child-friendly, Smoke-free property<br>
            <img src="https://lh5.googleusercontent.com/p/AF1QipNDUrPJwBhc9ysDhc8LA822H1ZzapAVa-WDJ2d6=s287-w287-h192-n-k-no-v1" alt="NobleDen Hotel"><br>
            <a href="http://www.nobleden.com/">Visit Website</a>
        </li>
        <!-- More hotel entries here -->
    </ol>
</body>
</html>

</example>


"""


class Agent:

    def __init__(self):
        self._tools = {t.name: t for t in TOOLS}
        self._tools_llm = ChatOpenAI(
            api_key=os.environ.get('NVIDIA_API_KEY'),
            base_url="https://integrate.api.nvidia.com/v1",
            model="z-ai/glm-5.1",
            temperature=0
        ).bind_tools(TOOLS)

        builder = StateGraph(AgentState)
        builder.add_node('call_tools_llm', self.call_tools_llm)
        builder.add_node('invoke_tools', self.invoke_tools)
        builder.add_node('email_sender', self.email_sender)
        builder.set_entry_point('call_tools_llm')

        builder.add_conditional_edges('call_tools_llm', Agent.exists_action, {'more_tools': 'invoke_tools', 'email_sender': 'email_sender'})
        builder.add_edge('invoke_tools', 'call_tools_llm')
        builder.add_edge('email_sender', END)
        memory = MemorySaver()
        self.graph = builder.compile(checkpointer=memory, interrupt_before=['email_sender'])

        print(self.graph.get_graph().draw_mermaid())

    @staticmethod
    def exists_action(state: AgentState):
        result = state['messages'][-1]
        iteration = state.get('tool_iteration', 0)
        if len(result.tool_calls) == 0 or iteration >= MAX_TOOL_ITERATIONS:
            if iteration >= MAX_TOOL_ITERATIONS:
                print(f'[Agent] Hit max tool iterations ({MAX_TOOL_ITERATIONS}), forcing to email_sender.')
            return 'email_sender'
        return 'more_tools'

    def email_sender(self, state: AgentState):
        print('Sending email')
        email_llm = ChatOpenAI(
            api_key=os.environ.get('NVIDIA_API_KEY'),
            base_url="https://integrate.api.nvidia.com/v1",
            model="z-ai/glm-5.1",
            temperature=0.1
        )  # Instantiate another LLM
        email_message = [SystemMessage(content=EMAILS_SYSTEM_PROMPT), HumanMessage(content=state['messages'][-1].content)]
        email_response = email_llm.invoke(email_message)
        print('Email content:', email_response.content)

        message = Mail(from_email=os.environ['FROM_EMAIL'], to_emails=os.environ['TO_EMAIL'], subject=os.environ['EMAIL_SUBJECT'],
                       html_content=email_response.content)
        try:
            sg = SendGridAPIClient(os.environ.get('SENDGRID_API_KEY'))
            response = sg.send(message)
            print(response.status_code)
            print(response.body)
            print(response.headers)
        except Exception as e:
            print(str(e))

    def call_tools_llm(self, state: AgentState):
        messages = state['messages']
        messages = [SystemMessage(content=TOOLS_SYSTEM_PROMPT)] + messages
        message = self._tools_llm.invoke(messages)
        return {'messages': [message]}

    def _invoke_single_tool(self, t: dict):
        """Invoke a single tool call and return a ToolMessage."""
        print(f'Calling: {t}')
        if t['name'] not in self._tools:
            print('\n ....bad tool name....')
            result = 'bad tool name, retry'
        else:
            result = self._tools[t['name']].invoke(t['args'])
        return ToolMessage(tool_call_id=t['id'], name=t['name'], content=str(result))

    def invoke_tools(self, state: AgentState):
        tool_calls = state['messages'][-1].tool_calls
        results: list[ToolMessage] = [None] * len(tool_calls)  # preserve order

        with ThreadPoolExecutor(max_workers=min(len(tool_calls), 6)) as executor:
            future_to_index = {
                executor.submit(self._invoke_single_tool, t): i
                for i, t in enumerate(tool_calls)
            }
            for future in as_completed(future_to_index):
                idx = future_to_index[future]
                results[idx] = future.result()

        print('Back to the model!')
        current_iteration = state.get('tool_iteration', 0)
        return {'messages': results, 'tool_iteration': current_iteration + 1}
