<div align="center">

# ✈️ TravelSensei

**AI-powered travel agent that finds flights and hotels using natural language.**

Built with LangGraph · Google Gemini · SerpAPI · React · FastAPI

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11+-3776ab.svg)](https://www.python.org)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)

</div>

---

## Overview

TravelSensei is a full-stack AI travel assistant that lets you search for flights and hotels using plain English. Ask something like _"flights from Amsterdam to Tokyo for 2 people, 7 days starting June 30, 3-star hotels"_ and get structured, actionable results with airline logos, prices, ratings, and booking links.

### Key Features

- 🤖 **Natural Language Queries** — describe your trip in plain English
- ✈️ **Real-time Flight Search** — powered by Google Flights via SerpAPI
- 🏨 **Hotel Search** — ratings, prices, amenities via Google Hotels
- 💬 **Chat Interface** — ChatGPT-style UI with conversation history
- 📧 **Email Integration** — forward your itinerary via SendGrid
- ⚡ **Parallel Tool Execution** — flights and hotels searched simultaneously
- 💾 **Persistent History** — conversations saved in browser localStorage

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  (Vite + TypeScript + Tailwind CSS)                 │
│                                                      │
│  Chat UI ←→ API Client ←→ Sidebar (localStorage)   │
└───────────────┬─────────────────────────────────────┘
                │ HTTP (POST /api/query)
┌───────────────▼─────────────────────────────────────┐
│                FastAPI Backend                        │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │            LangGraph Agent                    │   │
│  │                                               │   │
│  │  LLM (Gemini)  ──→  Tool Router  ──→  LLM   │   │
│  │                      ├─ flights_finder        │   │
│  │                      ├─ hotels_finder         │   │
│  │                      └─ email_sender          │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
│  SerpAPI (Flights/Hotels)    SendGrid (Email)        │
└─────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 |
| **Backend** | Python 3.11+, FastAPI, Uvicorn |
| **AI Agent** | LangGraph, Google Gemini (gemini-2.0-flash) |
| **Data** | SerpAPI (Google Flights & Hotels) |
| **Email** | SendGrid |

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- API keys for: [Google AI (Gemini)](https://aistudio.google.com/apikey), [SerpAPI](https://serpapi.com), [SendGrid](https://sendgrid.com) (optional, for email)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/TravelSensei.git
cd TravelSensei
```

### 2. Set up the backend

```bash
# Create and activate virtual environment
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

# Install dependencies
poetry install --sync
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
GOOGLE_API_KEY=your_google_api_key
SERPAPI_API_KEY=your_serpapi_api_key
SENDGRID_API_KEY=your_sendgrid_api_key    # Optional
```

### 4. Set up the frontend

```bash
cd frontend
npm install
cd ..
```

### 5. Run the application

Open **two terminals**:

```bash
# Terminal 1 — Backend
python -m uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

Type a natural language travel query into the chat input:

> _"Flights from New York to Singapore for 2 adults and 1 child, 7 days from June 18, 2026. List all 1-star and 2-star hotels and flights."_

The agent will:
1. Parse your request and extract travel parameters
2. Search flights and hotels in **parallel**
3. Return a formatted report with prices, airline logos, hotel ratings, and booking links

### Email Forwarding

Click **"Forward Itinerary via Email"** below any result to send the travel plan to any email address via SendGrid.

### Chat History

All conversations are automatically saved in the sidebar. Click any past conversation to reload it, or start a new chat with the **"+ New Chat"** button.

## Project Structure

```
TravelSensei/
├── agents/
│   ├── agent.py              # LangGraph agent with tool routing
│   └── tools/
│       ├── flights_finder.py  # Google Flights search via SerpAPI
│       ├── hotels_finder.py   # Google Hotels search via SerpAPI
│       └── email_sender.py    # SendGrid email integration
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Main chat interface
│   │   ├── api.ts             # API client
│   │   ├── types.ts           # Shared TypeScript types
│   │   ├── components/
│   │   │   ├── Sidebar.tsx    # Chat history sidebar
│   │   │   ├── ResultsView.tsx # Markdown results renderer
│   │   │   ├── EmailForm.tsx  # Email forwarding form
│   │   │   └── Globe3D.tsx    # Decorative 3D globe
│   │   └── index.css          # Design tokens and base styles
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── main.py                    # FastAPI server
├── pyproject.toml             # Python dependencies
├── .env.example               # Environment variable template
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/query` | Submit a travel query to the AI agent |
| `POST` | `/api/send-email` | Forward itinerary via email |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_API_KEY` | ✅ | Google AI API key for Gemini LLM |
| `SERPAPI_API_KEY` | ✅ | SerpAPI key for flight & hotel search |
| `SENDGRID_API_KEY` | ❌ | SendGrid key for email forwarding |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

## Acknowledgments

- Originally inspired by [nirbar1985/ai-travel-agent](https://github.com/nirbar1985/ai-travel-agent)
- Flight & hotel data from [SerpAPI](https://serpapi.com) (Google Flights & Hotels engines)
- AI powered by [Google Gemini](https://deepmind.google/technologies/gemini/)
