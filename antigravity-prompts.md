# Antigravity prompts — Grievance Sahayak frontend

Team ByteCrew · Code Relay 5.0, AI for Bharat · Grievance Sahayak
How to use: unzip `grievance-sahayak-prototype.zip`, open the folder in
Antigravity, start the backend once (`uvicorn main:app --reload`), then
paste ONE prompt at a time and wait for it to finish before the next.
One small step per call is how the free weekly quota lasts.

## Rules for every prompt

- The FastAPI backend already exists in this folder (`main.py`) and is
  tested. DO NOT rebuild it, rewrite it or change it.
- Do not add new libraries without asking. Keep the dark theme on every
  screen: deep navy-purple gradient, white bold headings, cyan accents,
  rounded cards with thin coloured borders. Mobile-friendly.
- After each step, stop and tell me the command to run it. Do not start
  the next step on your own.

## Backend contract (already built — use it, don't re-create it)

- `POST /grievances` `{text, location}` → `{id, tracking_id: null,
  department, urgency, draft_hindi, status: "awaiting_approval",
  duplicate_of: null}`. If the same text + department was already filed
  or is awaiting approval, it returns `status: "duplicate"` and
  `duplicate_of` = the existing tracking ID.
- `POST /grievances/{id}/approve` → `status: "filed"`, tracking ID
  `GS-YYMMDD-XXXXXXXX` issued only here. Nothing is filed before this.
- `POST /grievances/{id}/reject` → `status: "rejected"`, nothing filed.
- `GET /grievances` → list of all grievances with status.
- Departments (keyword rules): Nagar Nigam, Electricity, Water,
  Voter / EPIC, else General / Unclassified. Urgency: high / medium / low.
- Draft format: "Namaste. Aapki shikayat {department} vibhag ko bheji
  jayegi. Sthan: {location}. Shikayat: {text}. Kripya jaanch lein —
  aapki anumati ke bina yeh file nahi hogi."

---

## Prompt 1 — Scaffold

```text
Scaffold the citizen web app in this folder as `frontend/` using Vite +
React + Tailwind CSS. Do not touch main.py, requirements.txt or any
backend file. Configure the Vite dev server to proxy /grievances and
/health to the FastAPI backend on http://127.0.0.1:8000. Build only the
app shell in this step: a header (Grievance Sahayak, Code Relay 5.0 AI
for Bharat, Team ByteCrew), a 4-step tracker (1 Describe, 2 Understand,
3 Approve, 4 Track), and an empty main area with a footer. Dark theme:
deep navy-purple gradient background, white bold headings, cyan accents,
rounded cards with thin coloured borders. Mobile-friendly. Stop after the
scaffold and tell me the command to run it.
```

## Prompt 2 — Describe (intake screen)

```text
Build step 1 (Describe) in frontend/src/components/Intake.jsx. A big
textarea for the grievance in Hindi/Hinglish with placeholder "Apni
shikayat Hindi ya Hinglish mein likhein...", a location input with
placeholder "Raj Nagar, Ghaziabad", a mic button using the Web Speech API
(lang hi-IN) that fills the textarea with what it hears, and 4 example
chips that fill the form:
- Kachra: "Mere area me 3 din se kachra nahi uthaya gaya, badbu aa rahi hai"
- Bijli: "Mere area me 2 din se bijli nahi aa rahi, transformer kharab hai"
- Paani: "Nal me paani nahi aa raha, 3 din se pipeline leak hai"
- Voter: "Mera voter ID card nahi bana, Form 6 bhara tha"
Location for all four: Raj Nagar, Ghaziabad. An "Understand" button that
POSTs {text, location} to /grievances and passes the response to the
parent. Show a loading state while waiting. Same dark theme, rounded
cards, cyan accents. Only this screen — do not build other steps.
```

## Prompt 3 — Understand (classification + duplicate check)

```text
Build step 2 (Understand). It receives the POST /grievances response and
shows: department (big), urgency chip (High / Medium / Low with colour),
location, and language (Hinglish). If status is "duplicate", show a
banner: "Ye shikayat pehle se filed hai — Tracking ID:" plus the
duplicate_of value. If not a duplicate, show "No duplicate found". Add a
"See draft" button that goes to step 3. Same dark theme. Only this
screen — do not build other steps.
```

## Prompt 4 — Draft + approval gate

```text
Build step 3 (Approve). Show the draft_hindi text from the response in a
readable card with a "Read aloud" button (speechSynthesis, lang hi-IN).
Below it, two big buttons: "Approve & File" (green) and "Reject"
(outline). Approving POSTs to /grievances/{id}/approve and goes to step 4
with the filed response. Rejecting POSTs to /grievances/{id}/reject and
shows "Nothing was filed." with a "Start again" button. Include the line:
"Nothing is filed until you approve — Kuch bhi file nahi hoga jab tak
aap haan na kahein." Same dark theme. Only this screen.
```

## Prompt 5 — Track (tracking ID + status)

```text
Build step 4 (Track). When a grievance is filed, show the tracking ID
big with a Copy button, and a status timeline: Filed → In Progress →
Resolved (Filed done, the rest upcoming). Also add a "Track by ID" box:
type a tracking ID, fetch GET /grievances, find the match and show its
status and timeline; if not found show "Tracking ID nahi mila." Same dark
theme. Only this screen.
```

## Prompt 6 — Officer view + Hindi toggle + final polish

```text
Final step. Add a top-right Hindi/English toggle that switches all UI
labels between English and Hindi (keep the grievance text as typed). Add
an "Officer view" tab that lists all grievances from GET /grievances in
a simple table (tracking ID, department, urgency, status). Then do a
final pass: check the mobile layout, fix any overflow, and make sure
every button works — if the backend is down, show "Backend not running —
start it with uvicorn main:app --reload" instead of failing silently.
```
