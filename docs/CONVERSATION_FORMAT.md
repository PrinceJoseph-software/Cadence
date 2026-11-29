# Importing conversations

Cadence reads exports from the apps below directly — drop the file in the workbench (or send it to
`POST /api/v1/import`) and the format is detected automatically. Anything else can be converted to
the open **Cadence Conversation Format**.

| App | How to export | File |
|---|---|---|
| WhatsApp | Chat → ⋮ / contact name → *Export chat* → *Without media* | `.txt` |
| Telegram | Telegram Desktop → chat → ⋮ → *Export chat history* → format **JSON** | `result.json` |
| Discord | [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter) → JSON or CSV | `.json` / `.csv` |
| Slack | Workspace export → a channel folder → one day file | `YYYY-MM-DD.json` |
| Facebook Messenger / Instagram | *Accounts Centre → Your information → Download* → format **JSON** | `message_1.json` |
| Google Chat / Hangouts | Google Takeout → Google Chat | `messages.json` |
| Android SMS | *SMS Backup & Restore* app → backup | `sms-*.xml` |
| LINE | Chat → ≡ → *Other settings* → *Export chat history* | `.txt` |
| iMessage | [imessage-exporter](https://github.com/ReagentX/imessage-exporter) `-f txt` | `.txt` |
| Signal & others | Any log with lines like `[2024-01-05 21:15] Name: text` | `.txt` |
| Anything tabular | CSV/TSV with `sender`, `text` (and optional `timestamp`) columns | `.csv` / `.tsv` |
| Anything else | Plain `Name: message` lines (no timing signals) or the format below | `.txt` / `.json` |

Group chats are supported: Cadence keeps every participant, lets you pick whose replies to analyse
one-to-one, and produces a Group view (per-person moods, who-mirrors-whom, balance, tension timeline).

## Cadence Conversation Format v1 (`.cadence.json`)

JSON Schema: [`schemas/cadence-conversation.schema.json`](../schemas/cadence-conversation.schema.json)

```json
{
  "format": "cadence.conversation",
  "version": 1,
  "title": "Project chat",
  "source": "my-app",
  "participants": [
    { "id": "p1", "name": "Alex", "isSelf": true },
    { "id": "p2", "name": "Sam" }
  ],
  "messages": [
    { "from": "p2", "timestamp": "2026-01-05T21:15:00Z", "text": "Are we still on for Friday?" },
    { "from": "p1", "timestamp": 1767647760, "text": "Yes! 7pm works.", "strategy": "mirror_pace" }
  ]
}
```

- `timestamp` may be ISO-8601 or Unix seconds/milliseconds. Missing timestamps are allowed; messages
  are then spaced one minute apart and timing signals are disabled.
- `isSelf` marks you. `strategy` (optional) records which reply strategy you used, which makes the
  transition model more accurate than keyword inference.
- The workbench can export any imported conversation back to this format.

Converting from your own app is usually a few lines, e.g. in JavaScript:

```js
const ccf = {
  format: 'cadence.conversation', version: 1,
  messages: rows.map(r => ({ from: r.author, timestamp: r.sentAt, text: r.body })),
};
```
