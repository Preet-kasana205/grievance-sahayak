# Grievance Sahayak — Code Relay 5.0 Prototype

A voice-first Hindi/Hinglish agent for governance grievances. Built for **Code Relay 5.0, AI for Bharat** (sub-track 01 · Governance & Public Services).

A citizen speaks or types a grievance. The agent classifies it by department, location and urgency, checks for duplicates, drafts the filing in plain Hindi, and files it only after the citizen explicitly approves — then follows it with a tracking ID till closure.

**Team ByteCrew** — Preet Kasana, Priyansh Singh · Ajay Kumar Garg Engineering College (AKGEC), Ghaziabad

## What is in this repo

- `main.py` + `requirements.txt` — FastAPI backend (repo root). Keyword classification, duplicate check, Hindi draft, compulsory approval gate, tracking IDs. In-memory store.
- `Downloads/grievance-sahayak/frontend/` — React + Vite + Tailwind citizen web app: Describe → Review → Approve → Track, officer view, Hindi/English toggle. It talks to the FastAPI backend through the Vite dev proxy (`/grievances` and `/health` → `http://127.0.0.1:8000`).

## Run it

Backend (from the repo root):

```bash
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --reload
# API docs: http://127.0.0.1:8000/docs
```

Frontend (new terminal):

```bash
cd Downloads/grievance-sahayak/frontend
npm install
npm run dev
```

Open the Vite URL it prints (http://localhost:5173). If the backend is not running, the app says so instead of failing silently.

## How it works

1. **Describe** — citizen describes the problem in Hindi/Hinglish, typed or spoken.
2. **Classify** — keyword rules route it to Nagar Nigam, Electricity, Water, or Voter / EPIC, with high/medium/low urgency.
3. **Duplicate check** — the same department + same grievance already filed or awaiting approval returns the existing tracking ID instead of a second filing.
4. **Draft in plain Hindi** — the filing is drafted and read back; the citizen hears it before deciding.
5. **Human approval — compulsory** — nothing is filed without a yes. Approval issues the tracking ID (`GS-YYMMDD-XXXXXXXX`); rejection files nothing.
6. **Track** — live status by tracking ID, from filed to closure. Officers see the queue and advance it.

## API

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/grievances` | Classify, duplicate-check, draft. Returns `awaiting_approval`, no tracking ID yet. |
| POST | `/grievances/{id}/approve` | Compulsory approval — files it and issues the tracking ID. |
| POST | `/grievances/{id}/reject` | Citizen says no — nothing is filed. |
| GET | `/grievances/{id}` | Status of one grievance. |
| GET | `/grievances` | List all grievances. |
| GET | `/health` | Health check. |

## Verified run (8 Dec 2026, FastAPI 0.165.2)

```bash
curl -s -X POST localhost:8000/grievances -H 'Content-Type: application/json' \
  -d '{"text":"Mere area me 3 din se kachra nahi uthaya gaya, badbu aa rahi hai","location":"Raj Nagar, Ghaziabad"}'
# -> department Nagar Nigam, urgency medium, status awaiting_approval, Hindi draft

curl -s -X POST localhost:8000/grievances/<id>/approve
# -> status filed, tracking_id GS-261208-F0DD6124

# Same text again -> status duplicate, duplicate_of = GS-261208-F0DD6124
```

The frontend was verified live against this backend on 8 Dec (filed grievance, tracking ID GS-261208-325D109E, Nagar Nigam, medium).

## Honest status

- **Today:** keyword classification, in-memory store, seeded data. No live government portal — the prototype never claims a real filing.
- **Next:** Gemini classification, Firebase Firestore + Hosting, real speech-to-text (hi-IN).
- No agent framework needed — plain FastAPI + keyword rules today.
