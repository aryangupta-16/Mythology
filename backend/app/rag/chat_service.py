"""Chat orchestration: retrieve -> enrich -> decide grounded -> respond ->
persist.

This is the single entry point for both interaction modes. The tone (factual
vs conversational) only changes the system prompt; retrieval, grounding
decisions, and persistence are identical for both, so a warm reflective answer
and a crisp factual answer are produced by the same pipeline.
"""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Conversation, Message, MessageRole, Node
from app.rag import prompts, retriever
from app.rag.web_fallback import TavilyUnavailable

_MAX_HISTORY = 12

# Words/heuristics that push a question toward the conversational register.
_CONVERSATIONAL_HINTS = re.compile(
    r"\b(help me|advice|feel|feeling|sad|worried|worr|angry|anxious|anxiety|"
    r"stress|stress|grief|lost|suffer|suffering|fear|afraid|cope|coping|"
    r"reflect|reflection|meaning of|why do i|how can i|prayer|meditat|"
    r"peace|calm|scared|lonely|guilt|forgiv|forgiveness)\b",
    re.IGNORECASE,
)

# Red-flag terms that indicate someone may be in acute distress or at risk of
# harming themselves. Detection is deliberately conservative (fewer terms,
# higher signal) so we never annoy normal spiritual chatter, while still
# catching direct expressions of self-harm/suicidality.
_CRISIS_HINTS = re.compile(
    r"\b(want to die|kill myself|killing myself|end(ing)? my life|end it all|"
    r"suicid|self.?harm|harm myself|hurt myself|cutting myself|"
    r"no one (cares|would care|would miss me)|cannot go on|can'?t go on|"
    r"don'?t want to live|don'?t want to be (here|around))\b",
    re.IGNORECASE,
)

# Always-included support line for crisis turns. Handed to the model verbatim
# so the wording is fixed, human-reviewed, and never improvised.
SUPPORT_RESOURCES = (
    "If you are in danger or thinking about hurting yourself, please reach out "
    "to people who can help right now: in India, AASRA (91-98204-66726) or the "
    "Vandrevala Foundation (91-73045-99836); in the US or Canada, call or text "
    "988; or call your local emergency number (112, 911, or 999). You do not "
    "have to carry this alone."
)


def detect_mode(question: str) -> bool:
    """True => conversational register, False => factual. Simple heuristic."""
    return bool(_CONVERSATIONAL_HINTS.search(question or ""))


def detect_crisis(message: str | None) -> bool:
    """True when the message contains strong red-flag terms for self-harm."""
    return bool(_CRISIS_HINTS.search(message or ""))


@dataclass
class Citation:
    node_id: uuid.UUID
    slug: str
    title: str
    node_type: str


@dataclass
class ChatResult:
    conversation_id: uuid.UUID
    message: str
    grounded: bool
    citations: list[Citation] = field(default_factory=list)
    best_similarity: float = 0.0
    mode: str = "factual"


@dataclass
class PreparedTurn:
    """Everything needed to complete a turn, built once and reused by both the
    request/response and the streaming paths so the two never diverge."""

    conversation_id: uuid.UUID
    messages: list[dict]
    mode: str
    crisis: bool
    grounded: bool
    citations: list[Citation]
    best_similarity: float
    _conversation: Conversation
    _user_message: str


class ConversationNotFound(ValueError):
    pass


class RegenerateError(ValueError):
    """Raised when a conversation has no completed exchange to regenerate."""


