from __future__ import annotations

from typing import List

from behavior_engine.extractors.core import (
    LinguisticMetrics,
    compute_linguistic,
    count_hedges,
    state_from_history,
    tokenize,
)
from behavior_engine.models.schemas import MessageEvent

__all__ = ["LinguisticExtractor", "LinguisticMetrics", "count_hedges", "tokenize"]


class LinguisticExtractor:
    """9-category function-word Language Style Matching, pronoun ratios and hedging."""

    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> LinguisticMetrics:
        return compute_linguistic(state_from_history(history), tokenize(current.text))
