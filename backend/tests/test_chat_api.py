"""HTTP-level tests for the chat REST endpoints (POST /chat, GET
/conversations/{id}, GET /conversations, POST /chat/stream): wiring, grounding
flag in the JSON body, citations, fallback shape, streaming, and 404/503
behaviour."""

import json
import uuid

from app.main import app
from app.rag.chat_service import RagService
from app.rag.indexer import run_indexer
from tests.fakes import FakeCompleter, FakeEmbedder, FakeTavily


def _parse_sse(text: str) -> list[tuple[str, dict]]:
    """Parse an SSE body into [(event, data_dict), ...]."""
    events: list[tuple[str, dict]] = []
    event, data = None, []
    for raw_line in text.split("\n"):
        if raw_line == "":
            if event is not None:
                events.append((event, json.loads("\n".join(data))))
            event, data = None, []
            continue
        if raw_line.startswith("event: "):
            event = raw_line[len("event: "):]
        elif raw_line.startswith("data: "):
            data.append(raw_line[len("data: "):])
    if event is not None:
        events.append((event, json.loads("\n".join(data))))
    return events


async def _install_service(api, *, threshold, completer=None, searcher=None):
    """Index the seeded DB and install a fake-based RagService on the app."""
    from app.database import SessionLocal

    async with SessionLocal() as session:
        await run_indexer(session, FakeEmbedder())
    svc = RagService(
        embedder=FakeEmbedder(),
        responder=completer or FakeCompleter("Assistant reply."),
        web_searcher=searcher,
        top_k=5,
        similarity_threshold=threshold,
    )
    app.state.rag = svc
    return svc


