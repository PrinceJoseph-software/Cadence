from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Dict, List

from behavior_engine.ingestion.base import BaseChatParser
from behavior_engine.models.schemas import ContextType, MessageEvent


class JsonChatParser(BaseChatParser):
    def parse(
        self,
        raw_content: str,
        participant_id: str,
        self_name: str,
        context: ContextType = ContextType.CASUAL,
    ) -> List[MessageEvent]:
        payload = json.loads(raw_content)
        records: List[Dict[str, Any]] = (
            payload if isinstance(payload, list) else payload.get("messages", [])
        )
        self_norm = self_name.strip().lower()
        events: List[MessageEvent] = []

        last_ts = datetime(1970, 1, 1, tzinfo=timezone.utc)
        for item in records:
            if not isinstance(item, dict):
                continue
            raw_text = item.get("text") or item.get("content") or ""
            if isinstance(raw_text, list):
                raw_text = "".join(
                    p if isinstance(p, str) else str(p.get("text", "")) for p in raw_text
                )
            text = str(raw_text).strip()
            if not text:
                continue

            sender_name = str(
                item.get("from")
                or item.get("sender")
                or item.get("sender_name")
                or (item.get("author") or {}).get("name")
                or "Participant"
            ).strip()

            # Missing or invalid dates keep the message in order (previous timestamp), never "now".
            ts = last_ts
            unix = item.get("date_unixtime")
            ts_raw = str(item.get("date") or item.get("timestamp") or item.get("created_at") or "")
            try:
                if unix is not None and float(unix) > 0:
                    ts = datetime.fromtimestamp(float(unix), tz=timezone.utc)
                elif ts_raw:
                    ts = datetime.fromisoformat(ts_raw.replace("Z", "+00:00"))
                    if ts.tzinfo is None:
                        ts = ts.replace(tzinfo=timezone.utc)
            except (ValueError, OverflowError):
                ts = last_ts
            last_ts = ts

            role = "self" if sender_name.lower() == self_norm else "other"
            events.append(
                MessageEvent(
                    id=f"json_{len(events) + 1}",
                    participant_id=participant_id,
                    sender_role=role,
                    sender_name=sender_name,
                    timestamp=ts,
                    text=text,
                    context=context,
                )
            )

        return events
