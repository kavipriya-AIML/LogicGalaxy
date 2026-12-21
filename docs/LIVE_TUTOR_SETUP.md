# LogicGalaxy — Free-First Bilingual Live 3D AI Tutor Setup & Deployment

LogicGalaxy's Live AI Tutor (`/live-tutor`) is designed **free-first**: it works immediately out of the box with zero paid API keys, zero Gemini requirement, and zero APK requirement.

---

## 1. Two Honest Tutor Modes

| Mode | Cost | Requires | Badge Shown in UI |
|---|---|---|---|
| **Guided Lesson (Built-In)** *(Default)* | **Free** | Nothing — runs directly in the browser & server | `Guided Lesson (Built-In · Free Offline Engine)` |
| **Local AI Model (Ollama)** *(Optional)* | **Free** (your hardware) | Local Ollama running on your PC or a private GPU/CPU server | `Local AI Model (Ollama · <model>)` |

LogicGalaxy **never** labels a scripted Guided Lesson response as a live AI-generated response.

---

## 2. Running Locally

### Frontend (Vite + React + Three.js)
```bash
npm install
npm run dev
```
Open `http://localhost:5173/live-tutor`.

### Backend (Express + TypeScript)
```bash
cd backend
npm install
npm run dev
```
Backend runs on `http://localhost:4000` (Vite proxies `/api` → `http://localhost:4000`).

---

## 3. Optional Local Open-Weight Model (Ollama)

Install Ollama from [ollama.com](https://ollama.com). Recommended open-weight models suitable for student tutoring:

| Model | License | Size / Hardware Needed | Languages |
|---|---|---|---|
| `qwen2.5:3b` | Apache 2.0 | ~2 GB download · **8 GB RAM** CPU or ~3 GB VRAM GPU | Strong English & solid multilingual (incl. Tamil) |
| `llama3.2:3b` | Llama 3.2 Community License | ~2 GB download · **8 GB RAM** CPU or ~3 GB VRAM GPU | Strong English; verify Tamil quality before production use |

*(For high-quality Tamil responses from a local model, `qwen2.5:7b` performs better if your machine has **16 GB RAM** or **6+ GB VRAM**.)*

### Start Ollama & Connect Backend
```bash
ollama pull qwen2.5:3b
ollama serve
```
In your **backend `.env`** (never put these in `VITE_*` variables!):
```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:3b
```
Restart the backend. On `/live-tutor`, the status badge automatically updates to **`Local AI Model (Ollama · qwen2.5:3b)`** when reachable via `GET /api/ai/tutor/status`.

---

## 4. Browser Voice Output & Tamil Speech Setup (Free)

The Live Tutor uses the **browser Web Speech API (`speechSynthesis`)** by default — free and zero API key required.

- **English / Indian English (`en-IN`)**: Windows 10/11 includes English voices by default in Edge & Chrome.
- **Tamil (`ta-IN`)**:
  1. Open **Windows Settings → Time & language → Speech** (or **Language & region**).
  2. Click **Add a language** → search **Tamil (India)** → include **Text-to-speech**.
  3. Restart Chrome or Edge.
  4. On `/live-tutor`, open **Device Voice** and verify a real `ta-IN` voice appears.
- If no `ta-IN` voice is installed on a device, LogicGalaxy **honestly displays a notice** and keeps all **Tamil & Tanglish text explanations** fully available.

---

## 5. Optional Microphone Input

- Microphone permission is requested **only** when the learner clicks **Ask by Voice → Start Listening**.
- Never records continuously in the background.
- Note displayed in the UI: browser `SpeechRecognition` may send that single audio clip to your browser vendor's online service (e.g., Google for Chrome, Microsoft for Edge).
- Recognized text is always editable before sending. Typing is always available.

---

## 6. Public Deployment & Hosting Limitations

- Deploy the frontend (`dist/`) to Netlify / Vercel / Cloudflare Pages and backend (`backend/dist/`) to Render / Railway / Fly.io.
- **Important hosting reality:** A publicly hosted open-weight LLM (Ollama) **cannot run inside static hosting or standard free serverless functions**. It requires a persistent server with enough RAM/CPU or a GPU instance, which **may incur hosting costs**.
- On free-tier public hosting without a dedicated model server, leave `AI_PROVIDER=fallback`. Every learner still gets the full **3D Robot Teacher**, **16 bilingual Guided Lessons** (Tamil / English / Tanglish), **skill-specific animated visuals**, **real Python execution traces**, **browser voice controls**, and **persisted progress** — completely free.
- Never promise unlimited free live LLM usage on public hosting.

---

## 7. Privacy & Security

- Zero paid API keys required. Any optional backend AI credentials stay strictly on the server (never `VITE_*`).
- `OllamaTutorProvider` strips email, user ID, and hidden answer keys before sending context.
- Raw microphone recordings are **never** stored.
- Learners can clear chat history and lesson progress anytime.
- In local demo mode, progress is stored **only in the current browser (`localStorage`)**; signed-in cloud users sync securely to Supabase (`public.tutor_preferences`, `public.tutor_messages`, `public.tutor_progress`) protected by owner-only RLS policies.