async def test_post_chat_grounded_with_citations(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post("/chat", json={"message": "krishna janmashtami", "device_id": "dev-1"})

    assert resp.status_code == 200
    body = resp.json()
    assert body["grounded"] is True
    assert body["message"]
    assert body["mode"] == "factual"
    assert any(c["slug"] == "krishna-janmashtami" for c in body["citations"])


async def test_post_chat_conversational_register(db, api):
    await _install_service(api, threshold=0.99)
    resp = await api.post("/chat", json={"message": "I feel anxious, please help me.", "device_id": "dev-1"})
    assert resp.status_code == 200
    assert resp.json()["mode"] == "conversational"


async def test_post_chat_fallback_shape(db, api):
    searcher = FakeTavily()
    await _install_service(api, threshold=0.99, searcher=searcher)
    resp = await api.post("/chat", json={"message": "unrelated stock market query", "device_id": "dev-1"})

    assert resp.status_code == 200
    body = resp.json()
    assert body["grounded"] is False
    assert body["citations"] == []
    assert searcher.called is True


async def test_conversation_history_via_api(db, api):
    svc = await _install_service(api, threshold=0.0)
    first = await api.post("/chat", json={"message": "krishna janmashtami", "device_id": "dev-1"})
    conv_id = first.json()["conversation_id"]

    second = await api.post("/chat", json={"message": "what should we do on this day?", "conversation_id": conv_id, "device_id": "dev-1"})
    assert second.status_code == 200
    assert second.json()["conversation_id"] == conv_id

    conv = await api.get(f"/conversations/{conv_id}")
    assert conv.status_code == 200
    messages = conv.json()["messages"]
    assert len(messages) == 4
    assert [m["role"] for m in messages] == ["user", "assistant", "user", "assistant"]
    assert svc.responder.calls[1], "history was supplied to the model on the second turn"


async def test_conversation_history_returns_enriched_citations(db, api):
    """Reloaded history must carry the same enriched citation shape POST /chat
    returns (node_id, slug, title, node_type) — not just raw UUIDs — so the
    app can render tappable citation chips for past messages."""
    await _install_service(api, threshold=0.0)
    chat = await api.post("/chat", json={"message": "krishna janmashtami", "device_id": "dev-1"})
    assert chat.status_code == 200
    conv_id = chat.json()["conversation_id"]

    live_assistant = next(
        m for m in chat.json()["citations"] if m["slug"] == "krishna-janmashtami"
    )

    conv = await api.get(f"/conversations/{conv_id}")
    assert conv.status_code == 200
    assistant_msgs = [m for m in conv.json()["messages"] if m["role"] == "assistant"]
    assert assistant_msgs, "expected at least one assistant message in history"

    cited = assistant_msgs[0]["citations"]
    assert cited, "expected enriched citations on the persisted assistant message"
    assert all(field in cited[0] for field in ("node_id", "slug", "title", "node_type"))

    janmashtami = next(c for c in cited if c["slug"] == "krishna-janmashtami")
    assert janmashtami["title"] == live_assistant["title"]
    assert janmashtami["node_id"] == live_assistant["node_id"]
    assert janmashtami["node_type"] == live_assistant["node_type"]
    assert janmashtami["slug"], "citation slug must be present, not just the raw UUID"


async def test_unknown_conversation_on_post_is_404(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post("/chat", json={"message": "hi", "conversation_id": str(uuid.uuid4()), "device_id": "dev-1"})
    assert resp.status_code == 404


async def test_get_missing_conversation_is_404(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.get(f"/conversations/{uuid.uuid4()}")
    assert resp.status_code == 404


async def test_missing_service_is_503(db, api, monkeypatch):
    monkeypatch.setattr(app.state, "rag", None, raising=False)
    resp = await api.post("/chat", json={"message": "hello", "device_id": "dev-1"})
    assert resp.status_code == 503


async def test_request_validates_shape(db, api):
    await _install_service(api, threshold=0.0)
    assert (await api.post("/chat", json={"message": "", "device_id": "dev-1"})).status_code == 422
    assert (await api.post("/chat", json={"unknown": 1, "device_id": "dev-1"})).status_code == 422


async def test_chat_requires_identity(db, api):
    """POST /chat without any device_id or session_id is rejected (400) when
    chat_require_identity is on, so abuse cannot hide behind fresh UUIDs."""
    await _install_service(api, threshold=0.0)
    resp = await api.post("/chat", json={"message": "krishna janmashtami"})
    assert resp.status_code == 400
    assert "device_id" in resp.json()["detail"].lower()


async def test_chat_accepts_session_id_as_identity(db, api):
    """A session_id alone (existing clients) must still satisfy identity."""
    await _install_service(api, threshold=0.0)
    resp = await api.post(
        "/chat",
        json={"message": "krishna janmashtami", "session_id": str(uuid.uuid4())},
    )
    assert resp.status_code == 200


async def test_chat_rate_limit_429_after_budget(db, api):
    """A device with a tiny budget is allowed budget requests, then blocked
    with 429 + Retry-After until the daily bucket rolls over."""
    from app.main import app
    from app.rate_limit import RateLimiter

    await _install_service(api, threshold=0.0)
    strict = RateLimiter(daily_budget=3, min_interval_seconds=0.0)
    app.state.rate_limiter = strict

    for _ in range(3):
        resp = await api.post("/chat", json={"message": "shiva", "device_id": "broke-dev"})
        assert resp.status_code == 200

    blocked = await api.post("/chat", json={"message": "shiva", "device_id": "broke-dev"})
    assert blocked.status_code == 429
    assert "Retry-After" in blocked.headers
    assert int(blocked.headers["Retry-After"]) >= 1

    # A different device is unaffected by the first device's budget.
    other = await api.post("/chat", json={"message": "shiva", "device_id": "other-dev"})
    assert other.status_code == 200


async def test_chat_min_interval_429(db, api):
    """Rapid consecutive turns from one identity are throttled."""
    from app.main import app
    from app.rate_limit import RateLimiter

    await _install_service(api, threshold=0.0)
    app.state.rate_limiter = RateLimiter(daily_budget=1_000, min_interval_seconds=60.0)

    first = await api.post("/chat", json={"message": "shiva", "device_id": "slow-dev"})
    assert first.status_code == 200

    second = await api.post("/chat", json={"message": "shiva", "device_id": "slow-dev"})
    assert second.status_code == 429


async def test_delete_conversation_cascades(db, api):
    """DELETE /conversations/{id} returns 204 and removes the conversation and
    its messages from the database."""
    await _install_service(api, threshold=0.0)
    chat = await api.post("/chat", json={"message": "krishna janmashtami", "device_id": "dev-del"})
    assert chat.status_code == 200
    conv_id = chat.json()["conversation_id"]

    deleted = await api.delete(f"/conversations/{conv_id}")
    assert deleted.status_code == 204

    gone = await api.get(f"/conversations/{conv_id}")
    assert gone.status_code == 404

    from app.database import SessionLocal
    from sqlalchemy import func, select
    from app.models import Message

    async with SessionLocal() as session:
        count = (await session.execute(
            select(func.count()).select_from(Message).where(Message.conversation_id == conv_id)
        )).scalar_one()
    assert count == 0


async def test_delete_missing_conversation_is_404(db, api):
    resp = await api.delete(f"/conversations/{uuid.uuid4()}")
    assert resp.status_code == 404


# -- GET /conversations (device-scoped history list) ------------------------


async def test_list_conversations_scoped_to_device_with_recency_order(db, api):
    """Note: run_seed only truncates content tables, so conversation/history
    rows persist across invocations of the test DB. Every run therefore uses a
    freshly generated device id and asserts only on rows it created. The second
    conversation is inserted after the first, so under deterministic timestamps
    it is unambiguous that its (assistant) message is the most recent."""
    device = f"list-dev-{uuid.uuid4()}"
    await _install_service(api, threshold=0.0)
    await api.post("/chat", json={"message": "first turn", "device_id": device})
    second = await api.post(
        "/chat", json={"message": "second turn", "device_id": device}
    )
    second_id = second.json()["conversation_id"]

    lst = await api.get("/conversations", params={"device_id": device})
    assert lst.status_code == 200
    rows = lst.json()
    assert len(rows) == 2
    assert rows[0]["id"] == second_id, "most recent conversation must come first"
    assert all(r["message_count"] == 2 for r in rows)
    assert rows[0]["last_message_role"] == "assistant"
    assert rows[0]["last_message"] == "Assistant reply."

    # A different, empty device sees nothing.
    lst = await api.get(
        "/conversations", params={"device_id": f"other-list-{uuid.uuid4()}"}
    )
    assert lst.status_code == 200
    assert lst.json() == []


async def test_list_conversations_ignores_message_sources(db, api):
    """Another device's conversations never leak into a list response."""
    a_dev = f"a-dev-{uuid.uuid4()}"
    b_dev = f"b-dev-{uuid.uuid4()}"
    await _install_service(api, threshold=0.0)
    await api.post("/chat", json={"message": "mine", "device_id": a_dev})
    await api.post("/chat", json={"message": "yours", "device_id": b_dev})

    lst = await api.get("/conversations", params={"device_id": a_dev})
    assert lst.status_code == 200
    rows = lst.json()
    assert len(rows) == 1
    assert rows[0]["last_message"] == "Assistant reply."
    assert rows[0]["last_message_role"] == "assistant"


# -- POST /chat/stream (SSE) -----------------------------------------------


async def test_stream_chat_replays_answer_and_grounding(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post(
        "/chat/stream", json={"message": "krishna janmashtami", "device_id": "stream-dev"}
    )
    assert resp.status_code == 200
    assert "text/event-stream" in resp.headers["content-type"]

    events = _parse_sse(resp.text)
    deltas = [d["text"] for e, d in events if e == "delta"]
    done = next(d for e, d in events if e == "done")
    assert "".join(deltas) == "Assistant reply."
    assert done["grounded"] is True
    assert done["mode"] == "factual"
    assert done["conversation_id"]

    conv = await api.get(f"/conversations/{done['conversation_id']}")
    assert conv.status_code == 200
    assert len(conv.json()["messages"]) == 2
    assert conv.json()["messages"][1]["content"] == "Assistant reply."


async def test_stream_chat_uses_responder_stream_path(db, api):
    svc = await _install_service(api, threshold=0.0)
    resp = await api.post(
        "/chat/stream", json={"message": "shiva", "device_id": "stream-dev-2"}
    )
    assert resp.status_code == 200
    events = _parse_sse(resp.text)
    assert len([d for e, d in events if e == "delta"]) >= 2, "expected word-level deltas"
    assert svc.responder.stream_calls, "stream path must be used when available"


async def test_stream_chat_requires_identity(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post("/chat/stream", json={"message": "hi"})
    assert resp.status_code == 400
    assert "device_id" in resp.json()["detail"].lower()


async def test_stream_chat_rate_limited_before_stream(db, api):
    from app.main import app as main_app
    from app.rate_limit import RateLimiter

    await _install_service(api, threshold=0.0)
    main_app.state.rate_limiter = RateLimiter(daily_budget=1, min_interval_seconds=0.0)

    first = await api.post(
        "/chat/stream", json={"message": "shiva", "device_id": "slow-stream-dev"}
    )
    assert first.status_code == 200
    blocked = await api.post(
        "/chat/stream", json={"message": "shiva", "device_id": "slow-stream-dev"}
    )
    assert blocked.status_code == 429
    assert "Retry-After" in blocked.headers


async def test_stream_chat_unknown_conversation_is_404(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post(
        "/chat/stream",
        json={
            "message": "hi",
            "conversation_id": str(uuid.uuid4()),
            "device_id": "stream-dev-404",
        },
    )
    assert resp.status_code == 404


async def test_stream_chat_persists_exactly_once_across_turns(db, api):
    await _install_service(api, threshold=0.0)
    first = await api.post(
        "/chat/stream", json={"message": "first", "device_id": "stream-multi"}
    )
    conv_id = next(d["conversation_id"] for e, d in _parse_sse(first.text) if e == "done")

    second = await api.post(
        "/chat/stream",
        json={
            "message": "second",
            "conversation_id": conv_id,
            "device_id": "stream-multi",
        },
    )
    assert second.status_code == 200
    conv = await api.get(f"/conversations/{conv_id}")
    assert conv.status_code == 200
    assert len(conv.json()["messages"]) == 4


# -- POST /conversations/{id}/regenerate ------------------------------------


async def test_regenerate_replaces_last_exchange_without_duplication(db, api):
    await _install_service(api, threshold=0.0)
    chat = await api.post(
        "/chat", json={"message": "who is shiva?", "device_id": "reg-dev"}
    )
    assert chat.status_code == 200
    conv_id = chat.json()["conversation_id"]

    regen = await api.post(
        f"/conversations/{conv_id}/regenerate",
        json={"device_id": "reg-dev"},
    )
    assert regen.status_code == 200
    body = regen.json()
    assert body["conversation_id"] == conv_id
    assert body["message"]
    assert body["mode"] == "factual"

    conv = await api.get(f"/conversations/{conv_id}")
    assert conv.status_code == 200
    messages = conv.json()["messages"]
    assert len(messages) == 2, "regenerate must replace, not append, the last turn"
    assert [m["role"] for m in messages] == ["user", "assistant"]
    assert messages[0]["content"] == "who is shiva?"
    # The regenerated answer persists with its grounding/citations.
    assert messages[1]["content"] == regen.json()["message"]


async def test_regenerate_requires_identity(db, api):
    await _install_service(api, threshold=0.0)
    chat = await api.post("/chat", json={"message": "shiva", "device_id": "reg-id-dev"})
    conv_id = chat.json()["conversation_id"]
    resp = await api.post(f"/conversations/{conv_id}/regenerate", json={})
    assert resp.status_code == 400


async def test_regenerate_missing_conversation_404(db, api):
    await _install_service(api, threshold=0.0)
    resp = await api.post(
        f"/conversations/{uuid.uuid4()}/regenerate", json={"device_id": "reg-404-dev"}
    )
    assert resp.status_code == 404


async def test_regenerate_without_exchange_is_409(db, api):
    from app.database import SessionLocal
    from app.models import Conversation

    await _install_service(api, threshold=0.0)
    async with SessionLocal() as session:
        conv = Conversation(session_id=uuid.uuid4(), device_id="reg-empty-dev")
        session.add(conv)
        await session.commit()
        conv_id = conv.id

    resp = await api.post(
        f"/conversations/{conv_id}/regenerate", json={"device_id": "reg-empty-dev"}
    )
    assert resp.status_code == 409


async def test_regenerate_rate_limited_before_stream(db, api):
    from app.main import app as main_app
    from app.rate_limit import RateLimiter

    await _install_service(api, threshold=0.0)
    main_app.state.rate_limiter = RateLimiter(daily_budget=2, min_interval_seconds=0.0)

    chat = await api.post(
        "/chat", json={"message": "shiva", "device_id": "slow-reg-dev"}
    )
    conv_id = chat.json()["conversation_id"]
    regen = await api.post(
        f"/conversations/{conv_id}/regenerate", json={"device_id": "slow-reg-dev"}
    )
    assert regen.status_code == 200
    blocked = await api.post(
        f"/conversations/{conv_id}/regenerate", json={"device_id": "slow-reg-dev"}
    )
    assert blocked.status_code == 429