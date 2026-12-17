#!/bin/bash
set -e

echo "🟢 Starting backend (FastAPI)…"
(cd backend && \
  if [ ! -d ".venv" ]; then python3 -m venv .venv; fi && \
  source .venv/bin/activate && \
  pip install -q -r requirements.txt && \
  uvicorn main:app --reload --port 8000) &

echo "🔵 Starting frontend (Next.js)…"
(cd frontend && \
  if [ ! -d "node_modules" ]; then npm install; fi && \
  npm run dev) &

wait