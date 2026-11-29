import type { RepoFile } from './types';

export const INTERFACES_TESTS_FILES: RepoFile[] = [
  {
    path: 'src/behavior_engine/interfaces/__init__.py',
    language: 'python',
    summary: 'Interfaces package exports (FastAPI + Rich CLI).',
    content: `"""User-facing REST/WebSocket API and Rich terminal dashboard interfaces."""
`,
  },
  {
    path: 'src/behavior_engine/interfaces/api.py',
    language: 'python',
    summary: 'FastAPI REST + WebSocket endpoints (/ingest, /analyze/{participant_id}, /recommend, /profile).',
    content: `from __future__ import annotations

from typing import Dict, List

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from behavior_engine.config import EngineSettings
from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import TransitionModel, classify_archetype
from behavior_engine.extractors.effort import EffortExtractor
from behavior_engine.extractors.linguistic import LinguisticExtractor
from behavior_engine.extractors.semantic import SemanticExtractor
from behavior_engine.extractors.temporal import TemporalExtractor
from behavior_engine.models.schemas import (
    ActionStrategy,
    ContextType,
    MessageEvent,
    PolicyGoal,
    PolicyRecommendation,
    StateSnapshot,
)
from behavior_engine.storage.repository import BehaviorRepository

settings = EngineSettings()
app = FastAPI(title="BehaviorEngine API", version="0.1.0")
repo = BehaviorRepository(settings.database_url)
_MEMORY_EVENTS: Dict[str, List[MessageEvent]] = {}


class IngestRequest(BaseModel):
    events: List[MessageEvent]


def _run_pipeline(events: List[MessageEvent], goal: PolicyGoal) -> tuple[List[StateSnapshot], PolicyRecommendation | None]:
    ordered = sorted(events, key=lambda m: m.timestamp)
    t_ext, l_ext, e_ext, s_ext = TemporalExtractor(), LinguisticExtractor(), EffortExtractor(), SemanticExtractor()
    tracker = StateTracker(settings.alpha_short, settings.alpha_base, settings.drift_window)
    transitions = TransitionModel(settings.laplace_lambda)
    snapshots: List[StateSnapshot] = []
    prev_arch = None

    for idx, msg in enumerate(ordered):
        if msg.sender_role == "self":
            continue
        hist = ordered[:idx]
        tm = t_ext.extract(msg, hist)
        lm = l_ext.extract(msg, hist)
        em = e_ext.extract(msg, hist)
        sm = s_ext.extract(msg, lm, tm)
        obs = tracker.build_observation(tm, em, sm)
        short_s, base_s, anom, drift = tracker.update(obs)
        arch, conf = classify_archetype(short_s)
        if prev_arch is not None:
            transitions.observe(prev_arch, ActionStrategy.MIRROR_PACE, arch)
        prev_arch = arch
        anom_norm = sum(x * x for x in anom.as_list()) ** 0.5
        snapshots.append(
            StateSnapshot(
                step_index=len(snapshots) + 1,
                message_id=msg.id,
                timestamp=msg.timestamp,
                observation=obs,
                short_term=short_s,
                baseline=base_s,
                anomaly=anom,
                anomaly_norm=anom_norm,
                drift_velocity=drift,
                archetype=arch,
                archetype_confidence=conf,
                lsm_score=lm.lsm_score,
                lsm_categories=lm.lsm_by_category,
                delta_seconds=tm.delta_seconds,
                latency_z_score=tm.latency_z_score,
                token_asymmetry=em.token_asymmetry,
            )
        )

    rec = PolicyEngine(transitions).recommend(snapshots[-1], goal) if snapshots else None
    return snapshots, rec


@app.post("/ingest")
def ingest_messages(req: IngestRequest) -> Dict[str, int]:
    for ev in req.events:
        key = f"{ev.participant_id}:{ev.context.value}"
        conv_id = repo.ensure_conversation(ev.participant_id, ev.sender_name, ev.context)
        _MEMORY_EVENTS.setdefault(key, []).append(ev)
        repo.save_messages(conv_id, [ev])
    return {"ingested": len(req.events)}


@app.get("/analyze/{participant_id}")
def analyze_participant(
    participant_id: str,
    context: ContextType = ContextType.CASUAL,
    goal: PolicyGoal = PolicyGoal.BUILD_RAPPORT,
) -> Dict[str, object]:
    events = _MEMORY_EVENTS.get(f"{participant_id}:{context.value}", [])
    if not events:
        raise HTTPException(status_code=404, detail="No events found for participant and context.")
    snapshots, rec = _run_pipeline(events, goal)
    return {"snapshots": [s.model_dump() for s in snapshots], "recommendation": rec.model_dump() if rec else None}


@app.post("/recommend")
def recommend_policy(req: IngestRequest, goal: PolicyGoal = PolicyGoal.BUILD_RAPPORT) -> PolicyRecommendation:
    snapshots, rec = _run_pipeline(req.events, goal)
    if rec is None:
        raise HTTPException(status_code=400, detail="At least one 'other' message is required.")
    return rec


@app.get("/profile/{participant_id}")
def get_profile(participant_id: str, context: ContextType = ContextType.CASUAL) -> Dict[str, object]:
    events = _MEMORY_EVENTS.get(f"{participant_id}:{context.value}", [])
    if not events:
        raise HTTPException(status_code=404, detail="Participant profile not found.")
    snapshots, _ = _run_pipeline(events, PolicyGoal.MAINTAIN_EQUILIBRIUM)
    latest = snapshots[-1]
    return {
        "participant_id": participant_id,
        "context": context.value,
        "baseline": latest.baseline.model_dump(),
        "short_term": latest.short_term.model_dump(),
        "archetype": latest.archetype.value,
    }
`,
  },
  {
    path: 'src/behavior_engine/interfaces/cli.py',
    language: 'python',
    summary: 'Rich terminal dashboard and WhatsApp log / live-conversation analyzer.',
    content: `from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List

from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from behavior_engine.config import EngineSettings
from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import TransitionModel, classify_archetype
from behavior_engine.extractors.effort import EffortExtractor
from behavior_engine.extractors.linguistic import LinguisticExtractor
from behavior_engine.extractors.semantic import SemanticExtractor
from behavior_engine.extractors.temporal import TemporalExtractor
from behavior_engine.ingestion.whatsapp import WhatsAppParser
from behavior_engine.models.schemas import ActionStrategy, ContextType, MessageEvent, PolicyGoal, StateSnapshot

console = Console()


def _demo_messages() -> List[MessageEvent]:
    t0 = datetime(2026, 11, 28, 9, 0, tzinfo=timezone.utc)
    raw = [
        ("other", "Elena", 0, "Morning! The API schema looks super clean and ready for Friday."),
        ("self", "You", 5, "Great! Are we still holding webhooks out of this sprint?"),
        ("other", "Elena", 9, "Yes, keeping it focused on core stability."),
        ("self", "You", 180, "Heads up—I bundled the webhook adapter into the same PR."),
        ("other", "Elena", 215, "Wait, I guess I thought we agreed not to touch webhooks? That kind of complicates QA."),
        ("other", "Elena", 222, "Honestly this is really frustrating!! We locked scope and now QA is blocked!"),
    ]
    return [
        MessageEvent(
            id=f"demo_{i}",
            participant_id="elena",
            sender_role=role,  # type: ignore[arg-type]
            sender_name=name,
            timestamp=t0 + timedelta(minutes=mins),
            text=txt,
            context=ContextType.WORK,
        )
        for i, (role, name, mins, txt) in enumerate(raw)
    ]


def analyze_and_render(events: List[MessageEvent], goal: PolicyGoal) -> None:
    settings = EngineSettings()
    t_ext, l_ext, e_ext, s_ext = TemporalExtractor(), LinguisticExtractor(), EffortExtractor(), SemanticExtractor()
    tracker = StateTracker(settings.alpha_short, settings.alpha_base, settings.drift_window)
    transitions = TransitionModel(settings.laplace_lambda)
    snapshots: List[StateSnapshot] = []
    prev_arch = None

    for idx, msg in enumerate(events):
        if msg.sender_role == "self":
            continue
        hist = events[:idx]
        tm = t_ext.extract(msg, hist)
        lm = l_ext.extract(msg, hist)
        em = e_ext.extract(msg, hist)
        sm = s_ext.extract(msg, lm, tm)
        obs = tracker.build_observation(tm, em, sm)
        short_s, base_s, anom, drift = tracker.update(obs)
        arch, conf = classify_archetype(short_s)
        if prev_arch is not None:
            transitions.observe(prev_arch, ActionStrategy.MIRROR_PACE, arch)
        prev_arch = arch
        snapshots.append(
            StateSnapshot(
                step_index=len(snapshots) + 1,
                message_id=msg.id,
                timestamp=msg.timestamp,
                observation=obs,
                short_term=short_s,
                baseline=base_s,
                anomaly=anom,
                anomaly_norm=sum(x * x for x in anom.as_list()) ** 0.5,
                drift_velocity=drift,
                archetype=arch,
                archetype_confidence=conf,
                lsm_score=lm.lsm_score,
                lsm_categories=lm.lsm_by_category,
                delta_seconds=tm.delta_seconds,
                latency_z_score=tm.latency_z_score,
                token_asymmetry=em.token_asymmetry,
            )
        )

    if not snapshots:
        console.print("[red]No participant messages found to analyze.[/red]")
        return

    latest = snapshots[-1]
    rec = PolicyEngine(transitions).recommend(latest, goal)

    table = Table(title="BehaviorEngine 5D State Telemetry (Baseline vs. Short-Term)")
    table.add_column("Dimension")
    table.add_column("Baseline S_base", justify="right")
    table.add_column("Short-Term S_short", justify="right")
    table.add_column("Anomaly Delta", justify="right")
    table.add_column("Drift dS/dt", justify="right")

    for dim in ("valence", "arousal", "engagement", "directness", "trust"):
        b = getattr(latest.baseline, dim)
        s = getattr(latest.short_term, dim)
        d = getattr(latest.anomaly, dim)
        v = getattr(latest.drift_velocity, dim)
        table.add_row(dim.capitalize(), f"{b:+.3f}", f"{s:+.3f}", f"{d:+.3f}", f"{v:+.3f}")

    console.print(table)
    console.print(
        Panel(
            f"[bold]Archetype:[/bold] {rec.current_archetype.value} ({latest.archetype_confidence:.0%})\\n"
            f"[bold]Recommended Strategy:[/bold] {rec.top_action.value} (Q={rec.expected_utility:+.3f}, conf={rec.confidence:.0%})\\n"
            f"[bold]Word Count Target:[/bold] {rec.rules.word_count_range[0]}–{rec.rules.word_count_range[1]} words | Question: {rec.rules.ask_question}\\n"
            f"[bold]Diagnostic:[/bold] {rec.diagnostic_summary}",
            title="Reaction Policy Recommendation",
        )
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="BehaviorEngine CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("demo", help="Run built-in behavioral escalation demo")
    wa = sub.add_parser("analyze-whatsapp", help="Analyze a WhatsApp .txt export")
    wa.add_argument("path", type=Path)
    wa.add_argument("--self-name", required=True)
    wa.add_argument("--context", default="casual", choices=[c.value for c in ContextType])
    wa.add_argument("--goal", default="build_rapport", choices=[g.value for g in PolicyGoal])

    args = parser.parse_args()
    if args.cmd == "demo":
        analyze_and_render(_demo_messages(), PolicyGoal.DE_ESCALATE)
    elif args.cmd == "analyze-whatsapp":
        raw = args.path.read_text(encoding="utf-8")
        events = WhatsAppParser().parse(raw, "participant", args.self_name, ContextType(args.context))
        analyze_and_render(events, PolicyGoal(args.goal))


if __name__ == "__main__":
    main()
`,
  },
  {
    path: 'tests/test_extractors.py',
    language: 'python',
    summary: 'Unit tests verifying LSM symmetry, hedging penalty, and temporal z-score bounds.',
    content: `from datetime import datetime, timedelta, timezone

from behavior_engine.extractors.linguistic import LinguisticExtractor
from behavior_engine.extractors.temporal import TemporalExtractor
from behavior_engine.models.schemas import ContextType, MessageEvent


def _msg(idx: int, role: str, mins: int, text: str) -> MessageEvent:
    return MessageEvent(
        id=f"m{idx}",
        participant_id="u1",
        sender_role=role,  # type: ignore[arg-type]
        sender_name="User" if role == "self" else "Partner",
        timestamp=datetime(2026, 11, 28, 12, 0, tzinfo=timezone.utc) + timedelta(minutes=mins),
        text=text,
        context=ContextType.CASUAL,
    )


def test_lsm_symmetry_bounds() -> None:
    ext = LinguisticExtractor()
    m1 = _msg(1, "self", 0, "I think we should go to the park because it is warm.")
    m2 = _msg(2, "other", 3, "I think we should go to the park because it is warm.")
    res = ext.extract(m2, [m1])
    assert 0.99 <= res.lsm_score <= 1.0


def test_hedging_detection() -> None:
    ext = LinguisticExtractor()
    hedged = _msg(1, "other", 0, "Maybe I guess it is kind of sort of probably fine.")
    res = ext.extract(hedged, [])
    assert res.hedging_ratio > 0.25


def test_temporal_latency_z_score() -> None:
    ext = TemporalExtractor()
    history = [
        _msg(1, "self", 0, "hi"),
        _msg(2, "other", 2, "hey"),
        _msg(3, "self", 5, "how goes"),
        _msg(4, "other", 7, "good"),
        _msg(5, "self", 10, "free later?"),
    ]
    late = _msg(6, "other", 310, "sorry just saw this")
    tm = ext.extract(late, history)
    assert tm.delta_seconds == 300 * 60.0
    assert tm.latency_z_score > 1.0
`,
  },
  {
    path: 'tests/test_math_engine.py',
    language: 'python',
    summary: 'Unit tests verifying 5D vector bounds [-1, 1], EMA convergence, and Markov policy selection.',
    content: `from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import TransitionModel, classify_archetype
from behavior_engine.models.schemas import ActionStrategy, Archetype, PolicyGoal, StateSnapshot, StateVector
from datetime import datetime, timezone


def test_ema_convergence_and_bounds() -> None:
    tracker = StateTracker(alpha_short=0.35, alpha_base=0.05, drift_window=4)
    target = StateVector(valence=0.8, arousal=0.2, engagement=0.9, directness=0.6, trust=0.7)
    for _ in range(40):
        short_s, base_s, anom, drift = tracker.update(target)
        for val in short_s.as_list() + base_s.as_list() + drift.as_list():
            assert -1.0 <= val <= 1.0
    assert abs(short_s.valence - 0.8) < 1e-4
    assert abs(anom.valence) < 0.05


def test_laplace_transition_and_policy_selection() -> None:
    tm = TransitionModel(laplace_lambda=1.0)
    for _ in range(8):
        tm.observe(Archetype.VOLATILE_HIGH_AROUSAL, ActionStrategy.DEESCALATE_ANCHOR, Archetype.ANALYTICAL_NEUTRAL)
    probs = tm.transition_probabilities(Archetype.VOLATILE_HIGH_AROUSAL, ActionStrategy.DEESCALATE_ANCHOR)
    assert abs(sum(probs.values()) - 1.0) < 1e-6
    assert probs[Archetype.ANALYTICAL_NEUTRAL] > probs[Archetype.VOLATILE_HIGH_AROUSAL]

    state = StateVector(valence=-0.8, arousal=0.9, engagement=0.4, directness=0.5, trust=-0.7)
    arch, _ = classify_archetype(state)
    snap = StateSnapshot(
        step_index=1,
        message_id="m1",
        timestamp=datetime.now(timezone.utc),
        observation=state,
        short_term=state,
        baseline=state,
        anomaly=StateVector(valence=0, arousal=0, engagement=0, directness=0, trust=0),
        anomaly_norm=0.0,
        drift_velocity=StateVector(valence=-0.1, arousal=0.2, engagement=0, directness=0, trust=0),
        archetype=arch,
        archetype_confidence=0.9,
        lsm_score=0.4,
        lsm_categories={},
    )
    rec = PolicyEngine(tm).recommend(snap, PolicyGoal.DE_ESCALATE)
    assert rec.top_action == ActionStrategy.DEESCALATE_ANCHOR
`,
  },
  {
    path: 'tests/test_ingestion.py',
    language: 'python',
    summary: 'Unit tests verifying WhatsApp multi-line parsing and JSON chat ingestion.',
    content: `from behavior_engine.ingestion.json_chat import JsonChatParser
from behavior_engine.ingestion.whatsapp import WhatsAppParser
from behavior_engine.models.schemas import ContextType


def test_whatsapp_multiline_parsing() -> None:
    sample = """[11/28/26, 9:00:00 AM] Elena: Morning!
Still reviewing the schema.
[11/28/26, 9:05:00 AM] Alex: Sounds good!"""
    events = WhatsAppParser().parse(sample, "elena", self_name="Alex", context=ContextType.WORK)
    assert len(events) == 2
    assert events[0].sender_role == "other"
    assert "Still reviewing" in events[0].text
    assert events[1].sender_role == "self"


def test_json_chat_parsing() -> None:
    payload = '[{"from": "Alex", "text": "Hey there", "date": "2026-11-28T10:00:00Z"}, {"from": "Sam", "text": "Hi!", "date": "2026-11-28T10:02:00Z"}]'
    events = JsonChatParser().parse(payload, "sam", self_name="Alex", context=ContextType.CASUAL)
    assert len(events) == 2
    assert events[0].sender_role == "self"
    assert events[1].sender_role == "other"
`,
  },
];
