from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    import importlib

    import behavior_engine.interfaces.api as api

    api = importlib.reload(api)
    return TestClient(api.app)


def _ev(pid, i, role, text, minute):
    t = datetime(2026, 1, 1, 9, tzinfo=timezone.utc) + timedelta(minutes=minute)
    return {
        "id": f"m{i}",
        "participant_id": pid,
        "sender_role": role,
        "sender_name": "Me" if role == "self" else pid.title(),
        "timestamp": t.isoformat(),
        "text": text,
        "context": "casual",
    }


def test_same_message_ids_in_two_conversations_are_both_stored(client) -> None:
    r1 = client.post("/ingest", json={"events": [_ev("alice", 1, "self", "hi alice", 0), _ev("alice", 2, "other", "hey! great to hear", 1)]})
    r2 = client.post("/ingest", json={"events": [_ev("bob", 1, "self", "hi bob", 0), _ev("bob", 2, "other", "busy now", 1)]})
    assert r1.json()["ingested"] == 2 and r2.json()["ingested"] == 2
    assert client.get("/profile/bob?context=casual").json()["messages_analyzed"] == 1
    assert client.get("/analyze/alice?context=casual").status_code == 200


def test_participant_name_comes_from_their_messages(client) -> None:
    client.post("/ingest", json={"events": [_ev("carol", 1, "self", "hi", 0), _ev("carol", 2, "other", "hello", 1)]})
    from behavior_engine.interfaces import api

    from behavior_engine.models.db_models import ParticipantORM

    with api.repo._session_factory() as s:
        assert s.get(ParticipantORM, "carol").display_name == "Carol"


def test_recommendation_responds_to_anger(client) -> None:
    calm = client.post("/recommend?goal=de_escalate", json={"events": [_ev("x", 1, "other", "Thanks, that works for me.", 0)]}).json()
    angry = client.post(
        "/recommend?goal=de_escalate",
        json={"events": [_ev("x", 1, "other", "I am FURIOUS, this is completely unacceptable!!", 0)]},
    ).json()
    assert angry["top_action"] == "deescalate_anchor"
    assert calm["current_archetype"] != angry["current_archetype"]


def test_delete_participant_erases_data(client) -> None:
    client.post("/ingest", json={"events": [_ev("dave", 1, "other", "hello", 0)]})
    assert client.delete("/participants/dave").json() == {"deleted": True}
    assert client.get("/profile/dave?context=casual").status_code == 404


def test_api_keys_enforced_when_configured(tmp_path, monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'k.db'}")
    monkeypatch.setenv("API_KEYS", "secret")
    import importlib

    import behavior_engine.interfaces.api as api

    c = TestClient(importlib.reload(api).app)
    body = {"events": [_ev("x", 1, "other", "hello", 0)]}
    assert c.post("/recommend", json=body).status_code == 401
    assert c.post("/recommend", json=body, headers={"X-API-Key": "secret"}).status_code == 200
