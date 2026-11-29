from datetime import datetime, timedelta, timezone

from behavior_engine.extractors.core import count_hedges, tokenize
from behavior_engine.extractors.linguistic import LinguisticExtractor
from behavior_engine.extractors.semantic import shouting_score
from behavior_engine.extractors.temporal import TemporalExtractor
from behavior_engine.models.schemas import ContextType, MessageEvent


def _msg(idx: int, role: str, mins: int, text: str) -> MessageEvent:
    return MessageEvent(
        id=f"m{idx}",
        participant_id="u1",
        sender_role=role,  # type: ignore[arg-type]
        sender_name="User" if role == "self" else "Partner",
        timestamp=datetime(2026, 11, 28, 12, 0, tzinfo=timezone.utc) + timedelta(minutes=mins),
        text=text,
        context=ContextType.CASUAL,
    )


def test_lsm_identical_texts_is_one() -> None:
    ext = LinguisticExtractor()
    m1 = _msg(1, "self", 0, "I think we should go to the park because it is warm.")
    m2 = _msg(2, "other", 3, "I think we should go to the park because it is warm.")
    assert abs(ext.extract(m2, [m1]).lsm_score - 1.0) < 1e-3


def test_hedging_detection_counts_each_hedge_once() -> None:
    ext = LinguisticExtractor()
    res = ext.extract(_msg(1, "other", 0, "Maybe I guess it is kind of sort of probably fine."), [])
    assert res.hedging_ratio > 0.25
    assert count_hedges(tokenize("vielleicht")) == 1.0


def test_temporal_latency_z_score() -> None:
    ext = TemporalExtractor()
    history = [
        _msg(1, "self", 0, "hi"),
        _msg(2, "other", 2, "hey"),
        _msg(3, "self", 5, "how goes"),
        _msg(4, "other", 7, "good"),
        _msg(5, "self", 10, "free later?"),
    ]
    tm = ext.extract(_msg(6, "other", 310, "sorry just saw this"), history)
    assert tm.delta_seconds == 300 * 60.0
    assert tm.latency_z_score > 1.0


def test_tokenize_is_unicode_and_cjk_aware() -> None:
    assert tokenize("Je viendrai peut-être, ¡Qué genial!") == ["je", "viendrai", "peut-être", "qué", "genial"]
    assert tokenize("我很开心 我很开心") == ["我", "很", "开心", "我", "很", "开心"]


def test_shouting_ignores_initial_capitals_and_acronyms() -> None:
    assert shouting_score("Yes") == 0.0
    assert shouting_score("The API is fine") == 0.0
    assert shouting_score("WHY is this BROKEN") == 1.0
