from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal, Optional
from uuid import uuid4

from behavior_engine.models.schemas import ContextType, MessageEvent


class LiveStreamHandler:
    """Normalizes real-time webhook or CLI messages into MessageEvent instances."""

    def ingest_message(
        self,
        participant_id: str,
        sender_role: Literal["self", "other"],
        sender_name: str,
        text: str,
        context: ContextType = ContextType.CASUAL,
        timestamp: Optional[datetime] = None,
    ) -> MessageEvent:
        ts = timestamp or datetime.now(timezone.utc)
        if ts.tzinfo is None:
            ts = ts.replace(tzinfo=timezone.utc)
        return MessageEvent(
            id=f"live_{uuid4().hex[:10]}",
            participant_id=participant_id,
            sender_role=sender_role,
            sender_name=sender_name,
            timestamp=ts,
            text=text.strip(),
            context=context,
        )
