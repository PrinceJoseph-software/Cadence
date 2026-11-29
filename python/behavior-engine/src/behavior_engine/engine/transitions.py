from __future__ import annotations

import math
from typing import Dict, Optional, Tuple

from behavior_engine import _constants as C
from behavior_engine.models.schemas import ActionStrategy, Archetype, StateVector

ARCHETYPES = [Archetype(a) for a in C.ARCHETYPE_IDS]
ACTIONS = [ActionStrategy(a) for a in C.ACTION_STRATEGIES]
ARCHETYPE_CENTROIDS = {Archetype(k): v for k, v in C.ARCHETYPE_CENTROIDS.items()}


def archetype_probabilities(state: StateVector) -> Dict[Archetype, float]:
    """Gaussian soft assignment p_k ∝ exp(-‖S - μ_k‖² / 2σ²) (distance, not cosine)."""
    vec = [x if math.isfinite(x) else 0.0 for x in state.as_list()]
    logits = []
    for arch in ARCHETYPES:
        c = ARCHETYPE_CENTROIDS[arch]
        d2 = sum((vec[i] - c[i]) ** 2 for i in range(5))
        logits.append(-d2 / (2 * C.ARCHETYPE_SIGMA**2))
    m = max(logits)
    exps = [math.exp(l - m) for l in logits]
    z = sum(exps)
    return {arch: exps[i] / z for i, arch in enumerate(ARCHETYPES)}


def classify_archetype(state: StateVector) -> Tuple[Archetype, float]:
    probs = archetype_probabilities(state)
    best = ARCHETYPES[0]
    for arch in ARCHETYPES:
        if probs[arch] > probs[best]:
            best = arch
    return best, probs[best]


class TransitionModel:
    """Action-conditioned counts N(s, a, s') + structural prior pseudo-counts + Laplace smoothing.

    P(s' | s, a) = (N0 + N + λ) / Σ (N0 + N + λ). Transitions that no reply of yours preceded are
    kept in `unattributed` and never credited to an action.
    """

    def __init__(self, laplace_lambda: float = 1.0) -> None:
        self.laplace_lambda = max(0.05, laplace_lambda)
        self.counts: Dict[ActionStrategy, Dict[Archetype, Dict[Archetype, int]]] = {
            a: {s: {sp: 0 for sp in ARCHETYPES} for s in ARCHETYPES} for a in ACTIONS
        }
        self.aggregate: Dict[Archetype, Dict[Archetype, int]] = {s: {sp: 0 for sp in ARCHETYPES} for s in ARCHETYPES}
        self.unattributed = 0

    def observe(self, state_from: Archetype, action: Optional[ActionStrategy], state_to: Archetype) -> None:
        self.aggregate[state_from][state_to] += 1
        if action is None:
            self.unattributed += 1
        else:
            self.counts[action][state_from][state_to] += 1

    def _prior(self, action: ActionStrategy, s: Archetype, sp: Archetype) -> float:
        return C.PRIOR_DYNAMICS[action.value][s.value][sp.value]

    def transition_probabilities(self, state_from: Archetype, action: ActionStrategy) -> Dict[Archetype, float]:
        lam = self.laplace_lambda
        row_sum = 0.0
        for sp in ARCHETYPES:
            row_sum += self._prior(action, state_from, sp) + self.counts[action][state_from][sp] + lam
        return {
            sp: (self._prior(action, state_from, sp) + self.counts[action][state_from][sp] + lam) / row_sum
            for sp in ARCHETYPES
        }

    def empirical_share(self, state_from: Archetype) -> float:
        observed = 0.0
        pseudo = 0.0
        for a in ACTIONS:
            for sp in ARCHETYPES:
                observed += self.counts[a][state_from][sp]
                pseudo += self._prior(a, state_from, sp) + self.laplace_lambda
        return observed / (observed + pseudo)
