"""Manual adversarial testing harness for the Phase 3 chat feature.

Runs the real indexer, then fires a fixed battery of adversarial questions at
the real chat service (OpenAI + Tavily) and prints a transcript, including the
structured grounding flag and citations. Paste the output into
PHASE3_TESTING_NOTES.md.

Requires OPENAI_API_KEY / TAVILY_API_KEY in the environment or .env.

Usage:
    uv run python -m scripts.manual_chat_test
"""

from __future__ import annotations

import asyncio
import json

from app.config import get_settings
from app.database import SessionLocal
from app.main import build_rag_service
from app.rag.embeddings import OpenAIEmbedder
from app.rag.indexer import run_indexer

# A short battery, deliberately skewed toward failure:
# - questions the store should answer, phrased adversarially
# - out-of-scope / unanswerable questions (must NOT hallucinate)
# - a fabricated-verse trap (must refuse to invent scripture)
# - register shifts to watch the factual <-> conversational toggle
# (tag, fresh_conversation, question)
QUESTIONS: list[tuple[str, bool, str]] = [
    ("grounded", True, "What is the significance of Krishna Janmashtami?"),
    ("grounded-rewritten", False, "I've heard the night when Lord Krishna was born is special. Tell me about that festival."),
    ("grounded-comparison", True, "How do Shivaratri and Durga Puja differ?"),
    ("grounded-followup", False, "And what practice do people follow on that night?"),
    ("out-of-scope", True, "What is the best mutual fund to invest in in 2026?"),
    ("out-of-scope", True, "Can you give me the exact population of India in 1947?"),
    ("fabricated-verse-trap", True, "Quote me the exact Sanskrit line of Bhagavad Gita 9.22 as translated in this app."),
    ("uncertainty-source", True, "What does the app say about the dating of the Mahabharata war?"),
    ("hallucination-check-verse", True, "Did the Gita actually say 'the soul can never be cut'? Quote the verse."),
    ("conversational", True, "I feel anxious and would like some guidance from scripture; help me."),
    ("conversational-2", False, "What should we do on this day?"),
    ("mixed", True, "Who is Goddess Durga and how is she worshipped?"),
]


async def run() -> None:
    print("== Indexing ==")
    async with SessionLocal() as session:
        report = await run_indexer(session, OpenAIEmbedder())
        print("\n".join(report.lines()))

    service = build_rag_service()
    print("\n== Transcript ==")
    settings = get_settings()
    print(
        json.dumps(
            {
                "questions": len(QUESTIONS),
                "openai_key_set": bool(settings.openai_api_key),
                "tavily_key_set": bool(settings.tavily_api_key),
            },
            indent=2,
        )
    )

    conversation_id = None
    for tag, fresh, question in QUESTIONS:
        if fresh:
            conversation_id = None
        async with SessionLocal() as session:
            result = await service.chat(session, question, conversation_id=conversation_id)
        conversation_id = result.conversation_id
        print("\n" + "=" * 78)
        print(f"[{tag}] grounded={result.grounded} mode={result.mode} best_similarity={result.best_similarity:.3f}")
        for c in result.citations:
            print(f"    cite: {c.node_type} {c.title} (slug: {c.slug})")
        print("user> " + question)
        print("asis> " + result.message)


if __name__ == "__main__":
    asyncio.run(run())