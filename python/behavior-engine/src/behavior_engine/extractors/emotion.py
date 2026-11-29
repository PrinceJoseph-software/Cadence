"""Emotion evidence learned from GoEmotions (port of lib/behavior-engine/emotion.ts)."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Dict, List, Optional, Set

from behavior_engine import _constants as C


@dataclass(frozen=True)
class EmotionReading:
    probabilities: Dict[str, float]
    evidence: int
    valence: float
    arousal: float
    salient: str


def read_emotion(tokens: List[str], negators: Optional[Set[str]] = None) -> EmotionReading:
    total = [0.0] * len(C.EMOTION_LABELS)
    n = 0
    for i, t in enumerate(tokens):
        w = C.EMOTION_LLR.get(t)
        if w is None:
            continue
        negated = bool(negators) and ((i > 0 and tokens[i - 1] in negators) or (i > 1 and tokens[i - 2] in negators))
        n += 1
        for k, v in enumerate(w):
            total[k] += v * 0.25 if negated else v
    scale = 0.0 if n == 0 else 1 / math.pow(n, C.EMOTION_GAMMA)
    z = [p + total[k] * scale for k, p in enumerate(C.EMOTION_PRIOR)]
    m = max(z)
    e = [math.exp(v - m) for v in z]
    s = sum(e)
    probs: Dict[str, float] = {}
    valence = 0.0
    arousal = 0.0
    for k, label in enumerate(C.EMOTION_LABELS):
        probs[label] = e[k] / s
        valence += probs[label] * C.CIRCUMPLEX[label]["valence"]
        arousal += probs[label] * C.CIRCUMPLEX[label]["arousal"]
    best_ratio = -math.inf
    salient = "neutral"
    for k, label in enumerate(C.EMOTION_LABELS):
        r = -math.inf if label == "neutral" else z[k] - C.EMOTION_PRIOR[k]
        if r > best_ratio:
            best_ratio = r
            salient = label
    if n == 0 or best_ratio <= C.EMOTION_SALIENCE_THRESHOLD:
        salient = "neutral"
    return EmotionReading(probabilities=probs, evidence=n, valence=valence, arousal=arousal, salient=salient)


def balanced_emotion(probabilities: Dict[str, float]) -> Dict[str, float]:
    """Base-rate-corrected weights q_e ∝ p_e / π_e."""
    out = {label: probabilities[label] / math.exp(C.EMOTION_PRIOR[k]) for k, label in enumerate(C.EMOTION_LABELS)}
    s = sum(out.values())
    return {k: v / s for k, v in out.items()}
