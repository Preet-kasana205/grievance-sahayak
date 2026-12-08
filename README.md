# Grievance Sahayak — prototype (Day 1, Mon 7 Dec 2026)

Code Relay 5.0, AI for Bharat track. Round 1 due **Fri 12 Dec 2026** — submit **Fri 11 Dec**, never on the 12th.
Max 10-slide pitch deck (incl. Failure Drill slide) + one-page Agent Card; prototype is bonus up to +10.

## What exists now (Day 1 plan, done)

FastAPI skeleton in `main.py`, in-memory store, no database, no LLM yet:

1. `POST /grievances` — keyword classify (Nagar Nigam / Electricity / Water / Voter-EPIC),
   urgency, duplicate check, plain-Hindi draft. Status: `awaiting_approval`.
2. `POST /grievances/{id}/approve` — **compulsory human approval**; only this issues a tracking ID (`GS-YYMMDD-xxxxxxxx`) and sets status `filed`.
3. `POST /grievances/{id}/reject` — citizen says no, nothing is filed.
4. `GET /grievances/{id}` and `GET /grievances` — status to closure (seeded store only).

## Run it

```bash
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --reload
# docs: http://127.0.0.1:8000/docs
```

## Happy-path check (verified 7 Dec 2026, FastAPI 0.165.2)

```bash
curl -s -X POST localhost:8000/grievances -H 'Content-Type: application/json' \
  -d '{"text":"Mere area me 3 din se kachra nahi uthaya gaya, badbu aa rahi hai","location":"Raj Nagar, Ghaziabad"}'
# -> department Nagar Nigam, status awaiting_approval, draft in Hindi

curl -s -X POST localhost:8000/grievances/<id>/approve
# -> status filed, tracking_id GS-261207-xxxxxxxx

# Same text again -> status duplicate, duplicate_of = the first tracking ID
```

## Next steps (updated 8 Dec 2026)

- **Tue 8 Dec:** keyword classify is in — urgency polish done ("din se" = medium).
- **Wed 9 Dec:** approval gate verified end to end (see the verified run in the deck; no demo video — submission is deck + Agent Card + repo link).
- **Thu 10 Dec:** deck + Agent Card done (9 slides, official template, Team ByteCrew).
- **Fri 11 Dec:** submit (Round 1 due 12 Dec).
- **Frontend next:** React + Tailwind citizen web app — build with the prompts in `antigravity-prompts.md` (Antigravity free tier, one prompt at a time).

## Still missing — needs Preet

- **Two real-user quotes for slide 2:** ask two people *"what happened the last time you had to complain to the government?"*
- **Three open calls:** (1) was the 3-slide explainer PDF actually uploaded to the idea form?
  (2) solo or team (teams 2–4, locked after registration)? (3) prototype or deck-only?
- Prototype uses seeded keyword rules and an in-memory store — **not** a live government portal.
  Gemini/Speech-to-Text (hi-IN) classification is the next layer, not today's build.
