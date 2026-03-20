# 📝 Text Summarizer — AI-Powered Structured Analysis

A small full-stack application that accepts unstructured text, sends it to an LLM, and returns a **structured summary** with key points and sentiment analysis.

![React](https://img.shields.io/badge/Frontend-React%20+%20Vite-61DAFB?style=flat-square)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20+%20Express-339933?style=flat-square)
![Gemini](https://img.shields.io/badge/LLM-Google%20Gemini-4285F4?style=flat-square)

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + Vite | Fast SPA with textarea input, result cards |
| Backend | Node.js + Express | REST API, input validation, LLM orchestration |
| LLM SDK | @google/generative-ai | Google Gemini API integration |
| Env Management | dotenv | Secure API key storage |
| CORS | cors | Allow cross-origin requests during local dev |

---

## Quick Start

### Prerequisites
- **Node.js** ≥ 18
- A **Google Gemini API key** (get one free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey))

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# From the server/ directory
cp .env.example .env
```

Edit `server/.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your-gemini-api-key-here

# Optional: change the model (default: gemini-2.5-flash)
# MODEL_NAME=gemini-2.5-flash
```

### 3. Run the App

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# → Server running on http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# → App running on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## How It Works

```
┌─────────────────┐     POST /api/summarize    ┌─────────────────┐     generateContent     ┌───────────┐
│   React Client  │  ───────────────────────►   │  Express Server │  ───────────────────►   │  Gemini   │
│   (textarea)    │  ◄───────────────────────   │  (validate →    │  ◄───────────────────   │   API     │
│                 │        JSON result          │   prompt → call)│      JSON response      │           │
└─────────────────┘                             └─────────────────┘                         └───────────┘
```

1. User pastes text into the textarea and clicks **Analyze**.
2. Frontend sends a `POST` request with `{ "text": "..." }` to the backend.
3. Backend validates the input (non-empty, under 50k chars).
4. Backend builds a structured prompt and sends it to the LLM.
5. LLM returns strict JSON: `{ summary, keyPoints, sentiment }`.
6. Backend validates the response shape and returns it.
7. Frontend renders the result in styled cards.

---

## Prompt Design

The system prompt is deliberate about extracting structured data:

```
You are an assistant that converts unstructured text into a strict JSON summary.
Return only valid JSON with this exact shape:
{
  "summary": "one sentence",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "sentiment": "positive | neutral | negative"
}
```

**Why this works:**
- **Role definition** ("information extractor") anchors the model's behavior.
- **Strict shape** with examples reduces format drift.
- **Explicit constraints** (exactly 3 key points, allowed sentiment labels only) prevent creative deviations.
- **"No markdown" rule** avoids code fences that break JSON parsing.
- **Low temperature (0.3)** prioritizes consistency over creativity.

---

## Example Output

**Input text:**
> Tesla reported record revenue of $25 billion in Q3. Deliveries increased 6% year over year. However margins declined due to price cuts.

**Real output from the tool (via `curl`):**
```json
{
  "summary": "Tesla reported record revenue and increased deliveries in Q3, despite a decline in margins due to price cuts.",
  "keyPoints": [
    "Tesla achieved record revenue of $25 billion in Q3.",
    "Deliveries increased by 6% year over year.",
    "Margins declined as a result of price reductions."
  ],
  "sentiment": "positive"
}
```

You can also test via the command line:
```bash
curl -s -X POST http://localhost:3001/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"text": "Your text here..."}' | jq .
```

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Empty input | Client-side validation blocks submission; backend returns 400 |
| Missing API key | Backend logs warning on startup; returns 500 with helpful message |
| LLM API failure/timeout | Caught error returns clean 500 error to client |
| Malformed LLM response | JSON parse error is caught; schema validation reports what's wrong |
| Network error | Frontend shows user-friendly error banner |

---

## Project Structure

```
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx          # Main app with input/output logic
│   │   ├── main.jsx         # React entry point
│   │   ├── index.css        # Complete design system
│   │   └── components/
│   │       └── ResultCard.jsx  # Structured result display
│   ├── index.html
│   └── package.json
│
├── server/                  # Node.js + Express backend
│   ├── src/
│   │   ├── index.js         # Express server & routes
│   │   ├── llm.js           # Gemini SDK integration
│   │   ├── prompt.js        # LLM prompt template
│   │   └── validate.js      # Input & output validation
│   ├── .env.example         # Environment variable template
│   └── package.json
│
└── README.md                # This file
```

---

## Trade-Offs & Design Decisions

- **Single endpoint** — One `POST /api/summarize` route keeps the API surface tiny and easy to test.
- **API key on backend only** — Never exposed to the browser; the frontend only talks to our Express server.
- **Minimal UI** — Focus is on the LLM integration and prompt quality, not on building a feature-rich product.
- **No authentication** — Unnecessary for a local demo assignment.
- **No test suite** — Prioritized working code and clear documentation within the time constraint.
- **Hardcoded schema** — Summary + 3 key points + sentiment. A production app could accept custom schemas.

---

## What I Would Improve With More Time

1. **File upload support** — Accept `.txt`, `.pdf`, or `.docx` files in addition to pasted text.
2. **Streaming responses** — Use SSE or WebSockets for long texts so the UI shows progressive output.
3. **Response caching** — Cache identical inputs to avoid redundant API calls.
4. **Schema customization** — Let users define how many key points they want or add custom fields.
5. **Test coverage** — Unit tests for validation, integration tests for the API route, E2E tests with Playwright.
6. **Rate limiting** — Protect the endpoint from abuse in a deployed setting.
7. **Batch processing** — Summarize multiple documents at once.

---

## API Reference

### `POST /api/summarize`

**Request:**
```json
{ "text": "Your unstructured text here..." }
```

**Success response (200):**
```json
{
  "summary": "One-sentence summary.",
  "keyPoints": ["Point 1", "Point 2", "Point 3"],
  "sentiment": "positive"
}
```

**Error response (400/500):**
```json
{ "error": "Description of the error." }
```

### `GET /api/health`

**Response (200):**
```json
{ "status": "ok", "timestamp": "2024-01-01T00:00:00.000Z" }
```

---

## LLM Provider

This app uses **Google Gemini** via the `@google/generative-ai` SDK.

| Model | Best For |
|-------|----------|
| `gemini-2.5-flash` (default) | Fast, cost-effective structured extraction |
| `gemini-2.5-pro-preview-05-06` | Highest quality, slower |
| `gemini-2.0-flash-lite` | Fastest, lowest cost |

Get a free API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Set `MODEL_NAME` in `.env` to switch models.
