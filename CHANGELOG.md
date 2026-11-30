# Changelog

All notable changes to Cadence. Dates are in UTC.

## 0.3.1 — 2026-11-30

### Fixed
- WhatsApp exports from Android were not recognised when your own messages had no name, or when one
  long message spanned many lines. Unnamed messages are now read as yours, and system notices
  ("The message timer was updated", "… pinned a message") no longer merge into the previous message.
  Markers such as "<This message was edited>" and "<Video note omitted>" are removed. Same fix in
  the Python version.
- Advanced view: the recommendation header no longer squeezes the title or overflows its card, and
  the radar table keeps its numbers apart.
- The state confidence label no longer says "cosine" (the classifier uses distance).

### Changed
- The logo design sheet is no longer on the landing page.
- The Python download is now `cadence-python.zip` and includes the licence.
- README rewritten from the creator's point of view, with a link to the live site.
- Third-party notices: full VADER licence, fonts and bundled libraries.

### Added
- Google Search Console verification file.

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
