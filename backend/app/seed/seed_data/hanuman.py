"""Hanuman cluster — structured seed data.

Conventions used by app/seed/run_seed.py (same as the other cluster files):

* ``notes`` — editorial reference only; never persisted into user content.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved against
  the union of all cluster files.
"""

RECORDS = [
    # ---- Text ------------------------------------------------------------
    {
        "slug": "hanuman-chalisa",
        "node_type": "text",
        "title": "Hanuman Chalisa",
        "summary": "Tulsidas's forty-verse hymn in Awadhi invoking Hanuman's strength, devotion, and protection — the most widely recited devotional hymn in North India.",
        "detail": {
            "text_type": "other",
            "description": "The Hanuman Chalisa is a devotional hymn in forty chaupais (couplets), framed by opening and closing dohas, composed by the poet-saint Tulsidas (c. 1532-1623), author of the Ramcharitmanas. Written in Awadhi, it hymns Hanuman's fourfold excellence: his knowledge and vows; his strength that lifts the mountain of healing herbs; his devotion to Rama as the emissary (Ramdoot) and servant who carries the signet ring to Sita; and his power to dispel grief, harm, and possession — 'bhoot-pishaach nikatt nai aavei, mahaveer jab naam sunavei'. Its closing doha promises freedom from bondage to whoever recites it a hundred times with devotion. The hymn is chanted on Tuesdays and Saturdays, in times of fear, trial, or beginning ventures, and daily at the Sankat Mochan Hanuman temple of Varanasi, the temple tradition attributes to Tulsidas himself.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Hanuman Chalisa\" (authorship, language, structure; the closing doha's promissory couplet); Wikipedia, \"Sankat Mochan Hanuman Temple\" (Tulsidas's foundation and the Tuesday-Saturday recitation tradition)."},
            {"kind": "uncertainty", "text": "The Hanuman Chalisa remains under copyright; the description here is a paraphrase, not a reproduction, of its verses."},
        ],
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "hanuman",
        "node_type": "deity",
        "title": "Hanuman",
        "subtitle": "Maruti, Anjaneya, Bajrang Bali; the monkey lord and servant of Rama",
        "summary": "Hanuman is the mightiest of the monkey hosts, the messenger and servant of Rama, and the archetype of devotion and strength who still answers the devotee's call.",
        "detail": {
            "description": "Hanuman is the son of the wind-god Vayu and the apsara Anjana, born in his mother's name as Anjaneya and in his father's as Maruti, Pavanasuta, or the thunder-wielder Bajrang Bali. In the Ramayana he is the general of the vanara host, the counsellor of Sugriva, and — above all — Rama's emissary and servant: it is he who leaps across the strait to Lanka, finds Sita in the Ashoka grove, gives her Rama's signet ring, carries a whole mountain bearing the healing herb that revives the dying Lakshmana, and sets the demon capital aflame with a burning tail. The classic hymn to him, the Hanuman Chalisa, casts him as the storehouse of knowledge and vows, the servant (das) in the service of Ramchandra, the remover of the burdens of mind and body (sankat and bhog-adhi), and the guardian who keeps bhuta and pishacha away from the one who chants his name. As one of the immortals (chiranjivi), he still lives wherever Rama's name is told. He stands as the pan-Hindu emblem of bhakti and service: humble before Rama, fearless toward every foe, and mighty only that he may serve.",
            "domain": "Devotion and selfless service (bhakti), the shakti and courage that come of that service, and the removal of obstacles and fears in every undertaking.",
            "aliases": [
                "Maruti", "Anjaneya", "Bajrang Bali", "Pavanasuta",
                "Pavan Putra", "Mahavir", "Ramdoot", "Sankat Mochan",
                "Bajarangbali", "Chiranjivi",
            ],
            "primary_mantra": "Om Hanumate Namah (\"Om, salutation to Hanuman\"); the Hanuman Chalisa itself is the great hymn of his worship, with the bija 'Ram' at its heart.",
            "family": "Son of the wind god Vayu and the apsara Anjana (who had been born as a vanara due to a curse); through Vayu a brother, in tradition, of the wind's other children (including Mahodara and Bhima). His guru and lord is Rama; his patron among the vanaras is Sugriva, whose cause he serves; and he is counted among the eight immortals (Ashta-Chiranjivis).",
            "iconography": "A monkey-faced, stronger-bodied figure in orange or crimson, a gada (mace) held in one hand and often the Dronagiri mountain in the other; he kneels with folded hands before Rama and Sita, carries the signet ring to his heart or bows over their feet, and is shown tearing open his chest to reveal Rama and Sita nested there. His colour is the fierce red-orange of the rising sun, his countenance the 'vajra-like' strength of the thunderbolt.",
            "forms": "Worshipped as the Bajrang Bali of the mace, the Sankat Mochan (remover of hardships), the Panchamukhi Hanuman of five faces (Hanuman, Narasimha, Garuda, Varaha, and Hayagriva) that guards the cardinal directions, and the gentle Ramdoot; the Panchamukhi form is a temple and mantra tradition of his protective power.",
            "temples": "Among the most visited: the Sankat Mochan Hanuman temple of Varanasi (traditionally founded by Tulsidas), the Hanuman temple at Connaught Place in Delhi, Mehandipur Balaji and Salasar Balaji in Rajasthan (sworn shrines for vows and for relief from affliction), Anjaneri hill near Nashik (his birthplace), and the shrines of Rameswaram, where the Ramayana closes over his farewell.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Hanuman\" (his role in the Ramayana, the attributes of the Chalisa; the icon of the chest-opening vision in the Tulsidas-sritradition); Wikipedia, \"Hanuman Chalisa\"; Wikipedia, \"Sankat Mochan Hanuman Temple\"."},
            {"kind": "uncertainty", "text": "The chest-tearing iconography (revealing Rama and Sita in his heart) is a late vernacular (Ramcharitmanas and painting) tradition, not a scene in Valmiki's Ramayana; the Panchamukhi form belongs to a different later Puranic-tantric evolution."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "infant-hanuman-and-the-sun",
        "node_type": "story",
        "title": "The Infant Hanuman Seizes the Sun",
        "summary": "As a hungry child Hanuman leaps to swallow the sun like a ripened fruit; the thunderbolt that fells him wins him the boon of a vajra-body.",
        "detail": {
            "source_text": "ramayana",
            "body": "When Hanuman was a child, the rising sun in its early-morning red seemed to him a fruit ripe for the taking, and his hunger took wing. Leaping from the hill into the sky, he stretched toward the sun to seize it. The gods, alarmed that the very eye of the world should be taken, sent their messengers; when the thrown mountains and Vajra of the storm-lord failed to halt him, Indra himself struck the child with his thunderbolt. Hanuman fell senseless to the earth, his jaw (hanu) broken — hence his name. Vayu, his father, grieved: he withdrew the winds from every creature, and the three worlds began to suffocate amid the gathering stillness. The gods hurried to sue for peace, and to crown it, each offered him a boon: Indra gave him a body proof against the Vajra, the sun-god gave him a share of his own radiant wisdom, and the guardians of the quarters blessed his strength to endure — might that all his life he would wield only in service.",
        },
        "notes": [
            {"kind": "source", "text": "The sun-attack and its aftermath is the version Hanuman himself recounts in Valmiki Ramayana, Sundara Kanda, in his deed-memoir to Sita; it also circulates as an infancy story of the Balakanda-by-recitation."},
            {"kind": "uncertainty", "text": "The episode is a S. Kanda-retold 'infancy' — Hanuman narrates it as his own childhood deed; details of who cast which boon differ across the tellings."},
        ],
    },
    {
        "slug": "hanuman-meets-sita",
        "node_type": "story",
        "title": "Hanuman Finds Sita in the Ashoka Grove",
        "summary": "Crossing the bridge of the strait at a leap, Hanuman finds Sita under the simshapa tree, proves himself with Rama's ring, and offers to carry her home.",
        "detail": {
            "source_text": "ramayana",
            "body": "Bearing Rama's message and his signet ring, Hanuman crossed the southern sea in a single tremendous leap and, entering the citadel of Lanka at dusk, searched its gardens until in the Ashoka grove he found Sita — emaciated, guarded by rakshasa women, seated beneath a simshapa tree. To win her trust he trimmed his size, addressed her humbly, and at last handed her Rama's ring. Sita wept over the token, asked after Rama's welfare, and told Hanuman the story of the golden deer and her abduction. He offered then to carry her away on his back to Rama and safety, and when Sita refused — unwilling that her husband's enemy should be robbed of his prize or that Rama should retake a wife by flight — he bowed to her honour, received her blessing, and took his leave, promising that Rama's host would come and that she would await them.",
        },
        "notes": [
            {"kind": "source", "text": "Valmiki Ramayana, Sundara Kanda — the meeting, the ring, the offer-and-refusal, and the promise; common summary across editions and textbooks."},
        ],
    },
    {
        "slug": "hanuman-and-the-burning-of-lanka",
        "node_type": "story",
        "title": "Hanuman Burns Lanka",
        "summary": "Scorning the rakshasa court, Hanuman lets them bind him, sets Lanka aflame with his burning tail, and returns to the sea to carry Rama's promise home.",
        "detail": {
            "source_text": "ramayana",
            "body": "After blessing Sita, Hanuman set out to provoke the citadel: he tore up the groves, slew Ravana's captains, and suffered himself to be bound and dragged before the demon king, to whom he delivered Rama's undeliverable summons: restore Sita, or fall. Enraged, Ravana ordered the monkey's tail wrapped in cloth and set aflame; but as the demons pulled the blazing brand from the bar, Hanuman's tail lengthened endlessly, trailing fire through every court and street of the capital, while he himself, rising like a flame, leapt from rooftop to rooftop. Lanka burned: gates, houses, gardens, and the enemy's store of might. When his business was done, he dipped his tail in the sea, shrank again, sought Sita to take her leave with words of comfort, and — leaping the strait once more — carried back to Rama the glad news of her safety and the promise of battle.",
        },
        "notes": [
            {"kind": "source", "text": "Valmiki Ramayana, Sundara Kanda (the burning of Lanka, the meeting-again with Sita), and the messengers' return in the Yuddha Kanda."},
        ],
    },
    {
        "slug": "hanuman-and-the-life-herb",
        "node_type": "story",
        "title": "Hanuman Lifts the Mountain of the Life-Herb",
        "summary": "When the dying Lakshmana can be saved only by the sanjivani herb before dawn, Hanuman lifts the whole herb-bearing hill and carries it back in time.",
        "detail": {
            "source_text": "ramayana",
            "body": "In the great battle of Lanka, a shaft of the rakshasa prince Meghanada felled Lakshmana across the field, and the physicians despaired: only the life-restoring sanjivani herb, which grows upon the far mountain of Dronagiri, could draw him back from death's door before the night and the daybreak. At Sushena's word Hanuman sped away north on his wind-swift course, crossed the sea and the chain of hills, and reaching the mountain found the plain below's slopes green with healing plants he could not tell one from another. So, choosing not to miss the mark, he uprooted the entire hill, bore it overhead through the sky like a god carrying a peak, and set it down in the camp at dawn. The physicians found the herb, Lakshmana's breath returned, and the field stood ready again — while Ravana's court wondered at the flying mountain that had robbed them of the victory.",
        },
        "notes": [
            {"kind": "source", "text": "Valmiki Ramayana, Yuddha Kanda (the wounding of Lakshmana by Meghanada, Sushena's prescription, Hanuman's flight, and the return with the mountain)."},
        ],
    },
    # ---- Festival ---------------------------------------------------------
    {
        "slug": "hanuman-jayanti",
        "node_type": "festival",
        "title": "Hanuman Jayanti",
        "summary": "The birth festival of Hanuman on the full moon of Chaitra, marked by recitations of the Hanuman Chalisa and the story of his birth and deeds.",
        "detail": {
            "significance": "Hanuman's birthday, celebrated as a day of devotion, strength, and the renewal of the devotee's bond with Rama's servant. Temples throng; the Hanuman Chalisa is chanted a hundred times; the Ramayana's account of his childhood and the mountain-deeds is read aloud; and devotees apply vermilion (sindoor), the emblem of his self-sacrificing devotion, to his image.",
            "calendar_rule": "Chaitra Purnima — the full moon of the Hindu month Chaitra (March-April).",
            "region": "Pan-Indian; celebrated widely at the Chaitra Purnima, while Tamil, Telugu, and Kannada tradition in the south observes Hanuman Jayanti instead in the month Margashirsha (on its amavasya).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Hanuman Jayanti\" (date, the two regional calendars, and the common observances); Wikipedia, \"Hanuman Chalisa\" (its recitation at the festival)."},
            {"kind": "uncertainty", "text": "Northern and western India follow the Chaitra Purnima date; the southern calendars keep Margashirsha Amavasya, with other minor regional dates also in circulation."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "hanuman-chalisa-recitation",
        "node_type": "practice",
        "title": "Recitation of the Hanuman Chalisa",
        "summary": "The daily, Tuesday, or Saturday chanting of Tulsidas's hymn to Hanuman as a protection against fear and as a preparation of strength for any venture.",
        "detail": {
            "purpose": "To invoke Hanuman's strength, wisdom, and protective presence — dispelling fear and malice, steadying the mind, and clearing obstacles at the start of ventures.",
            "frequency": "Traditionally on Tuesdays and Saturdays, and daily by the devout; also chanted during the Hanuman Jayanti and in crises.",
            "steps": [
                {"step_number": 1, "instruction": "Purify oneself and the place, and light an oil lamp before the image or seat of Hanuman."},
                {"step_number": 2, "instruction": "Recite the hymn in full — the opening dohas, the forty chaupais, and the closing doha — with attention to its meaning and eyes fixed in devotion."},
                {"step_number": 3, "instruction": "For the assurance of the closing verse (the hundred-fold recitation that frees from bondage), many recount the hymn in full cycles on the sacred days, then conclude with the hymns of peace and the aarti."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Hanuman Chalisa\" (the Tuesday-Saturday recitation and the closing doha's promise); Wikipedia, \"Sankat Mochan Hanuman Temple\" (the daily recitation at the Varanasi shrine)."},
        ],
    },
]

LINKS = [
    ("hanuman-jayanti", "hanuman", "associated_deity"),
    ("hanuman-chalisa-recitation", "hanuman", "ritual_of"),
    ("hanuman-chalisa-recitation", "hanuman-chalisa", "recitation_of"),
    ("infant-hanuman-and-the-sun", "hanuman", "features_deity"),
    ("hanuman-meets-sita", "hanuman", "features_deity"),
    ("hanuman-meets-sita", "rama", "features_deity"),
    ("hanuman-and-the-burning-of-lanka", "hanuman", "features_deity"),
    ("hanuman-and-the-burning-of-lanka", "rama", "features_deity"),
    ("hanuman-and-the-life-herb", "hanuman", "features_deity"),
    ("hanuman-and-the-life-herb", "rama", "features_deity"),
    ("abduction-of-sita-and-war-in-lanka", "hanuman", "features_deity"),
    ("hanuman", "rama", "associated_deity"),
]