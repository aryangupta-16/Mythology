"""The app's own content, searchable by meaning, or by words when meaning is not available."""

import hashlib
import json
import logging
import math
import re
from collections import Counter
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from pathlib import Path

log = logging.getLogger("punyakatha")

Embed = Callable[[list[str]], Awaitable[list[list[float]]]]

# Measured on real questions: the right page scores 0.30 to 0.75, unrelated ones about 0.20.
SIMILAR_ENOUGH = 0.28
WORDS_ENOUGH = 0.34
# A page is offered to the reader only when it matches nearly as well as the best one.
CLOSE_TO_BEST = 0.9


@dataclass
class Doc:
    type: str
    id: str
    title: list[str]
    text: str
    words: set[str] = field(default_factory=set)
    title_words: set[str] = field(default_factory=set)
    vector: list[float] = field(default_factory=list)

    def source(self) -> dict:
        return {"type": self.type, "id": self.id, "title": self.title}


STOP = set(
    "a an the is are was were be do does did of in on at to for from and or not what why how who when which where i me my we us you your "
    "it its this that these those with about can could should would will tell explain give say says some any have has more please "
    "क्या क्यों कैसे कौन कब कहाँ है हैं था थे थी का की के को में से पर और या मैं मेरा मेरी मुझे हम आप यह वह ये वे बताइए बताओ करें करना करते होता होती जी एक "
    "kya kyon kyun kyu kaise kaun kab kahan hai hain tha ka ki ke ko mein me se par aur ya main mera mujhe hum aap batao bataiye karna".split()
)


def words(text: str) -> set[str]:
    found = re.findall(r"[a-z0-9]+|[\u0900-\u0963\u0970-\u097f]+", text.lower())
    return {re.sub(r"(?<=[a-z]{3})(s|a)$", "", w) for w in found if w not in STOP}


def load(folder: Path) -> list[Doc]:
    def read(name: str) -> list[dict]:
        return json.loads((folder / f"{name}.json").read_text(encoding="utf-8"))

    def both(pair: list) -> str:
        """English then Hindi. A side may be one string or a list of paragraphs."""
        return "\n".join(" ".join(side) if isinstance(side, list) else side for side in pair)

    def more(x: dict) -> str:
        return "\n".join(both(p) for p in [*x["more"].values(), *x["facts"]])

    docs: list[Doc] = []

    def add(kind: str, id: str, title: list[str], *parts: str, extra: str = "") -> None:
        text = "\n".join([" / ".join(title), *parts])
        docs.append(Doc(kind, id, title, text, words(f"{text} {extra}"), words(f"{' '.join(title)} {extra}")))

    series = {s["id"]: s for s in read("series")}
    for x in read("stories"):
        s = series[x["series"]]
        add("story", x["id"], x["title"], f"A story from {s['title'][0]}. Source: {x.get('source', s['source'])[0]}.", both(x["body"]), both(x["lesson"]))
    for x in read("deities"):
        symbols = "\n".join(f"{s['name'][0]}: {s['meaning'][0]}" for s in x["symbols"])
        add("deity", x["id"], x["title"], both(x["summary"]), both(x["body"]), symbols, more(x), extra=" ".join(x["aliases"]))
    for x in read("festivals"):
        steps = "\n".join(both(s) for s in x["observe"])
        items = "Keep ready for the puja: " + ", ".join(i[0] for i in x["items"]) if x["items"] else ""
        dates = f"Dates in India: {', '.join(x['dates'])}. The day can differ by region."
        add("festival", x["id"], x["title"], both(x["summary"]), dates, both(x["body"]), steps, items, extra=" ".join(x["aliases"]))
    for x in read("temples"):
        facts = f"Place: {both(x['place'])}\nBest time: {x['season'][0]}\nGetting there: {x['reach'][0]}"
        add("temple", x["id"], x["title"], both(x["summary"]), facts, both(x["body"]), more(x), extra=" ".join(x["groups"]))
    for x in read("guides"):
        add("guide", x["id"], x["title"], both(x["summary"]), both(x["body"]), "\n".join(both(s) for s in x["steps"]))
    for x in read("prayers"):
        lines = "\n".join(f"{' '.join(v['text'])}\n{both(v['meaning'])}" for v in x["verses"][:6])
        add("prayer", x["id"], x["title"], both(x["summary"]), lines, extra=x["kind"])
    for x in read("gita"):
        add("gita", str(x["n"]), x["title"], f"Bhagavad Gita, chapter {x['n']} / भगवद्गीता, अध्याय {x['n']}", both(x["body"]), extra="gita geeta")
    for x in read("verses"):
        add("verse", x["id"], x["ref"], x["text"], both(x["meaning"]), f"About: {x['mood']}" if x["mood"] else "")
    return docs


class Knowledge:
    def __init__(self, docs: list[Doc]):
        self.docs = docs
        count = Counter(w for d in docs for w in d.words)
        self.weight = {w: math.log(1 + len(docs) / n) for w, n in count.items()}

    @property
    def ready(self) -> bool:
        return bool(self.docs and self.docs[0].vector)

    async def prepare(self, embed: Embed, model: str, cache: Path) -> None:
        """Gives every document a vector. Unchanged content is read back from the cache file."""
        digest = hashlib.sha256("\0".join([model, *(d.text for d in self.docs)]).encode()).hexdigest()[:24]
        file = cache / f"{digest}.json"
        if file.exists():
            vectors = json.loads(file.read_text())
        else:
            vectors = []
            for i in range(0, len(self.docs), 50):
                vectors += await embed([d.text[:6000] for d in self.docs[i : i + 50]])
            try:
                cache.mkdir(parents=True, exist_ok=True)
                file.write_text(json.dumps(vectors))
            except OSError:
                log.warning("could not write the embedding cache")
        for doc, vector in zip(self.docs, vectors, strict=True):
            doc.vector = vector

    def by_meaning(self, vector: list[float]) -> list[tuple[float, Doc]]:
        return best([(math.sumprod(vector, d.vector), d) for d in self.docs], SIMILAR_ENOUGH)

    def by_words(self, question: str) -> list[tuple[float, Doc]]:
        asked = {w for w in words(question) if w in self.weight}
        total = sum(self.weight[w] for w in asked)
        if not total:
            return []
        return best(
            [(sum(self.weight[w] * (1.6 if w in d.title_words else 1) for w in asked & d.words) / total, d) for d in self.docs],
            WORDS_ENOUGH,
        )


    def named(self, question: str) -> list[tuple[float, Doc]]:
        """The verse and chapter for a reference such as "Gita 2.47", which neither search can read."""
        found = re.search(r"\b(\d{1,2})[.:](\d{1,3})\b", question)
        if not found or not re.search(r"gita|geeta|गीता", question, re.IGNORECASE):
            return []
        ids = {"verse": f"bg-{found[1]}-{found[2]}", "gita": found[1]}
        return [(1.0, d) for d in self.docs if ids.get(d.type) == d.id]


def best(scored: list[tuple[float, Doc]], least: float) -> list[tuple[float, Doc]]:
    return sorted((x for x in scored if x[0] >= least), key=lambda x: -x[0])[:5]


def sources(found: list[tuple[float, Doc]]) -> list[dict]:
    """The pages worth showing under an answer."""
    return [d.source() for score, d in found if score >= found[0][0] * CLOSE_TO_BEST][:3]
