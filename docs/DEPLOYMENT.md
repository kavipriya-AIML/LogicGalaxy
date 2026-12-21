# Public Deployment & AI Configuration Guide

LogicGalaxy uses a clean split architecture:
- **Frontend**: Static React + Vite + Three.js SPA (`dist/`) — deployable to **Netlify**, **Vercel**, or **Cloudflare Pages**.
- **Backend**: Node + Express + TypeScript API (`backend/dist/`) — deployable to **Render**, **Railway**, **Fly.io**, or any Docker host.

## 1. Deploy the Backend API (Render / Docker)
`render.yaml` and `backend/Dockerfile` are included in the repository.

### Required Backend Environment Variables
- `PORT=4000`
- `FRONTEND_URL=https://your-frontend-domain.netlify.app`
- `SUPABASE_URL=<your-supabase-project-url>`
- `SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>`
- `AI_PROVIDER=fallback` (or `ollama` / `openai-compatible`)
- `ENABLE_SANDBOX_API=false` *(Default in production when Supabase is configured: disables unauthenticated `/api/sandbox/*` grading routes so all grading requires a valid Supabase JWT. Automatically enabled only in local unconfigured dev mode.)*

Verify after deploy:
```
GET https://your-api-domain.onrender.com/api/health
```
Should return `{ "status": "ok", ... }`.

## 2. Deploy the Frontend (Netlify)
`netlify.toml` is pre-configured with `command = "npm run build"`, `publish = "dist"`, and the SPA fallback `/* -> /index.html 200`.

### Required Frontend Environment Variables (in Netlify UI)
- `VITE_SUPABASE_URL=<your-supabase-project-url>`
- `VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>`
- `VITE_API_BASE_URL=https://your-api-domain.onrender.com/api`

## 3. AI Mentor Configuration (Student-Safe & Server-Side)
All AI credentials live strictly on the backend (`backend/src/ai/`). Never place AI API keys in `VITE_*` variables.

### Option A: Local Development with Ollama (Recommended for Local Dev)
1. Install Ollama from [ollama.com](https://ollama.com).
2. Pull a lightweight, open-weight model suitable for coding guidance (e.g. Llama 3.2):
   ```bash
   ollama pull llama3.2:3b
   ```
3. Set in `.env`:
   ```env
   AI_PROVIDER=ollama
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama3.2:3b
   ```

### Option B: Hosted OpenAI-Compatible Student-Safe Provider
Choose a provider and model license whose terms explicitly permit student-facing educational use:
```env
AI_PROVIDER=openai-compatible
AI_API_BASE_URL=https://your-provider.example/v1
AI_API_KEY=sk-...
AI_MODEL=your-student-safe-model
```

### Option C: Rule-Based Fallback (Default)
When `AI_PROVIDER=fallback` or when Ollama / the configured LLM endpoint is unreachable, `RuleBasedFallbackProvider` automatically serves deterministic educational guidance and clearly labels every message with `Rule-Based Fallback (Not LLM)`.
