"""Pipeline tests for the chat service: retrieval grounding, mandatory
content-graph enrichment, web/general-knowledge fallback, register selection,
and multi-turn persistence."""

import uuid

import pytest
from sqlalchemy import select

from app.models import Message
from app.rag import prompts
from app.rag.chat_service import ConversationNotFound, RagService
from app.rag.indexer import run_indexer
from app.rag.retriever import retrieve
from app.rag.web_fallback import TavilyUnavailable
from tests.fakes import FakeCompleter, FakeEmbedder, FakeTavily

JANMASHTAMI_QUERY = "krishna janmashtami"


async def _service(db, *, threshold=0.0, completer=None, searcher=None) -> RagService:
    await run_indexer(db, FakeEmbedder())
    return RagService(
        embedder=FakeEmbedder(),
        responder=completer or FakeCompleter(),
        web_searcher=searcher,
        top_k=5,
        similarity_threshold=threshold,
    )


def _last_user_prompt(svc: RagService) -> str:
    calls = svc.responder.calls
    assert calls, "responder was never called"
    return calls[-1][-1]["content"]


def _last_system_prompt(svc: RagService) -> str:
    calls = svc.responder.calls
    return calls[-1][0]["content"]


# -- retrieval & grounding ----------------------------------------------------


async def test_retrieval_exact_chunk_is_top_hit(db):
    await run_indexer(db, FakeEmbedder())
    from app.models import Chunk, Node

    chunk = (
        await db.execute(
            select(Chunk).join(Node, Node.id == Chunk.node_id)
            .where(Node.slug == "krishna-janmashtami")
            .order_by(Chunk.chunk_index)
        )
    ).scalars().first()
    assert chunk is not None

    result = await retrieve(db, chunk.chunk_text, FakeEmbedder(), top_k=5, similarity_threshold=0.9)
    assert result.grounded is True
    assert result.hits[0].node_slug == "krishna-janmashtami"
    assert result.hits[0].similarity == pytest.approx(1.0, abs=1e-9)
    assert result.source_node_ids[0] == chunk.node_id


async def test_grounded_answer_cites_retrieved_node(db):
    svc = await _service(db, threshold=0.0)
    result = await svc.chat(db, JANMASHTAMI_QUERY)

    assert result.grounded is True
    assert result.best_similarity > 0
    slugs = [c.slug for c in result.citations]
    assert "krishna-janmashtami" in slugs
    # the retrieved chunk content is actually in the prompt sent to the model
    assert "Krishna Janmashtami" in _last_user_prompt(svc)


async def test_content_graph_enrichment_reaches_the_model(db):
    """The linked Krishna deity must appear in the model context (mandatory,
    not optional)."""
    svc = await _service(db, threshold=0.0)
    await svc.chat(db, JANMASHTAMI_QUERY)

    prompt = _last_user_prompt(svc)
    assert "Linked content in this app" in prompt
    # the seed links janmashtami -> Krishna (associated_deity); a neighbor
    # block must therefore surface Krishna with its slug and node type.
    assert "krishna" in prompt
    assert "deity" in prompt


async def test_insufficient_retrieval_triggers_web_fallback(db):
    searcher = FakeTavily()
    svc = await _service(db, threshold=0.99, searcher=searcher)
    result = await svc.chat(db, "completely unrelated astronomy question")

    assert result.grounded is False
    assert result.citations == []
    assert searcher.called is True
    prompt = _last_user_prompt(svc)
    assert "Web result 1" in prompt
    assert "general knowledge" in prompt.lower() or "web" in prompt.lower()


async def test_fallback_without_web_search_uses_general_knowledge(db):
    svc = await _service(db, threshold=0.99, searcher=None)
    result = await svc.chat(db, "unrelated greyhound racing question")

    assert result.grounded is False
    assert result.citations == []
    prompt = _last_user_prompt(svc)
    assert "No retrieved app content" in prompt
    assert "no web search configured" in prompt


