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
