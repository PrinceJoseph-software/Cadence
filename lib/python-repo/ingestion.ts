import type { RepoFile } from './types';

export const INGESTION_FILES: RepoFile[] = [
  {
    path: 'src/behavior_engine/ingestion/__init__.py',
    language: 'python',
    summary: 'Ingestion parsers package.',
    content: `from behavior_engine.ingestion.base import BaseChatParser
from behavior_engine.ingestion.json_chat import JsonChatParser
from behavior_engine.ingestion.live_stream import LiveStreamHandler
from behavior_engine.ingestion.whatsapp import WhatsAppParser

__all__ = ["BaseChatParser", "JsonChatParser", "LiveStreamHandler", "WhatsAppParser"]
`,
  },
  {
    path: 'src/behavior_engine/ingestion/base.py',
    language: 'python',
    summary: 'Abstract parser interface for multi-platform conversational telemetry.',
    content: `from __future__ import annotations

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
`,
  },
  {
    path: 'src/behavior_engine/ingestion/whatsapp.py',
    language: 'python',
    summary: 'WhatsApp .txt export parser handling iOS/Android timestamps, multi-line continuations, and system lines.',
    content: `from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import List

from behavior_engine.ingestion.base import BaseChatParser
from behavior_engine.models.schemas import ContextType, MessageEvent

_WA_LINE_RE = re.compile(
    r"^(?:\[?(\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+"
    r"(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?)\]?(?:\s*-\s*|\s+))"
    r"([^:]+?):\s(.*)$"
)

_SYSTEM_SNIPPETS = (
    "messages and calls are end-to-end encrypted",
    "created group",
    "<media omitted>",
    "image omitted",
)


def _parse_dt(date_str: str, time_str: str) -> datetime:
    cleaned = date_str.replace(".", "/").replace("-", "/")
    parts = [int(p) for p in cleaned.split("/")]
    if len(parts[0].__str__()) == 4:
        year, month, day = parts[0], parts[1], parts[2]
    elif parts[0] > 12:
        day, month, year = parts[0], parts[1], parts[2]
    else:
        month, day, year = parts[0], parts[1], parts[2]
    if year < 100:
        year += 2000

    for fmt in ("%I:%M:%S %p", "%I:%M %p", "%H:%M:%S", "%H:%M"):
        try:
            t = datetime.strptime(time_str.strip().upper(), fmt).time()
            return datetime(year, month, day, t.hour, t.minute, t.second, tzinfo=timezone.utc)
        except ValueError:
            continue
    return datetime(year, month, day, 12, 0, 0, tzinfo=timezone.utc)


class WhatsAppParser(BaseChatParser):
    def parse(
        self,
        raw_content: str,
        participant_id: str,
        self_name: str,
        context: ContextType = ContextType.CASUAL,
    ) -> List[MessageEvent]:
        events: List[MessageEvent] = []
        self_norm = self_name.strip().lower()

        for line in raw_content.splitlines():
            match = _WA_LINE_RE.match(line)
            if match:
                date_part, time_part, sender_raw, body = match.groups()
                body_clean = body.strip()
                if any(s in body_clean.lower() for s in _SYSTEM_SNIPPETS):
                    continue
                sender_name = sender_raw.strip()
                role = "self" if sender_name.lower() == self_norm else "other"
                events.append(
                    MessageEvent(
                        id=f"wa_{len(events) + 1}",
                        participant_id=participant_id,
                        sender_role=role,
                        sender_name=sender_name,
                        timestamp=_parse_dt(date_part, time_part),
                        text=body_clean,
                        context=context,
                    )
                )
            elif events and line.strip():
                events[-1].text = f"{events[-1].text}\\n{line.strip()}"

        return events
`,
  },
  {
    path: 'src/behavior_engine/ingestion/json_chat.py',
    language: 'python',
    summary: 'Generic JSON / Telegram / Discord chat export parser.',
    content: `from __future__ import annotations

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

        for item in records:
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

            ts_raw = str(item.get("date") or item.get("timestamp") or item.get("created_at") or "")
            try:
                ts = datetime.fromisoformat(ts_raw.replace("Z", "+00:00"))
                if ts.tzinfo is None:
                    ts = ts.replace(tzinfo=timezone.utc)
            except ValueError:
                ts = datetime.now(timezone.utc)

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
`,
  },
  {
    path: 'src/behavior_engine/ingestion/live_stream.py',
    language: 'python',
    summary: 'Real-time single-message ingestion handler with automatic UTC timestamping.',
    content: `from __future__ import annotations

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
`,
  },
];
