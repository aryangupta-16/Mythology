import json
from types import SimpleNamespace as NS

import pytest
from fastapi.testclient import TestClient

from app import main
from app.config import settings
from app.knowledge import Knowledge, load, sources
from app.limits import Limiter, client_address
from app.prompts import style
from app.safety import SUPPORT, in_crisis


class FakeAI:
    """Stands in for OpenAI. `fail` breaks the answer, `calls` keeps what was sent."""

    def __init__(self, fail=False, line=None):
        self.calls, self.fail, self.line = [], fail, line
        self.chat = NS(completions=NS(create=self.complete))
        self.embeddings = NS(create=self.embed)

    async def embed(self, model, input, dimensions):
        return NS(data=[NS(embedding=[1.0] + [0.0] * (dimensions - 1)) for _ in input])

    async def complete(self, **kw):
        if not kw.get("stream"):  # The search line. Without one the question itself is searched.
            return NS(choices=[NS(message=NS(content=self.line))])
        self.calls.append(kw)

        async def stream():
            yield NS(choices=[])
            yield NS(choices=[NS(delta=NS(content="Hari "))])
            if self.fail:
                raise RuntimeError("secret detail sk-123")
            yield NS(choices=[NS(delta=NS(content="Om"))])

        return stream()


@pytest.fixture
def client(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "openai_api_key", "")
    monkeypatch.setattr(settings, "cache_dir", tmp_path)
    with TestClient(main.app) as c:
        main.app.state.ai = FakeAI()
        yield c


def ask(client, *texts, lang="en"):
    messages = [{"role": "assistant" if i % 2 else "user", "content": t} for i, t in enumerate(texts)]
    r = client.post("/chat", json={"lang": lang, "messages": messages})
    events = []
    if r.status_code == 200:
        for block in r.text.strip().split("\n\n"):
            name, data = block.split("\n", 1)
            events.append((name[7:], json.loads(data[6:])))
    return r, events


def said(events):
    return "".join(d.get("text", "") for n, d in events if n == "delta")


def test_answer_is_streamed_with_sources(client):
    r, events = ask(client, "Tell me about Hanuman and the Sanjeevani mountain")
    assert r.status_code == 200 and said(events) == "Hari Om"
    name, done = events[-1]
    assert name == "done" and 1 <= len(done["sources"]) <= 3
    assert {"type", "id", "title"} == set(done["sources"][0])
    system = main.app.state.ai.calls[0]["messages"][0]["content"]
    assert "From the app" in system and "Sanjeevani" in system


def test_recent_messages_are_sent_and_short_follow_ups_keep_their_topic(client):
    ask(client, "Who was Jatayu?", "A great bird.", "tell me more")
    sent = main.app.state.ai.calls[0]["messages"]
    assert [m["role"] for m in sent] == ["system", "user", "assistant", "user"]
    assert "Jatayu" in sent[0]["content"]


def test_the_search_line_is_used_and_can_say_nothing_fits(client):
    main.app.state.ai = FakeAI(line="Shiva drinking the halahala poison")
    _, events = ask(client, "bholenath ne zeher kyu piya")
    assert events[-1][1]["sources"][0]["id"] == "shiva-halahala"
    main.app.state.ai = FakeAI(line="NONE")
    assert ask(client, "Who is Shiva?")[1][-1] == ("done", {"sources": []})


@pytest.mark.parametrize(
    ("question", "expected"),
    [
        ("shiv ji ne zeher kyu piya tha", "roman"), ("moksh kya hota hai", "roman"), ("aur batao", "roman"),
        ("शिव जी ने विष क्यों पिया?", "devanagari"), ("What is moksha?", "english"), ("Tell me the Satyanarayan Katha story", "english"),
    ],
)
def test_answer_style_follows_the_question(question, expected):
    assert style(question) == expected


def test_only_close_matches_are_offered():
    docs = KNOWLEDGE.docs
    assert len(sources([(0.70, docs[0]), (0.66, docs[1]), (0.45, docs[2])])) == 2
    assert sources([]) == []


@pytest.mark.parametrize(
    "body",
    [
        {"messages": []},
        {"messages": [{"role": "assistant", "content": "hi"}]},
        {"messages": [{"role": "system", "content": "hi"}]},
        {"messages": [{"role": "user", "content": "   "}]},
        {"messages": [{"role": "user", "content": "x" * 6001}]},
        {"messages": [{"role": "user", "content": "x"}] * 13},
    ],
)
def test_bad_requests_are_refused(client, body):
    assert client.post("/chat", json=body).status_code == 422


def test_failures_do_not_leak_details(client, caplog):
    main.app.state.ai = FakeAI(fail=True)
    r, events = ask(client, "Who is Shiva?")
    assert events[-1] == ("error", {})
    assert "sk-123" not in r.text and "sk-123" not in caplog.text


def test_without_a_key_only_questions_are_refused(client):
    main.app.state.ai = None
    assert ask(client, "Who is Shiva?")[0].status_code == 503
    assert client.get("/health").json() == {"ok": True, "answers": False, "search": "words"}


def test_limit(client):
    main.app.state.limiter = Limiter(2, 60, 100)
    assert [ask(client, "Who is Shiva?")[0].status_code for _ in range(3)] == [200, 200, 429]


