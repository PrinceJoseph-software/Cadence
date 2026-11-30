from behavior_engine.ingestion.json_chat import JsonChatParser
from behavior_engine.ingestion.whatsapp import WhatsAppParser, detect_date_order
from behavior_engine.models.schemas import ContextType


def test_whatsapp_multiline_parsing() -> None:
    sample = """[11/28/26, 9:00:00 AM] Elena: Morning!
Still reviewing the schema.
[11/28/26, 9:05:00 AM] Alex: Sounds good!"""
    events = WhatsAppParser().parse(sample, "elena", self_name="Alex", context=ContextType.WORK)
    assert len(events) == 2
    assert events[0].sender_role == "other"
    assert "Still reviewing" in events[0].text
    assert events[1].sender_role == "self"


def test_whatsapp_date_orders() -> None:
    dmy = "05/11/2026, 14:03 - Sam: hello\n25/11/2026, 14:05 - Alex: hi"
    assert detect_date_order(dmy) == "DMY"
    assert WhatsAppParser().parse(dmy, "s", "Alex")[0].timestamp.isoformat() == "2026-11-05T14:03:00+00:00"
    ymd = "2026/11/05, 14:03 - Sam: hello"
    assert WhatsAppParser().parse(ymd, "s", "Alex")[0].timestamp.isoformat() == "2026-11-05T14:03:00+00:00"


def test_json_chat_parsing() -> None:
    payload = '[{"from": "Alex", "text": "Hey there", "date": "2026-11-28T10:00:00Z"}, {"from": "Sam", "text": "Hi!", "date": "bad"}]'
    events = JsonChatParser().parse(payload, "sam", self_name="Alex", context=ContextType.CASUAL)
    assert len(events) == 2
    assert events[0].sender_role == "self"
    assert events[1].sender_role == "other"
    assert events[1].timestamp == events[0].timestamp


def test_whatsapp_android_unnamed_sender_and_system_lines() -> None:
    # Fictional Android export: the exporter's own messages have an empty name, system notices have
    # no "Name:" part, and markers such as "<This message was edited>" appear inside messages.
    raw = "\n".join(
        [
            "12/09/2026, 00:15 - Messages and calls are end-to-end encrypted. Only people in this chat can read them.",
            "12/09/2026, 00:15 - The message timer was updated. Change timer",
            "12/09/2026, 00:15 - Sam Doe: hi good evening",
            "12/09/2026, 00:16 - Sam Doe: <Media omitted>",
            "12/09/2026, 06:13 - : Good evening",
            "second line of my message",
            "12/09/2026, 06:20 - Sam Doe pinned a message.",
            "12/09/2026, 06:21 - Sam Doe: Sorry, tomorrow <This message was edited>",
            "12/09/2026, 06:22 - Sam Doe: <Video note omitted>",
        ]
    )
    events = WhatsAppParser().parse(raw, participant_id="p1", self_name="", context=ContextType.WORK)
    assert [(e.sender_name, e.sender_role, e.text) for e in events] == [
        ("Sam Doe", "other", "hi good evening"),
        ("You", "self", "Good evening\nsecond line of my message"),
        ("Sam Doe", "other", "Sorry, tomorrow"),
    ]
