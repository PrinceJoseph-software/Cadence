from datetime import datetime, timezone

from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import ARCHETYPE_CENTROIDS, TransitionModel, classify_archetype
from behavior_engine.models.schemas import (
    ActionStrategy,
    Archetype,
    PolicyGoal,
    StateSnapshot,
    StateVector,
    Vector5D,
)


def test_ema_convergence_and_bounds() -> None:
    tracker = StateTracker(alpha_short=0.5, alpha_base=0.05, drift_window=4)
    target = StateVector(valence=0.8, arousal=0.2, engagement=0.9, directness=0.6, trust=0.7)
    for _ in range(40):
        short_s, base_s, anom, drift = tracker.update(target)
        for val in short_s.as_list() + base_s.as_list() + drift.as_list():
            assert -1.0 <= val <= 1.0
    assert abs(short_s.valence - 0.8) < 1e-4
    assert abs(anom.valence) < 0.05


def test_each_centroid_classifies_as_itself() -> None:
    for arch, c in ARCHETYPE_CENTROIDS.items():
        vec = StateVector(valence=c[0], arousal=c[1], engagement=c[2], directness=c[3], trust=c[4])
        assert classify_archetype(vec)[0] == arch


def test_transition_rows_sum_to_one_and_learn() -> None:
    tm = TransitionModel(laplace_lambda=1.0)
    before = tm.transition_probabilities(Archetype.VOLATILE_HIGH_AROUSAL, ActionStrategy.DEESCALATE_ANCHOR)
    for _ in range(8):
        tm.observe(Archetype.VOLATILE_HIGH_AROUSAL, ActionStrategy.DEESCALATE_ANCHOR, Archetype.ANALYTICAL_NEUTRAL)
    after = tm.transition_probabilities(Archetype.VOLATILE_HIGH_AROUSAL, ActionStrategy.DEESCALATE_ANCHOR)
    assert abs(sum(after.values()) - 1.0) < 1e-12
    assert after[Archetype.ANALYTICAL_NEUTRAL] > before[Archetype.ANALYTICAL_NEUTRAL]
    tm.observe(Archetype.RECEPTIVE_WARM, None, Archetype.RECEPTIVE_WARM)
    assert tm.unattributed == 1


def test_policy_is_not_degenerate_and_prefers_deescalation_when_volatile() -> None:
    c = ARCHETYPE_CENTROIDS[Archetype.VOLATILE_HIGH_AROUSAL]
    state = StateVector(valence=c[0], arousal=c[1], engagement=c[2], directness=c[3], trust=c[4])
    arch, _ = classify_archetype(state)
    zero = Vector5D(valence=0, arousal=0, engagement=0, directness=0, trust=0)
    snap = StateSnapshot(
        step_index=1,
        message_id="m1",
        timestamp=datetime.now(timezone.utc),
        observation=state,
        short_term=state,
        baseline=state,
        anomaly=zero,
        anomaly_norm=0.0,
        drift_velocity=StateVector(valence=-0.1, arousal=0.2, engagement=0, directness=0, trust=0),
        archetype=arch,
        archetype_confidence=0.9,
        lsm_score=0.4,
        lsm_categories={},
    )
    rec = PolicyEngine(TransitionModel(1.0)).recommend(snap, PolicyGoal.DE_ESCALATE)
    assert len(set(round(v, 9) for v in rec.action_utilities.values())) > 1
    assert rec.top_action == ActionStrategy.DEESCALATE_ANCHOR
