"""WhatsApp .txt export parser (port of lib/behavior-engine/parsers.ts)."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import List, Literal, Optional

from behavior_engine.ingestion.base import BaseChatParser
from behavior_engine.models.schemas import ContextType, MessageEvent

DateOrder = Literal["DMY", "MDY", "YMD"]

# iOS:     [11/14/26, 9:42:10 AM] Name: Message
# Android: 11/14/26, 09:42 - Name: Message
_WA_LINE_RE = re.compile(
    r"^‎?(?:\[?(\d{1,4}[/.\-]\d{1,2}[/.\-]\d{2,4}),?\s+"
    r"(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?[APap]\.?\s?[Mm]\.?)?)\]?(?:\s*-\s*|\s+))"
    r"([^:]*?):\s?(.*)$"
)

# Any line that starts a new entry, including system notices with no sender
# ("12/09/2026, 00:15 - The message timer was updated.", "Sam pinned a message.").
_WA_ENTRY_START_RE = re.compile(
    r"^‎?\[?\d{1,4}[/.\-]\d{1,2}[/.\-]\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?"
    r"(?:\s?[APap]\.?\s?[Mm]\.?)?\]?(?:\s*-\s|\s)"
)

# WhatsApp writes the exporter's own messages with an empty name when their profile has none.
UNNAMED_SENDER = "You"

_INLINE_MARKERS_RE = re.compile(
    r"\s*<(?:This message was edited|Este mensaje fue editado|Ce message a été modifié|Diese Nachricht wurde bearbeitet)>\s*",
    re.IGNORECASE,
)
_PLACEHOLDER_ONLY_RE = re.compile(
    r"^<[^<>]{1,40}omitted>$|^(null|This message was deleted|You deleted this message)$", re.IGNORECASE
)
_TIME_RE = re.compile(r"^(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([APap])?\.?\s?[Mm]?\.?$")

_SYSTEM_SNIPPETS = (
    "messages and calls are end-to-end encrypted",
    "created group",
    "added you",
    "changed the subject",
    "<media omitted>",
    "image omitted",
    "video omitted",
    "audio omitted",
    "sticker omitted",
    "this message was deleted",
)


def _split_date(date_part: str):
    raw = re.split(r"[/.\-]", date_part)
    sep = "." if "." in date_part else "-" if "-" in date_part else "/"
    return [int(p) for p in raw], sep, len(raw[0]) if raw else 0


def detect_date_order(raw_content: str) -> DateOrder:
    dmy = mdy = ymd = dots = total = 0
    for line in raw_content.splitlines():
        m = _WA_LINE_RE.match(line)
        if not m:
            continue
        parts, sep, first_len = _split_date(m.group(1))
        total += 1
        dots += sep == "."
        if first_len == 4:
            ymd += 1
        elif parts[0] > 12:
            dmy += 1
        elif parts[1] > 12:
            mdy += 1
    if ymd > 0 and ymd >= dmy + mdy:
        return "YMD"
    if dmy > mdy:
        return "DMY"
    if mdy > dmy:
        return "MDY"
    return "DMY" if total > 0 and dots / total > 0.5 else "MDY"


def parse_datetime(date_part: str, time_part: str, order: DateOrder) -> Optional[datetime]:
    """Wall-clock time stored as UTC (the export has no time zone); None when invalid."""
    parts, _, _ = _split_date(date_part)
    if len(parts) != 3:
        return None
    if order == "YMD":
        year, month, day = parts
    elif order == "DMY":
        day, month, year = parts
    else:
        month, day, year = parts
    if year < 100:
        year += 2000
    tm = _TIME_RE.match(time_part.strip())
    if not tm:
        return None
    hours, minutes = int(tm.group(1)), int(tm.group(2))
    seconds = int(tm.group(3)) if tm.group(3) else 0
    ampm = (tm.group(4) or "").upper()
    if ampm == "P" and hours < 12:
        hours += 12
    if ampm == "A" and hours == 12:
        hours = 0
    try:
        return datetime(year, month, day, hours, minutes, seconds, tzinfo=timezone.utc)
    except ValueError:
        return None


class WhatsAppParser(BaseChatParser):
    def __init__(self, date_order: Literal["auto", "DMY", "MDY", "YMD"] = "auto") -> None:
        self.date_order = date_order

    def parse(
        self,
        raw_content: str,
        participant_id: str,
        self_name: str,
        context: ContextType = ContextType.CASUAL,
    ) -> List[MessageEvent]:
        order: DateOrder = detect_date_order(raw_content) if self.date_order == "auto" else self.date_order
        self_norm = self_name.strip().lower()
        events: List[MessageEvent] = []
        last_ts: Optional[datetime] = None
        last_was_system = False

        for line in raw_content.splitlines():
            match = _WA_LINE_RE.match(line)
            if match:
                date_part, time_part, sender_raw, body = match.groups()
                body_clean = _INLINE_MARKERS_RE.sub(" ", body).strip()
                if (
                    not body_clean
                    or _PLACEHOLDER_ONLY_RE.match(body_clean)
                    or any(s in body_clean.lower() for s in _SYSTEM_SNIPPETS)
                ):
                    last_was_system = True
                    continue
                last_was_system = False
                unnamed = not sender_raw.strip()
                sender_name = sender_raw.strip() or UNNAMED_SENDER
                ts = parse_datetime(date_part, time_part, order) or last_ts or datetime(1970, 1, 1, tzinfo=timezone.utc)
                last_ts = ts
                events.append(
                    MessageEvent(
                        id=f"wa_{len(events) + 1}",
                        participant_id=participant_id,
                        sender_role="self" if unnamed or sender_name.lower() == self_norm else "other",
                        sender_name=sender_name,
                        timestamp=ts,
                        text=body_clean,
                        context=context,
                    )
                )
            elif _WA_ENTRY_START_RE.match(line):
                # A timestamped line without "Name: " is a system notice, not part of the previous message.
                last_was_system = True
            elif events and not last_was_system and line.strip():
                extra = _INLINE_MARKERS_RE.sub(" ", line).strip()
                if extra:
                    prev = events[-1]
                    events[-1] = prev.model_copy(update={"text": f"{prev.text}\n{extra}"})
        return events
