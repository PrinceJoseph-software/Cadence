# Privacy and data handling

Cadence analyses conversations that include personal data about **other people**. This page
describes what the software does with that data so deployers can document it for users.

| Surface | Where messages are processed | Stored? |
|---|---|---|
| Web workbench (paste / import / presets) | In the user's browser (`runBehaviorEngine` runs client-side) | No. `localStorage` keeps only the interface language, the Simple/Advanced choice and whether the tour was seen. The installed app's service worker caches the app's own files, never conversations. |
| `POST /api/v1/analyze`, `/recommend`, `/group`, `/import` | On the server, in memory, for the duration of the request | No. Bodies are not logged; errors are logged without message content. |
| Python reference service (`python/behavior-engine`) | On the deployer's server | **Yes**, in the configured database (plain text). `DELETE /participants/{id}` erases a person's data. |

Recommendations for deployers:

- Tell users that analysing someone else's messages may require a lawful basis (e.g. GDPR Art. 6)
  and that inferences about mood are personal data.
- Keep the browser-only workbench as the default; only enable the API for callers who need it, with
  `CADENCE_API_KEYS` and `CADENCE_ALLOWED_ORIGINS`.
- For the Python service: use an encrypted volume, restrict database access, set a retention period
  and run `DELETE /participants/{id}` on request or expiry.
- Cadence's outputs are heuristic (see `VALIDATION.md`); do not use them for decisions with legal
  or similarly significant effects on a person.
