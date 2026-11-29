"""Feature extraction core: a line-by-line port of lib/behavior-engine/extractors.ts.

All lexicons and constants come from the generated ``behavior_engine._constants`` module, and the
parity test-suite (tests/test_parity.py) checks that this module reproduces the TypeScript engine.
"""

from __future__ import annotations

import math
import re
import unicodedata
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set

from behavior_engine import _constants as C
from behavior_engine.models.schemas import MessageEvent

# ---------------------------------------------------------------------------------------------
# Tokenisation
# ---------------------------------------------------------------------------------------------

# Approximation of the JS \p{Script=Han|Hiragana|Katakana} property (Python's `re` has no scripts).
_CJK_RANGES = (
    (0x2E80, 0x2E99), (0x2E9B, 0x2EF3), (0x2F00, 0x2FD5), (0x3005, 0x3005), (0x3007, 0x3007),
    (0x3021, 0x3029), (0x3038, 0x303B), (0x3041, 0x3096), (0x309D, 0x309F), (0x30A1, 0x30FA),
    (0x30FD, 0x30FF), (0x31F0, 0x31FF), (0x32D0, 0x32FE), (0x3300, 0x3357), (0x3400, 0x4DBF),
    (0x4E00, 0x9FFF), (0xF900, 0xFA6D), (0xFA70, 0xFAD9), (0xFF66, 0xFF6F), (0xFF71, 0xFF9D),
    (0x1B000, 0x1B11F), (0x20000, 0x3134F),
)


def _is_cjk_char(ch: str) -> bool:
    cp = ord(ch)
    return any(lo <= cp <= hi for lo, hi in _CJK_RANGES)


def _has_cjk(text: str) -> bool:
    return any(_is_cjk_char(ch) for ch in text)


def _is_word_char(ch: str) -> bool:
    return unicodedata.category(ch)[0] in ("L", "M", "N") or ch in "'’-"


_URL_RE = re.compile(r"https?://\S+")
_DASH_RUN_RE = re.compile(r"-{2,}")


def tokenize(text: str) -> List[str]:
    """Same contract as the TypeScript tokenize(): pure, deterministic, CJK-aware."""
    cleaned = _DASH_RUN_RE.sub(" ", _URL_RE.sub("", text.lower()))
    raw_tokens: List[str] = []
    current: List[str] = []
    for ch in cleaned:
        if _is_word_char(ch):
            current.append(ch)
        elif current:
            raw_tokens.append("".join(current))
            current = []
    if current:
        raw_tokens.append("".join(current))

    result: List[str] = []
    for raw in raw_tokens:
        tok = re.sub(r"^['-]+|['-]+$", "", raw.replace("’", "'"))
        if not tok:
            continue
        if not _has_cjk(tok):
            result.append(tok)
            continue
        idx = 0
        while idx < len(tok):
            matched: Optional[str] = None
            for term in C.CJK_LEXICON_TERMS:
                if tok.startswith(term, idx):
                    matched = term
                    break
            if matched:
                result.append(matched)
                idx += len(matched)
            else:
                result.append(tok[idx])
                idx += 1
    return result


def clamp(val: float, lo: float = -1.0, hi: float = 1.0) -> float:
    if isinstance(val, float) and math.isnan(val):
        return 0.0
    return max(lo, min(hi, val))


def timestamp_ms(msg: MessageEvent) -> float:
    ts = msg.timestamp
    if ts.tzinfo is None:
        from datetime import timezone

        ts = ts.replace(tzinfo=timezone.utc)
    return ts.timestamp() * 1000.0


# ---------------------------------------------------------------------------------------------
# Metrics
# ---------------------------------------------------------------------------------------------


@dataclass(frozen=True)
class TemporalMetrics:
    delta_seconds: Optional[float]
    latency_z_score: float
    initiation_ratio: float
    burstiness: float


@dataclass(frozen=True)
class LinguisticMetrics:
    lsm_score: float
    lsm_by_category: Dict[str, float]
    first_person_ratio: float
    second_person_ratio: float
    plural_we_ratio: float
    hedging_ratio: float


@dataclass(frozen=True)
class EffortMetrics:
    token_count: int
    token_asymmetry: float
    question_rate: float
    question_reciprocity: float
    topic_shift_score: float


# ---------------------------------------------------------------------------------------------
# Incremental conversation state (O(n) per conversation)
# ---------------------------------------------------------------------------------------------


