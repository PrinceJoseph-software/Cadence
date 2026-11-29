from __future__ import annotations

from typing import List

from behavior_engine.extractors.core import (
    EffortMetrics,
    compute_effort,
    state_from_history,
    tokenize,
)
from behavior_engine.models.schemas import MessageEvent

__all__ = ["EffortExtractor", "EffortMetrics"]


class EffortExtractor:
    """Token asymmetry, question rate / reciprocity and topic shift."""

    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> EffortMetrics:
        return compute_effort(state_from_history(history), current, tokenize(current.text))