async def test_web_search_failure_degrades_gracefully(db):
    searcher = FakeTavily(error=TavilyUnavailable("quota exceeded"))
    svc = await _service(db, threshold=0.99, searcher=searcher)
    result = await svc.chat(db, "unrelated monetary policy question")

    assert result.grounded is False
    assert result.message  # still answered
    assert "web search unavailable" in _last_user_prompt(svc)


# -- register selection -------------------------------------------------------


async def test_conversational_hint_selects_warm_register(db):
    completer = FakeCompleter("Here is a gentle reflection for you.")
    svc = await _service(db, threshold=0.99, completer=completer)
    result = await svc.chat(db, "I feel anxious and lost, can you help me find peace?")

    assert result.mode == "conversational"
    assert "warm, reflective" in _last_system_prompt(svc)
    assert "conversational" not in result.message  # canned, untouched


async def test_factual_question_stays_factual(db):
    completer = FakeCompleter("A crisp factual answer.")
    svc = await _service(db, threshold=0.0, completer=completer)
    result = await svc.chat(db, JANMASHTAMI_QUERY)

    assert result.mode == "factual"
    assert prompts.CONVERSATIONAL_SYSTEM_PROMPT != _last_system_prompt(svc)


async def test_scope_and_clean_prose_are_contracted_in_both_registers(db):
    """The scope guardrail (mythology/teachings + problem-solving through
    teachings, polite decline off-topic) and clean-prose rule (no source
    markers, labels, or uncertainty notes in the reply) must be present in
    every system prompt the model sees."""
    for prompt in (prompts.FACTUAL_SYSTEM_PROMPT, prompts.CONVERSATIONAL_SYSTEM_PROMPT):
        assert "Scope (non-negotiable)" in prompt
        assert "decline kindly" in prompt
        assert "Do not answer out-of-scope" in prompt
        assert "teachings" in prompt
        assert "Do not include" in prompt  # clean prose, no source markers/labels
        assert '"general knowledge" disclaimers' in prompt  # instructed to avoid, not emit


async def test_off_topic_question_still_answers_but_with_scope_contract(db):
    """An off-topic question must not be silently answered as if in scope: the
    scope-decline instruction lives in the system prompt and applies here."""
    completer = FakeCompleter("I'm here to help with Hindu scripture and mythology.")
    svc = await _service(db, threshold=0.99, completer=completer)
    result = await svc.chat(db, "what's the weather forecast for tomorrow?")

    assert result.mode == "factual"  # no conversational hint
    assert prompts.FACTUAL_SYSTEM_PROMPT == _last_system_prompt(svc)
    assert "outside that scope" in prompts.FACTUAL_SYSTEM_PROMPT


# -- multi-turn persistence ---------------------------------------------------


async def test_history_is_passed_to_the_model_on_second_turn(db):
    completer = FakeCompleter("Second answer.")
    svc = await _service(db, threshold=0.0, completer=completer)

    first = await svc.chat(db, JANMASHTAMI_QUERY)
    second = await svc.chat(db, "tell me more", conversation_id=first.conversation_id)

    assert second.conversation_id == first.conversation_id
    history = completer.calls[1]
    roles = [m["role"] for m in history]
    assert "user" in roles and "assistant" in roles
    assert any(m["role"] == "user" and m["content"] == JANMASHTAMI_QUERY for m in history)
    assert any(m["role"] == "assistant" and m["content"] == "Second answer." for m in history)


async def test_exchange_is_persisted_with_grounding_flag(db):
    svc = await _service(db, threshold=0.0)
    result = await svc.chat(db, JANMASHTAMI_QUERY)

    messages = (
        (await db.execute(select(Message).where(Message.conversation_id == result.conversation_id)))
        .scalars().all()
    )
    assert len(messages) == 2
    user, assistant = messages
    assert user.role.value == "user" and user.grounded is False
    assert assistant.role.value == "assistant"
    assert assistant.grounded is True
    assert list(assistant.cited_node_ids) == [c.node_id for c in result.citations]
    assert assistant.content == "This is a canned assistant answer."


async def test_unknown_conversation_is_404(db):
    svc = await _service(db, threshold=0.0)
    with pytest.raises(ConversationNotFound):
        await svc.chat(db, "hi there", conversation_id=uuid.uuid4())