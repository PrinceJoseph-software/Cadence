import type { RepoFile } from './types';

export const ENGINE_CORE_FILES: RepoFile[] = [
  {
    path: 'src/behavior_engine/engine/__init__.py',
    language: 'python',
    summary: 'Engine mathematical core exports.',
    content: `from behavior_engine.engine.policy import PolicyEngine
from behavior_engine.engine.profiler import BehavioralProfiler
from behavior_engine.engine.state import StateTracker
from behavior_engine.engine.transitions import TransitionModel

__all__ = ["BehavioralProfiler", "PolicyEngine", "StateTracker", "TransitionModel"]
`,
  },
  {
    path: 'src/behavior_engine/engine/state.py',
    language: 'python',
    summary: '5D State Vector synthesis, [-1, 1] normalization, dual-EMA smoothing, and Behavioral Drift (dS/dt).',
    content: `from __future__ import annotations

import math
from typing import List, Optional

import numpy as np

from behavior_engine.extractors.effort import EffortMetrics
from behavior_engine.extractors.linguistic import LinguisticMetrics
from behavior_engine.extractors.semantic import SemanticMetrics
from behavior_engine.extractors.temporal import TemporalMetrics
from behavior_engine.models.schemas import StateVector


class StateTracker:
    """Computes instantaneous O_t, dual-EMA states S^short / S^base, and drift velocity dS/dt."""

    def __init__(
        self,
        alpha_short: float = 0.35,
        alpha_base: float = 0.05,
        drift_window: int = 4,
    ) -> None:
        self.alpha_short = alpha_short
        self.alpha_base = alpha_base
        self.drift_window = max(2, drift_window)
        self._short_history: List[np.ndarray] = []
        self._prev_short: Optional[np.ndarray] = None
        self._prev_base: Optional[np.ndarray] = None

    @staticmethod
    def build_observation(
        temporal: TemporalMetrics,
        effort: EffortMetrics,
        semantic: SemanticMetrics,
    ) -> StateVector:
        effort_val = float(
            np.clip(
                0.50 * math.tanh((effort.token_asymmetry - 1.0) * 1.4)
                + 0.25 * effort.question_reciprocity
                + 0.25 * float(np.clip(-temporal.latency_z_score / 2.2, -1.0, 1.0)),
                -1.0,
                1.0,
            )
        )
        return StateVector(
            valence=float(np.clip(semantic.valence_raw, -1.0, 1.0)),
            arousal=float(np.clip(semantic.arousal_raw, -1.0, 1.0)),
            engagement=effort_val,
            directness=float(np.clip(semantic.directness_raw, -1.0, 1.0)),
            trust=float(np.clip(semantic.trust_raw, -1.0, 1.0)),
        )

    @staticmethod
    def _from_array(arr: np.ndarray) -> StateVector:
        clipped = np.clip(arr, -1.0, 1.0)
        return StateVector(
            valence=float(clipped[0]),
            arousal=float(clipped[1]),
            engagement=float(clipped[2]),
            directness=float(clipped[3]),
            trust=float(clipped[4]),
        )

    def update(self, obs: StateVector) -> tuple[StateVector, StateVector, StateVector, StateVector]:
        o_vec = np.array(obs.as_list(), dtype=float)
        if self._prev_short is None or self._prev_base is None:
            s_short = o_vec.copy()
            s_base = o_vec.copy()
        else:
            s_short = self.alpha_short * o_vec + (1.0 - self.alpha_short) * self._prev_short
            s_base = self.alpha_base * o_vec + (1.0 - self.alpha_base) * self._prev_base

        self._prev_short = s_short
        self._prev_base = s_base
        self._short_history.append(s_short)

        anomaly = s_short - s_base
        drift = self._compute_drift_velocity()

        return (
            self._from_array(s_short),
            self._from_array(s_base),
            self._from_array(anomaly),
            self._from_array(drift),
        )

    def _compute_drift_velocity(self) -> np.ndarray:
        n = min(len(self._short_history), self.drift_window)
        if n < 2:
            return np.zeros(5, dtype=float)
        y = np.stack(self._short_history[-n:], axis=0)
        x = np.arange(n, dtype=float)
        x_centered = x - np.mean(x)
        denom = float(np.sum(x_centered ** 2))
        if denom == 0.0:
            return np.zeros(5, dtype=float)
        y_centered = y - np.mean(y, axis=0)
        slopes = np.sum(x_centered[:, None] * y_centered, axis=0) / denom
        return np.clip(slopes, -1.0, 1.0)
`,
  },
  {
    path: 'src/behavior_engine/engine/transitions.py',
    language: 'python',
    summary: 'Cosine-similarity archetype discretization and Laplace-smoothed Bayesian Markov transition matrix P(s\' | s, a).',
    content: `from __future__ import annotations

from typing import Dict

import numpy as np

from behavior_engine.models.schemas import ActionStrategy, Archetype, StateVector

ARCHETYPE_CENTROIDS: Dict[Archetype, np.ndarray] = {
    Archetype.RECEPTIVE_WARM: np.array([0.75, 0.25, 0.70, 0.45, 0.80]),
    Archetype.ANALYTICAL_NEUTRAL: np.array([0.10, -0.25, 0.45, 0.75, 0.25]),
    Archetype.GUARDED_DEFENSIVE: np.array([-0.45, 0.20, -0.20, -0.45, -0.55]),
    Archetype.WITHDRAWN_LOW_BANDWIDTH: np.array([-0.35, -0.75, -0.80, -0.35, -0.35]),
    Archetype.VOLATILE_HIGH_AROUSAL: np.array([-0.75, 0.85, 0.40, 0.55, -0.70]),
}

ARCHETYPES = list(Archetype)


def classify_archetype(state: StateVector) -> tuple[Archetype, float]:
    vec = np.array(state.as_list(), dtype=float)
    norm_v = float(np.linalg.norm(vec))
    sims: Dict[Archetype, float] = {}
    for arch, centroid in ARCHETYPE_CENTROIDS.items():
        denom = max(1e-8, norm_v * float(np.linalg.norm(centroid)))
        sims[arch] = float(np.dot(vec, centroid) / denom) if norm_v > 1e-6 else 0.0

    best = max(sims, key=lambda k: sims[k])
    best_sim = sims[best]
    exps = {k: float(np.exp((v - best_sim) * 4.0)) for k, v in sims.items()}
    conf = exps[best] / sum(exps.values())
    return best, conf


class TransitionModel:
    """Maintains N(s, a, s') empirical counts and computes Laplace-smoothed P(s' | s, a)."""

    def __init__(self, laplace_lambda: float = 1.0) -> None:
        self.laplace_lambda = max(0.05, laplace_lambda)
        self.counts: Dict[ActionStrategy, Dict[Archetype, Dict[Archetype, int]]] = {
            act: {s: {sp: 0 for sp in ARCHETYPES} for s in ARCHETYPES}
            for act in ActionStrategy
        }

    def observe(self, state_from: Archetype, action: ActionStrategy, state_to: Archetype) -> None:
        self.counts[action][state_from][state_to] += 1

    def transition_probabilities(
        self, state_from: Archetype, action: ActionStrategy
    ) -> Dict[Archetype, float]:
        row = self.counts[action][state_from]
        smoothed = {sp: row[sp] + self.laplace_lambda for sp in ARCHETYPES}
        total = sum(smoothed.values())
        return {sp: val / total for sp, val in smoothed.items()}
`,
  },
  {
    path: 'src/behavior_engine/engine/profiler.py',
    language: 'python',
    summary: 'Long-term baseline personality vs. short-term mood anomaly and shift detector.',
    content: `from __future__ import annotations

from typing import List

from behavior_engine.models.schemas import StateSnapshot


class BehavioralProfiler:
    """Detects statistically meaningful deviations between short-term mood and long-term baseline."""

    def detect_shifts(self, snapshot: StateSnapshot) -> List[str]:
        alerts: List[str] = []
        if snapshot.anomaly_norm > 0.45:
            alerts.append(
                f"Mood anomaly norm={snapshot.anomaly_norm:.2f} exceeds 0.45 baseline threshold."
            )
        dv = snapshot.drift_velocity
        if dv.valence < -0.08 and dv.arousal > 0.08:
            alerts.append(
                f"Escalation trajectory: dv/dt={dv.valence:.2f}, da/dt=+{dv.arousal:.2f}."
            )
        elif dv.engagement < -0.08:
            alerts.append(
                f"Withdrawal drift: de/dt={dv.engagement:.2f} over recent sliding window."
            )
        if snapshot.latency_z_score > 1.1:
            alerts.append(f"Latency spike: z=+{snapshot.latency_z_score:.2f} sigma.")
        if snapshot.token_asymmetry < 0.55:
            alerts.append(f"Effort contraction: {snapshot.token_asymmetry:.2f}x rolling baseline.")
        return alerts
`,
  },
  {
    path: 'src/behavior_engine/engine/policy.py',
    language: 'python',
    summary: 'Action Policy pi(S_t) optimizer computing expected utility Q(s, a) and tactical response rules.',
    content: `from __future__ import annotations

from typing import Dict, List

import numpy as np

from behavior_engine.engine.profiler import BehavioralProfiler
from behavior_engine.engine.transitions import ARCHETYPES, TransitionModel
from behavior_engine.models.schemas import (
    ActionStrategy,
    Archetype,
    BehavioralRules,
    PolicyGoal,
    PolicyRecommendation,
    StateSnapshot,
)

REWARD_VECTORS: Dict[PolicyGoal, Dict[Archetype, float]] = {
    PolicyGoal.BUILD_RAPPORT: {
        Archetype.RECEPTIVE_WARM: 1.0,
        Archetype.ANALYTICAL_NEUTRAL: 0.45,
        Archetype.GUARDED_DEFENSIVE: -0.45,
        Archetype.WITHDRAWN_LOW_BANDWIDTH: -0.70,
        Archetype.VOLATILE_HIGH_AROUSAL: -1.0,
    },
    PolicyGoal.DE_ESCALATE: {
        Archetype.RECEPTIVE_WARM: 0.75,
        Archetype.ANALYTICAL_NEUTRAL: 0.90,
        Archetype.GUARDED_DEFENSIVE: -0.25,
        Archetype.WITHDRAWN_LOW_BANDWIDTH: -0.35,
        Archetype.VOLATILE_HIGH_AROUSAL: -1.0,
    },
    PolicyGoal.EXTRACT_CLARITY: {
        Archetype.RECEPTIVE_WARM: 0.65,
        Archetype.ANALYTICAL_NEUTRAL: 1.0,
        Archetype.GUARDED_DEFENSIVE: -0.50,
        Archetype.WITHDRAWN_LOW_BANDWIDTH: -0.75,
        Archetype.VOLATILE_HIGH_AROUSAL: -0.80,
    },
    PolicyGoal.MAINTAIN_EQUILIBRIUM: {
        Archetype.RECEPTIVE_WARM: 0.80,
        Archetype.ANALYTICAL_NEUTRAL: 0.80,
        Archetype.GUARDED_DEFENSIVE: -0.30,
        Archetype.WITHDRAWN_LOW_BANDWIDTH: -0.60,
        Archetype.VOLATILE_HIGH_AROUSAL: -0.90,
    },
}

_RULES_LIBRARY: Dict[ActionStrategy, BehavioralRules] = {
    ActionStrategy.VALIDATE_EMPATHIZE: BehavioralRules(
        word_count_range=(22, 48),
        ask_question="yes_open",
        tone_calibration="Warm, grounded, slower cadence; acknowledge feeling before facts.",
        avoid=["Defending intent prematurely", "Multi-part interrogations", "Dismissive minimizers"],
        example_framing="I hear why that felt frustrating—thanks for flagging it directly. What felt most off?",
    ),
    ActionStrategy.DEESCALATE_ANCHOR: BehavioralRules(
        word_count_range=(15, 34),
        ask_question="yes_binary",
        tone_calibration="Low-arousal, non-defensive, steady, anchored on shared outcome.",
        avoid=["Exclamation marks or ALL CAPS", "Historical blame", "Walls of text >60 words"],
        example_framing="You are right this timeline is tight. Let us align on the top blocker—scope or handoff?",
    ),
    ActionStrategy.DIRECT_CLARIFY: BehavioralRules(
        word_count_range=(14, 32),
        ask_question="yes_binary",
        tone_calibration="Crisp, objective, zero hedging, respectful of bandwidth.",
        avoid=["Hedging stacks (maybe/kind of)", "Over-apologizing", "Bundling multiple questions"],
        example_framing="To unblock before 3 PM: should we ship option A as-is, or hold for revision?",
    ),
    ActionStrategy.STRATEGIC_SPACE: BehavioralRules(
        word_count_range=(8, 22),
        ask_question="no_statement",
        tone_calibration="Breezy, zero-demand, calm, non-chasing.",
        avoid=["Double-texting nudges", "Passive-aggressive one-word replies", "Demanding immediate timelines"],
        example_framing="No rush at all—take the space you need and ping me whenever your week opens up.",
    ),
    ActionStrategy.MIRROR_PACE: BehavioralRules(
        word_count_range=(18, 42),
        ask_question="yes_open",
        tone_calibration="Match sentence length, inclusive pronouns ('we'), and conversational energy.",
        avoid=["Abruptly dropping to one-word replies", "3x token asymmetry", "Topic hijacking"],
        example_framing="That tracks with what I noticed too. How are you thinking about the next step?",
    ),
    ActionStrategy.PLAYFUL_REFRAME: BehavioralRules(
        word_count_range=(10, 26),
        ask_question="yes_open",
        tone_calibration="Gentle warmth and low-stakes levity.",
        avoid=["Sarcasm when trust is negative", "Heavy meta-analysis", "Forced jokes"],
        example_framing="Fair enough—looks like we survived Monday unscathed. Coffee tomorrow?",
    ),
}


class PolicyEngine:
    def __init__(self, transitions: TransitionModel) -> None:
        self.transitions = transitions
        self.profiler = BehavioralProfiler()

    def recommend(self, snapshot: StateSnapshot, goal: PolicyGoal) -> PolicyRecommendation:
        rewards = REWARD_VECTORS[goal]
        s = snapshot.archetype
        utilities: Dict[ActionStrategy, float] = {}

        for act in ActionStrategy:
            probs = self.transitions.transition_probabilities(s, act)
            q_val = sum(probs[sp] * rewards[sp] for sp in ARCHETYPES)
            if act == ActionStrategy.STRATEGIC_SPACE and snapshot.latency_z_score > 1.0 and s == Archetype.WITHDRAWN_LOW_BANDWIDTH:
                q_val += 0.14
            if act == ActionStrategy.DEESCALATE_ANCHOR and snapshot.drift_velocity.arousal > 0.08 and snapshot.short_term.valence < -0.2:
                q_val += 0.14
            utilities[act] = q_val

        best_act = max(utilities, key=lambda k: utilities[k])
        max_q = utilities[best_act]
        exps = {k: float(np.exp((v - max_q) * 5.0)) for k, v in utilities.items()}
        conf = exps[best_act] / sum(exps.values())

        alerts = self.profiler.detect_shifts(snapshot)
        summary = (
            f"State={s.value} (v={snapshot.short_term.valence:.2f}, a={snapshot.short_term.arousal:.2f}, "
            f"e={snapshot.short_term.engagement:.2f}, d={snapshot.short_term.directness:.2f}, "
            f"tau={snapshot.short_term.trust:.2f}), LSM={snapshot.lsm_score:.2f}. "
            f"Optimal action={best_act.value} for goal={goal.value}."
        )

        return PolicyRecommendation(
            goal=goal,
            current_archetype=s,
            top_action=best_act,
            confidence=conf,
            expected_utility=max_q,
            action_utilities=utilities,
            rules=_RULES_LIBRARY[best_act],
            diagnostic_summary=summary,
            shift_alerts=alerts,
        )
`,
  },
];
