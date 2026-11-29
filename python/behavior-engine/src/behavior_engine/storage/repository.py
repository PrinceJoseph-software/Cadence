from __future__ import annotations

from datetime import timezone
from typing import Dict, List

from sqlalchemy import create_engine, delete, event, select
from sqlalchemy.orm import sessionmaker

from behavior_engine.models.db_models import (
    Base,
    ConversationORM,
    MessageORM,
    ParticipantORM,
    StateSnapshotORM,
    TransitionMatrixORM,
)
from behavior_engine.models.schemas import ContextType, MessageEvent, StateSnapshot


def conversation_id_for(participant_id: str, context: ContextType) -> str:
    return f"{participant_id}:{context.value}"


class BehaviorRepository:
    def __init__(self, database_url: str = "sqlite:///./behavior_engine.db") -> None:
        self.engine = create_engine(database_url, future=True)
        if self.engine.dialect.name == "sqlite":
            # SQLite ignores ON DELETE CASCADE unless foreign keys are switched on per connection.
            @event.listens_for(self.engine, "connect")
            def _fk_on(dbapi_conn, _record):  # pragma: no cover - trivial
                dbapi_conn.execute("PRAGMA foreign_keys=ON")

        Base.metadata.create_all(self.engine)
        self._session_factory = sessionmaker(bind=self.engine, expire_on_commit=False)

    def ensure_conversation(self, participant_id: str, display_name: str, context: ContextType) -> str:
        conv_id = conversation_id_for(participant_id, context)
        with self._session_factory() as session:
            participant = session.get(ParticipantORM, participant_id)
            if participant is None:
                session.add(ParticipantORM(id=participant_id, display_name=display_name))
            elif display_name and participant.display_name != display_name:
                participant.display_name = display_name
            if session.get(ConversationORM, conv_id) is None:
                session.add(ConversationORM(id=conv_id, participant_id=participant_id, context_tag=context.value))
            session.commit()
        return conv_id

    def save_messages(self, conversation_id: str, events: List[MessageEvent]) -> int:
        """Inserts messages not yet stored for this conversation; returns how many were new."""
        inserted = 0
        with self._session_factory() as session:
            for ev in events:
                if session.get(MessageORM, (conversation_id, ev.id)) is not None:
                    continue
                session.add(
                    MessageORM(
                        conversation_id=conversation_id,
                        id=ev.id,
                        sender_role=ev.sender_role,
                        sender_name=ev.sender_name,
                        sent_at=ev.timestamp,
                        body=ev.text,
                    )
                )
                inserted += 1
            session.commit()
        return inserted

    @staticmethod
    def _to_event(row: MessageORM, participant_id: str, context: ContextType) -> MessageEvent:
        ts = row.sent_at if row.sent_at.tzinfo else row.sent_at.replace(tzinfo=timezone.utc)
        return MessageEvent(
            id=row.id,
            participant_id=participant_id,
            sender_role=row.sender_role,  # type: ignore[arg-type]
            sender_name=row.sender_name,
            timestamp=ts,
            text=row.body,
            context=context,
        )

    def load_events(self, participant_id: str, context: ContextType, limit: int = 1000) -> List[MessageEvent]:
        """The most recent `limit` messages of a conversation, in chronological order."""
        conv_id = conversation_id_for(participant_id, context)
        with self._session_factory() as session:
            stmt = (
                select(MessageORM)
                .where(MessageORM.conversation_id == conv_id)
                .order_by(MessageORM.sent_at.desc(), MessageORM.id.desc())
                .limit(limit)
            )
            rows = list(session.scalars(stmt).all())
        rows.reverse()
        return [self._to_event(r, participant_id, context) for r in rows]

    def save_snapshots(self, conversation_id: str, snapshots: List[StateSnapshot]) -> None:
        """Replaces the stored snapshot series for a conversation with a freshly computed one."""
        with self._session_factory() as session:
            session.execute(delete(StateSnapshotORM).where(StateSnapshotORM.conversation_id == conversation_id))
            for snap in snapshots:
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
                        archetype_confidence=snap.archetype_confidence,
                        lsm_score=snap.lsm_score,
                    )
                )
            session.commit()

    def save_transition_counts(self, conversation_id: str, counts_payload: Dict[str, Dict[str, Dict[str, int]]]) -> None:
        with self._session_factory() as session:
            existing = session.scalar(
                select(TransitionMatrixORM).where(TransitionMatrixORM.conversation_id == conversation_id)
            )
            if existing is None:
                session.add(TransitionMatrixORM(conversation_id=conversation_id, counts_payload=counts_payload))
            else:
                existing.counts_payload = counts_payload
            session.commit()

    def delete_participant(self, participant_id: str) -> bool:
        """Erases a participant and (via cascades) every conversation, message and derived state."""
        with self._session_factory() as session:
            conv_ids = list(
                session.scalars(select(ConversationORM.id).where(ConversationORM.participant_id == participant_id))
            )
            for model in (StateSnapshotORM, TransitionMatrixORM, MessageORM):
                session.execute(delete(model).where(model.conversation_id.in_(conv_ids)))
            session.execute(delete(ConversationORM).where(ConversationORM.participant_id == participant_id))
            result = session.execute(delete(ParticipantORM).where(ParticipantORM.id == participant_id))
            session.commit()
            return (result.rowcount or 0) > 0
