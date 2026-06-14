import os
import signal
from typing import Optional

import serpapi
from pydantic import BaseModel, Field
from langchain_core.tools import tool


class FlightsInput(BaseModel):
    departure_airport: str = Field(description='Departure airport code (IATA). E.g., AMS, JFK')
    arrival_airport: str = Field(description='Arrival airport code (IATA). E.g., CDG, BOM')
    outbound_date: str = Field(description='Outbound date. The format is YYYY-MM-DD. e.g. 2024-06-22')
    return_date: str = Field(description='Return date. The format is YYYY-MM-DD. e.g. 2024-06-28')
    adults: Optional[int] = Field(1, description='Number of adults. Default to 1.')
    children: Optional[int] = Field(0, description='Number of children. Default to 0.')
    infants_in_seat: Optional[int] = Field(0, description='Number of infants in seat. Default to 0.')
    infants_on_lap: Optional[int] = Field(0, description='Number of infants on lap. Default to 0.')


@tool(args_schema=FlightsInput)
def flights_finder(
    departure_airport: str,
    arrival_airport: str,
    outbound_date: str,
    return_date: str,
    adults: int = 1,
    children: int = 0,
    infants_in_seat: int = 0,
    infants_on_lap: int = 0
):
    '''
    Find flights using the Google Flights engine. Returns top 3 results.

    Returns:
        dict: Flight search results.
    '''

    params = {
        'api_key': os.environ.get('SERPAPI_API_KEY'),
        'engine': 'google_flights',
        'hl': 'en',
        'gl': 'us',
        'departure_id': departure_airport,
        'arrival_id': arrival_airport,
        'outbound_date': outbound_date,
        'return_date': return_date,
        'currency': 'USD',
        'adults': adults,
        'infants_in_seat': infants_in_seat,
        'infants_on_lap': infants_on_lap,
        'children': children
    }

    try:
        search = serpapi.search(params, timeout=20)
        results = search.data.get('best_flights', [])[:3]
        if not results:
            results = search.data.get('other_flights', [])[:3]
        if not results:
            return f"No flights found from {departure_airport} to {arrival_airport}."
    except Exception as e:
        results = f"Error finding flights from {departure_airport} to {arrival_airport}: {str(e)}"
    return results
