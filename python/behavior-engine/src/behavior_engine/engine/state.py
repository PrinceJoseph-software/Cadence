from __future__ import annotations

import math
from typing import List, Optional, Tuple

from behavior_engine import _constants as C
from behavior_engine.extractors.core import EffortMetrics, TemporalMetrics, clamp
from behavior_engine.extractors.semantic import SemanticMetrics
from behavior_engine.models.schemas import StateVector, Vector5D

Vec = List[float]


class StateTracker:
    """Instantaneous O_t, dual-EMA states S_short / S_base, anomaly and OLS drift (per turn)."""

    def __init__(
        self,
        alpha_short: float = C.DEFAULT_HYPERPARAMETERS["alphaShort"],
        alpha_base: float = C.DEFAULT_HYPERPARAMETERS["alphaBase"],
        drift_window: int = C.DEFAULT_HYPERPARAMETERS["driftWindow"],
        weights: Optional[dict] = None,
    ) -> None:
        if not (0.0 < alpha_short <= 1.0 and 0.0 < alpha_base <= 1.0):
            raise ValueError("EMA rates must lie in (0, 1].")
        self.alpha_short = alpha_short
        self.alpha_base = alpha_base
        self.drift_window = max(2, int(drift_window))
        self.w = {**C.DEFAULT_FORMULA_WEIGHTS, **(weights or {})}
        self._short_history: List[Vec] = []
        self._prev_short: Optional[Vec] = None
        self._prev_base: Optional[Vec] = None

    def build_observation(
        self, temporal: TemporalMetrics, effort: EffortMetrics, semantic: SemanticMetrics
    ) -> StateVector:
        w = self.w
        w_sum = max(0.01, w["engagementEffortWeight"] + w["engagementQuestionWeight"] + w["engagementLatencyWeight"])
        engagement = clamp(
            (
                w["engagementEffortWeight"] * math.tanh((effort.token_asymmetry - 1) * 1.4)
                + w["engagementQuestionWeight"] * effort.question_reciprocity
                + w["engagementLatencyWeight"] * clamp(-temporal.latency_z_score / 2.2, -1.0, 1.0)
            )
            / w_sum,
            -1.0,
            1.0,
        )
        return StateVector(
            valence=semantic.valence_raw,
            arousal=semantic.arousal_raw,
            engagement=engagement,
            directness=semantic.directness_raw,
            trust=semantic.trust_raw,
        )

    def update(self, obs: StateVector) -> Tuple[StateVector, StateVector, Vector5D, StateVector]:
        o = obs.as_list()
        a_s, a_b = self.alpha_short, self.alpha_base
        if self._prev_short is None or self._prev_base is None:
            s_short = list(o)
            s_base = list(o)
        else:
            s_short = [a_s * o[i] + (1 - a_s) * self._prev_short[i] for i in range(5)]
            s_base = [a_b * o[i] + (1 - a_b) * self._prev_base[i] for i in range(5)]
        self._prev_short, self._prev_base = s_short, s_base
        self._short_history.append(s_short)
        anomaly = [s_short[i] - s_base[i] for i in range(5)]
        return (
            StateVector(**dict(zip(_DIMS, s_short))),
            StateVector(**dict(zip(_DIMS, s_base))),
            Vector5D(**dict(zip(_DIMS, anomaly))),
            StateVector(**dict(zip(_DIMS, self._drift()))),
        )

    def _drift(self) -> Vec:
        n = min(len(self._short_history), max(2, self.drift_window))
        if n < 2 or len(self._short_history) < 2:
            return [0.0] * 5
        window = self._short_history[-n:]
        mean_x = (n - 1) / 2
        denom = sum((i - mean_x) ** 2 for i in range(n))
        out = []
        for d in range(5):
            mean_y = sum(s[d] for s in window) / n
            num = 0.0
            for i in range(n):
                num += (i - mean_x) * (window[i][d] - mean_y)
            out.append(clamp(num / denom, -1.0, 1.0))
        return out


_DIMS = ("valence", "arousal", "engagement", "directness", "trust")
