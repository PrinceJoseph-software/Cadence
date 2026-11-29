import type { RepoFile } from './types';

export const MODELS_STORAGE_FILES: RepoFile[] = [
  {
    path: 'src/behavior_engine/__init__.py',
    language: 'python',
    summary: 'Package root exporting version and core orchestrator.',
    content: `"""BehaviorEngine: Computational behavioral modeling and reaction-policy engine."""

from behavior_engine.config import EngineSettings

__version__ = "0.1.0"
__all__ = ["EngineSettings", "__version__"]
`,
  },
  {
    path: 'src/behavior_engine/config.py',
    language: 'python',
    summary: 'Environment configuration, EMA decay rates, drift window, and Laplace smoothing parameters.',
    content: `from __future__ import annotations

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class EngineSettings(BaseSettings):
    """Runtime configuration and dynamical systems hyperparameters."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = Field(default="sqlite:///./behavior_engine.db")
    alpha_short: float = Field(default=0.35, gt=0.0, le=1.0)
    alpha_base: float = Field(default=0.05, gt=0.0, le=1.0)
    drift_window: int = Field(default=4, ge=2, le=20)
    laplace_lambda: float = Field(default=1.0, gt=0.0)

    llm_provider: str = Field(default="none")
    llm_api_key: str = Field(default="")
    llm_model: str = Field(default="")
`,
  },
  {
    path: 'src/behavior_engine/models/__init__.py',
    language: 'python',
    summary: 'Models package exports.',
    content: `from behavior_engine.models.schemas import (
    ActionStrategy,
    Archetype,
    BehavioralRules,
    ContextType,
    MessageEvent,
    PolicyGoal,
    PolicyRecommendation,
    StateSnapshot,
    StateVector,
)

__all__ = [
    "ActionStrategy",
    "Archetype",
    "BehavioralRules",
    "ContextType",
    "MessageEvent",
    "PolicyGoal",
    "PolicyRecommendation",
    "StateSnapshot",
    "StateVector",
]
`,
  },
  {
    path: 'src/behavior_engine/models/schemas.py',
    language: 'python',
    summary: 'Strict Pydantic v2 schemas for MessageEvent, 5D StateVector, StateSnapshot, and PolicyRecommendation.',
    content: `from __future__ import annotations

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
    anomaly: StateVector
    anomaly_norm: float
    drift_velocity: StateVector
    archetype: Archetype
    archetype_confidence: float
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
    rules: BehavioralRules
    diagnostic_summary: str
    shift_alerts: List[str] = Field(default_factory=list)
`,
  },
  {
    path: 'src/behavior_engine/models/db_models.py',
    language: 'python',
    summary: 'SQLAlchemy 2.0 ORM models for Participants, Conversations, Messages, StateSnapshots, and TransitionMatrices.',
    content: `from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class ParticipantORM(Base):
    __tablename__ = "participants"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    display_name: Mapped[str] = mapped_column(String(128))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class ConversationORM(Base):
    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    participant_id: Mapped[str] = mapped_column(ForeignKey("participants.id", ondelete="CASCADE"))
    context_tag: Mapped[str] = mapped_column(String(32), index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class MessageORM(Base):
    __tablename__ = "messages"
    __table_args__ = (Index("ix_messages_conv_ts", "conversation_id", "sent_at"),)

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    conversation_id: Mapped[str] = mapped_column(ForeignKey("conversations.id", ondelete="CASCADE"))
    sender_role: Mapped[str] = mapped_column(String(16))
    sender_name: Mapped[str] = mapped_column(String(128))
    sent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    body: Mapped[str] = mapped_column(Text)


class StateSnapshotORM(Base):
    __tablename__ = "state_snapshots"
    __table_args__ = (Index("ix_snapshots_conv_ts", "conversation_id", "recorded_at"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[str] = mapped_column(ForeignKey("conversations.id", ondelete="CASCADE"))
    message_id: Mapped[str] = mapped_column(ForeignKey("messages.id", ondelete="CASCADE"))
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    obs_vector: Mapped[Dict[str, Any]] = mapped_column(JSON)
    short_term_vector: Mapped[Dict[str, Any]] = mapped_column(JSON)
    baseline_vector: Mapped[Dict[str, Any]] = mapped_column(JSON)
    drift_vector: Mapped[Dict[str, Any]] = mapped_column(JSON)
    archetype: Mapped[str] = mapped_column(String(48))
    lsm_score: Mapped[float] = mapped_column(Float)


class TransitionMatrixORM(Base):
    __tablename__ = "transition_matrices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    conversation_id: Mapped[str] = mapped_column(
        ForeignKey("conversations.id", ondelete="CASCADE"), unique=True
    )
    counts_payload: Mapped[Dict[str, Any]] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
`,
  },
  {
    path: 'src/behavior_engine/storage/__init__.py',
    language: 'python',
    summary: 'Storage repository exports.',
    content: `from behavior_engine.storage.repository import BehaviorRepository

__all__ = ["BehaviorRepository"]
`,
  },
  {
    path: 'src/behavior_engine/storage/repository.py',
    language: 'python',
    summary: 'SQLAlchemy persistence layer for participants, sliding-window message queries, snapshots, and transition matrices.',
    content: `from __future__ import annotations

from typing import Dict, List, Optional

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from behavior_engine.models.db_models import (
    Base,
    ConversationORM,
    MessageORM,
    ParticipantORM,
    StateSnapshotORM,
    TransitionMatrixORM,
)
from behavior_engine.models.schemas import ContextType, MessageEvent, StateSnapshot


class BehaviorRepository:
    def __init__(self, database_url: str = "sqlite:///./behavior_engine.db") -> None:
        self.engine = create_engine(database_url, future=True)
        Base.metadata.create_all(self.engine)
        self._session_factory = sessionmaker(bind=self.engine, expire_on_commit=False)

    def ensure_conversation(
        self, participant_id: str, display_name: str, context: ContextType
    ) -> str:
        conv_id = f"{participant_id}:{context.value}"
        with self._session_factory() as session:
            if session.get(ParticipantORM, participant_id) is None:
                session.add(ParticipantORM(id=participant_id, display_name=display_name))
            if session.get(ConversationORM, conv_id) is None:
                session.add(
                    ConversationORM(
                        id=conv_id, participant_id=participant_id, context_tag=context.value
                    )
                )
            session.commit()
        return conv_id

    def save_messages(self, conversation_id: str, events: List[MessageEvent]) -> None:
        with self._session_factory() as session:
            for ev in events:
                if session.get(MessageORM, ev.id) is None:
                    session.add(
                        MessageORM(
                            id=ev.id,
                            conversation_id=conversation_id,
                            sender_role=ev.sender_role,
                            sender_name=ev.sender_name,
                            sent_at=ev.timestamp,
                            body=ev.text,
                        )
                    )
            session.commit()

    def get_sliding_window(
        self, conversation_id: str, limit: int = 100
    ) -> List[MessageORM]:
        with self._session_factory() as session:
            stmt = (
                select(MessageORM)
                .where(MessageORM.conversation_id == conversation_id)
                .order_by(MessageORM.sent_at.asc())
                .limit(limit)
            )
            return list(session.scalars(stmt).all())

    def save_snapshot(self, conversation_id: str, snap: StateSnapshot) -> None:
        with self._session_factory() as session:
            session.add(
                StateSnapshotORM(
                    conversation_id=conversation_id,
                    message_id=snap.message_id,
                    recorded_at=snap.timestamp,
                    obs_vector=snap.observation.model_dump(),
                    short_term_vector=snap.short_term.model_dump(),
                    baseline_vector=snap.baseline.model_dump(),
                    drift_vector=snap.drift_velocity.model_dump(),
                    archetype=snap.archetype.value,
                    lsm_score=snap.lsm_score,
                )
            )
            session.commit()

    def save_transition_counts(
        self, conversation_id: str, counts_payload: Dict[str, Dict[str, Dict[str, int]]]
    ) -> None:
        with self._session_factory() as session:
            existing: Optional[TransitionMatrixORM] = session.scalar(
                select(TransitionMatrixORM).where(
                    TransitionMatrixORM.conversation_id == conversation_id
                )
            )
            if existing is None:
                session.add(
                    TransitionMatrixORM(
                        conversation_id=conversation_id, counts_payload=counts_payload
                    )
                )
            else:
                existing.counts_payload = counts_payload
            session.commit()
`,
  },
];
