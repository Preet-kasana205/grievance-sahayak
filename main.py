"""
Grievance Sahayak — Day 1 prototype skeleton (Code Relay 5.0, AI for Bharat)
Mon 7 Dec plan: repo + FastAPI skeleton, one /grievance endpoint, in-memory store.

Flow implemented today:
  speak/type -> keyword classify (department/location/urgency)
             -> duplicate check against the in-memory store
             -> plain-Hindi draft -> HUMAN APPROVAL GATE -> tracking ID
Nothing is filed until POST /grievances/{id}/approve is called.
No approval, no filing — ever. Seeded data only; no live government portal.

Run:
  python -m venv .venv && .venv/bin/pip install -r requirements.txt
  .venv/bin/uvicorn main:app --reload
  Docs: http://127.0.0.1:8000/docs
"""
from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Grievance Sahayak", version="0.1.0")

# --- Keyword routing base (tool/data source 1: department <-> issue mapping) ---
# Hindi + Hinglish keywords first; LLM classification is step 2 (not today).
DEPARTMENT_KEYWORDS: dict[str, list[str]] = {
    "Nagar Nigam": [
        "kachra", "garbage", "safai", "clean", "road", "sadak", "gaddha", "pothole",
        "nali", "drain", "sewer", "street light", "streetlight", "park", "mosquito",
        "machhar", "dustbin",
    ],
    "Electricity": [
        "bijli", "electricity", "power cut", "light nahi", "no light", "bill",
        "meter", "transformer", "voltage",
    ],
    "Water": [
        "paani", "water", "nal", "tap", "pipeline", "leak", "tank", "borewell",
    ],
    "Voter / EPIC": [
        "voter", "epic", "voter id", "matdaan", "booth", "form 6",
    ],
}

URGENCY_KEYWORDS: dict[str, list[str]] = {
    "high": ["urgent", "emergency", "turant", "jaldi", "hospital", "school", "accident", "aag", "fire"],
    "medium": ["2 din", "do din", "din se", "week", "hafte", "baar baar", "again", "phir se"],
}


def _norm(text: str) -> str:
    return re.sub(r"[^a-z0-9 ]", " ", text.lower())


def classify(text: str) -> tuple[str, str]:
    """Return (department, urgency). Keyword rules first, LLM second (later)."""
    t = _norm(text)
    best, best_hits = "General / Unclassified", 0
    for dept, words in DEPARTMENT_KEYWORDS.items():
        hits = sum(1 for w in words if w in t)
        if hits > best_hits:
            best, best_hits = dept, hits
    urgency = "low"
    for level, words in URGENCY_KEYWORDS.items():
        if any(w in t for w in words):
            urgency = level
            break
    return best, urgency


def draft_hindi(text: str, department: str, location: str | None) -> str:
    loc = location or "sthan nahi bataya gaya"
    return (
        f"Namaste. Aapki shikayat {department} vibhag ko bheji jayegi. "
        f"Sthan: {loc}. Shikayat: {text.strip()}. "
        "Kripya jaanch lein — aapki anumati ke bina yeh file nahi hogi."
    )


# --- In-memory filing/status store (tool/data source 2) ---
store: dict[str, dict] = {}


class GrievanceIn(BaseModel):
    text: str = Field(..., min_length=3, description="Grievance in Hindi/Hinglish, typed or transcribed")
    location: str | None = Field(None, description="e.g. Raj Nagar, Ghaziabad")
    language: str = "hi-IN"


class GrievanceOut(BaseModel):
    id: str
    tracking_id: str | None
    department: str
    urgency: str
    draft_hindi: str
    status: str  # draft | awaiting_approval | filed | rejected | duplicate
    duplicate_of: str | None = None
    created_at: str


def _to_out(g: dict) -> GrievanceOut:
    return GrievanceOut(**{k: g[k] for k in GrievanceOut.model_fields})


@app.get("/health")
def health():
    return {"ok": True, "grievances": len(store)}


@app.post("/grievances", response_model=GrievanceOut, status_code=201)
def create_grievance(body: GrievanceIn):
    department, urgency = classify(body.text)
    # Duplicate check: same department + near-identical normalised text already filed/pending
    norm = _norm(body.text)
    for g in store.values():
        if g["department"] == department and _norm(g["text"]) == norm and g["status"] in ("awaiting_approval", "filed"):
            dup = dict(g)
            dup["status"] = "duplicate"
            dup["duplicate_of"] = g["tracking_id"] or g["id"]
            return _to_out(dup)
    gid = str(uuid.uuid4())[:8]
    g = {
        "id": gid,
        "tracking_id": None,
        "text": body.text,
        "location": body.location,
        "department": department,
        "urgency": urgency,
        "draft_hindi": draft_hindi(body.text, department, body.location),
        "status": "awaiting_approval",
        "duplicate_of": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    store[gid] = g
    return _to_out(g)


@app.get("/grievances/{gid}", response_model=GrievanceOut)
def get_grievance(gid: str):
    if gid not in store:
        raise HTTPException(404, "grievance not found")
    return _to_out(store[gid])


@app.post("/grievances/{gid}/approve", response_model=GrievanceOut)
def approve_grievance(gid: str):
    """Compulsory human approval. Only this issues a tracking ID."""
    if gid not in store:
        raise HTTPException(404, "grievance not found")
    g = store[gid]
    if g["status"] == "filed":
        return _to_out(g)
    if g["status"] == "rejected":
        raise HTTPException(409, "already rejected — file a fresh grievance instead")
    g["status"] = "filed"
    g["tracking_id"] = f"GS-{datetime.now(timezone.utc).strftime('%y%m%d')}-{gid.upper()}"
    return _to_out(g)


@app.post("/grievances/{gid}/reject", response_model=GrievanceOut)
def reject_grievance(gid: str):
    if gid not in store:
        raise HTTPException(404, "grievance not found")
    g = store[gid]
    if g["status"] == "filed":
        raise HTTPException(409, "already filed — cannot reject after filing")
    g["status"] = "rejected"
    return _to_out(g)


@app.get("/grievances", response_model=list[GrievanceOut])
def list_grievances():
    return [_to_out(g) for g in store.values()]
