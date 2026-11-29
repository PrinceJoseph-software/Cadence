# Cadence engine for Python

Python port of the Cadence conversation engine. It turns a two-person chat into 5-dimensional state
vectors (valence, arousal, engagement, directness, trust), separates a short-term mood from a
long-term baseline with two exponential moving averages, assigns one of five archetypes by
distance to calibrated centroids, and ranks six reply strategies by one-step expected reward under
an action-conditioned Markov model.

> **Status: partly validated.** Valence and the learned emotion evidence were tested on public,
> human-labelled conversations (MELD and ESConv); priors, rewards and archetype centroids are still
> mostly hand-designed. Outputs are conversation aids, not psychological measurements. See
> `docs/MATH_SPEC.md` and the main repository's `docs/VALIDATION.md`.

## Parity with the TypeScript engine

`src/behavior_engine/_constants.py` and `tests/fixtures/parity_cases.json` are generated from the
TypeScript engine by `scripts/build-python-repo.ts` in the Cadence repository. `tests/test_parity.py`
checks that this package reproduces the TypeScript engine's vectors, archetypes and recommendations
on every calibration conversation. Do not edit the generated files by hand.

## Data flow

`ingestion/` parses WhatsApp `.txt` (day/month/year order auto-detected), JSON or live messages into
`MessageEvent`s → `extractors/` compute temporal, function-word style matching (LSM), effort and
semantic features in a single O(n) pass → `engine/pipeline.py` builds the state vectors, archetypes,
transition counts and recommendation → `storage/` persists messages, snapshots and counts →
`interfaces/` exposes a FastAPI service and a Rich CLI.

## Quickstart

```bash
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
pytest
python -m behavior_engine.interfaces.cli demo
python -m behavior_engine.interfaces.cli analyze-whatsapp chat.txt --self-name "Alex" --context work --goal de_escalate
```

Run the API (set `API_KEYS` before exposing it beyond localhost):

```bash
API_KEYS=change-me uvicorn behavior_engine.interfaces.api:app --port 8000
```

Endpoints: `POST /ingest`, `GET /analyze/{participant_id}`, `POST /recommend`,
`GET /profile/{participant_id}`, `DELETE /participants/{participant_id}` (erases all stored data
for that person).

## Privacy

Chat exports contain personal data about third parties. Messages are stored in plain text in the
configured database; use an encrypted volume, restrict access, delete data you no longer need
(`DELETE /participants/{id}`), and make sure you have a lawful basis for processing.
