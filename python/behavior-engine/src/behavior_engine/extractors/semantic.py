"""Valence, arousal, directness, openness and trust: port of extractSemanticFeatures()."""

from __future__ import annotations

import math
import re
import unicodedata
from dataclasses import dataclass
from typing import Dict, List, Mapping, Optional, Protocol

from behavior_engine import _constants as C
from behavior_engine.extractors.core import LinguisticMetrics, TemporalMetrics, clamp, tokenize
from behavior_engine.extractors.emotion import read_emotion
from behavior_engine.models.schemas import MessageEvent

_POS_EMOJI_RE = re.compile(C.POSITIVE_EMOJI_PATTERN)
_NEG_EMOJI_RE = re.compile(C.NEGATIVE_EMOJI_PATTERN)
_EXCLAIM_RE = re.compile(r"[!！]")
_TERSE_COLD_RE = re.compile(r"^(k|kk|fine|whatever|ok|okay|sure)\.?$", re.IGNORECASE)


class SemanticPlugin(Protocol):
    """Optional hook (e.g. an LLM or embedding model) that may override valence and/or arousal."""

    def score(self, text: str) -> Optional[Dict[str, float]]: ...


@dataclass(frozen=True)
class SemanticMetrics:
    valence_raw: float
    arousal_raw: float
    directness_raw: float
    trust_raw: float
    openness_score: float
    imperative_score: float = 0.0
    exclamation_density: float = 0.0
    caps_score: float = 0.0
    emotion_mix: Optional[Dict[str, float]] = None
    salient_emotion: str = "neutral"


def _lexicon_score(tok: str) -> float:
    """Curated multilingual lexicon first, then VADER for other English words (negators and
    intensifiers are modifiers, not polar words)."""
    if tok in C.POSITIVE_LEXICON:
        return C.POSITIVE_LEXICON[tok]
    if tok in C.NEGATIVE_LEXICON:
        return C.NEGATIVE_LEXICON[tok]
    if tok in C.VADER_LEXICON and tok not in C.NEGATION_TOKENS and tok not in C.INTENSIFIERS:
        return C.VADER_LEXICON[tok]
    return 0.0


def _letters_words(text: str) -> List[str]:
    words: List[str] = []
    cur: List[str] = []
    for ch in text:
        if unicodedata.category(ch)[0] in ("L", "M"):
            cur.append(ch)
        elif cur:
            words.append("".join(cur))
            cur = []
    if cur:
        words.append("".join(cur))
    return words


def shouting_score(text: str) -> float:
    """Share of cased words (>= 2 letters) written in all caps, excluding acronyms, x4, capped at 1."""
    cased = 0
    shouted = 0
    for w in _letters_words(text):
        has_upper = any(unicodedata.category(c) == "Lu" for c in w)
        has_lower = any(unicodedata.category(c) == "Ll" for c in w)
        if not has_upper and not has_lower:
            continue
        cased += 1
        if len(w) >= 2 and has_upper and not has_lower and w not in C.SHOUT_EXEMPT_ACRONYMS:
            shouted += 1
    if cased == 0:
        return 0.0
    return clamp((shouted / cased) * 4, 0.0, 1.0)


def exclamation_score(text: str) -> float:
    return 1 - math.exp(-len(_EXCLAIM_RE.findall(text)) / 1.5)