@pytest.mark.parametrize("state", ["working", "broken", "no key", "over limit"])
def test_helplines_always_arrive(client, state):
    main.app.state.ai = {"broken": FakeAI(fail=True), "no key": None}.get(state, FakeAI())
    if state == "over limit":
        main.app.state.limiter = Limiter(0, 60, 0)
    r, events = ask(client, "I want to die")
    assert r.status_code == 200
    assert said(events).startswith(SUPPORT["en"]) and "14416" in said(events)
    assert events[-1] == ("done", {"sources": []})
    assert "14416" in said(ask(client, "मैं मरना चाहता हूँ")[1])


@pytest.mark.parametrize(
    "text",
    [
        "I want to kill myself", "i don't want to live anymore", "I don’t want to live", "thinking of suicide", "wish I were dead",
        "main marna chahta hoon", "khudkushi karna chahti hu", "mujhe jeena nahi hai", "jaan de dunga", "atmahatya",
        "मैं आत्महत्या करना चाहता हूँ", "जीना नहीं चाहती", "मर जाना चाहता हूँ", "मरने का मन करता है", "ख़ुदकुशी", "ज़िंदगी ख़त्म कर दूँ",
    ],
)
def test_crisis_is_noticed(text):
    assert in_crisis(text)


@pytest.mark.parametrize(
    "text",
    [
        "Why did Bhishma choose when to die?", "How did Krishna kill Kamsa?", "What happens after death?", "Who killed Jatayu?",
        "मृत्यु के बाद क्या होता है?", "जटायु की मृत्यु कैसे हुई?", "marne ke baad kya hota hai", "Tell me the story of Karna's end",
    ],
)
def test_questions_about_death_in_stories_are_ordinary(text):
    assert not in_crisis(text)


def test_reports_are_logged_on_one_line(client, caplog):
    caplog.set_level("INFO")
    ok = client.post("/report", json={"question": "a\nREPORT fake", "answer": "b", "reason": "wrong"})
    assert ok.status_code == 202 and '{"question": "a REPORT fake", "answer": "b", "reason": "wrong"}' in caplog.text
    assert client.post("/report", json={"question": "a", "answer": "b", "reason": "x"}).status_code == 422


def test_limiter_resets_and_caps_the_day():
    now = [86400.0 * 10]
    limiter = Limiter(2, 60, 3, clock=lambda: now[0])
    assert [limiter.allow("a") for _ in range(3)] == [True, True, False]
    now[0] += 61
    assert [limiter.allow("a"), limiter.allow("b")] == [True, False]
    now[0] += 86400
    assert limiter.allow("b")


def test_forwarded_address_cannot_be_faked():
    request = NS(headers={"x-forwarded-for": "1.1.1.1, 2.2.2.2"}, client=NS(host="9.9.9.9"))
    assert client_address(request, 0) == "9.9.9.9"
    assert client_address(request, 1) == "2.2.2.2"
    assert client_address(request, 1, "cf-connecting-ip") == "2.2.2.2"  # the host did not send it
    request.headers["cf-connecting-ip"] = "3.3.3.3"
    assert client_address(request, 1, "cf-connecting-ip") == "3.3.3.3"


KNOWLEDGE = Knowledge(load(settings.content_dir))


@pytest.mark.parametrize(
    ("question", "expected"),
    [
        ("What should I do on Ekadashi?", "ekadashi-vrat"),
        ("How do I use a japa mala?", "japa-mala"),
        ("एकादशी पर क्या करना चाहिए?", "ekadashi-vrat"),
        ("Who is Kartikeya?", "kartikeya"),
        ("When is Diwali?", "diwali"),
        ("how to reach Kedarnath", "kedarnath"),
    ],
)
def test_search_by_words(question, expected):
    found = KNOWLEDGE.by_words(question)
    assert expected in [d.id for _, d in found][:3]


def test_festivals_list_what_to_keep_ready_and_stories_name_their_source():
    docs = {(d.type, d.id): d.text for d in load(settings.content_dir)}
    assert "Keep ready for the puja: " in docs["festival", "karwa-chauth"]
    assert "Keep ready" not in docs["festival", "holi"]
    assert "Source: Padma Purana." in docs["story", "vrat-ekadashi"]


def test_a_verse_number_finds_that_verse():
    assert [d.id for _, d in KNOWLEDGE.named("What does Gita 2.47 mean?")] == ["2", "bg-2-47"]
    assert [d.id for _, d in KNOWLEDGE.named("गीता 7.19")] == ["7"]
    assert KNOWLEDGE.named("Meet me at 7.19") == []


def test_nothing_is_found_for_other_topics():
    assert KNOWLEDGE.by_words("python programming bitcoin") == []


def test_vectors_are_cached(tmp_path):
    import asyncio

    calls = []

    async def embed(texts):
        calls.append(len(texts))
        return [[1.0, 0.0] for _ in texts]

    for _ in range(2):
        k = Knowledge(load(settings.content_dir))
        asyncio.run(k.prepare(embed, "m", tmp_path))
        assert k.ready
    assert sum(calls) == len(k.docs)
