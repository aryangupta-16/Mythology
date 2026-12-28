"""Ramayana cluster additions — two story arcs that fill gaps in the existing
coverage (the princes' childhood, and the building of the bridge to Lanka).

Written in the same editorial, plain-language style as the existing rama.py
stories, resolved against the existing ``ramayana`` text node. No
``sequence_number`` is set, matching the convention in rama.py itself.
"""

RECORDS = [
    {
        "slug": "birth-of-the-princes-of-ayodhya",
        "node_type": "story",
        "title": "The Birth of the Princes of Ayodhya",
        "subtitle": "A king's sacrifice brings four sons into a childless house",
        "summary": "King Dasharatha, heirless, performs a fire sacrifice; the gods send a dish of nectar, and four princes are born in Ayodhya.",
        "detail": {
            "source_text": "ramayana",
            "body": "The Ramayana opens with a king's one sorrow. Dasharatha of Ayodhya is a great ruler in every respect but one: after years of marriage to his three queens — Kaushalya, Kaikeyi and Sumitra — he has no son and heir. A minister suggests inviting the sage Rishyasringa, known for his virtue and his power to draw down blessings, to conduct a fire sacrifice for the purpose.\n\nThe sacrifice is held. From the fire rises a radiant being who hands Dasharatha a golden bowl of divine payasam — a sweet nectar — with the words that it is to be shared among his queens according to his judgment. Dasharatha gives most of it to Kaushalya and Kaikeyi, and to Sumitra, untaught, a little. The consequences unfold through all three households: in due season, Kaushalya gives birth to Rama, eternal and beloved of all the gods; Kaikeyi to Bharata; and Sumitra, whose portion was split, gives birth to twins, Lakshmana and Shatrughna. The poet of the Ramayana treats the whole of the epic as the working out of powers set loose by that one question of sharing. The palace is full of children now, and the events that will send one of them into the forest are still years away.",
        },
    },
    {
        "slug": "the-bridge-to-lanka",
        "node_type": "story",
        "title": "The Bridge to Lanka",
        "subtitle": "Stones that refused to sink, and an army that crossed the sea",
        "summary": "Rama's monkey host builds a causeway across the strait to Lanka; even the gods watch it rise.",
        "detail": {
            "source_text": "ramayana",
            "body": "When Hanuman returns from Lanka with proof of Sita alive and enduring, Rama faces a problem with no precedent in the story until then: the island of Lanka lies across a hundred miles of open sea, and an army cannot swim. The monkey-general Nala, a son of the divine architect Vishvakarma, recalls that a word spoken in his birth — that the stones he placed would never sink — had been a promise, not a taunt. With Nala measuring each placing and the whole host of the monkeys hauling, the causeway is built.\n\nThe building of the bridge is one of the Ramayana's best-loved passages, remembered less for its engineering than for its law. Every stone that carried in the monkey host's names sank; every stone touched by Nala's hands, or pressed with one more inscribed syllable, floated. The account has the tone of a folk wonder, but the epic means it as a theological image: when a righteous purpose cannot be completed by the strength of even the strongest, it is completed by the copy of a deity's name. On the broad causeway the army crosses the strait in five days, and the war — the summit toward which the Ramayana has been climbing since a deer lured a prince away from a cottage — begins.",
        },
    },
]


LINKS = [
    ("birth-of-the-princes-of-ayodhya", "ramayana", "contains_text"),
    ("the-bridge-to-lanka", "ramayana", "contains_text"),
    ("the-bridge-to-lanka", "abduction-of-sita-and-war-in-lanka", "follows"),
    ("birth-of-the-princes-of-ayodhya", "rama", "features_deity"),
    ("the-bridge-to-lanka", "hanuman", "features_deity"),
    ("the-bridge-to-lanka", "rama", "features_deity"),
]