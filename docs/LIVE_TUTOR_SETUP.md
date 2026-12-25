# LogicGalaxy — Real AI Tutor (Ollama + Qwen3 4B) Setup & Deployment

LogicGalaxy's Live AI Tutor (`/live-tutor` and the **Ask AI Tutor** classroom overlay) supports **two clearly labeled modes** with zero paid API keys required:

| Mode | Cost | Requires | Badge Shown in UI |
|---|---|---|---|
| **Real AI Connected (Ollama · `qwen3:4b`)** *(Primary Local AI)* | **Free** (runs on your hardware) | Ollama installed + `qwen3:4b` pulled + Express backend running | `Real AI (Ollama · qwen3:4b)` |
| **Guided Lesson Mode (Built-In)** *(Honest Fallback)* | **Free** | Nothing — works offline in the browser | `Guided Lesson Mode (Built-In · Not AI Generated)` |

LogicGalaxy **never** disguises a built-in Guided Lesson fallback response as live LLM output. When Ollama is stopped, unreachable, or missing the model, the UI clearly shows the real status (`Ollama Not Running`, `Model Download Required`, or `AI Temporarily Unavailable`) with **Retry Connection** and an explicit **Use Guided Lesson Mode** button.

---

## 1. Architecture

```text
Student (Browser · http://localhost:5173)
  ↓  POST /api/tutor/chat (SSE streaming, AbortController cancellation)
Vite Dev Proxy (/api -> http://localhost:4000/api)
  ↓
LogicGalaxy Express Backend (backend/src/routes/tutor.ts)
  • Validates input, rate-limits, enforces anti-spoiler & locked-answer policies
  • Strips personal identifiers; never lets clients override model or backend URL
  • Injects verified server answer keys ONLY for already-answered locked questions
  ↓  POST http://localhost:11434/api/chat (think: false, NDJSON streaming)
Local Ollama Service (qwen3:4b on GPU/RAM)
  ↓
3D Robot Teacher + Digital Teaching Board + Free Browser Voice (en / ta / Tanglish)
```

> **Security:** Never expose Ollama (`11434`) directly to the public internet. All browser requests go through the authenticated LogicGalaxy backend.

> **Observed `qwen3:4b` Language Quality Note:** On a 6 GB laptop GPU (tested on NVIDIA RTX 3050), `qwen3:4b` produces fast, clean English explanations (~2.5–4s warm) and non-looping live Tamil responses (`think: true`, `repeat_penalty: 1.15`). As a compact 4B model, its Tamil phrasing and mathematical vocabulary can occasionally be imprecise — students can toggle **Use Guided Mode** anytime for curated Tamil explanations.

---

## 2. Configuration A — Local Development & Testing (Windows PowerShell)

### Step A: Install Official Ollama
Download from [https://ollama.com/download/windows](https://ollama.com/download/windows) (or install via winget):
```powershell
winget install --id Ollama.Ollama -e --accept-package-agreements --accept-source-agreements
```
Verify installation (restart your terminal if `ollama` is not yet on `PATH`):
```powershell
ollama --version
```

### Step B: Download `qwen3:4b` (~2.5 GB)
Official library page: [https://ollama.com/library/qwen3:4b](https://ollama.com/library/qwen3:4b)
```powershell
ollama pull qwen3:4b
ollama list
```
Test directly:
```powershell
ollama run qwen3:4b
```
Ensure the local Ollama server is running:
```powershell
ollama serve
```
*(The Windows Ollama tray app also runs `ollama serve` automatically at `http://localhost:11434`.)*

### Step C: Environment Variables (`.env`)
Keep these **server-side only** (never prefix with `VITE_`):
```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3:4b
OLLAMA_TIMEOUT_MS=60000
VITE_API_BASE_URL=
```
Leaving `VITE_API_BASE_URL=` empty during local development lets Vite proxy `/api` → `http://localhost:4000/api` cleanly. Local dev requests route to the Express backend + Ollama **before** any Supabase Edge Function fallback.

### Step D: Start Backend & Frontend
Terminal 1 (Express backend on `http://localhost:4000`):
```powershell
npm.cmd run backend:dev
```
Terminal 2 (Vite frontend on `http://localhost:5173`):
```powershell
npm.cmd run dev
```
Open `http://localhost:5173/live-tutor` (or click **Ask AI Tutor** from the Dashboard or any question). You should see the emerald badge **`Real AI Connected (Ollama · qwen3:4b)`**.

---

## 3. Configuration B — Public Website (`https://logicgalaxy-learn.netlify.app/`)

**Important hosting reality:**
- Netlify hosts static frontend files (`dist/`). It **cannot** reach `http://localhost:11434` on a developer's laptop.
- Until a separate public HTTPS backend + private model server is deployed, `https://logicgalaxy-learn.netlify.app/` runs cleanly in **Guided Lesson Mode** (honestly labeled as built-in, not AI-generated).
- To enable **Real AI** on the public website:
  1. Provision a persistent server (Linux VPS / GPU VM) with enough RAM/VRAM for `qwen3:4b` (recommended: ≥8 GB RAM CPU or ≥4 GB VRAM GPU). *(Running a 24/7 LLM server typically incurs hosting costs and cannot run inside static hosting.)*
  2. Install Ollama on that server bound **only** to `127.0.0.1:11434` (private loopback — never expose port `11434` publicly).
  3. Deploy `backend/` on the same server behind HTTPS (reverse proxy such as Caddy/Nginx) with:
     - `NODE_ENV=production`
     - `FRONTEND_URL=https://logicgalaxy-learn.netlify.app`
     - `AI_PROVIDER=ollama`
     - `OLLAMA_BASE_URL=http://127.0.0.1:11434`
     - `OLLAMA_MODEL=qwen3:4b`
     - Real `SUPABASE_URL`, `SUPABASE_ANON_KEY` (and `SUPABASE_SERVICE_ROLE_KEY` if using admin routes).
  4. In Netlify **Site configuration → Environment variables**, set:
     - `VITE_API_BASE_URL=https://your-api-domain.example.com/api`
  5. Rebuild & deploy Netlify, then verify `GET /api/tutor/status` from the live site.

---

## 4. Browser Voice Output & Optional Microphone (Free)

- **Voice output**: Uses the browser Web Speech API (`speechSynthesis`) — free, no API key required.
- **Tamil (`ta-IN`) voice**: Open **Windows Settings → Time & language → Speech → Add a language → Tamil (India)** with Text-to-speech, then restart Chrome/Edge. If no Tamil voice is installed, LogicGalaxy displays an honest notice while keeping Tamil & Tanglish text explanations working.
- **Optional microphone**: Consent-first. Permission is requested only when clicking **Ask by Voice → Start Listening**. Audio is never recorded continuously or stored.

---

## 5. Privacy, Anti-Spoiler & Answer Integrity

- The AI Tutor **cannot** modify, unlock, or resubmit saved answers, scores, or assessment history.
- During unanswered scored diagnostics (`mode: 'initial'`, `isAnswered: false`), answer keys are **never** injected into model prompts.
- For already-answered locked questions (`isAnswered: true`), server-side verified explanations are passed as grounding context so the AI never contradicts authoritative grading.
- All user prompts and history are sanitized, length-capped, and rate-limited (`20 requests/min`).
- Chat history & lesson progress sync to Supabase (`tutor_messages`, `tutor_progress`, `tutor_preferences`) when signed in, or `localStorage` in local demo mode.
