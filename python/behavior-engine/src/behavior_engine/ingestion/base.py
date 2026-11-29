from __future__ import annotations

from abc import ABC, abstractmethod
from typing import List

from behavior_engine.models.schemas import ContextType, MessageEvent


class BaseChatParser(ABC):
    """Abstract interface for parsing chat exports into MessageEvent streams."""

    @abstractmethod
    def parse(
        self,
        raw_content: str,
        participant_id: str,
        self_name: str,
        context: ContextType = ContextType.CASUAL,
    ) -> List[MessageEvent]:
        """Parse raw export content into chronologically ordered MessageEvent objects."""
