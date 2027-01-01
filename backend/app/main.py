"""Punyakatha question service. It keeps no database and stores no conversations."""

import asyncio
import json
import logging
import re
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from openai import AsyncOpenAI, OpenAIError
from pydantic import BaseModel, Field, StringConstraints

from . import prompts
from .config import settings
from .knowledge import Doc, Knowledge, load, sources
from .limits import Limiter, client_address
from .safety import SUPPORT, in_crisis, is_hindi

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("punyakatha")

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=6000)]


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: Text


class ChatIn(BaseModel):
    lang: Literal["en", "hi"] = "en"
    messages: list[Message] = Field(min_length=1, max_length=12)


class ReportIn(BaseModel):
    question: str = Field(max_length=6000)
    answer: Text
    reason: Literal["wrong", "disrespectful", "harmful"]


async def embed(texts: list[str]) -> list[list[float]]:
    result = await app.state.ai.embeddings.create(model=settings.openai_embedding_model, input=texts, dimensions=512)
    return [x.embedding for x in result.data]


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.knowledge = Knowledge(load(settings.content_dir))
    app.state.limiter = Limiter(settings.questions_per_window, settings.window_seconds, settings.questions_per_day)
    app.state.reports = Limiter(10, 600, 500)
    app.state.ai = AsyncOpenAI(api_key=settings.openai_api_key, timeout=40, max_retries=1) if settings.openai_api_key else None
    task = asyncio.create_task(prepare(app)) if app.state.ai else None
    yield
    if task:
        task.cancel()


async def prepare(app: FastAPI) -> None:
    try:
        await app.state.knowledge.prepare(embed, settings.openai_embedding_model, settings.cache_dir)
        log.info("search by meaning is ready, %d documents", len(app.state.knowledge.docs))
    except Exception as e:  # Search by words still works, so the service carries on.
        log.warning("search by meaning is off: %s", type(e).__name__)


app = FastAPI(title="Punyakatha", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_methods=["POST"], allow_headers=["Content-Type"])


@app.get("/health")
async def health(request: Request) -> dict:
    s = request.app.state
    return {"ok": True, "answers": s.ai is not None, "search": "meaning" if s.knowledge.ready else "words"}


async def subject(request: Request, messages: list[Message]) -> str:
    """What to search for, in English. Hinglish, slang and "tell me more" find little when searched as they are."""
    result = await request.app.state.ai.chat.completions.create(
        model=settings.openai_chat_model,
        messages=[{"role": "system", "content": prompts.SEARCH}, *({"role": m.role, "content": m.content[:1500]} for m in messages[-5:])],
        max_tokens=60,
        temperature=0,
        timeout=6,
    )
    return (result.choices[0].message.content or "").strip()


async def find(request: Request, messages: list[Message]) -> list[tuple[float, Doc]]:
    asked = [m.content for m in messages if m.role == "user"]
    question = asked[-1]
    # Used only when the search line below cannot be made.
    if len(asked) > 1 and len(question.split()) < 8:
        question = f"{asked[-2]}\n{question}"
    knowledge: Knowledge = request.app.state.knowledge
    if named := knowledge.named(asked[-1]):
        return named
    try:
        line = await subject(request, messages)
        if line.upper().startswith("NONE"):
            return []
        question = line or question
        if knowledge.ready:
            [vector] = await embed([question[:2000]])
            return knowledge.by_meaning(vector)
    except OpenAIError as e:
        log.warning("searching by words only: %s", type(e).__name__)
    return knowledge.by_words(question)


def event(name: str, data: dict) -> str:
    return f"event: {name}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def answer(request: Request, body: ChatIn, crisis: bool, may_ask: bool) -> AsyncIterator[str]:
    question = body.messages[-1].content
    if crisis:
        yield event("delta", {"text": SUPPORT["hi" if is_hindi(question) or body.lang == "hi" else "en"]})
        if not may_ask:
            yield event("done", {"sources": []})
            return
    try:
        found = [] if crisis else await find(request, body.messages)
        stream = await request.app.state.ai.chat.completions.create(
            model=settings.openai_chat_model,
            messages=[
                {"role": "system", "content": prompts.build(question, [d.text for _, d in found], crisis)},
                *(m.model_dump() for m in body.messages),
            ],
            max_tokens=900,
            temperature=0.4,
            stream=True,
        )
        first = True
        async for chunk in stream:
            text = chunk.choices[0].delta.content if chunk.choices else None
            if text:
                yield event("delta", {"text": f"\n\n{text}" if crisis and first else text})
                first = False
        yield event("done", {"sources": sources(found)})
    except Exception as e:  # The status line has gone out already, so the failure travels as an event.
        log.error("answer failed: %s", type(e).__name__)
        # In a crisis the helplines are already on the screen and must stay there.
        yield event("done", {"sources": []}) if crisis else event("error", {})


@app.post("/chat")
async def chat(request: Request, body: ChatIn) -> StreamingResponse:
    if body.messages[-1].role != "user":
        raise HTTPException(422, "The last message must be a question.")
    crisis = in_crisis(body.messages[-1].content)
    has_ai = request.app.state.ai is not None
    allowed = has_ai and request.app.state.limiter.allow(client_address(request, settings.trusted_proxies, settings.client_ip_header))
    if not crisis and not has_ai:
        raise HTTPException(503, "Answers are not available right now.")
    if not crisis and not allowed:
        raise HTTPException(429, "Too many questions. Please try again later.")
    return StreamingResponse(
        answer(request, body, crisis, allowed),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@app.post("/report", status_code=202)
async def report(request: Request, body: ReportIn) -> dict:
    """Reports go to the service log, where the owner reads them. No address or device is recorded."""
    if not request.app.state.reports.allow(client_address(request, settings.trusted_proxies, settings.client_ip_header)):
        raise HTTPException(429, "Too many reports.")
    clean = {k: re.sub(r"\s+", " ", v) for k, v in body.model_dump().items()}
    log.info("REPORT %s", json.dumps(clean, ensure_ascii=False))
    return {"ok": True}
