"""End-to-end pipeline: port of runBehaviorEngine() (lib/behavior-engine/engine.ts)."""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from datetime import timezone
from typing import Dict, List, Optional

from behavior_engine import _constants as C
from behavior_engine.engine.actions import infer_self_action
from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import TransitionModel, archetype_probabilities, classify_archetype
from behavior_engine.extractors.core import (
    FeatureState,
    compute_effort,
    compute_linguistic,
    compute_temporal,
    observe_message,
    timestamp_ms,
    tokenize,
)
from behavior_engine.extractors.semantic import SemanticExtractor, SemanticPlugin
from behavior_engine.models.schemas import (
    ActionStrategy,
    Archetype,
    ContextType,
    MessageEvent,
    PolicyGoal,
    PolicyRecommendation,
    StateSnapshot,
)


@dataclass
class PipelineResult:
    snapshots: List[StateSnapshot]
    recommendation: Optional[PolicyRecommendation]
    transitions: TransitionModel
    warnings: List[str] = field(default_factory=list)


def run_pipeline(
    events: List[MessageEvent],
    goal: PolicyGoal = PolicyGoal.BUILD_RAPPORT,
    context: Optional[ContextType] = None,
    alpha_short: float = C.DEFAULT_HYPERPARAMETERS["alphaShort"],
    alpha_base: float = C.DEFAULT_HYPERPARAMETERS["alphaBase"],
    drift_window: int = C.DEFAULT_HYPERPARAMETERS["driftWindow"],
    laplace_lambda: float = C.DEFAULT_HYPERPARAMETERS["laplaceLambda"],
    weights: Optional[dict] = None,
    reward_overrides: Optional[Dict[Archetype, float]] = None,
    plugin: Optional[SemanticPlugin] = None,
) -> PipelineResult:
    """Runs the full engine over one conversation (optionally filtered to one context)."""
    msgs = [m for m in events if context is None or m.context == context]
    # Stable chronological order (ties keep input order), timestamps as UTC epoch ms.
    indexed = sorted(
        ((m, i, timestamp_ms(m)) for i, m in enumerate(msgs)), key=lambda x: (x[2], x[1])
    )

    tracker = StateTracker(alpha_short, alpha_base, drift_window, weights)
    semantic = SemanticExtractor(plugin=plugin, weights=weights)
    transitions = TransitionModel(laplace_lambda)
    state = FeatureState()
    snapshots: List[StateSnapshot] = []
    pending: Optional[ActionStrategy] = None
    prev_arch: Optional[Archetype] = None

    for msg, _, ts in indexed:
        tokens = tokenize(msg.text)
        if msg.sender_role == "self":
            pending = infer_self_action(msg, prev_arch, tokens)
            observe_message(state, msg, ts, tokens)
            continue

        tm = compute_temporal(state, msg, ts)
        lm = compute_linguistic(state, tokens)
        em = compute_effort(state, msg, tokens)
        sm = semantic.extract(msg, lm, tm, tokens)
        observe_message(state, msg, ts, tokens)

        obs = tracker.build_observation(tm, em, sm)
        short_s, base_s, anom, drift = tracker.update(obs)
        arch, conf = classify_archetype(short_s)
        probs = archetype_probabilities(short_s)

        if prev_arch is not None:
            transitions.observe(prev_arch, pending, arch)

        snapshots.append(
            StateSnapshot(
                step_index=len(snapshots) + 1,
                message_id=msg.id,
                timestamp=msg.timestamp if msg.timestamp.tzinfo else msg.timestamp.replace(tzinfo=timezone.utc),
                observation=obs,
                short_term=short_s,
                baseline=base_s,
                anomaly=anom,
                anomaly_norm=math.sqrt(sum(x * x for x in anom.as_list())),
                drift_velocity=drift,
                archetype=arch,
                archetype_confidence=conf,
                archetype_probabilities={a.value: p for a, p in probs.items()},
                emotion_mix=sm.emotion_mix or {},
                salient_emotion=sm.salient_emotion,
                preceding_self_action=pending,
                lsm_score=lm.lsm_score,
                lsm_categories=lm.lsm_by_category,
                delta_seconds=tm.delta_seconds,
                latency_z_score=tm.latency_z_score,
                token_asymmetry=em.token_asymmetry,
            )
        )
        prev_arch = arch
        pending = None

    rec = (
        PolicyEngine(transitions).recommend(snapshots[-1], goal, reward_overrides) if snapshots else None
    )
    return PipelineResult(snapshots=snapshots, recommendation=rec, transitions=transitions)
