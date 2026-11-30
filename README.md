<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/logo-dark.svg">
    <img src="docs/media/logo-light.svg" alt="Cadence" width="420">
  </picture>
</p>

<p align="center">
  <b>Drop in a chat from any app and see how the other person seems to feel, how that is changing, and how you might reply. Every number behind the advice is there to inspect.</b>
</p>

<p align="center">
  <a href="https://cadence-sand-five.vercel.app"><b>Try it live →</b></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue.svg"></a>
  <a href="https://github.com/PrinceJoseph-software/Cadence/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/PrinceJoseph-software/Cadence/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Tests: 119 passing" src="https://img.shields.io/badge/tests-119%20passing-brightgreen.svg">
  <img alt="Languages: 10" src="https://img.shields.io/badge/languages-10-8A2BE2.svg">
  <img alt="Chat formats: 15" src="https://img.shields.io/badge/chat%20formats-15-orange.svg">
  <img alt="PWA: installable, works offline" src="https://img.shields.io/badge/PWA-installable%20%C2%B7%20offline-5A0FC8?logo=pwa&logoColor=white">
  <br>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white">
  <img alt="Python 3.11+" src="https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white">
  <a href="docs/VALIDATION.md"><img alt="Tested on MELD and ESConv" src="https://img.shields.io/badge/tested%20on-MELD%20%C2%B7%20ESConv-informational"></a>
</p>

<p align="center">
  <img src="docs/media/demo.gif" alt="Cadence: the landing page, the guided tour, a new message changing the advice, the Group view of a team chat, and importing a Telegram export" width="760">
  <br>
  <sub>Full-quality video: <a href="docs/media/demo.mp4">docs/media/demo.mp4</a></sub>
</p>

---

## Why I built this

Hey, thanks for stopping by.

What I set out to build might look strange in the AI era. Cadence has no chatbot and no hidden
prompt. It grew out of one question I couldn't let go of: **how far can you push a machine to
understand the rhythm of a conversation, and then make it show its working?**

Most tools I tried either stamp a whole exchange "positive" or "negative", or hand you advice from a
language model you can't check. Neither tells you *why* things got tense, whether a slow reply is
normal for that person, or what would change the suggestion. So I built something that does: every
signal, every emotion estimate and every probability behind a suggestion is on screen, and where
it's weak, it says so.

If it helps you read one difficult conversation more clearly, or answer someone a little more
kindly, it has done its job. And if you see a way to push it further, the code is open.
[Come build it with me.](CONTRIBUTING.md)

— **PrinceJoseph**

## What it does

For every message from the other person, Cadence measures five signals, follows how they move, and
ranks six ways you could reply for the goal you choose.

- **Positivity, urgency, effort, directness and warmth**, from wording, punctuation, reply times and
  how closely you mirror each other's small words ("I", "the", "but"…).
