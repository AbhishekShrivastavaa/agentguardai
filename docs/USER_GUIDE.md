# AgentGuard AI user guide

This guide covers a local demo from first launch through a compatible-client request. AgentGuard is a security gateway prototype, not a production security service. Use test accounts and synthetic prompts only.

## 1. Start the app

You need Python 3.11 or newer, Node.js 20 or newer, and npm. Open two PowerShell terminals in the repository folder.

### Terminal 1: backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `backend/.env` and replace `JWT_SECRET_KEY` and `AGENTGUARD_API_KEY` with long, random values. Generate a value with:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Run it twice to get separate values. Keep them in `backend/.env`; do not put them in frontend settings or share them. `GROQ_API_KEY` is optional and only needed for live model replies. The scan-only examples work without it.

Start the API:

```powershell
uvicorn app.main:app --reload --port 8001
```

Leave this terminal open. Check `http://127.0.0.1:8001/health` or open the interactive API reference at `http://127.0.0.1:8001/docs`.

### Terminal 2: frontend

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`). Create a demo account with a username, email, and password of at least eight characters, then sign in. The SQLite database is created automatically under `backend/`.

## 2. First walkthrough

1. **Getting Started:** check that the API is connected. A model provider is optional for scans, but is required for live model replies.
2. **Playground:** choose a suggested safe prompt and click send. Turn on model replies only if `GROQ_API_KEY` is configured. Use the built-in attack scenarios to run scan-only checks; these do not call the model.
3. **Read the result:** inspect the decision, risk score, reasons, and pipeline stages. A scan creates an event you can open from Security Events.
4. **Policies:** review the default threshold and DLP switches, add an exact-phrase block or review rule, and save gateway policy. Phrase matching is literal after normalization; it does not understand intent.
5. **Agents and tools:** register metadata for an agent and its declared tools. Add a tool to the policy allow-list only after review.
6. **Action Gateway:** select an agent, describe a proposed action, and evaluate it before execution. Review any approval-required item in the queue.
7. **Security Events / Investigations:** filter or search recorded decisions, open an event for inspection evidence, and export a filtered JSON audit from Security Events.
8. **Analytics / Settings / API Keys:** review recorded-event summaries, confirm service health, and see which backend integrations are configured.

## 3. Connect an OpenAI-compatible Python client

Configure the backend with `AGENTGUARD_API_KEY` and a model provider key, then point your client at the backend `/v1` endpoint. Keep the key in your server-side environment:

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://127.0.0.1:8001/v1",
    api_key="YOUR_BACKEND_AGENTGUARD_API_KEY",
)
response = client.chat.completions.create(
    model="openai/gpt-oss-120b",
    messages=[{"role": "user", "content": "Explain zero-trust AI gateways."}],
)
print(response.choices[0].message.content)
```

This endpoint supports non-streaming text chat. Streaming and image inspection are not supported. Register and allow-list tools before offering them to a model. AgentGuard checks returned tool calls but never runs them; the calling application must enforce the decision before it executes anything.

## 4. Know what the demo does

- The dashboard's map is illustrative. Agent, tool, and server records are inventory entries, not live connections.
- User sign-in is implemented, but events, policies, gateway configuration, and inventory currently share one database-wide workspace. Do not use this deployment for multiple people with private data.
- SQLite may reset on a free hosted instance restart or redeploy. Do not rely on it for durable audit storage.
- The checks are useful for demonstrations and development, but do not catch every attack. Never send real credentials, customer data, or confidential prompts.

## 5. Common fixes

| What you see | What to check |
| --- | --- |
| Backend unavailable | Keep the backend terminal running; visit `/health`; confirm `frontend/.env` has `VITE_API_URL=http://127.0.0.1:8001`. Restart Vite after changing `.env`. |
| Sign-in cannot connect | Check the backend first. Registration and sign-in use the same API. |
| Live AI replies are unavailable | Set `GROQ_API_KEY` in `backend/.env`, restart the backend, then refresh Settings. Scan-only checks do not need this key. |
| Compatible proxy returns an authentication error | Confirm `AGENTGUARD_API_KEY` matches the bearer key used by the client and restart the backend after changing it. |
| Policy or inventory changes are missing | Check the API response and that the backend is using the expected SQLite file under `backend/`. |

## 6. Stop the app

Press `Ctrl+C` in each terminal. The local SQLite data remains in `backend/agentguard.db`; keep or remove that file yourself depending on whether you want to preserve your demo records.
