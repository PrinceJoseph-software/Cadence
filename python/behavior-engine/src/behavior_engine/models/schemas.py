from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Dict, List, Literal, Optional, Tuple

from pydantic import BaseModel, Field


class ContextType(str, Enum):
    CASUAL = "casual"
    WORK = "work"
    CONFLICT = "conflict"
    DEEP = "deep"


class PolicyGoal(str, Enum):
    BUILD_RAPPORT = "build_rapport"
    DE_ESCALATE = "de_escalate"
    EXTRACT_CLARITY = "extract_clarity"
    MAINTAIN_EQUILIBRIUM = "maintain_equilibrium"


class Archetype(str, Enum):
    RECEPTIVE_WARM = "receptive_warm"
    ANALYTICAL_NEUTRAL = "analytical_neutral"
    GUARDED_DEFENSIVE = "guarded_defensive"
    WITHDRAWN_LOW_BANDWIDTH = "withdrawn_low_bandwidth"
    VOLATILE_HIGH_AROUSAL = "volatile_high_arousal"


class ActionStrategy(str, Enum):
    VALIDATE_EMPATHIZE = "validate_empathize"
    DIRECT_CLARIFY = "direct_clarify"
    MIRROR_PACE = "mirror_pace"
    STRATEGIC_SPACE = "strategic_space"
    DEESCALATE_ANCHOR = "deescalate_anchor"
    PLAYFUL_REFRAME = "playful_reframe"


class MessageEvent(BaseModel):
    id: str
    participant_id: str
    sender_role: Literal["self", "other"]
    sender_name: str
    timestamp: datetime
    text: str = Field(min_length=1)
    context: ContextType = ContextType.CASUAL


class Vector5D(BaseModel):
    """Unbounded 5D vector (used for the anomaly S_short - S_base, which lies in [-2, 2])."""

    valence: float
    arousal: float
    engagement: float
    directness: float
    trust: float

    def as_list(self) -> List[float]:
        return [self.valence, self.arousal, self.engagement, self.directness, self.trust]


class StateVector(BaseModel):
    valence: float = Field(ge=-1.0, le=1.0)
    arousal: float = Field(ge=-1.0, le=1.0)
    engagement: float = Field(ge=-1.0, le=1.0)
    directness: float = Field(ge=-1.0, le=1.0)
    trust: float = Field(ge=-1.0, le=1.0)

    def as_list(self) -> List[float]:
        return [self.valence, self.arousal, self.engagement, self.directness, self.trust]


class StateSnapshot(BaseModel):
    step_index: int
    message_id: str
    timestamp: datetime
    observation: StateVector
    short_term: StateVector
    baseline: StateVector
    anomaly: Vector5D
    anomaly_norm: float
    drift_velocity: StateVector
    archetype: Archetype
    archetype_confidence: float
    archetype_probabilities: Dict[str, float] = Field(default_factory=dict)
    emotion_mix: Dict[str, float] = Field(default_factory=dict)
    salient_emotion: str = "neutral"
    preceding_self_action: Optional["ActionStrategy"] = None
    lsm_score: float = Field(ge=0.0, le=1.0)
    lsm_categories: Dict[str, float]
    delta_seconds: Optional[float] = None
    latency_z_score: float = 0.0
    token_asymmetry: float = 1.0


class BehavioralRules(BaseModel):
    word_count_range: Tuple[int, int]
    ask_question: Literal["yes_open", "yes_binary", "no_statement"]
    tone_calibration: str
    avoid: List[str]
    example_framing: str


class PolicyRecommendation(BaseModel):
    goal: PolicyGoal
    current_archetype: Archetype
    top_action: ActionStrategy
    confidence: float = Field(ge=0.0, le=1.0)
    expected_utility: float
    action_utilities: Dict[ActionStrategy, float]
    empirical_share: float = Field(ge=0.0, le=1.0, default=0.0)
    preference_margin: float = Field(ge=0.0, default=0.0)
    rules: BehavioralRules
    diagnostic_summary: str
    shift_alerts: List[str] = Field(default_factory=list)
