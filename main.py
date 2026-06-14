"""
FastAPI backend for TravelSensei.
Exposes the existing LangGraph agent via HTTP endpoints.
"""

import os
import uuid

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.messages import HumanMessage
from pydantic import BaseModel

from agents.agent import Agent

load_dotenv()

app = FastAPI(title="TravelSensei API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialise agent once at startup
agent = Agent()


# ── Request / Response schemas ──────────────────────────────────────────────

class QueryRequest(BaseModel):
    query: str


class QueryResponse(BaseModel):
    thread_id: str
    content: str


class EmailRequest(BaseModel):
    thread_id: str
    sender_email: str
    receiver_email: str
    subject: str = "Travel Information"


class EmailResponse(BaseModel):
    success: bool
    message: str


# ── Endpoints ───────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/query", response_model=QueryResponse)
def query_agent(req: QueryRequest):
    """Run a travel query through the LangGraph agent."""
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    thread_id = str(uuid.uuid4())
    messages = [HumanMessage(content=req.query)]
    config = {"configurable": {"thread_id": thread_id}}

    try:
        result = agent.graph.invoke({"messages": messages}, config=config)
        content = result["messages"][-1].content
    except Exception as exc:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(exc))

    return QueryResponse(thread_id=thread_id, content=content)


@app.post("/api/send-email", response_model=EmailResponse)
def send_email(req: EmailRequest):
    """Resume the agent graph to send an email via SendGrid."""
    os.environ["FROM_EMAIL"] = req.sender_email
    os.environ["TO_EMAIL"] = req.receiver_email
    os.environ["EMAIL_SUBJECT"] = req.subject

    config = {"configurable": {"thread_id": req.thread_id}}

    try:
        agent.graph.invoke(None, config=config)
    except Exception as exc:
        return EmailResponse(success=False, message=str(exc))

    return EmailResponse(success=True, message="Email sent successfully.")