@dataclass
class FeatureState:
    last_self_ts: Optional[float] = None
    last_any_ts: Optional[float] = None
    latency_count: int = 0
    latency_mean: float = 0.0
    latency_m2: float = 0.0
    session_initiations_other: int = 0
    total_session_initiations: int = 0
    recent_other_ts: List[float] = field(default_factory=list)
    recent_other_tokens: List[List[str]] = field(default_factory=list)
    recent_self_tokens: List[List[str]] = field(default_factory=list)
    other_len_sum: int = 0
    other_count: int = 0
    recent_self_lens: List[int] = field(default_factory=list)
    self_count: int = 0
    last_self_text: Optional[str] = None
    recent_content_sets: List[Set[str]] = field(default_factory=list)


def _content_set(tokens: List[str]) -> Set[str]:
    return {t for t in tokens if len(t) > 2 and t not in C.STOP_WORDS}


def _push_bounded(arr: list, item, max_len: int) -> None:
    arr.append(item)
    while len(arr) > max_len:
        arr.pop(0)


def observe_message(state: FeatureState, msg: MessageEvent, ts: float, tokens: List[str]) -> None:
    if state.last_any_ts is None or (ts - state.last_any_ts) / 1000 > C.SESSION_GAP_SEC:
        state.total_session_initiations += 1
        if msg.sender_role == "other":
            state.session_initiations_other += 1

    if msg.sender_role == "self":
        state.last_self_ts = ts
        state.self_count += 1
        state.last_self_text = msg.text
        _push_bounded(state.recent_self_tokens, tokens, C.LSM_SELF_WINDOW)
        _push_bounded(state.recent_self_lens, len(tokens), C.SELF_LENGTH_WINDOW)
    else:
        if state.last_self_ts is not None:
            x = math.log1p(max(1.0, (ts - state.last_self_ts) / 1000))
            state.latency_count += 1
            delta = x - state.latency_mean
            state.latency_mean += delta / state.latency_count
            state.latency_m2 += delta * (x - state.latency_mean)
            state.last_self_ts = None
        state.other_len_sum += len(tokens)
        state.other_count += 1
        _push_bounded(state.recent_other_tokens, tokens, C.LSM_OTHER_WINDOW)
        state.recent_other_ts.append(ts)
    _push_bounded(state.recent_content_sets, _content_set(tokens), C.TOPIC_WINDOW)
    state.last_any_ts = ts


def state_from_history(history: List[MessageEvent]) -> FeatureState:
    state = FeatureState()
    for m in history:
        observe_message(state, m, timestamp_ms(m), tokenize(m.text))
    return state


def compute_temporal(state: FeatureState, msg: MessageEvent, ts: float) -> TemporalMetrics:
    s_other = state.session_initiations_other
    s_total = state.total_session_initiations
    if state.last_any_ts is None or (ts - state.last_any_ts) / 1000 > C.SESSION_GAP_SEC:
        s_total += 1
        if msg.sender_role == "other":
            s_other += 1

    is_response = state.last_self_ts is not None and msg.sender_role == "other"
    delta: Optional[float] = None
    if is_response:
        delta = max(1.0, (ts - state.last_self_ts) / 1000)  # type: ignore[operator]
    elif state.last_any_ts is not None:
        delta = max(1.0, (ts - state.last_any_ts) / 1000)

    z = 0.0
    if is_response and delta is not None:
        x = math.log1p(delta)
        if state.latency_count >= 2:
            variance = state.latency_m2 / state.latency_count
            std = max(0.35, math.sqrt(max(0.0, variance)))
            z = clamp((x - state.latency_mean) / std, -3.0, 3.0)
        else:
            z = clamp((x - math.log1p(300)) / 1.5, -2.5, 2.5)

    init_ratio = s_other / s_total if s_total > 0 else 0.5

    while state.recent_other_ts and ts - state.recent_other_ts[0] > C.BURST_WINDOW_MS:
        state.recent_other_ts.pop(0)
    recent = sum(1 for t in state.recent_other_ts if ts - t <= C.BURST_WINDOW_MS)
    burstiness = clamp(recent / 4, 0.0, 1.0)

    return TemporalMetrics(
        delta_seconds=delta,
        latency_z_score=z if math.isfinite(z) else 0.0,
        initiation_ratio=init_ratio,
        burstiness=burstiness,
    )


