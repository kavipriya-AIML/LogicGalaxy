# LogicGalaxy — Explore. Code. Evolve.

LogicGalaxy is an interactive 3D AI learning and skill assessment universe built with React, TypeScript, Three.js / React Three Fiber, Recharts, Tailwind CSS, Express, and Supabase.

## Key Features Implemented

### Core Interactive Experience
- **Interactive 3D Galaxy Scene** (`src/scenes/GalaxyScene.tsx`): Rotating central planet, orbiting skill planets (Python Robot Laboratory, SQL Database City, JavaScript Interactive Space Park, Java Digital Factory, Machine Learning AI Research Station), moving starfield, satellites, animated 3D robot mentor, smooth camera transitions, and planet evolution as missions are completed.
- **3D Code Time Machine** (`src/scenes/CodeTimeMachineScene.tsx`, `src/pages/TimeMachinePage.tsx`, `shared/pythonEngine.ts`): Constrained AST-based Python-subset interpreter emitting real execution traces (variables, loops, lists, conditionals, output) with Play, Pause, Next Step, Previous Step, Restart, Speed control, and WebGL error fallback. Unsupported syntax (`import`, `class`, `lambda`, etc.) explicitly reports visualization unavailable—never fake animations.
- **Accessibility & Performance**: Reduced Motion mode, Low Graphics mode, keyboard planet navigation, responsive mobile layouts, non-blocking lazy-loaded 3D routes, and optional Web Audio sound effects (disabled by default).

### Learning, Assessment & Evidence
- **Passwordless Email OTP Login & Onboarding**: Supabase 6-digit Email OTP flow (`src/pages/LoginPage.tsx`) with resend cooldown and session restoration, plus an explicitly labeled browser-only **Local Sandbox Mode** when Supabase credentials are not configured. Includes 114 searchable skills across 10 categories and 107 searchable self-reported courses/certifications (`src/pages/OnboardingPage.tsx`).
- **5-Question Initial + Adaptive Assessment** (`src/pages/AssessmentPage.tsx`, `shared/adaptiveEngine.ts`): Transparent adaptive selection & scoring for Python and SQL with preliminary estimate explanations, Mistake Detective diagnostics (`shared/mistakeDetective.ts`), and Hint Ladder.
- **Python & SQL Coding Missions + What If Lab** (`src/pages/MissionsPage.tsx`, `src/pages/MissionDetailPage.tsx`): 5 playable Python missions (isolated `worker_threads` runner on backend) and 5 playable SQL missions (`sql.js` read-only in-memory runner), plus a JavaScript coming-soon preview. Includes 3-level Hint Ladder, AI Mentor (`backend/src/ai/` supporting Ollama, OpenAI-compatible student-safe providers, and labeled Rule-Based Fallback), What If Lab edge-case challenges, Growth Replay, and debounced draft autosave.
- **Dashboard, Progress Graph & Reports**: Recharts Student Progress Graph (`src/components/ProgressGraph.tsx`) with honest empty states, Skill Evidence Map, Skill Confidence Map, Achievements, private-by-default Shareable Reports (`src/pages/ReportsPage.tsx`, `src/pages/PublicReportPage.tsx`), Account Deletion (`src/pages/SettingsPage.tsx`), and protected Admin Content Manager (`src/pages/AdminPage.tsx`).

### Database, Security, PWA & Deployment
- **PostgreSQL Schema & RLS**: Full migrations in `database/migrations/` covering all 16 required tables plus protected answer-key/test-case tables and `001_seed_catalog.sql`.
- **PWA & Android Packaging**: `manifest.webmanifest`, `sw.js` (caches static shell only, never private API data), `offline.html`, `InstallPage.tsx`, `android/twa-manifest.json`, and `docs/ANDROID_APK.md`.

## Planned Future Features (Architecture Prepared)
- Student-created missions & moderated community challenges
- Live playable missions for JavaScript (Interactive Space Park), Java (Digital Factory), and Machine Learning (AI Research Station)
- Classroom / teacher cohort dashboards

## Local Setup

### 1. Install Dependencies
```bash
npm install
cd backend && npm install
```
*(On Windows PowerShell with script execution restricted, use `npm.cmd install`.)*

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
- Leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` empty to explore the public homepage, 3D Code Time Machine, and Local Sandbox Mode immediately.
- Fill them (plus `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for the backend) to enable real Supabase 6-digit Email OTP login and PostgreSQL sync. See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md).

### 3. Run Development Servers
In terminal 1 (backend API on `http://localhost:4000`, connects to local Ollama when enabled):
```bash
npm.cmd run backend:dev
```
In terminal 2 (frontend on `http://localhost:5173`):
```bash
npm.cmd run dev
```
Open `http://localhost:5173`.

## Real Local AI Tutor (Ollama + Qwen3 4B)
LogicGalaxy's Live AI Tutor uses **Ollama (`qwen3:4b`)** locally with zero paid API keys, keeping the built-in **Guided Lesson Mode** as an explicitly labeled fallback when Ollama is offline.
```powershell
ollama pull qwen3:4b
ollama serve
```
Set `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://localhost:11434`, and `OLLAMA_MODEL=qwen3:4b` in `.env`, then restart `backend:dev`. See [Live AI Tutor Setup & Deployment](docs/LIVE_TUTOR_SETUP.md) for local vs public Netlify hosting details.

## Documentation
- [Real AI Tutor (Ollama + Qwen3 4B) Setup & Deployment](docs/LIVE_TUTOR_SETUP.md)
- [Supabase Auth, OTP & RLS Setup](docs/SUPABASE_SETUP.md)
- [Public Deployment & AI Provider Setup](docs/DEPLOYMENT.md)
- [Android APK (TWA) Packaging Guide](docs/ANDROID_APK.md)
