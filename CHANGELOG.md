# Changelog

All notable changes to Cadence. Dates are in UTC.

## 0.3.0 — 2026-11-29

### Added
- Import from any chat app: WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat,
  Android SMS, LINE, iMessage, Signal-style logs, CSV, JSON and plain text, detected automatically,
  plus the open Cadence Conversation Format (`.cadence.json`) with a JSON Schema and export.
- Group conversations: per-person mood, who mirrors whom, talk balance and a tension timeline with
  turning points, in the workbench and at `POST /api/v1/group`.
- Emotion evidence learned from GoEmotions, fused with the lexicon score; emotion-aware advice.
- Validation on public labelled conversations (MELD, ESConv) with a reproducible harness.
- Installable app (PWA) that works offline; per-language pages with search metadata, sitemap and
  structured data; `llms.txt`; privacy policy; opening animation; guided tour of the workbench.
- CONTRIBUTING, Code of Conduct, security policy, issue and pull request templates.

### Changed
- Positive-vs-negative accuracy (held-out AUC) 0.62 → 0.74; 97 % of messages now get a mood reading.
- Each page ships only its own language; first-load JavaScript roughly halved or better.
- Landing page rewritten in plain language in all 10 languages.

### Fixed
- Untranslated "Call … or …" sentence on the landing page in nine languages.
- Many correctness, security and accessibility fixes (invalid timestamps, input validation, rate
  limiting, CJK tokenisation, keyboard access, right-to-left layout).

## 0.2.0

First public version of the workbench, REST API and Python port.