def _function_word_rates(tokens: List[str]) -> Dict[str, float]:
    denom = max(1, len(tokens))
    return {
        cat: sum(1 for t in tokens if t in C.LIWC_FUNCTION_WORDS[cat]) / denom
        for cat in C.LSM_CATEGORIES
    }


def count_hedges(tokens: List[str]) -> float:
    consumed = [False] * len(tokens)
    count = 0.0
    for phrase in C.HEDGING_PHRASE_TOKENS:
        n = len(phrase)
        for i in range(0, len(tokens) - n + 1):
            if all(not consumed[i + j] and tokens[i + j] == phrase[j] for j in range(n)):
                count += 1.5 if n > 1 else 1.0
                for j in range(n):
                    consumed[i + j] = True
    for i, tok in enumerate(tokens):
        if not consumed[i] and tok in C.HEDGING_TOKENS:
            count += 1.0
    return count


def compute_linguistic(state: FeatureState, tokens: List[str]) -> LinguisticMetrics:
    denom = max(1, len(tokens))
    other_tokens = [t for toks in state.recent_other_tokens for t in toks] + tokens
    has_self = len(state.recent_self_tokens) > 0
    self_tokens = [t for toks in state.recent_self_tokens for t in toks] if has_self else other_tokens

    r_other = _function_word_rates(other_tokens)
    r_self = _function_word_rates(self_tokens)

    by_cat: Dict[str, float] = {}
    eps = 0.0001
    lsm_sum = 0.0
    active = 0
    for cat in C.LSM_CATEGORIES:
        f1, f2 = r_other[cat], r_self[cat]
        if f1 == 0 and f2 == 0:
            by_cat[cat] = 1.0
            continue
        by_cat[cat] = 1 - abs(f1 - f2) / (f1 + f2 + eps)
        lsm_sum += by_cat[cat]
        active += 1

    lsm = C.LSM_NO_SELF_PRIOR if (not has_self or active == 0) else lsm_sum / active

    first = sum(1 for t in tokens if t in C.FIRST_PERSON)
    second = sum(1 for t in tokens if t in C.SECOND_PERSON)
    we = sum(1 for t in tokens if t in C.PLURAL_WE)
    return LinguisticMetrics(
        lsm_score=clamp(lsm, 0.0, 1.0),
        lsm_by_category=by_cat,
        first_person_ratio=first / denom,
        second_person_ratio=second / denom,
        plural_we_ratio=we / denom,
        hedging_ratio=clamp(count_hedges(tokens) / denom, 0.0, 1.0),
    )


_Q_RE = re.compile(r"[?？؟]")
_SENT_SPLIT_RE = re.compile(r"[.!?。！？؟]+")


def compute_effort(state: FeatureState, msg: MessageEvent, tokens: List[str]) -> EffortMetrics:
    n = len(tokens)
    avg_other = state.other_len_sum / state.other_count if state.other_count > 0 else max(8, n)
    recent_self = (
        sum(state.recent_self_lens) / len(state.recent_self_lens) if state.recent_self_lens else avg_other
    )
    baseline_ref = 0.6 * avg_other + 0.4 * recent_self
    asym = n / max(4, baseline_ref)

    sentences = [s.strip() for s in _SENT_SPLIT_RE.split(msg.text) if s.strip()]
    q_marks = len(_Q_RE.findall(msg.text))
    q_rate = clamp(q_marks / max(1, len(sentences)), 0.0, 1.0)

    self_asked = bool(_Q_RE.search(state.last_self_text)) if state.last_self_text is not None else False
    other_asked = q_marks > 0
    if self_asked and other_asked:
        recip = 1.0
    elif not self_asked and other_asked:
        recip = 0.7
    elif self_asked and not other_asked:
        recip = -0.35
    else:
        recip = 0.0

    current = _content_set(tokens)
    prior: Set[str] = set()
    for s in state.recent_content_sets:
        prior |= s
    shift = 0.25
    if current and prior:
        inter = len(current & prior)
        union = len(current | prior)
        shift = clamp(1 - (inter / union if union > 0 else 0), 0.0, 1.0)

    return EffortMetrics(
        token_count=n,
        token_asymmetry=asym,
        question_rate=q_rate,
        question_reciprocity=recip,
        topic_shift_score=shift,
    )
