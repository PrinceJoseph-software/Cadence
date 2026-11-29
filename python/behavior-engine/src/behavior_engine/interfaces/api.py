"""FastAPI REST interface.

Endpoints: POST /ingest, GET /analyze/{participant_id}, POST /recommend, GET /profile/{participant_id},
DELETE /participants/{participant_id}. Analysis runs on messages stored in the database (not in
process memory), so results survive restarts and are consistent across workers.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Dict, List, Optional, Tuple

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from behavior_engine.config import EngineSettings
from behavior_engine.engine.pipeline import PipelineResult, run_pipeline
from behavior_engine.models.schemas import ContextType, MessageEvent, PolicyGoal, PolicyRecommendation
from behavior_engine.storage.repository import BehaviorRepository, conversation_id_for

MAX_EVENTS_PER_REQUEST = 1000

settings = EngineSettings()
app = FastAPI(title="BehaviorEngine API", version="0.2.0")
repo = BehaviorRepository(settings.database_url)


def require_api_key(
    x_api_key: Optional[str] = Header(default=None),
    authorization: Optional[str] = Header(default=None),
) -> None:
    keys = settings.api_key_list()
    if not keys:
        return
    bearer = authorization[7:].strip() if authorization and authorization.lower().startswith("bearer ") else None
    if (x_api_key or bearer) not in keys:
        raise HTTPException(status_code=401, detail="Missing or invalid API key.")


class IngestRequest(BaseModel):
    events: List[MessageEvent] = Field(max_length=MAX_EVENTS_PER_REQUEST)


def _pipeline(events: List[MessageEvent], goal: PolicyGoal) -> PipelineResult:
    return run_pipeline(
        events,
        goal=goal,
        alpha_short=settings.alpha_short,
        alpha_base=settings.alpha_base,
        drift_window=settings.drift_window,
        laplace_lambda=settings.laplace_lambda,
    )


@app.post("/ingest", dependencies=[Depends(require_api_key)])
def ingest_messages(req: IngestRequest) -> Dict[str, int]:
    groups: Dict[Tuple[str, ContextType], List[MessageEvent]] = defaultdict(list)
    for ev in req.events:
        groups[(ev.participant_id, ev.context)].append(ev)
    inserted = 0
    for (participant_id, context), evs in groups.items():
        # The participant's display name comes from *their* messages, never from yours.
        other_names = [e.sender_name for e in evs if e.sender_role == "other"]
        conv_id = repo.ensure_conversation(participant_id, other_names[0] if other_names else participant_id, context)
        inserted += repo.save_messages(conv_id, evs)
    return {"received": len(req.events), "ingested": inserted, "duplicates": len(req.events) - inserted}


@app.get("/analyze/{participant_id}", dependencies=[Depends(require_api_key)])
def analyze_participant(
    participant_id: str,
    context: ContextType = ContextType.CASUAL,
    goal: PolicyGoal = PolicyGoal.BUILD_RAPPORT,
) -> Dict[str, object]:
    events = repo.load_events(participant_id, context, limit=MAX_EVENTS_PER_REQUEST)
    if not events:
        raise HTTPException(status_code=404, detail="No events found for participant and context.")
    result = _pipeline(events, goal)
    conv_id = conversation_id_for(participant_id, context)
    repo.save_snapshots(conv_id, result.snapshots)
    repo.save_transition_counts(
        conv_id,
        {
            a.value: {s.value: {sp.value: n for sp, n in row.items()} for s, row in rows.items()}
            for a, rows in result.transitions.counts.items()
        },
    )
    return {
        "snapshots": [s.model_dump(mode="json") for s in result.snapshots],
        "recommendation": result.recommendation.model_dump(mode="json") if result.recommendation else None,
    }


@app.post("/recommend", dependencies=[Depends(require_api_key)])
def recommend_policy(req: IngestRequest, goal: PolicyGoal = PolicyGoal.BUILD_RAPPORT) -> PolicyRecommendation:
    result = _pipeline(req.events, goal)
    if result.recommendation is None:
        raise HTTPException(status_code=400, detail="At least one 'other' message is required.")
    return result.recommendation


@app.get("/profile/{participant_id}", dependencies=[Depends(require_api_key)])
def get_profile(participant_id: str, context: ContextType = ContextType.CASUAL) -> Dict[str, object]:
    events = repo.load_events(participant_id, context, limit=MAX_EVENTS_PER_REQUEST)
    if not events:
        raise HTTPException(status_code=404, detail="Participant profile not found.")
    latest = _pipeline(events, PolicyGoal.MAINTAIN_EQUILIBRIUM).snapshots
    if not latest:
        raise HTTPException(status_code=404, detail="No messages from this participant yet.")
    snap = latest[-1]
    return {
        "participant_id": participant_id,
        "context": context.value,
        "baseline": snap.baseline.model_dump(),
        "short_term": snap.short_term.model_dump(),
        "archetype": snap.archetype.value,
        "archetype_confidence": snap.archetype_confidence,
        "messages_analyzed": len(latest),
    }


@app.delete("/participants/{participant_id}", dependencies=[Depends(require_api_key)])
def delete_participant(participant_id: str) -> Dict[str, bool]:
    """Right-to-erasure: removes the participant and all stored messages and derived state."""
    if not repo.delete_participant(participant_id):
        raise HTTPException(status_code=404, detail="Participant not found.")
    return {"deleted": True}
