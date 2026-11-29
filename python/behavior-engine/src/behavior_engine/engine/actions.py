from __future__ import annotations

import re
from typing import List, Optional

from behavior_engine import _constants as C
from behavior_engine.extractors.core import tokenize
from behavior_engine.models.schemas import ActionStrategy, Archetype, MessageEvent

_PLAYFUL_EMOJI_RE = re.compile(C.SELF_PLAYFUL_EMOJI_PATTERN)


def infer_self_action(
    msg: MessageEvent, prev_other_archetype: Optional[Archetype], tokens: Optional[List[str]] = None
) -> ActionStrategy:
    """Keyword heuristic for which strategy *your* message used (port of inferSelfActionStrategy)."""
    lower = msg.text.lower()
    tokens = tokens if tokens is not None else tokenize(msg.text)
    has_empathy = any(m in lower for m in C.OPENNESS_MARKERS) or any(p in lower for p in C.SELF_EMPATHY_PHRASES)
    has_playful = any(p in lower for p in C.SELF_PLAYFUL_PHRASES) or bool(_PLAYFUL_EMOJI_RE.search(msg.text))
    has_calm = any(p in lower for p in C.SELF_CALM_PHRASES)
    has_space = any(p in lower for p in C.SELF_SPACE_PHRASES) or (len(tokens) <= 10 and "?" not in msg.text)
    has_question = "?" in msg.text
    has_mirror = any(p in lower for p in C.SELF_MIRROR_PHRASES)

    if prev_other_archetype == Archetype.VOLATILE_HIGH_AROUSAL and (has_calm or has_empathy):
        return ActionStrategy.DEESCALATE_ANCHOR
    if has_mirror and not has_question:
        return ActionStrategy.MIRROR_PACE
    if has_empathy:
        return ActionStrategy.VALIDATE_EMPATHIZE
    if has_playful:
        return ActionStrategy.PLAYFUL_REFRAME
    if has_space and len(tokens) <= 16:
        return ActionStrategy.STRATEGIC_SPACE
    if has_question or len(tokens) <= 24:
        return ActionStrategy.DIRECT_CLARIFY
    return ActionStrategy.MIRROR_PACE
