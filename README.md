<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/logo-dark.svg">
    <img src="docs/media/logo-light.svg" alt="Cadence" width="420">
  </picture>
</p>

<p align="center">
  <b>Paste or upload a conversation from any chat app. Cadence shows how each person feels, how that is changing, and how to reply. Every number behind the advice is visible.</b>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue.svg"></a>
  <a href="https://github.com/PrinceJoseph-software/Cadence/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/PrinceJoseph-software/Cadence/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Tests: 115 passing" src="https://img.shields.io/badge/tests-115%20passing-brightgreen.svg">
  <img alt="Lighthouse accessibility 100" src="https://img.shields.io/badge/lighthouse%20a11y-100-brightgreen.svg">
  <img alt="Languages: 10" src="https://img.shields.io/badge/UI%20languages-10-8A2BE2.svg">
  <img alt="Chat formats: 15" src="https://img.shields.io/badge/chat%20formats-15-orange.svg">
  <img alt="PWA: installable, works offline" src="https://img.shields.io/badge/PWA-installable%20%C2%B7%20offline-5A0FC8?logo=pwa&logoColor=white">
  <br>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="Python 3.11+" src="https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white">
  <a href="docs/VALIDATION.md"><img alt="Validated on MELD and ESConv" src="https://img.shields.io/badge/validated%20on-MELD%20%C2%B7%20ESConv%20%C2%B7%20GoEmotions-informational"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#supported-chat-exports">Chat exports</a> ·
  <a href="#group-conversations">Group chats</a> ·
  <a href="#install-it-as-an-app">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#accuracy">Accuracy</a> ·
  <a href="#rest-api">API</a> ·
  <a href="#deploy">Deploy</a> ·
  <a href="docs/MATH_SPEC.md">Maths spec</a>
</p>

<p align="center">
  <img src="docs/media/demo.gif" alt="Cadence demo: the landing page, a new message changing the advice, the Advanced view, the Group view of a team chat, and importing a Telegram export" width="760">
  <br>
  <sub>Full-quality video: <a href="docs/media/demo.mp4">docs/media/demo.mp4</a></sub>
</p>

---

> **A note from the maker**
>
> Hey everyone, thanks for stopping by. What I set out to build might look strange in the AI era.
> Cadence has no chatbot and no hidden prompt. It grew out of one question I could not let go of:
> *how far can you push a machine to understand the rhythm of a conversation, and then make it show
> its working?*
>
> Every number here is something you can open up and check: the five signals, the evidence behind
> each emotion, the odds behind every suggestion. Where it is weak, it says so. I would rather give
> you something honest than something that only sounds clever.
>
> If it helps you read one difficult conversation more clearly, or answer someone a little more
> kindly, it has done its job. And if you see a way to push it further, the code is open.
> [Come build it with me.](CONTRIBUTING.md)
>
> — **PrinceJoseph**, creator of Cadence

## What Cadence does

For every message from the other person, Cadence measures five signals, tracks how they move, and
ranks six ways to reply for the goal you pick:

