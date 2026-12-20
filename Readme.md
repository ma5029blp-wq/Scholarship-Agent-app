# Scholarship Agent

AI Scholarship Assistant built with n8n and Google AI Studio.

Live demo: https://personal-ai-mcp-studio.ai.studio/

## What it does
- Answers scholarship questions (e.g. documents needed for Chevening) using a RAG knowledge base
- Converts CGPA between scales
- Searches scholarships on the web (Tavily)
- Creates deadline reminders (Google Calendar), sends emails (Gmail) and tracks applications (Google Sheets)

## Architecture
1. **Scholarship Agent Chat**: n8n AI Agent with OpenAI chat model, simple memory, MCP client and vector store knowledge base
2. **Scholarship MCP Server**: MCP server with 6 tools (Tavily search, Calculator, CGPA Converter, Calendar, Gmail, Sheets)
3. **Scholarship Knowledge Loader**: loads the knowledge text into the vector store (webhook, text splitter, OpenAI embeddings)

## Repository contents
- `n8n-workflows/`: exported workflow JSON files
- `knowledge-base/`: RAG source text
- `screenshots/`: workflow and website screenshots
- `src/`, `server.ts`: website code (React + Vite)

## Setup
Copy `.env.example` to `.env` and set `N8N_CHAT_WEBHOOK_URL` to your n8n chat trigger production URL.

## Tech stack
n8n, OpenAI, MCP, RAG (vector store), Tavily, Google Calendar, Gmail, Google Sheets, React, Vite, Google AI Studio
