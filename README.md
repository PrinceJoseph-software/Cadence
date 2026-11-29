# Cadence

Cadence reads a two-person conversation (typed, a WhatsApp `.txt` export or JSON) and suggests how
to reply. For each message from the other person it scores five signals — positivity (valence),
urgency (arousal), effort (engagement), directness and rapport (trust) — tracks a short-term mood
against a slower personal baseline, places the conversation in one of five archetypes and ranks six
reply strategies for a goal you choose. Everything is visible: a Simple view gives one sentence and
a ready-to-edit reply, an Advanced view exposes every weight, transition probability and equation.

> **Cadence is a heuristic conversation aid, not a validated psychological instrument.** Lexicons,
> weights, priors and rewards are hand-designed; archetype centroids are a seed calibration on 46
> hand-labelled messages. See [docs/VALIDATION.md](docs/VALIDATION.md).

## Run locally

Requires Node.js 20+.

```bash
npm ci
npm run dev          # http://localhost:3000
npm test             # unit, API and golden-scenario tests (vitest)
npm run typecheck && npm run lint && npm run build
```

The workbench runs the engine in your browser: imported chats are not uploaded anywhere
(see [docs/PRIVACY.md](docs/PRIVACY.md)).

Production image (Next.js standalone output, non-root, with a health check):

```bash
docker build -t cadence . && docker run -p 3000:3000 cadence
```

## REST API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Liveness + engine self-test, limits, defaults |
| POST | `/api/v1/analyze` | Full engine result (`?snapshots=false` to omit per-message snapshots) |
| POST | `/api/v1/recommend` | Compact recommendation |
| GET | `/api/export-repo` | ZIP of the Python reference implementation |

Request body: `{ "messages": [{ "sender": "self"|"other", "text": "...", "timestamp": "ISO-8601" }], "goal", "context", "language", ... }`
or `{ "whatsappText": "...", "selfName": "Alex", "dateOrder": "auto"|"DMY"|"MDY"|"YMD" }`.
Invalid fields are rejected with `400` and a message naming the field. Full contract:
[docs/openapi.yaml](docs/openapi.yaml).

Limits: 512 KB body, 1,000 messages, 5,000 characters per message.

Configuration (environment variables):

| Variable | Default | Meaning |
|---|---|---|
| `CADENCE_API_KEYS` | empty | Comma-separated keys. When set, every caller (including the in-app playground's live requests) must send `Authorization: Bearer <key>` or `X-API-Key`. |
| `CADENCE_ALLOWED_ORIGINS` | empty (same-origin only) | Comma-separated origins allowed by CORS, or `*`. |
| `CADENCE_RATE_LIMIT_PER_MIN` | `60` | Per-IP, per-instance request limit (`0` disables). Use an edge limiter in production as well. |
| `CADENCE_TRUSTED_PROXY_HOPS` | `1` | How many proxies in front of the app append to `X-Forwarded-For`; the client IP is read that many entries from the right. |

## Python reference implementation

`python/behavior-engine` is a FastAPI/CLI port of the engine. Its constants and parity fixtures are
generated from the TypeScript engine (`npm run python:build`; CI fails if they are stale) and its
test-suite checks that it reproduces the TypeScript results.

```bash
cd python/behavior-engine && pip install -e ".[dev]" && pytest
```

## Repository layout

| Path | Contents |
|---|---|
| `lib/behavior-engine/` | Engine: extractors, engine, lexicons, parsers, policy sandbox, validation, i18n |
| `lib/api/` | API request validation, limits, CORS, auth, rate limiting |
| `app/` | Next.js pages and API routes |
| `components/` | Workbench, landing page and charts |
| `python/behavior-engine/` | Python reference implementation (real files) |
| `scripts/` | `build-python-repo.ts` (single source of truth), `calibrate-archetypes.ts` |
| `tests/` | Vitest suites |
| `docs/` | Maths specification, validation status, privacy notes, OpenAPI contract |
