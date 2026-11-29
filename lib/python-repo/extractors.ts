import type { RepoFile } from './types';

export const EXTRACTOR_FILES: RepoFile[] = [
  {
    path: 'src/behavior_engine/extractors/__init__.py',
    language: 'python',
    summary: 'Feature extractors package exports.',
    content: `from behavior_engine.extractors.effort import EffortExtractor
from behavior_engine.extractors.linguistic import LinguisticExtractor
from behavior_engine.extractors.semantic import SemanticExtractor
from behavior_engine.extractors.temporal import TemporalExtractor

__all__ = ["EffortExtractor", "LinguisticExtractor", "SemanticExtractor", "TemporalExtractor"]
`,
  },
  {
    path: 'src/behavior_engine/extractors/temporal.py',
    language: 'python',
    summary: 'Response latency (delta_t), log-latency z-score, initiation ratio, and burstiness.',
    content: `from __future__ import annotations

import math
from dataclasses import dataclass
from typing import List, Optional

import numpy as np

from behavior_engine.models.schemas import MessageEvent


@dataclass(frozen=True)
class TemporalMetrics:
    delta_seconds: Optional[float]
    latency_z_score: float
    initiation_ratio: float
    burstiness: float


class TemporalExtractor:
    SESSION_GAP_SECONDS = 4 * 3600.0
    BURST_WINDOW_SECONDS = 10 * 60.0

    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> TemporalMetrics:
        prior_latencies: List[float] = []
        last_self_ts: Optional[float] = None
        last_any_ts: Optional[float] = None
        current_delta: Optional[float] = None
        other_inits = 0
        total_inits = 0

        for msg in history:
            ts = msg.timestamp.timestamp()
            if last_any_ts is None or (ts - last_any_ts) > self.SESSION_GAP_SECONDS:
                total_inits += 1
                if msg.sender_role == "other":
                    other_inits += 1
            if msg.sender_role == "self":
                last_self_ts = ts
            elif msg.sender_role == "other" and last_self_ts is not None:
                prior_latencies.append(max(1.0, ts - last_self_ts))
                last_self_ts = None
            last_any_ts = ts

        curr_ts = current.timestamp.timestamp()
        if last_any_ts is None or (curr_ts - last_any_ts) > self.SESSION_GAP_SECONDS:
            total_inits += 1
            if current.sender_role == "other":
                other_inits += 1

        if last_self_ts is not None and current.sender_role == "other":
            current_delta = max(1.0, curr_ts - last_self_ts)
        elif last_any_ts is not None:
            current_delta = max(1.0, curr_ts - last_any_ts)

        z_score = 0.0
        if current_delta is not None and len(prior_latencies) >= 2:
            logs = np.log1p(np.array(prior_latencies, dtype=float))
            std = max(0.35, float(np.std(logs)))
            z_score = float(np.clip((math.log1p(current_delta) - float(np.mean(logs))) / std, -3.0, 3.0))
        elif current_delta is not None:
            z_score = float(np.clip((math.log1p(current_delta) - math.log1p(300.0)) / 1.5, -2.5, 2.5))

        init_ratio = other_inits / total_inits if total_inits > 0 else 0.5
        recent_burst_msgs = sum(
            1
            for m in history
            if m.sender_role == "other" and (curr_ts - m.timestamp.timestamp()) <= self.BURST_WINDOW_SECONDS
        )
        burstiness = float(np.clip(recent_burst_msgs / 4.0, 0.0, 1.0))

        return TemporalMetrics(
            delta_seconds=current_delta,
            latency_z_score=z_score,
            initiation_ratio=init_ratio,
            burstiness=burstiness,
        )
`,
  },
  {
    path: 'src/behavior_engine/extractors/linguistic.py',
    language: 'python',
    summary: '9-category LIWC Language Style Matching (LSM), pronoun ratios, and hedging detection.',
    content: `from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Dict, List, Set

import numpy as np

from behavior_engine.models.schemas import MessageEvent

LIWC_CATEGORIES: Dict[str, Set[str]] = {
    "personal_pronouns": {"i", "me", "my", "mine", "myself", "we", "us", "our", "ours", "you", "your", "yours", "they", "them", "their"},
    "impersonal_pronouns": {"it", "its", "this", "that", "these", "those", "what", "which", "who", "something", "anything", "nothing", "everything"},
    "articles": {"a", "an", "the"},
    "prepositions": {"in", "on", "at", "to", "for", "with", "by", "from", "of", "about", "as", "into", "like", "through", "after", "over", "between", "without"},
    "auxiliary_verbs": {"am", "is", "are", "was", "were", "be", "been", "have", "has", "had", "do", "does", "did", "will", "would", "can", "could", "should", "might", "must"},
    "adverbs": {"very", "really", "just", "so", "too", "quite", "almost", "already", "still", "yet", "even", "only", "also", "always", "actually", "basically", "honestly", "probably", "maybe"},
    "conjunctions": {"and", "but", "or", "for", "yet", "so", "because", "although", "though", "since", "unless", "while", "if", "when", "however"},
    "negations": {"no", "not", "never", "none", "nothing", "neither", "hardly", "barely", "don't", "dont", "didn't", "didnt", "can't", "cant", "won't", "wont", "isn't", "isnt"},
    "quantifiers": {"all", "some", "any", "many", "much", "more", "most", "few", "less", "least", "several", "both", "each", "every", "enough", "lot"},
}

HEDGING_TOKENS = {"maybe", "perhaps", "possibly", "probably", "kinda", "sorta", "guess", "suppose", "might", "apparently", "somewhat", "basically", "actually"}
HEDGING_PHRASES = ("kind of", "sort of", "i guess", "i suppose", "a bit", "not sure")


def tokenize(text: str) -> List[str]:
    cleaned = re.sub(r"https?://\\S+", "", text.lower())
    return [t.strip("'") for t in re.findall(r"[a-z0-9']+", cleaned) if t.strip("'")]


@dataclass(frozen=True)
class LinguisticMetrics:
    lsm_score: float
    lsm_by_category: Dict[str, float]
    first_person_ratio: float
    second_person_ratio: float
    plural_we_ratio: float
    hedging_ratio: float


class LinguisticExtractor:
    def _rates(self, tokens: List[str]) -> Dict[str, float]:
        denom = max(1, len(tokens))
        return {
            cat: sum(1 for tok in tokens if tok in vocab) / denom
            for cat, vocab in LIWC_CATEGORIES.items()
        }

    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> LinguisticMetrics:
        tokens = tokenize(current.text)
        denom = max(1, len(tokens))

        other_texts = [m.text for m in history if m.sender_role == "other"][-4:] + [current.text]
        self_texts = [m.text for m in history if m.sender_role == "self"][-5:]

        other_tokens = [tok for txt in other_texts for tok in tokenize(txt)]
        self_tokens = [tok for txt in self_texts for tok in tokenize(txt)] if self_texts else other_tokens

        r_other = self._rates(other_tokens)
        r_self = self._rates(self_tokens)

        lsm_cats: Dict[str, float] = {}
        eps = 1e-4
        for cat in LIWC_CATEGORIES:
            f1, f2 = r_other[cat], r_self[cat]
            lsm_cats[cat] = 0.72 if (f1 == 0.0 and f2 == 0.0) else 1.0 - abs(f1 - f2) / (f1 + f2 + eps)

        lsm_score = 0.65 if not self_texts else float(np.mean(list(lsm_cats.values())))

        hedge_hits = float(sum(1 for t in tokens if t in HEDGING_TOKENS))
        lower = current.text.lower()
        for phrase in HEDGING_PHRASES:
            if phrase in lower:
                hedge_hits += 1.5

        return LinguisticMetrics(
            lsm_score=float(np.clip(lsm_score, 0.0, 1.0)),
            lsm_by_category=lsm_cats,
            first_person_ratio=sum(1 for t in tokens if t in {"i", "me", "my", "mine", "myself"}) / denom,
            second_person_ratio=sum(1 for t in tokens if t in {"you", "your", "yours", "yourself"}) / denom,
            plural_we_ratio=sum(1 for t in tokens if t in {"we", "us", "our", "ours", "ourselves"}) / denom,
            hedging_ratio=float(np.clip(hedge_hits / denom, 0.0, 1.0)),
        )
`,
  },
  {
    path: 'src/behavior_engine/extractors/effort.py',
    language: 'python',
    summary: 'Token asymmetry, question reciprocity, and lexical Jaccard topic-shift detection.',
    content: `from __future__ import annotations

from dataclasses import dataclass
from typing import List

import numpy as np

from behavior_engine.extractors.linguistic import tokenize
from behavior_engine.models.schemas import MessageEvent

STOP_WORDS = {"the", "a", "an", "and", "or", "but", "is", "are", "to", "of", "in", "on", "for", "with", "i", "you", "we", "it", "this", "that"}


@dataclass(frozen=True)
class EffortMetrics:
    token_count: int
    token_asymmetry: float
    question_rate: float
    question_reciprocity: float
    topic_shift_score: float


class EffortExtractor:
    def extract(self, current: MessageEvent, history: List[MessageEvent]) -> EffortMetrics:
        tokens = tokenize(current.text)
        token_count = len(tokens)

        prior_other = [len(tokenize(m.text)) for m in history if m.sender_role == "other"]
        prior_self = [len(tokenize(m.text)) for m in history if m.sender_role == "self"][-3:]
        avg_other = float(np.mean(prior_other)) if prior_other else float(max(8, token_count))
        avg_self = float(np.mean(prior_self)) if prior_self else avg_other

        baseline_ref = max(4.0, 0.6 * avg_other + 0.4 * avg_self)
        token_asymmetry = token_count / baseline_ref

        q_count = current.text.count("?")
        sentences = max(1, len([s for s in current.text.split(".") if s.strip()]))
        question_rate = float(np.clip(q_count / sentences, 0.0, 1.0))

        last_self = next((m for m in reversed(history) if m.sender_role == "self"), None)
        self_asked = "?" in last_self.text if last_self else False
        if self_asked and q_count > 0:
            q_recip = 1.0
        elif not self_asked and q_count > 0:
            q_recip = 0.7
        elif self_asked and q_count == 0:
            q_recip = -0.35
        else:
            q_recip = 0.0

        curr_content = {t for t in tokens if len(t) > 2 and t not in STOP_WORDS}
        prior_content = {t for m in history[-3:] for t in tokenize(m.text) if len(t) > 2 and t not in STOP_WORDS}
        if curr_content and prior_content:
            jaccard = len(curr_content & prior_content) / len(curr_content | prior_content)
            topic_shift = float(np.clip(1.0 - jaccard, 0.0, 1.0))
        else:
            topic_shift = 0.25

        return EffortMetrics(
            token_count=token_count,
            token_asymmetry=token_asymmetry,
            question_rate=question_rate,
            question_reciprocity=q_recip,
            topic_shift_score=topic_shift,
        )
`,
  },
  {
    path: 'src/behavior_engine/extractors/semantic.py',
    language: 'python',
    summary: 'Deterministic lexicon + negation-scope + optional LLM plugin hook for valence, arousal, directness, and trust.',
    content: `from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Dict, Optional, Protocol

import numpy as np

from behavior_engine.extractors.linguistic import LinguisticMetrics, tokenize
from behavior_engine.extractors.temporal import TemporalMetrics
from behavior_engine.models.schemas import MessageEvent

POS_LEX: Dict[str, float] = {
    "love": 0.9, "great": 0.75, "good": 0.6, "awesome": 0.85, "glad": 0.7,
    "happy": 0.8, "appreciate": 0.8, "thanks": 0.65, "excited": 0.85, "perfect": 0.8,
    "agree": 0.5, "warm": 0.65, "trust": 0.75, "grateful": 0.85, "clear": 0.55,
    "helpful": 0.7, "calm": 0.5, "aligned": 0.6, "haha": 0.5, "yes": 0.35,
}

NEG_LEX: Dict[str, float] = {
    "hate": -0.95, "angry": -0.85, "furious": -0.95, "annoyed": -0.7,
    "frustrating": -0.8, "frustrated": -0.8, "upset": -0.75, "bad": -0.65,
    "wrong": -0.6, "broken": -0.7, "fail": -0.75, "blocked": -0.65, "problem": -0.5,
    "ignored": -0.75, "stressed": -0.65, "worried": -0.55, "awkward": -0.55,
    "whatever": -0.6, "hurt": -0.8, "unacceptable": -0.85, "cannot": -0.45,
}

INTENSIFIERS = {"very", "really", "extremely", "super", "totally", "completely", "seriously", "honestly"}
NEGATIONS = {"not", "no", "never", "don't", "dont", "didn't", "didnt", "can't", "cant", "won't", "wont"}
URGENCY_WORDS = {"urgent", "asap", "immediately", "now", "critical", "why", "cannot", "deadline", "today", "frustrating"}
OPENNESS_PHRASES = ("i feel", "honestly", "to be honest", "between us", "i appreciate", "grateful", "my concern", "i care")


class SemanticPlugin(Protocol):
    def score(self, text: str) -> Optional[Dict[str, float]]: ...


@dataclass(frozen=True)
class SemanticMetrics:
    valence_raw: float
    arousal_raw: float
    directness_raw: float
    trust_raw: float
    openness_score: float


class SemanticExtractor:
    def __init__(self, plugin: Optional[SemanticPlugin] = None) -> None:
        self.plugin = plugin

    def extract(
        self,
        current: MessageEvent,
        linguistic: LinguisticMetrics,
        temporal: TemporalMetrics,
    ) -> SemanticMetrics:
        tokens = tokenize(current.text)
        denom = max(1, len(tokens))

        sent_sum = 0.0
        hits = 0
        intensity_hits = 0

        for idx, tok in enumerate(tokens):
            if tok in URGENCY_WORDS:
                intensity_hits += 1
            base = POS_LEX.get(tok, NEG_LEX.get(tok, 0.0))
            if base != 0.0:
                mod = 1.0
                prev1 = tokens[idx - 1] if idx > 0 else ""
                prev2 = tokens[idx - 2] if idx > 1 else ""
                if prev1 in INTENSIFIERS:
                    mod *= 1.35
                if prev1 in NEGATIONS or prev2 in NEGATIONS:
                    mod *= -0.75
                sent_sum += base * mod
                hits += 1

        if hits > 0:
            valence = math.tanh(sent_sum / math.sqrt(hits + 0.5))
        elif len(tokens) <= 2 and current.text.strip().lower() in {"k", "ok", "fine", "whatever"}:
            valence = -0.35
        else:
            valence = 0.05

        exclam_density = float(np.clip(current.text.count("!") / max(1.0, len(current.text) / 25.0), 0.0, 1.0))
        alpha = [c for c in current.text if c.isalpha()]
        upper_ratio = sum(1 for c in alpha if c.isupper()) / max(1, len(alpha))
        caps_var = float(np.clip((upper_ratio - 0.08) * 3.2, 0.0, 1.0))
        intensity_density = float(np.clip(intensity_hits / max(1.0, denom * 0.35), 0.0, 1.0))

        raw_a = 0.34 * exclam_density + 0.26 * caps_var + 0.24 * intensity_density + 0.16 * temporal.burstiness
        low_energy = -0.35 if (len(tokens) <= 4 and "!" not in current.text and intensity_hits == 0) else 0.0
        arousal = float(np.clip(raw_a * 2.0 - 0.55 + low_energy, -1.0, 1.0))

        imperative = 0.25 if (tokens and tokens[0] in {"send", "give", "tell", "fix", "clarify", "check", "confirm"}) else 0.0
        clear = 0.2 if (len(tokens) >= 4 and linguistic.hedging_ratio < 0.06) else 0.0
        directness = float(np.clip(0.45 + imperative + clear - 2.4 * linguistic.hedging_ratio, -1.0, 1.0))

        lower = current.text.lower()
        open_hits = sum(1 for p in OPENNESS_PHRASES if p in lower)
        openness = float(np.clip(open_hits * 0.35 + linguistic.plural_we_ratio * 2.2, 0.0, 1.0))

        lsm_mapped = linguistic.lsm_score * 2.0 - 1.0
        trust = float(np.clip(0.58 * lsm_mapped + 0.27 * (openness * 2.0 - 0.4) + 0.15 * valence, -1.0, 1.0))

        if self.plugin is not None:
            override = self.plugin.score(current.text)
            if override:
                valence = float(np.clip(override.get("valence", valence), -1.0, 1.0))
                arousal = float(np.clip(override.get("arousal", arousal), -1.0, 1.0))

        return SemanticMetrics(
            valence_raw=float(np.clip(valence, -1.0, 1.0)),
            arousal_raw=arousal,
            directness_raw=directness,
            trust_raw=trust,
            openness_score=openness,
        )
`,
  },
];