class RagService:
    """Composes the retrieval pipeline, the fallback, and the LLM.

    Constructor takes injectable collaborators so tests can substitute fakes
    for the OpenAI/Tavily clients without touching the real network.
    """

    def __init__(
        self,
        *,
        embedder: Any,
        responder: Any,
        web_searcher: Optional[Any] = None,
        top_k: int = 5,
        similarity_threshold: float = 0.30,
    ) -> None:
        self.embedder = embedder
        self.responder = responder
        self.web_searcher = web_searcher
        self.top_k = top_k
        self.similarity_threshold = similarity_threshold

    # -- conversation plumbing -------------------------------------------------

    async def _ensure_conversation(
        self,
        session: AsyncSession,
        conversation_id: Optional[uuid.UUID],
        session_id: Optional[uuid.UUID],
        device_id: Optional[str] = None,
    ) -> Conversation:
        if conversation_id is not None:
            conversation = (
                await session.execute(select(Conversation).where(Conversation.id == conversation_id))
            ).scalars().first()
            if conversation is None:
                raise ConversationNotFound(f"conversation {conversation_id} not found")
            return conversation
        conversation = Conversation(
            session_id=session_id or uuid.uuid4(),
            device_id=device_id or None,
        )
        session.add(conversation)
        await session.flush()
        return conversation

    async def _history(self, session: AsyncSession, conversation_id: uuid.UUID) -> list[dict]:
        rows = (
            await session.execute(
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(Message.created_at)
                .limit(_MAX_HISTORY)
            )
        ).scalars().all()
        return [{"role": m.role.value, "content": m.content} for m in rows]

    async def _load_citations(self, session: AsyncSession, node_ids: list[uuid.UUID]) -> list[Citation]:
        if not node_ids:
            return []
        rows = (await session.execute(select(Node).where(Node.id.in_(set(node_ids))))).scalars().all()
        by_id = {n.id: n for n in rows}
        out: list[Citation] = []
        for node_id in node_ids:  # preserves retrieval rank order
            node = by_id.get(node_id)
            if node is not None:
                out.append(
                    Citation(
                        node_id=node.id,
                        slug=node.slug,
                        title=node.title,
                        node_type=node.node_type.value,
                    )
                )
        return out

    async def _persist_exchange(
        self,
        session: AsyncSession,
        conversation_id: uuid.UUID,
        user_message: str,
        assistant_message: str,
        grounded: bool,
        cited_node_ids: list[uuid.UUID],
    ) -> None:
        # Stagger the two timestamps by a microsecond. Postgres `now()` is
        # transaction-start time and therefore identical for every insert in
        # this commit; without a distinct created_at, "last exchange" and
        # message ordering would be ambiguous (it flipped between the user and
        # assistant row). Explicit client timestamps keep ordering deterministic.
        now = datetime.now(timezone.utc)
        session.add(
            Message(
                conversation_id=conversation_id,
                role=MessageRole.user,
                content=user_message,
                grounded=False,
                cited_node_ids=[],
                created_at=now,
            )
        )
        session.add(
            Message(
                conversation_id=conversation_id,
                role=MessageRole.assistant,
                content=assistant_message,
                grounded=grounded,
                cited_node_ids=cited_node_ids,
                created_at=now + timedelta(microseconds=1),
            )
        )
        await session.commit()

    async def prune_last_turn(
        self, session: AsyncSession, conversation_id: uuid.UUID
    ) -> str:
        """Delete the conversation's most recent exchange (the last user
        message and its assistant reply) and return the user's question, so
        ``/conversations/{id}/regenerate`` can stream a fresh answer for it
        without appending a duplicate user row to history."""
        conversation = (
            await session.execute(
                select(Conversation).where(Conversation.id == conversation_id)
            )
        ).scalars().first()
        if conversation is None:
            raise ConversationNotFound(f"conversation {conversation_id} not found")

        tail = (
            await session.execute(
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(Message.created_at.desc(), Message.id.desc())
                .limit(2)
            )
        ).scalars().all()

        if len(tail) < 2 or tail[0].role != MessageRole.assistant:
            raise RegenerateError(
                "The last exchange isn't complete yet, so it can't be regenerated."
            )

        user_question = next(m.content for m in tail if m.role == MessageRole.user)
        for m in tail:
            await session.delete(m)
        await session.commit()
        return user_question

    # -- the chat turn ---------------------------------------------------------

    async def prepare_turn(
        self,
        session: AsyncSession,
        message: str,
        conversation_id: Optional[uuid.UUID] = None,
        session_id: Optional[uuid.UUID] = None,
        device_id: Optional[str] = None,
    ) -> PreparedTurn:
        """Retrieve context and build the full message list for one turn —
        shared by ``chat`` (request/response) and ``chat_stream`` (SSE) so the
        prompt, grounding decision, and citation enrichment are identical."""
        message = (message or "").strip()
        conversation = await self._ensure_conversation(
            session, conversation_id, session_id, device_id
        )
        history = await self._history(session, conversation.id)
        mode = "conversational" if detect_mode(message) else "factual"
        crisis = detect_crisis(message)

        retrieval = await retriever.retrieve(
            session,
            message,
            self.embedder,
            top_k=self.top_k,
            similarity_threshold=self.similarity_threshold,
        )
        citations: list[Citation] = []
        ground_context: list[str] = []
        fallback_reason = ""

        if retrieval.grounded and retrieval.hits:
            ground_context = retriever.build_context(retrieval)
            source_ids = retrieval.source_node_ids
            citations = await self._load_citations(session, source_ids)
        else:
            # Retrieval was insufficient: try the web fallback, else plain
            # general knowledge. Either way the answer is explicitly ungrounded.
            retrieval.grounded = False
            web_context = await self._web_context(message)
            ground_context = web_context["blocks"]
            fallback_reason = web_context["reason"]
            if not ground_context:
                ground_context = []

        system_prompt = prompts.build_system_prompt(mode == "conversational")
        user_prompt = prompts.build_user_prompt(
            message,
            ground_context,
            grounded=retrieval.grounded,
            fallback_reason=fallback_reason,
            crisis=crisis,
        )
        messages = [{"role": "system", "content": system_prompt}, *history]
        messages.append({"role": "user", "content": user_prompt})

        return PreparedTurn(
            conversation_id=conversation.id,
            messages=messages,
            mode=mode,
            crisis=crisis,
            grounded=retrieval.grounded,
            citations=citations,
            best_similarity=retrieval.best_similarity,
            _conversation=conversation,
            _user_message=message,
        )

    def _maybe_append_support(self, prepared: PreparedTurn, answer: str) -> str:
        """Append the human-vetted support-resources line exactly once on
        crisis turns, regardless of what the model did with the prompt."""
        if prepared.crisis and SUPPORT_RESOURCES not in answer:
            return f"{answer}\n\n{SUPPORT_RESOURCES}"
        return answer

    async def complete_prepared(self, prepared: PreparedTurn) -> str:
        return self._maybe_append_support(
            prepared, await self.responder.complete(prepared.messages)
        )

    async def finish_turn(
        self, session: AsyncSession, prepared: PreparedTurn, answer: str
    ) -> ChatResult:
        await self._persist_exchange(
            session,
            prepared.conversation_id,
            prepared._user_message,
            answer,
            grounded=prepared.grounded,
            cited_node_ids=[c.node_id for c in prepared.citations],
        )
        return ChatResult(
            conversation_id=prepared.conversation_id,
            message=answer,
            grounded=prepared.grounded,
            citations=prepared.citations,
            best_similarity=prepared.best_similarity,
            mode=prepared.mode,
        )

    async def chat(
        self,
        session: AsyncSession,
        message: str,
        conversation_id: Optional[uuid.UUID] = None,
        session_id: Optional[uuid.UUID] = None,
        device_id: Optional[str] = None,
    ) -> ChatResult:
        prepared = await self.prepare_turn(
            session, message, conversation_id, session_id, device_id
        )
        answer = await self.complete_prepared(prepared)
        return await self.finish_turn(session, prepared, answer)

    async def stream_answer(self, prepared: PreparedTurn):
        """Yield ``{"type": "delta", "text": ...}`` events for one turn's
        answer. Falls back to a single full-text delta when the responder has
        no streaming method, so every responder satisfies the contract."""
        collected: list[str] = []
        if hasattr(self.responder, "stream"):
            async for delta in self.responder.stream(prepared.messages):
                collected.append(delta)
                if delta:
                    yield {"type": "delta", "text": delta}
        else:
            full = await self.responder.complete(prepared.messages)
            collected.append(full)
            if full:
                yield {"type": "delta", "text": full}

        if prepared.crisis and SUPPORT_RESOURCES not in "".join(collected):
            yield {"type": "delta", "text": f"\n\n{SUPPORT_RESOURCES}"}

    async def _web_context(self, query: str) -> dict:
        """Run a web search fallback; degrade gracefully when unavailable."""
        reason = "not sufficiently relevant in the app store"
        blocks: list[str] = []
        if self.web_searcher is None:
            return {"blocks": [], "reason": reason + " and no web search configured"}
        try:
            results = await self.web_searcher.search(query)
            if not results:
                reason = reason + "; web search returned no results"
            for i, r in enumerate(results, start=1):
                blocks.append(
                    f"--- Web result {i}: {r.title} ({r.url}) ---\n{r.content}"
                )
        except TavilyUnavailable as exc:
            reason = reason + f"; web search unavailable ({exc})"
        except Exception as exc:  # network/5xx: never let a fallback kill the turn
            reason = reason + f"; web search failed ({exc.__class__.__name__})"
        return {"blocks": blocks, "reason": reason}