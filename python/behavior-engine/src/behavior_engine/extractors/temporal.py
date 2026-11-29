from __future__ import annotations

from typing import List

from behavior_engine.extractors.core import (
    TemporalMetrics,
    compute_temporal,
    state_from_history,
    timestamp_ms,
)
from behavior_engine.models.schemas import MessageEvent

__all__ = ["TemporalExtractor", "TemporalMetrics"]


class TemporalExtractor:
    """Response latency (delta_t), log-latency z-score, initiation ratio and burstiness.

    Only genuine responses (your message -> their reply) are scored against prior response
    latencies; consecutive messages from the other person are captured by burstiness instead.
    """

    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> TemporalMetrics:
        return compute_temporal(state_from_history(history), current, timestamp_ms(current))