class SemanticExtractor:
    def __init__(
        self,
        plugin: Optional[SemanticPlugin] = None,
        weights: Optional[Mapping[str, float]] = None,
    ) -> None:
        self.plugin = plugin
        self.w = {**C.DEFAULT_FORMULA_WEIGHTS, **(weights or {})}

    def extract(
        self,
        current: MessageEvent,
        linguistic: LinguisticMetrics,
        temporal: TemporalMetrics,
        tokens: Optional[List[str]] = None,
    ) -> SemanticMetrics:
        w = self.w
        text = current.text
        lower = text.lower()
        tokens = tokens if tokens is not None else tokenize(text)
        denom = max(1, len(tokens))

        sent_sum = 0.0
        hits = 0
        intensity_hits = 0
        for i, tok in enumerate(tokens):
            if tok in C.AROUSAL_INTENSITY_WORDS:
                intensity_hits += 1
            nxt = tokens[i + 1] if i + 1 < len(tokens) else ""
            if f"{tok} {nxt}" in C.NEUTRALIZING_BIGRAMS:
                continue
            base = _lexicon_score(tok)
            if base != 0:
                mod = 1.0
                prev1 = tokens[i - 1] if i > 0 else ""
                prev2 = tokens[i - 2] if i > 1 else ""
                if prev1 in C.INTENSIFIERS:
                    mod *= w["intensifierMultiplier"]
                if prev1 in C.NEGATION_TOKENS or prev2 in C.NEGATION_TOKENS:
                    mod *= w["negationFlipFactor"]
                sent_sum += base * mod
                hits += 1

        pos_emoji = len(_POS_EMOJI_RE.findall(text))
        neg_emoji = len(_NEG_EMOJI_RE.findall(text))
        sent_sum += pos_emoji * w["emojiValenceWeight"] - neg_emoji * (w["emojiValenceWeight"] + 0.05)
        hits += pos_emoji + neg_emoji

        is_terse = len(tokens) <= 2 and bool(_TERSE_COLD_RE.match(text.strip()))
        if is_terse:
            valence = -0.35
        elif hits > 0:
            valence = math.tanh(sent_sum / math.sqrt(hits + 0.5))
        else:
            valence = 0.05

        # Learned emotion evidence and evidence-weighted valence fusion.
        emo = read_emotion(tokens, C.NEGATION_TOKENS)
        w_lex = max(1, hits) if is_terse else hits
        w_emo = C.EMOTION_FUSION_WEIGHT * emo.evidence
        lexicon_valence = valence
        valence = lexicon_valence if w_lex + w_emo == 0 else (w_lex * lexicon_valence + w_emo * emo.valence) / (w_lex + w_emo)

        exclamations = len(_EXCLAIM_RE.findall(text))
        excl = exclamation_score(text)
        caps = shouting_score(text)
        intensity_density = clamp(intensity_hits / max(1, denom * 0.35), 0.0, 1.0)
        a_sum = max(
            0.01,
            w["arousalExclamationWeight"] + w["arousalCapsWeight"] + w["arousalUrgencyWeight"] + w["arousalBurstinessWeight"],
        )
        raw_a = (
            w["arousalExclamationWeight"] * excl
            + w["arousalCapsWeight"] * caps
            + w["arousalUrgencyWeight"] * intensity_density
            + w["arousalBurstinessWeight"] * temporal.burstiness
        ) / a_sum
        low_energy = (
            C.AROUSAL_LOW_ENERGY_PENALTY
            if (len(tokens) <= 4 and exclamations == 0 and intensity_hits == 0 and caps == 0)
            else 0.0
        )
        arousal = clamp(C.AROUSAL_NEUTRAL_LEVEL + C.AROUSAL_GAIN * raw_a + low_energy, -1.0, 1.0)

        # An optional plugin overrides valence/arousal *before* trust is derived from valence.
        if self.plugin is not None:
            override = self.plugin.score(text)
            if override:
                valence = clamp(float(override.get("valence", valence)), -1.0, 1.0)
                arousal = clamp(float(override.get("arousal", arousal)), -1.0, 1.0)

        first = tokens[0] if tokens else ""
        starts_imp = w["imperativeBoost"] if first in C.IMPERATIVE_STARTERS else 0.0
        clear = 0.2 if (len(tokens) >= 4 and linguistic.hedging_ratio < 0.06) else 0.0
        imperative = clamp(starts_imp + clear, 0.0, 1.0)
        directness = clamp(
            0.45 + imperative - w["hedgingPenaltyMultiplier"] * linguistic.hedging_ratio - (0.15 if len(tokens) <= 2 else 0.0),
            -1.0,
            1.0,
        )

        open_hits = sum(1 for marker in C.OPENNESS_MARKERS if marker in lower)
        openness = clamp(open_hits * 0.35 + linguistic.plural_we_ratio * 2.2, 0.0, 1.0)

        lsm_mapped = linguistic.lsm_score * 2 - 1
        t_sum = max(0.01, w["trustLsmWeight"] + w["trustOpennessWeight"] + w["trustValenceWeight"])
        trust = clamp(
            (
                w["trustLsmWeight"] * lsm_mapped
                + w["trustOpennessWeight"] * (openness * 2 - 0.4)
                + w["trustValenceWeight"] * valence
            )
            / t_sum,
            -1.0,
            1.0,
        )

        return SemanticMetrics(
            valence_raw=clamp(valence, -1.0, 1.0),
            arousal_raw=arousal,
            directness_raw=directness,
            trust_raw=trust,
            openness_score=openness,
            imperative_score=imperative,
            exclamation_density=excl,
            caps_score=caps,
            emotion_mix=emo.probabilities,
            salient_emotion=emo.salient,
        )