- **The emotion behind the words** (anger, worry, joy, sadness, surprise, disgust), from a model I
  trained on 58,000 Reddit comments that people labelled by hand
  ([GoEmotions](https://arxiv.org/abs/2005.00547)).
- **Mood compared with their usual self.** A fast short-term mood is tracked against a slow personal
  baseline, so "fine." from someone who usually writes paragraphs registers as a change.
- **Five conversational states** (warm, analytical, guarded, withdrawn, volatile) and a model of how
  people move between them.
- **Six reply strategies** (validate, mirror, clarify, de-escalate, give space, energise), ranked by
  a rule you can read, with a draft reply you can edit.

There are two views of the same analysis. **Simple** gives you one sentence, one suggested move, a
draft reply and what to avoid. **Advanced** shows every feature, weight, z-score, transition
probability and equation, with sliders to change them.

**Your chats stay on your device.** The analysis runs in your browser; nothing is uploaded, and
there are no accounts, ads, analytics or cookies. The privacy policy is at `/privacy` on the site,
and the technical details are in [docs/PRIVACY.md](docs/PRIVACY.md).

It also works as an installable app (Install app in Chrome or Edge, or Share → Add to Home Screen
on iPhone) and keeps working offline. The whole interface is in 10 languages: English, Spanish,
French, German, Portuguese, Italian, Japanese, Chinese, Korean and Arabic (right to left).

## Try it

The quickest way is the [live site](https://cadence-sand-five.vercel.app). Open the workbench, follow
the one-minute tour, then pick a sample conversation or press **Import Chat**.

To run it yourself (Node.js 20 or newer):

```bash
git clone https://github.com/PrinceJoseph-software/Cadence.git && cd Cadence
npm ci
npm run dev          # http://localhost:3000
```

```bash
npm test             # 119 tests: engine, importers, group analysis, API, routing, translations
npm run typecheck && npm run lint && npm run build
```

## Bring a chat from any app

Drop in the file or paste its text. Cadence recognises the format on its own, and you can override
it if it guesses wrong.

| App | How to export | Read as |
|---|---|---|
| WhatsApp | Chat → ⋮ → More → Export chat → *Without media* (`.txt`) | WhatsApp, iPhone and Android, any date order, 12/24 h |
| Telegram | Desktop: chat → ⋮ → Export chat history → *JSON* | Telegram Desktop (JSON) |
| Discord | [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter) → JSON or CSV | Discord JSON / CSV |
| Slack | Workspace export → a channel's daily `.json` files | Slack export |
| Messenger / Instagram | *Download your information* → Messages → *JSON* | Meta JSON (broken accents repaired) |
| Google Chat / Hangouts | Google Takeout → Google Chat → `messages.json` | Google Chat |
| Android SMS | *SMS Backup & Restore* → `.xml` | Android SMS |
| LINE | Chat → ≡ → Settings → Export chat history (`.txt`) | LINE |
| iMessage | [imessage-exporter](https://github.com/ReagentX/imessage-exporter) → `.txt` | iMessage |
| Signal and similar logs | `[2024-01-05 21:15] Name: text` lines | Timestamped text |
| Anything else | A CSV/TSV with `sender` and `text` columns, a JSON array of `{sender, text}`, or `Name: message` lines | Generic CSV / JSON / plain text |
| **Any app** | The open **[Cadence Conversation Format](docs/CONVERSATION_FORMAT.md)** (`.cadence.json`, with a [JSON Schema](schemas/cadence-conversation.schema.json)) | Cadence format |

The workbench can also save any conversation as `.cadence.json`, so a chat from one app can be kept
and shared in one open format.

## Group chats

Import a group chat and choose **Everyone** for the Group view, or pick one person for one-to-one
advice (you can switch at any time). There's a sample: **Group → Try a sample group chat**.

| Panel | What it shows | How |
|---|---|---|
| **Each person** | Their state, strongest emotion, share of the talking, how often others pick up their topics, how often they go unanswered, typical reply time | The engine run from each person's point of view; replies attributed by @-mention, then by who spoke last within 30 minutes |
| **Who mirrors whom** | Who adopts whose style when replying, plus who replies to whom | Linguistic coordination over 8 classes of small words (Danescu-Niculescu-Mizil et al., 2012) |
| **Balance** | How unequal the talking is, and how evenly turns are shared | Gini coefficient; normalised turn entropy |
| **Tension over time** | A tension curve with numbered turning points and the message behind each | τ = max(0, −valence) · (1 + arousal)/2, smoothed (α = 0.3) |

## How it works

```
message ─► features ─► 5-D observation ─► short-term mood vs baseline ─► drift + anomaly
             │                                     │
             └─► emotion estimate ─────────────────┼─► state (distance to calibrated centres)
                 (learned from GoEmotions)         │
                                                   └─► how states change (prior + observed)
                                                         │
                                         Q(action) = Σ P(next) · reward + context + emotion terms
                                                         │
                                                         └─► ranked strategies + draft reply
```

The emotion part is learned from data rather than hand-written:

- **Evidence per word:** λ̃(w, e) = log[P(w | e) / P(w | ¬e)] · n/(n + κ), shrunk towards zero for
  rare words (κ = 20, chosen on held-out data).
- **Emotion estimate:** z_e = log π_e + n^(−1/4) Σ_w λ̃(w, e), softmax over seven classes; negated
  words count less.
- **Positivity and energy** come from where each emotion sits on the valence–arousal circle
  (Russell, 1980), and are blended with the word-list score according to how much evidence each has.
- **Advice:** distress leans towards validating, anger towards calming things down, joy towards
  responding warmly (Gable et al., 2004).

Every formula, constant and citation is in **[docs/MATH_SPEC.md](docs/MATH_SPEC.md)**, and the
Advanced view shows them live.

## How accurate is it?

I didn't want to just claim it works, so I tested it on public conversations that people had
labelled by hand and that I held back while building it: the MELD test set (TV dialogue) and the
last 30 % of ESConv (emotional-support chats). Ranges are 95 % bootstrap intervals, resampled by
conversation.

| Test | First version | Now |
|---|---|---|
| Positivity vs human sentiment labels (Spearman ρ) | 0.16 | **0.30** [0.27, 0.33] |
| Telling positive from negative messages (AUC) | 0.62 | **0.74** [0.72, 0.76] |
| Messages with enough evidence to score | 32 % | **97 %** |
| Mood trend vs reported drop in distress | 0.03 (n.s.) | **0.11** [0.003, 0.22] |
| Next-turn mood change when the supporter did what Cadence suggests | — | **+0.056** [0.030, 0.083] |

Also measured: urgency against emotion-implied energy, AUC 0.78; states against an emotion-based
proxy, macro-F1 0.28 where guessing the most common class scores 0.14.

What this doesn't show: the advice result is an association, not a randomised trial; the data is
English only; and the "shift" alerts are close to chance at pinpointing the exact message where an
emotion changes. The full write-up, including what didn't work, is in
**[docs/VALIDATION.md](docs/VALIDATION.md)**. Cadence is a conversation aid, **not a psychological
or clinical tool**.

To reproduce the numbers (the datasets download to a git-ignored folder and aren't redistributed):

```bash
bash scripts/validation/fetch-datasets.sh
npx tsx scripts/validation/evaluate.ts --split test --esconv holdout
```

## Speed and accessibility

Lighthouse 12, median of five runs on the production build:

| Page | Performance (desktop / mobile) | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Landing | 100 / 92 | 100 | 100 | 100 |
| Workbench | 99 / 93 | 100 | 100 | 100 |

Each page sends only its own language, so a visitor in Korean downloads Korean and nothing else.
Every language also has its own address (`/es`, `/ja`, `/ar`…) with its own title and description,
so search engines can show Cadence to people in their language. AI assistants get a plain summary at
`/llms.txt`.

## API

The same engine is available over HTTP.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Status, engine self-test, limits and defaults |
| POST | `/api/v1/analyze` | The full analysis (`?snapshots=false` leaves out per-message detail) |
| POST | `/api/v1/recommend` | Just the recommendation |
| GET | `/api/v1/import` | The supported export formats |
| POST | `/api/v1/import` | Turn any supported export into participants and messages |
| POST | `/api/v1/group` | Group analysis |
| GET | `/api/export-repo` | The Python version as a zip (`cadence-python.zip`) |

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

You can also send a raw export instead of `messages`:
`{"export": "<file contents>", "format": "auto", "selfName": "Alex", "focus": "Jordan"}`.
Bad input gets a `400` that names the field. The full contract is in
[docs/openapi.yaml](docs/openapi.yaml). Limits: 512 KB per request, 1,000 messages, 5,000
characters per message.

| Variable | Default | What it does |
|---|---|---|
| `CADENCE_API_KEYS` | empty | Comma-separated keys. When set, callers must send `Authorization: Bearer <key>` or `X-API-Key`. |
| `CADENCE_ALLOWED_ORIGINS` | empty (same site only) | Websites allowed to call the API from a browser, or `*`. |
| `CADENCE_RATE_LIMIT_PER_MIN` | `60` | Requests per minute per IP, per server instance (`0` turns it off). |
| `CADENCE_TRUSTED_PROXY_HOPS` | `1` | How many proxies sit in front of the app, used to find the caller's IP. |

## Deploy your own

**Vercel:** import the repository at vercel.com/new and press Deploy; nothing needs configuring.
Pushes to `main` go live and every branch gets a preview link. On a custom domain, set
`NEXT_PUBLIC_SITE_URL`. To keep the API private, set `CADENCE_API_KEYS`. The free Hobby plan is for
non-commercial use.

**Docker:**

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://cadence.example -t cadence .
docker run -p 3000:3000 cadence
```

Step by step, including custom domains, protecting the API, Google Search Console and
troubleshooting: **[docs/DEPLOY.md](docs/DEPLOY.md)**.

## Python version

`python/behavior-engine` is the same engine in Python, with a FastAPI server and a command-line tool.
Its constants and test cases are generated from the TypeScript engine (`npm run python:build`; CI
fails if they're out of date), and its tests check that it gives the same results to nine decimal
places.

```bash
cd python/behavior-engine && pip install -e ".[dev]" && pytest
```

## Where things live

| Path | What's there |
|---|---|
| `lib/behavior-engine/` | The engine: signals, emotion model, states, advice, group analysis, translations |
| `lib/behavior-engine/importers/` | The 15 chat importers, format detection, the Cadence Conversation Format |
| `lib/api/` | API input checks, limits, CORS, keys, rate limiting |
| `app/[lang]/` | The pages in every language (landing, workbench, privacy policy) |
| `app/`, `proxy.ts` | API routes, sitemap, robots, app manifest, `llms.txt`; language routing |
| `components/` | Landing page, workbench, Group view, guided tour, charts |
| `lib/i18n/` | Per-language text bundles (generated) |
| `public/` | Offline support (`sw.js`), app icons, screenshots, share image |
| `python/behavior-engine/` | The Python version |
| `scripts/` | Model builders, the Python generator, the validation harness |
| `schemas/` | JSON Schema for the Cadence Conversation Format |
| `tests/` | Tests |
| `docs/` | Maths, validation, file format, privacy, API contract, deployment |

## Known limitations

- Cadence is a conversation aid, not a validated psychological instrument. The accuracy figures are
  for English; other languages use smaller word lists and no learned emotion model yet.
- The advice is ranked with rewards and starting assumptions that I set by hand; the evidence that
  following it helps is an association, not proof.
- The API's built-in rate limiter counts per server instance. On Vercel and similar hosts, add the
  platform's rate limiting too (see [docs/DEPLOY.md](docs/DEPLOY.md)).
- The content security policy allows inline scripts and styles, which Next.js needs without nonces.

## Help me push it further

New chat importers, translations, better formulas (tested on held-out data), accessibility fixes and
bug reports are all welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how. Please follow the
[Code of Conduct](CODE_OF_CONDUCT.md), and report security problems privately as described in
[SECURITY.md](SECURITY.md). What's changed recently is in [CHANGELOG.md](CHANGELOG.md).

## Citation

If you use Cadence in research, please cite it using [CITATION.cff](CITATION.cff), along with the
datasets and word lists it builds on: GoEmotions (Demszky et al., 2020), VADER (Hutto & Gilbert,
2014), MELD (Poria et al., 2019) and ESConv (Liu et al., 2021).

## License

[Apache-2.0](LICENSE). Third-party components and data are listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); the evaluation datasets are not redistributed.
