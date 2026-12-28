"""Shiva cluster — structured seed data.

Transcribed verbatim from the Phase 1 research report (phase1.md). Conventions used by app/seed/run_seed.py:

* ``notes`` — list of {"kind": "source" | "uncertainty", "text": ...} dicts,
  kept as editorial reference only; they are **not** persisted into user-facing
  content fields, which stay clean unflagged prose.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved by
  run_seed.py against the union of all cluster files.
* ``steps`` is a JSONB-ordered list of {"step_number": n, "instruction": str}.

Flagged/uncertain content is preserved as-is per the Phase 2 brief — do not
"fix" it here; correct rows later via ``scripts/edit_node.py``.
"""

RECORDS = [
    # ---- Texts referenced by this cluster -------------------------------
    {
        "slug": "rigveda",
        "node_type": "text",
        "title": "Rigveda",
        "summary": "The Rigveda, oldest of the four Vedas, a collection of hymns most of which were composed around 1500-1000 BCE.",
        "detail": {
            "text_type": "other",
            "description": "The Rigveda (\"praise/knowledge hymn\" collection) contains hymns to Vedic deities including Rudra, the fierce storm god identified in later tradition with Shiva.",
        },
    },
    {
        "slug": "shvetashvatara-upanishad",
        "node_type": "text",
        "title": "Shvetashvatara Upanishad",
        "summary": "A late Vedic Upanishad presenting the earliest seeds of theistic devotion to Rudra-Shiva and identifying him with the highest Brahman.",
        "detail": {
            "text_type": "upanishad",
            "description": "The Shvetashvatara Upanishad (c. 400-200 BCE, per scholar Gavin Flood) presents early theistic devotion to Rudra-Shiva as creator of the cosmos and liberator of souls.",
        },
    },
    {
        "slug": "skanda-purana",
        "node_type": "text",
        "title": "Skanda Purana",
        "summary": "One of the eighteen Mahapuranas, a very large medieval text devoted largely to Shiva, Skanda/Kartikeya, and their shrines.",
        "detail": {
            "text_type": "purana",
            "description": "The Skanda Purana is one of the largest Puranas; the verse cited in this cluster (on the unity of Shiva and Vishnu) is referenced through Wikipedia's \"Shiva\" article.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "shiva",
        "node_type": "deity",
        "title": "Shiva",
        "subtitle": "Mahadeva, \"the Great God\"; Adiyogi, the first yogi; Nataraja, Lord of the Cosmic Dance",
        "summary": "Shiva is one of the principal deities of Hinduism and the Supreme Being in Shaivism, one of Hinduism's major traditions. He embodies both a benevolent, ascetic yogi seated on Mount Kailasa and a householder with Parvati, as well as fierce, world-destroying aspects.",
        "detail": {
            "description": "Shiva's roots trace to the Vedic deity Rudra — a fierce, ambiguous storm god of the Rigveda — whose two natures, wild/cruel and kind/tranquil, are described in Rigveda 10.92; over time \"Rudra\" and \"Shiva\" (an epithet meaning \"auspicious\") merged into a single figure. His theology matures across the Upanishads: the Shvetashvatara Upanishad (c. 400-200 BCE), according to scholar Gavin Flood, presents the earliest seeds of theistic devotion to Rudra-Shiva, identifying him as creator of the cosmos and liberator of souls from the cycle of rebirth. In the Puranic and epic material, Shiva is Sati's husband; after Sati's self-immolation at her father Daksha's sacrifice, Shiva withdrew into ascetic mourning, later marrying Sati's reincarnation, Parvati, with whom he has two sons, Ganesha and Kartikeya. He is depicted as both a solitary meditating yogi on Kailasa and a household god (grihasta) — roles traditionally seen as mutually exclusive in Hindu society, but reconciled in Shiva. Central mythic episodes include his drinking of the world-poison Halahala during the Samudra Manthana (churning of the cosmic ocean), which turned his throat blue and earned him the name Nilakantha; the burning of Kamadeva, god of desire, with his third eye; and his fierce Tandava dance associated with cosmic destruction, contrasted with Parvati's gentler Lasya. Shiva is one of the three deities of the Trimurti (with Brahma the creator and Vishnu the preserver), where he represents dissolution and transformation, though within Shaivism he is worshipped as the Supreme Being encompassing creation, preservation, and destruction alike.",
            "domain": "Destruction and transformation/dissolution (samhara) within the Trimurti; in Shaivism, the totality of creation, preservation, destruction, concealment, and grace; also yoga, meditation, asceticism, and the arts (as Adiyogi and Nataraja).",
            "aliases": [
                "Mahadeva", "Mahesha", "Maheshvara", "Shankara", "Shambhu",
                "Rudra", "Hara", "Bhairava", "Pashupati", "Nataraja",
                "Nilakantha", "Vishwanatha", "Trilochana", "Gangadhara",
            ],
            "primary_mantra": "Om Namah Shivaya (the five-syllable Panchakshara mantra); also the Mahamrityunjaya Mantra (Rigveda 7.59.12 / Yajurveda, Taittiriya Samhita 1.8.6.i), recited for protection from death and for health.",
            "family": "By his first wife Sati — who immolated herself at her father Daksha's sacrifice — and then, after her rebirth, by Parvati, daughter of the mountain-king Himavan; father with Parvati of Kartikeya (Skanda) and Ganesha. His seat is Mount Kailasa, his gatekeeper is the snow-white bull Nandi who serves as his mount, and his attendants are the ganas; he is one of the Trimurti with Brahma and Vishnu.",
            "iconography": "An ascetic with matted locks (jata) and a crescent moon, a third eye burnt open on his forehead, and a blue throat (Nilakantha) from drinking the poison Halahala; the river Ganga streams down from his hair. He bears the trident (trishula), the hourglass drum (damaru), and a rosary; the serpent Vasuki coils about him as an ornament; he wears the tiger or elephant hide and is smeared with sacred ash (bhasma). His vahana is the bull Nandi and his bow is the Pinaka.",
            "forms": "Worshipped under many aspects — Mahadeva, Rudra, Pashupati, and Nataraja (Lord of the Cosmic Dance, whose Tandava dancers the universe), the youthful Dakshinamurti who teaches silent wisdom, the fierce Bhairava as guardian, Ardhanarishvara joined with Parvati in a single androgynous form, and the formless Shiva Linga at the heart of temple worship.",
            "temples": "Notable shrines include the twelve jyotirlingas — including Kashi Vishwanath (Varanasi), Somnath (Gujarat), Mahakaleshwar (Ujjain), Kedarnath (Uttarakhand), Brihadeeswarar (Thanjavur), and Ramanathaswamy (Rameswaram) — along with the Nataraja temple at Chidambaram and the ice-lingam cave of Amarnath (Kashmir).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Shiva,\" https://en.wikipedia.org/wiki/Shiva (Rudra, Etymology, Family, Trimurti, Nataraja, Names, Festivals, Symbols sections; infobox); Wikipedia, \"Daksha yajna\" and \"Samudra Manthan\"; Wikipedia, \"Mahamrityunjaya Mantra.\""},
            {"kind": "uncertainty", "text": "Shiva's pre-Vedic origins are actively disputed among historians of religion. Wikipedia reports competing scholarly positions: some (e.g. Sadasivan) argue for non-Vedic tribal roots identified with the \"Pashupati\" seal from the Indus Valley Civilization, while scholars such as Gavin Flood, John Keay, and Doris Meth Srinivasan explicitly caution that this identification is speculative and the seal's interpretation \"continues to be disputed.\" This report does not take a position on Shiva's pre-Vedic origins."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "dakshas-sacrifice-and-death-of-sati",
        "node_type": "story",
        "title": "Daksha's Sacrifice and the Death of Sati",
        "summary": "Sati immolates herself after her father Daksha humiliates Shiva; the story behind the Shakti Peetha shrines.",
        "detail": {
            "source_text": None,
            "body": "Sati, daughter of the Prajapati Daksha, married Shiva against her father's wishes. Some time later, Daksha held a grand yajna to which he invited every deity except Shiva and Sati, in some versions as revenge for a past slight in which Shiva alone (along with Brahma) had not risen to honor Daksha at an earlier sacrifice. Sati, unable to bear the insult to her husband, went to the sacrifice uninvited. There Daksha publicly humiliated Shiva in front of the assembled gods. In grief and outrage, Sati gave up her own life — in most tellings by entering the sacrificial fire itself. When Shiva learned of her death, he was consumed by grief and rage; in the version widely repeated across Puranic retellings, he carried Sati's body across the cosmos in a devastating Tandava dance, and the crisis was only resolved when Vishnu's discus dismembered the body, its pieces falling to earth to become the Shakti Peetha shrines. Shiva then withdrew into ascetic isolation on Mount Kailasa. This story is foundational to Shaktism (through the Shakti Peethas) as well as to the later story of Parvati, Sati's reincarnation, who eventually wins Shiva back to a householder's life.",
        },
        "notes": [
            {"kind": "source", "text": "Told with variations across the Vayu Purana, Skanda Purana (Kasi Kanda), Kurma Purana, Harivamsa, Padma Purana, Linga Purana, Shiva Purana, and Matsya Purana. See Wikipedia, \"Daksha yajna,\" https://en.wikipedia.org/wiki/Daksha_yajna; Wikipedia, \"Sati (Hindu goddess),\" https://en.wikipedia.org/wiki/Sati_(Hindu_goddess)."},
            {"kind": "uncertainty", "text": "Wikipedia's \"Daksha yajna\" article explicitly notes the story is told with differing details across at least eight named Puranic and epic sources; this summary presents the commonly-shared core, not a single canonical version."},
        ],
    },
    {
        "slug": "churning-of-the-ocean",
        "node_type": "story",
        "title": "The Churning of the Ocean and the Poison That Turned Shiva's Throat Blue",
        "summary": "Shiva drinks the world-poison Halahala to save creation, holding it in his throat and earning the name Nilakantha.",
        "detail": {
            "source_text": None,
            "body": "When the gods (devas) and demons (asuras) churned the cosmic Ocean of Milk together, using Mount Mandara as the churning rod and the serpent Vasuki as the rope, in order to obtain Amrita, the nectar of immortality, the churning first released a terrible poison called Halahala, powerful enough to destroy all of creation. Devas and asuras alike, and by some accounts Vasuki itself, suffered under its fumes. Terrified, everyone turned to Shiva for protection. Shiva drank the poison to save the universe, but held it in his throat rather than swallowing it — his consort, in some versions, pressing his throat to keep it there — so that the poison neither harmed him internally nor spread further. The poison's effect permanently turned his throat blue, giving him the epithet Nilakantha (\"blue-throated one\"). Only after this crisis passed could the churning continue, eventually yielding the nectar of immortality and other treasures. The episode is presented in Hindu texts as an act of self-sacrificing protection undertaken on behalf of both gods and demons alike.",
        },
        "notes": [
            {"kind": "source", "text": "Samudra Manthana episode, told in the Bhagavata Purana (Canto 8), Vishnu Purana, and Mahabharata, among others. See Wikipedia, \"Samudra Manthan,\" https://en.wikipedia.org/wiki/Samudra_Manthan; Wikipedia, \"Halahala,\" https://en.wikipedia.org/wiki/Halahala (noting Bhagavata Purana, Canto 8, Chapter 7, as the primary textual location)."},
        ],
    },
    {
        "slug": "burning-of-kamadeva-marriage-to-parvati",
        "node_type": "story",
        "title": "The Burning of Kamadeva and the Marriage to Parvati",
        "summary": "Kamadeva is burned to ashes for disturbing Shiva's meditation, but Parvati's devotion wins Shiva as her husband — celebrated as Maha Shivaratri.",
        "detail": {
            "source_text": None,
            "body": "After Sati's death, Shiva withdrew into unbroken meditation on Mount Kailasa, indifferent to the world. In his absence, the demon Tarakasura — who could only be killed by a son born of Shiva — grew unstoppable, and the gods grew desperate to draw Shiva out of his isolation. Meanwhile, Sati had been reborn as Parvati, daughter of the mountain-king Himavat, and undertook a long, severe penance in the hope of winning Shiva as her husband. The gods sent Kamadeva, god of desire, to disturb Shiva's meditation so that he would notice Parvati. Kamadeva loosed a flower-arrow at Shiva's heart; the instant Shiva's concentration was broken, he opened his third eye in anger and burned Kamadeva to ashes. Kamadeva's wife, Rati, was left in mourning, and the gods promised her his eventual restoration. Despite the god of desire's destruction, Shiva came to recognize Parvati's devotion and her identity as Sati reborn, and the two were married — an event commemorated by many traditions as the occasion of Maha Shivaratri. Their union eventually produced Kartikeya, who fulfilled the prophecy by defeating Tarakasura, and (in most Puranic tellings) Ganesha.",
        },
        "notes": [
            {"kind": "source", "text": "Told principally in the Shiva Purana and in Kalidasa's Sanskrit poem Kumarasambhava; summarized here from multiple consistent secondary retellings, since a public-domain line-by-line translation of the relevant passages could not be directly accessed in the research session. Cross-checked against Wikipedia, \"Shiva\" (\"Family\" section) and multiple agreeing retellings (e.g., Hindu-blog.com, templepurohit.com)."},
            {"kind": "uncertainty", "text": "Because this story could not be verified against a specific public-domain translation of the Shiva Purana or Kumarasambhava directly, this summary should be checked against a named primary translation before being presented in the app as scripturally sourced rather than traditionally-summarized."},
        ],
    },
    {
        "slug": "victory-over-the-three-cities",
        "node_type": "story",
        "title": "Shiva's Victory Over the Three Cities (Tripurantaka)",
        "summary": "Shiva destroys the three flying fortress-cities of the asuras with a single arrow, commemorated as Kartik Purnima / Tripurotsav.",
        "detail": {
            "source_text": None,
            "body": "Three asura brothers were granted three flying, near-indestructible fortress-cities (the Tripura) by Brahma as a reward for their penance, on the condition that the cities could only be destroyed if a single arrow pierced all three at once, in a rare alignment that would occur only once in many ages. Protected by this boon, the asuras grew arrogant and oppressive toward the gods and the three worlds. When the fortresses finally aligned, Shiva — in his form as Tripurantaka, \"ender of Tripura\" — mounted a chariot built from the elements of the universe itself (earth as the chariot, the sun and moon as its wheels, Vishnu as the arrow, Brahma as the charioteer, in the most common telling) and destroyed all three cities with a single shot. This victory is commemorated as Tripurotsav or Tripuri Purnima, observed on Kartik Purnima with the lighting of lamps, particularly in Varanasi as Dev Deepavali.",
        },
        "notes": [
            {"kind": "source", "text": "Referenced across the Puranas, including as the basis for the Kartik Purnima/Tripurotsav festival. See Wikipedia, \"Shiva,\" \"Tripurantaka\" section, https://en.wikipedia.org/wiki/Shiva; Drikpanchang.com, \"Kartik Purnima,\" https://www.drikpanchang.com/purnima/kartik/kartik-purnima-date-time.html?year=2026."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "maha-shivaratri",
        "node_type": "festival",
        "title": "Maha Shivaratri",
        "subtitle": "The Great Night of Shiva",
        "summary": "The night-long festival of Shiva celebrated with fasting, vigil, and abhishekam across all four praharas of the night.",
        "detail": {
            "significance": "\"The Great Night of Shiva,\" commemorating (depending on tradition) Shiva's wedding to Parvati, the night he performed the cosmic Tandava dance, and/or his manifestation as an infinite Jyotirlinga of light; theologically framed as a remembrance of \"overcoming darkness and ignorance.\"",
            "calendar_rule": "Observed on the Chaturdashi (14th day) of the Krishna Paksha (waning fortnight) in the lunar month of Magha (South Indian/amanta reckoning) or Phalguna (North Indian/purnimanta reckoning) — both conventions land on the same day in most years. For 2026, sources report the main observance on Sunday, 15 February, with Nishita Kaal (the most auspicious midnight puja window) around 12:09 AM-1:01 AM on 16 February (timings vary by city).",
            "region": "Pan-Indian; major gatherings occur at Kashi Vishwanath (Varanasi), Mahakaleshwar (Ujjain), and Somnath temples, and there is also a large observance at the Umarkot Shiv Mandir in Sindh, Pakistan.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Maha Shivratri,\" https://en.wikipedia.org/wiki/Maha_Shivaratri; Wikipedia, \"Shiva,\" \"Festivals\" section; festival-calendar sites citing Drikpanchang-style Nishita Kaal timings, e.g. https://www.diviniti.com/en-us/blogs/news/maha-shivaratri-date-puja-timings-rituals-vrat-vidhi-significance; news coverage of 2026 observances, Deccan Herald, https://www.deccanherald.com/india/when-is-mahashivratri-2026-february-15-or-february-16-guide-on-date-timings-famous-venues-rituals-3897069."},
            {"kind": "uncertainty", "text": "The specific Nishita Kaal timings above come from secondary sites that state they are drawing on Drikpanchang's calculation method, and should be re-verified directly against drikpanchang.com before production use, especially since one other source in the research flagged a one-day discrepancy (15 vs 16 February) between sources for 2026."},
        ],
    },
    {
        "slug": "kartik-purnima-tripurotsav",
        "node_type": "festival",
        "title": "Kartik Purnima (Tripuri Purnima / Tripurotsav / Dev Deepavali)",
        "summary": "The full-moon festival commemorating Shiva's destruction of the three demon fortresses; in Varanasi, celebrated as Dev Deepavali.",
        "detail": {
            "significance": "Commemorates Shiva's destruction of the three demon fortresses (Tripurasura); in Varanasi this full-moon night is celebrated as Dev Deepavali, \"the Diwali of the gods,\" with the river Ganga's ghats illuminated by lamps.",
            "calendar_rule": "Full moon (Purnima) of the lunar month of Kartika. In 2026, Drikpanchang lists the observed date as 24 November, with the Purnima tithi (for New Delhi) beginning 23 November at 11:42 PM and ending 24 November at 8:23 PM IST.",
            "region": "Pan-Indian, with the most famous large-scale observance in Varanasi (Dev Deepavali) and among Shaiva communities generally; the same date is also significant to Vaishnava traditions (Radha-Krishna Raslila commemorations, culmination of Kartik vrata) and to Sikhs (Guru Nanak Jayanti falls on the same day).",
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Kartik Purnima,\" https://www.drikpanchang.com/purnima/kartik/kartik-purnima-date-time.html?year=2026; Wikipedia, \"Dev Deepavali (Varanasi),\" https://en.wikipedia.org/wiki/Dev_Deepavali_(Varanasi); SmartPuja aggregation citing Drikpanchang, https://www.smartpuja.com/blog/kartik-purnima-2026/."},
            {"kind": "uncertainty", "text": "Because this same lunar full moon carries distinct, simultaneous significance for Shaiva, Vaishnava, Jain, and Sikh communities, calling it exclusively a \"Shiva festival\" understates its multi-tradition character; it is included here specifically for its Tripurantaka/Shaiva layer of meaning, per the brief's request for two Shiva festivals."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "maha-shivaratri-fast-and-jagarana",
        "node_type": "practice",
        "title": "Maha Shivaratri fasting and night-long Jagarana (vigil)",
        "summary": "A day-long fast, abhishekam of the lingam, and worship through all four watches of the night.",
        "detail": {
            "purpose": "To honor Shiva through self-restraint, wakefulness, and worship through all four praharas (watches) of the night, understood as a means of purification and drawing closer to Shiva's grace.",
            "frequency": "Annual, on Maha Shivaratri (see above); a minor Shivaratri also recurs monthly on the Chaturdashi of each lunar month.",
            "steps": [
                {"step_number": 1, "instruction": "Eat a light, simple meal the day before; wake early on the day itself, bathe, and wear clean clothes."},
                {"step_number": 2, "instruction": "Take a formal vow (Sankalpa) to observe the day-long fast."},
                {"step_number": 3, "instruction": "Visit a Shiva temple or set up a home shrine with a Shiva lingam or image."},
                {"step_number": 4, "instruction": "Perform Abhishekam — ritual bathing of the lingam with water, milk, honey, and other substances — while chanting \"Om Namah Shivaya.\""},
                {"step_number": 5, "instruction": "Offer bilva (bel) leaves, which are traditionally considered dear to Shiva."},
                {"step_number": 6, "instruction": "Keep a night-long vigil (Jagarana), repeating worship across all four praharas of the night, with the Nishita Kaal (midnight) puja considered the most powerful."},
                {"step_number": 7, "instruction": "Break the fast the following morning after the Chaturdashi tithi has ended."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Shiva,\" \"Festivals\" section; composite of Diviniti.com and Amitray.com vrat-vidhi descriptions cross-checked against Wikipedia. Frequency detail: Wikipedia, \"Shiva,\" \"Festivals\" section (\"There is a Shivaratri in every lunar month on its 13th night/14th day... but once a year... marks Maha Shivaratri\")."},
            {"kind": "uncertainty", "text": "These specific steps were not verified directly against drikpanchang.com's own puja-vidhi page in this session; recommend a direct check before production use."},
        ],
    },
    {
        "slug": "rudra-abhishekam",
        "node_type": "practice",
        "title": "Rudra Abhishekam (ritual bathing of the Shiva lingam)",
        "summary": "Ritual bathing of the Shiva lingam with water, milk, and other substances as an act of devotion and purification.",
        "detail": {
            "purpose": "A general worship practice, performed on Mondays, during Shivaratri, or on other auspicious occasions, in which the Shiva lingam is ritually bathed as an act of devotion and purification.",
            "frequency": "Commonly performed on Mondays (a day traditionally associated with Shiva) and during major Shiva festivals; some devotees perform it daily.",
            "steps": [
                {"step_number": 1, "instruction": "Clean the lingam and the surrounding altar space."},
                {"step_number": 2, "instruction": "Pour water over the lingam while reciting mantras (commonly the Mahamrityunjaya Mantra or \"Om Namah Shivaya\")."},
                {"step_number": 3, "instruction": "Follow with successive offerings of milk, curd, honey, ghee, and sugar, each poured in turn (the Panchamrita sequence), with a final water rinse after each substance."},
                {"step_number": 4, "instruction": "Decorate the lingam with bilva leaves, flowers (especially white flowers), and sacred ash (vibhuti)."},
                {"step_number": 5, "instruction": "Offer incense and a lit lamp (aarti), and conclude with a closing prayer."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Shiva,\" \"Symbols\" section, noting that in Shiva temples \"the linga is typically present in its sanctum sanctorum and is the focus of votary offerings such as milk, water, flower petals, fruit, fresh leaves, and rice\"; infobox (\"Day: Monday\"). The exact sequence and substances vary by region and sampradaya (tradition) and should be treated as an illustrative rather than universally fixed sequence."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "rigveda-2-33-1-2",
        "node_type": "verse",
        "title": "Rigveda 2.33.1-2 (Hymn to Rudra)",
        "summary": "The opening of the great Rigvedic hymn to Rudra, framing him as a healer as much as a fearsome power.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "translation": "\"FATHER of Maruts, let thy bliss approach us: exclude us not from looking on the sunlight. Gracious to our fleet courser be the Hero may we transplant us, Rudra, in our children. 2 With the most saving medicines which thou givest, Rudra, may I attain a hundred winters. Far from us banish enmity and hatred, and to all quarters maladies and trouble.\"",
            "commentary": "One of only a small number of hymns in the Rigveda dedicated to Rudra, the storm-deity later identified with Shiva; this verse frames him as a healer as much as a fearsome power.",
            "source_attribution": "Rig-Veda, tr. Ralph T. H. Griffith (1896), Book II, Hymn XXXIII, sacred-texts.com, https://sacred-texts.com/hin/rigveda/rv02033.htm.",
        },
    },
    {
        "slug": "rigveda-2-33-9",
        "node_type": "verse",
        "title": "Rigveda 2.33.9",
        "summary": "\"To him the strong, great, tawny, fair-complexioned\" — the dual characterization of Rudra-Shiva.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 2,
            "translation": "\"To him the strong, great, tawny, fair-complexioned, I utter forth a mighty hymn of praises. We serve the brilliant God with adorations, we glorify, the splendid name of Rudra.\"",
            "commentary": "Illustrates the dual \"tawny/fierce\" and \"gracious\" characterization of Rudra-Shiva noted by scholars such as Stella Kramrisch.",
            "source_attribution": "Rig-Veda, tr. Griffith, Book II, Hymn XXXIII, https://sacred-texts.com/hin/rigveda/rv02033.htm.",
        },
    },
    {
        "slug": "shvetashvatara-upanishad-4-14-16",
        "node_type": "verse",
        "title": "Shvetashvatara Upanishad, Fourth Adhyaya, verses 14 and 16",
        "summary": "He who knows Shiva — the blessed one hidden in all beings — is freed from all fetters.",
        "detail": {
            "text": "shvetashvatara-upanishad",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "translation": "\"He who has known him who is more subtile than subtile, in the midst of chaos, creating all things, having many forms, alone enveloping everything, the happy one (Siva), passes into peace for ever... He who knows Siva (the blessed) hidden in all beings, like the subtile film that rises from out the clarified butter, alone enveloping everything,--he who knows the god, is freed from all fetters.\"",
            "commentary": "One of the earliest texts to identify Shiva explicitly with the highest, formless Brahman of Vedantic philosophy.",
            "source_attribution": "The Upanishads, Part II, tr. F. Max Muller, Sacred Books of the East, vol. 15 (Oxford: Clarendon Press, 1884), \"Svetasvatara Upanishad,\" at sacred-texts.com, https://sacred-texts.com/hin/sbe15/sbe15103.htm.",
        },
    },
    {
        "slug": "mahamrityunjaya-mantra",
        "node_type": "verse",
        "title": "Mahamrityunjaya Mantra (Rigveda 7.59.12)",
        "summary": "The death-conquering mantra, chanted for protection, health, and release from the fear of death.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 3,
            "text_content": "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात् ॥",
            "translation": "\"tryamabakam yajamahe sugandhim pustivardhanam, urvarukamiva bandhanan mrtyormuksiya mamrtat.\" (Sanskrit, transliterated)",
            "commentary": "One of the most widely recited Shiva mantras, chanted for protection, health, and release from the fear of death; recited during the application of sacred ash and in fire rituals (homa).",
            "source_attribution": "Rigveda 7.59.12, Sanskrit text as given in Wikipedia, \"Mahamrityunjaya Mantra,\" https://en.wikipedia.org/wiki/Mahamrityunjaya_Mantra.",
        },
    },
    {
        "slug": "skanda-purana-1-8-20-21",
        "node_type": "verse",
        "title": "Skanda Purana 1.8.20-21 (on the unity of Shiva and Vishnu)",
        "summary": "\"Vishnu is no one but Shiva, and he who is called Shiva is but identical with Vishnu.\"",
        "detail": {
            "text": "skanda-purana",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "translation": "\"Vishnu is no one but Shiva, and he who is called Shiva is but identical with Vishnu.\"",
            "commentary": "Frequently cited in cross-sectarian (Shaiva-Vaishnava) contexts to argue for the underlying unity of the two traditions' supreme deities.",
            "source_attribution": "Skanda Purana 1.8.20-21, as quoted in Wikipedia, \"Shiva,\" https://en.wikipedia.org/wiki/Shiva.",
        },
    },
]

LINKS = [
    ("maha-shivaratri", "shiva", "associated_deity"),
    ("maha-shivaratri", "burning-of-kamadeva-marriage-to-parvati", "origin_story"),
    ("kartik-purnima-tripurotsav", "shiva", "associated_deity"),
    ("kartik-purnima-tripurotsav", "victory-over-the-three-cities", "origin_story"),
    ("rudra-abhishekam", "shiva", "ritual_of"),
    ("maha-shivaratri-fast-and-jagarana", "maha-shivaratri", "ritual_of"),
    ("dakshas-sacrifice-and-death-of-sati", "shiva", "features_deity"),
    # Daksha's Sacrifice --> Shakti Peethas (external cluster, not covered in
    # this report) — target node does not exist yet; run_seed reports & skips.
    ("churning-of-the-ocean", "shiva", "features_deity"),
    ("shvetashvatara-upanishad", "shvetashvatara-upanishad-4-14-16", "contains_text"),
    ("mahamrityunjaya-mantra", "shiva", "teaches_in"),
    ("burning-of-kamadeva-marriage-to-parvati", "ganesha", "origin_story"),
    # The Burning of Kamadeva --> Kartikeya (external cluster, not covered in
    # this report) — target node does not exist yet; run_seed reports & skips.
]