- **Positivity, urgency, effort, directness and rapport** come from wording, punctuation, reply timing and how closely each person mirrors the other's function words.
- **The emotion behind the words** (anger, worry, joy, sadness, surprise, disgust) comes from a model learned from 58,000 Reddit comments labelled by people ([GoEmotions](https://arxiv.org/abs/2005.00547)).
- **Mood against their usual self:** a fast-moving short-term mood is tracked against a slow personal baseline, so "fine." from someone who always writes paragraphs registers as a change.
- **Five archetypes** (warm, analytical, guarded, withdrawn, volatile) are read from those signals, with a learned model of how people move between them.
- **Six reply strategies** (validate, mirror, clarify, de-escalate, give space, energise) are ranked by a transparent decision rule, and a ready-to-edit draft reply is shown.

Two views of the same analysis:

| Simple | Advanced |
|---|---|
| One sentence on how they seem, one recommended move, a draft reply and what to avoid. | Every feature, weight, z-score, transition probability and equation, with live sliders. |

Your conversations stay in your browser: the workbench runs the engine client-side and nothing is
uploaded. No accounts, ads, analytics or cookies (see the privacy policy at `/privacy` on the site and the
[technical notes](docs/PRIVACY.md)).

## Install it as an app

Cadence is an installable Progressive Web App. Open the site and choose **Install app** (Chrome,
Edge, Android) or **Share → Add to Home Screen** (iPhone, iPad). Once installed it opens from your
home screen or dock like any other app, and the workbench, imports and group analysis **work
offline**, because the engine runs on your device.

## For AI assistants

[`/llms.txt`](https://llmstxt.org) gives AI assistants and answer engines an accurate summary of
Cadence (what it does, its accuracy and limits, the API and links to the docs), and `/llms-full.txt`
contains the full documentation in one file. Both are generated from the docs at build time.

## In your language

Every page has its own address in each of the 10 languages: `/` (English), `/es`, `/fr`, `/de`,
`/pt`, `/it`, `/ja`, `/zh`, `/ko` and `/ar`, plus `/<lang>/workbench`. Each one is rendered in that
language on the server, with its own title and description, `hreflang` links between all versions,
a multilingual `sitemap.xml`, `robots.txt`, structured data (`WebApplication`) and a share image.
Search engines can therefore show Cadence to people searching in their own language.

## Quick start

Requires Node.js 20+.

```bash
git clone https://github.com/PrinceJoseph-software/Cadence.git && cd Cadence
npm ci
npm run dev          # http://localhost:3000
```

Open **Workbench**, pick a sample conversation or click **Import Chat**, and drop in an export from
your chat app. On your first visit a one-minute guided tour points at each part of the screen and
explains what it does (replay it any time with **Tour**).

```bash
npm test             # 115 unit, API, importer, group, routing, locale and golden-scenario tests
npm run typecheck && npm run lint && npm run build
```

## Supported chat exports

Drop the file in or paste its text. The format is detected automatically, and you can override it.

| App | What to export | Detected as |
|---|---|---|
| WhatsApp | Chat → ⋮ → More → Export chat → *Without media* (`.txt`) | WhatsApp (any date order, 12/24 h, iOS and Android styles) |
| Telegram | Desktop: chat → ⋮ → Export chat history → *JSON* | Telegram Desktop (JSON) |
| Discord | [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter) → JSON or CSV | Discord JSON / CSV |
| Slack | Workspace export → a channel's daily `.json` files | Slack export |
| Messenger / Instagram | *Download your information* → Messages → *JSON* | Meta JSON (mojibake repaired) |
| Google Chat / Hangouts | Google Takeout → Google Chat → `messages.json` | Google Chat |
| Android SMS | *SMS Backup & Restore* → `.xml` | Android SMS |
| LINE | Chat → ≡ → Settings → Export chat history (`.txt`) | LINE |
| iMessage | [imessage-exporter](https://github.com/ReagentX/imessage-exporter) → `.txt` | iMessage |
| Signal, IRC-style logs | `[2024-01-05 21:15] Name: text` lines | Timestamped text |
| Anything else | A CSV/TSV with `sender` and `text` columns, a JSON array of `{sender, text}`, or `Name: message` lines | Generic CSV / JSON / plain text |
| **Any app** | Convert to the open **[Cadence Conversation Format](docs/CONVERSATION_FORMAT.md)** (`.cadence.json`, with a [JSON Schema](schemas/cadence-conversation.schema.json)) | Cadence format |

The workbench can also **export** any conversation as `.cadence.json`, so a chat imported from one
app can be saved, edited and shared in a single open format.

## Group conversations

Import a group chat and choose **Everyone** to open the **Group** view, or pick one person for
one-to-one advice (you can switch people at any time).

| Panel | What it shows | Method |
|---|---|---|
| **Each person** | Archetype, strongest emotion, share of messages, how often their topics are picked up, how often they go unanswered, typical reply time | Engine run from each person's point of view; reply attribution by @-mention, then by adjacency within 30 min |
| **Who mirrors whom** | Who adopts whose style when replying, plus a reply matrix | Linguistic coordination over 8 function-word classes (Danescu-Niculescu-Mizil et al., 2012) |
| **Balance & influence** | Talk inequality and turn-taking balance | Gini coefficient of messages and words; normalised turn entropy |
| **Tension over time** | A group tension curve with numbered turning points and the message that caused each | τ = max(0, −valence) · (1 + arousal)/2, smoothed with an EMA (α = 0.3) |

Try it without your own data: **Group → Try a sample group chat**.

## How it works

```
message ─► features ─► 5-D observation ─► dual EMA (short-term vs baseline) ─► drift + anomaly
             │                                     │
             └─► emotion posterior ────────────────┼─► archetype (Gaussian distance + seed centroids)
                 (GoEmotions log-likelihood        │
                  ratios, Bayesian shrinkage)      └─► Markov transitions (prior + Laplace)
                                                         │
                                         Q(action) = Σ P(next) · reward + context + emotion terms
                                                         │
                                                         └─► ranked strategies + draft reply
```

The new emotion layer (learned from data, not hand-written):

- **Per-word evidence** λ̃(w, e) = log[P(w | e) / P(w | ¬e)] · n/(n + κ), with shrinkage κ = 20 fitted on held-out data.
- **Posterior** z_e = log π_e + n^(−1/4) Σ_w λ̃(w, e), softmax over seven classes, with negated words damped.
- **Valence and arousal** are the circumplex projection Σ_e p_e · (v_e, a_e) (Russell, 1980).
- **Fusion** with the lexicon score, weighted by how much evidence each has: v = (h·v_lex + β·n_e·v_emo)/(h + β·n_e), β = 0.5.
- **Policy term:** distress favours validation, anger favours de-escalation, joy favours active-constructive responding (Gable et al., 2004).

Every formula, constant and citation is in **[docs/MATH_SPEC.md](docs/MATH_SPEC.md)**; the Advanced view shows them live.

## Accuracy

Measured on public, human-labelled conversations the engine never saw during development: the MELD
test split, and the last 30 % of ESConv. 95 % bootstrap confidence intervals are resampled by dialogue.

| Test | Original engine | Cadence now |
|---|---|---|
| Positivity vs human sentiment labels (Spearman ρ) | 0.16 | **0.30** [0.27, 0.33] |
| Positive vs negative message separation (AUC) | 0.62 | **0.74** [0.72, 0.76] |
| Messages with usable sentiment evidence | 32 % | **97 %** |
| Mood trajectory vs reported distress drop | 0.03 (n.s.) | **0.11** [0.003, 0.22] |
| Next-turn mood change when the supporter's move matched Cadence's advice (stratified) | n/a | **+0.056** [0.030, 0.083] |

Also measured (not changed by the emotion layer): urgency vs emotion-implied arousal, AUC 0.78;
archetype vs an emotion-derived proxy, macro-F1 0.28 against a 0.14 majority baseline.

What this does **not** show: the advice result is observational, not a randomised trial. The data is
English only. Shift alerts are near chance at locating emotion changes turn by turn. Read
**[docs/VALIDATION.md](docs/VALIDATION.md)** before relying on any number. Cadence is a
conversation aid, **not a psychological or clinical instrument**.

Reproduce the results (the datasets are downloaded to a git-ignored cache and not redistributed):

```bash
bash scripts/validation/fetch-datasets.sh
npx tsx scripts/validation/evaluate.ts --split test --esconv holdout
```

## Performance and accessibility

Lighthouse 12, median of five runs against the production build:

| Page | Performance (desktop / mobile) | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Landing (English and Japanese) | 100 / 92 | 100 | 100 | 100 |
| Workbench | 99 / 93 | 100 | 100 | 100 |

Each page ships only its own language: the server sends the current language's text with the page
(one generated bundle per language, `npm run locales:build`), the engine reads its wording from a
per-language registry, and switching language downloads just that language. Views other than the
first are loaded when opened. First-load JavaScript fell from about 500 kB to about 150 kB on the
landing page and 260 kB in the workbench (gzipped).

Chrome reports the app as installable with no manifest errors, and the workbench runs with the
network switched off. axe-core reports no violations on the landing page, workbench, Group view and
privacy policy. The UI is translated into 10
languages (English, Spanish, French, German, Portuguese, Italian, Japanese, Chinese, Korean and
Arabic, with a right-to-left layout), and a test fails if any string is missing.

## REST API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Liveness, engine self-test, limits and defaults |
| POST | `/api/v1/analyze` | Full engine result (`?snapshots=false` omits per-message snapshots) |
| POST | `/api/v1/recommend` | Compact recommendation |
| GET | `/api/v1/import` | List supported export formats |
| POST | `/api/v1/import` | Parse any supported export into participants and messages |
| POST | `/api/v1/group` | Group analysis (per person, coordination, balance, tension timeline) |
| GET | `/api/export-repo` | ZIP of the Python reference implementation |

```bash
curl -s localhost:3000/api/v1/recommend -H 'content-type: application/json' -d '{
  "goal": "de_escalate",
  "messages": [
    {"sender": "other", "text": "Can we move the review to Friday?", "timestamp": "2026-11-28T10:00:00Z"},
    {"sender": "self",  "text": "Sure, what time works?",            "timestamp": "2026-11-28T10:05:00Z"},
    {"sender": "other", "text": "Honestly this is the third delay. I am frustrated.", "timestamp": "2026-11-28T16:40:00Z"}
  ]
}'
```

Any endpoint also accepts a raw export instead of `messages`:
`{"export": "<file contents>", "format": "auto", "selfName": "Alex", "focus": "Jordan"}`.
Invalid fields are rejected with `400` and a message naming the field. Full contract:
[docs/openapi.yaml](docs/openapi.yaml). Limits: 512 KB body, 1,000 messages, 5,000 characters per message.

| Variable | Default | Meaning |
|---|---|---|
| `CADENCE_API_KEYS` | empty | Comma-separated keys. When set, every caller must send `Authorization: Bearer <key>` or `X-API-Key`. |
| `CADENCE_ALLOWED_ORIGINS` | empty (same-origin only) | Comma-separated origins allowed by CORS, or `*`. |
| `CADENCE_RATE_LIMIT_PER_MIN` | `60` | Per-IP, per-instance limit (`0` disables). In-memory, so on serverless hosts use the platform's firewall or rate limiting. |
| `CADENCE_TRUSTED_PROXY_HOPS` | `1` | How many proxies append to `X-Forwarded-For`; the client IP is read that many entries from the right. |

## Deploy

**Vercel** (about five minutes, nothing to configure): import the repository at vercel.com/new and
click Deploy. Every push to `main` then goes to production, and every branch gets a preview URL. On
a custom domain, set `NEXT_PUBLIC_SITE_URL`. To keep the API private, set `CADENCE_API_KEYS`. The
free Hobby plan is for non-commercial use.

**Docker:**

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://cadence.example -t cadence .
docker run -p 3000:3000 cadence
```

Step-by-step instructions (environment variables, custom domain, protecting the API, Google Search
Console, troubleshooting) are in **[docs/DEPLOY.md](docs/DEPLOY.md)**.

## Python reference implementation

`python/behavior-engine` is a FastAPI and CLI port of the engine. Its constants and parity fixtures
are generated from the TypeScript engine (`npm run python:build`; CI fails if they are stale), and its
tests check that it reproduces the TypeScript results to 1e-9.

```bash
cd python/behavior-engine && pip install -e ".[dev]" && pytest
```

## Repository layout

| Path | Contents |
|---|---|
| `lib/behavior-engine/` | Engine: extractors, emotion model, archetypes, Markov policy, group analysis, i18n |
| `lib/behavior-engine/importers/` | 15 chat-export importers, auto-detection, Cadence Conversation Format |
| `lib/api/` | Request validation, limits, CORS, auth, rate limiting |
| `app/[lang]/` | Pages in every language (landing, workbench, privacy policy), metadata and structured data |
| `app/`, `proxy.ts` | API routes, sitemap, robots, web app manifest; language routing |
| `components/` | Landing page, opening animation, workbench, Group view, guided tour, charts, install button |
| `lib/i18n/` | Per-language bundles (generated), loader and bundle type |
| `public/` | Service worker (`sw.js`), app icons, install screenshots, share image |
| `python/behavior-engine/` | Python reference implementation |
| `scripts/` | Model builders (`build-emotion-model.ts`, `build-vader-lexicon.ts`), Python generator, validation harness |
| `schemas/` | JSON Schema for the Cadence Conversation Format |
| `tests/` | Vitest suites |
| `docs/` | Maths spec, validation, conversation format, privacy, OpenAPI |

## Known limitations

- Cadence is a conversation aid, not a validated psychological instrument. The accuracy above is
  English only; other languages use smaller word lists and no learned emotion model.
- Advice is ranked with expert-set rewards and priors; the evidence that following it helps is
  observational.
- The API's built-in rate limiter is per server instance. On serverless hosts, add the platform's
  rate limiting as well (see [docs/DEPLOY.md](docs/DEPLOY.md)).
- The content security policy allows inline scripts and styles, which Next.js needs without nonces.

## Contributing

Contributions are very welcome: new chat-app importers, translations, better formulas (measured on
held-out data), accessibility fixes and bug reports. Start with [CONTRIBUTING.md](CONTRIBUTING.md).
Please follow the [Code of Conduct](CODE_OF_CONDUCT.md), and report security issues privately as
described in [SECURITY.md](SECURITY.md).

## Citation

If you use Cadence in research, please cite it with the metadata in [CITATION.cff](CITATION.cff),
along with the datasets and lexicons it builds on: GoEmotions (Demszky et al., 2020), VADER (Hutto &
Gilbert, 2014), MELD (Poria et al., 2019) and ESConv (Liu et al., 2021).

## License

[Apache-2.0](LICENSE). Third-party components and data are listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); the evaluation datasets are not redistributed.
