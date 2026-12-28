"""Rama cluster — structured seed data.

Transcribed verbatim from the Phase 1 research report (phase1.md). Conventions used by app/seed/run_seed.py:

* ``notes`` — list of {"kind": "source" | "uncertainty", "text": ...} dicts,
  kept as editorial reference only; they are **not** persisted into user-facing
  content fields, which stay clean unflagged prose.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved by
  run_seed.py against the union of all cluster files.
* ``steps`` is a JSONB-ordered list of {"step_number": n, "instruction": str}.

``vijayadashami-dussehra`` is defined once in the Durga cluster and referenced
here by slug only (durga.py merges both the Durga and Rama significance layers).

Flagged/uncertain content is preserved as-is per the Phase 2 brief — do not
"fix" it here; correct rows later via ``scripts/edit_node.py``.
"""

RECORDS = [
    # ---- Texts referenced by this cluster -------------------------------
    {
        "slug": "ramayana",
        "node_type": "text",
        "title": "Ramayana",
        "summary": "The great Sanskrit epic of Rama's life, traditionally attributed to the sage Valmiki; hymns referenced here use Ralph T. H. Griffith's public-domain translation.",
        "detail": {
            "text_type": "itihasa",
            "description": "The Ramayana, traditionally attributed to the sage Valmiki, tells the story of Rama, Sita, Lakshmana, and the war against Ravana. NOTE ON SCRIPTURE CHOICE: per the research brief, verses for this cluster are drawn from Griffith's public-domain Ramayana translation on sacred-texts.com rather than the abridged Romesh C. Dutt verse-summary (also hosted on sacred-texts.com under /hin/dutt/), since Dutt's version is a condensed poetic retelling rather than a line-by-line translation and would risk misrepresenting paraphrase as scripture.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "rama",
        "node_type": "deity",
        "title": "Rama (also Ramachandra)",
        "subtitle": "Maryada Purushottama, \"the ideal/supreme man\"; seventh avatar of Vishnu",
        "summary": "Rama is a major deity in Hinduism, the seventh avatar of Vishnu and, in Rama-centric traditions, the Supreme Being in his own right. He is the central figure of the Ramayana, revered as the embodiment of righteousness, duty, and virtuous kingship.",
        "detail": {
            "description": "Rama was born in Ayodhya, capital of the kingdom of Kosala, to King Dasharatha and Queen Kaushalya; his siblings were Bharata, Lakshmana, and Shatrughna, born to Dasharatha's other two wives. According to the Ramayana's frame story, the gods, oppressed by the demon-king Ravana of Lanka (who could not be killed by any god, gandharva, or yaksha, having overlooked the possibility of a human), begged Vishnu for aid; Vishnu chose to be born on earth as a mortal, in Ayodhya, to defeat him. As a young man, Rama demonstrated his prowess by killing demons threatening the sage Vishvamitra's sacrifices, and won his wife Sita's hand by stringing and breaking the great bow of Shiva at her father King Janaka's court in Mithila. Rama was chosen as heir to Dasharatha's throne, but Queen Kaikeyi, invoking two boons Dasharatha had once promised her, demanded that her own son Bharata be crowned instead and that Rama be exiled to the forest for fourteen years. Rama accepted the sentence without complaint, in obedience to his father's word, and departed for the forest with Sita and his brother Lakshmana. During the exile, Ravana's sister Shurpanakha approached Rama and Lakshmana and was mutilated by Lakshmana after propositioning them; in revenge, Ravana abducted Sita by trickery and carried her to Lanka. Rama, aided by the monkey-king Sugriva (whom he helped restore to his throne) and Sugriva's general Hanuman, built a bridge to Lanka, fought a great war against Ravana's forces, and ultimately killed Ravana himself. Sita underwent a trial by fire (Agni Pariksha) to prove her chastity before the couple returned to Ayodhya, where Rama's fourteen years of exile having ended, he was crowned king and ruled for what tradition holds to be 11,000 years of righteous governance (Rama Rajya). A later addition to the epic, the Uttara Kanda, adds that Rama, still troubled by public doubts about Sita's fidelity, exiled her a second time to live with the sage Valmiki, where she bore his twin sons Kusha and Lava; the epic's darker coda ends with Sita's final disappearance into the earth and Rama's own eventual return to his divine form.",
            "domain": "Dharma (righteous duty), truth, ideal kingship, filial and marital devotion; represents moral restraint and the use of power in service of righteousness rather than for its own sake.",
            "aliases": [
                "Ramachandra", "Raghava",
                "Maryada Purushottama", "Dashrathi",
                "Kosalendra",
            ],
            "primary_mantra": "Shri Ram Jai Ram Jai Jai Ram; also Om Shri Ramaya Namah, and the Rama-nama practice of simply repeating \"Rama, Rama.\"",
            "family": "Eldest son of King Dasharatha and Queen Kaushalya of Ayodhya; his brothers Bharata, Lakshmana, and Shatrughna (born to Dasharatha's other queens, Kaikeyi and Sumitra) complete the royal household. He wins Sita, daughter of King Janaka, as his wife by mastering the great bow of Shiva, and with her fathers the twins Kusha and Lava; his most faithful allies are the monkey-king Sugriva and the devoted vanara Hanuman.",
            "iconography": "An idealized king shown upright and composed with a dark or blue-green complexion, a crown, and his great bow (the Kodanda) with a quiver of arrows — one arm in the classical images holding a weapon while the other rests in a gesture of blessing. He is frequently depicted with Sita on his left, Lakshmana and Hanuman beside him, or seated enthroned at Ayodhya in the Rama Rajya of his reign.",
            "forms": "Adored as the seventh avatar of Vishnu in the dashavatara and, in Rama-centric traditions such as the Ramayana's own devotion, as the Supreme Being himself; as Maryada Purushottama, the ideal man of dharma; as Ram Lalla, the child Rama enthroned at the Ram Janmabhoomi temple in Ayodhya; and in the Ramlila community performances staged each year before Vijayadashami.",
            "temples": "Notable temples include: the Ram Mandir at Ram Janmabhoomi (Ayodhya), Ramanathaswamy (Rameswaram) where the Ramayana places his worship of Shiva, Bhadrachalam Sita Ramachandraswamy (Telangana), the Kalaram Mandir (Nashik), and Rama temples in nearly every region of India.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Rama,\" via cross-checked sources (Britannica, \"Rama | Description, Story, & Significance,\" https://www.britannica.com/topic/Rama-Hindu-deity; Bharatpedia mirror of Wikipedia's \"Rama\" article, https://en.bharatpedia.org/wiki/Rama); Mythlok, \"Rama: The Virtuous Prince and Model King of Ayodhya,\" https://mythlok.com/rama/; Simple English Wikipedia, \"Rama\" (aliases); Drikpanchang's Rama Navami page (mantras)."},
            {"kind": "uncertainty", "text": "Whether Rama should be understood as a historical human king later deified, or as always-already the deity Vishnu in human disguise, is treated differently across sources within the Hindu tradition itself. A source consulted highlights that in Valmiki's own Ramayana, Rama learns of his own divine identity only near the very end of the epic, when Brahma reveals it to him — a detail that complicates any simple claim that \"Rama always knew he was Vishnu\" throughout the narrative."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "breaking-of-shivas-bow-and-winning-of-sita",
        "node_type": "story",
        "title": "The Breaking of Shiva's Bow and the Winning of Sita",
        "summary": "Rama strings the great bow of Shiva that no man could lift, and wins Sita's hand in marriage.",
        "detail": {
            "source_text": "ramayana",
            "body": "King Janaka of Mithila possessed an immense, ancient bow that had once belonged to Shiva, so heavy that no ordinary man could so much as lift it, let alone string it. Janaka had vowed that his daughter Sita — who as an infant had been found in a furrow of earth during a ploughing ritual, and who Janaka raised as his own — would marry only the man who could string that bow. Many powerful kings and princes had tried and failed. When the sage Vishvamitra brought the young princes Rama and Lakshmana to Mithila (having already had Rama kill several demons troubling his forest sacrifices along the way), Rama was invited to attempt the bow. He lifted it with ease, strung it, and in the act of stringing it, the ancient bow snapped in two with a sound \"like thunder.\" Impressed and delighted, Janaka gave his daughter Sita to Rama in marriage; his other daughters were married in the same ceremony to Rama's three brothers.",
        },
        "notes": [
            {"kind": "source", "text": "Britannica, \"Rama,\" https://www.britannica.com/topic/Rama-Hindu-deity; Study.com, \"Rama, the Hindu God,\" https://study.com/academy/lesson/rama-hindu-god-history-facts-overview.html (both summarizing the Bala Kanda episode); cross-checked against Wikipedia's \"Lakshmana\" article for supporting detail on the subsequent Parashurama encounter, https://en.wikipedia.org/wiki/Lakshmana."},
        ],
    },
    {
        "slug": "exile-to-the-forest",
        "node_type": "story",
        "title": "The Exile to the Forest",
        "summary": "Queen Kaikeyi invokes her boons; Rama accepts fourteen years of forest exile without protest.",
        "detail": {
            "source_text": "ramayana",
            "body": "On the eve of Rama's planned coronation as heir to the throne, Queen Kaikeyi — second wife of King Dasharatha and mother of Rama's half-brother Bharata — reminded the king of two boons he had promised her long before, when she had once saved his life in battle. She now called them in: that her own son Bharata be crowned king in Rama's place, and that Rama himself be banished to the forest for fourteen years. Dasharatha, bound by his own word, was devastated, but Rama accepted the sentence with complete equanimity, telling his mother and father that a son's paramount duty is to fulfill his father's word, whatever the personal cost. He set out for the forest that same day, accompanied by his wife Sita, who insisted on sharing his exile rather than remaining behind in comfort, and by his devoted younger brother Lakshmana, who likewise chose to share every hardship of the exile rather than stay in the palace. The people of Ayodhya, grief-stricken, followed Rama's chariot as far as the river Tamasa before he slipped away by night to spare them further sorrow.",
        },
        "notes": [
            {"kind": "source", "text": "The Ramayana of Valmiki, tr. Ralph T. H. Griffith (1870-1874), Book II, Canto XIX (\"Rama's Promise\"), sacred-texts.com, https://sacred-texts.com/hin/rama/ry097.htm; cross-checked against Wikipedia (Bharatpedia mirror), \"Rama,\" https://en.bharatpedia.org/wiki/Rama."},
        ],
    },
    {
        "slug": "abduction-of-sita-and-war-in-lanka",
        "node_type": "story",
        "title": "The Abduction of Sita and the War in Lanka",
        "summary": "Ravana abducts Sita; Rama allies with Sugriva and Hanuman, builds a bridge to Lanka, and kills Ravana to free her.",
        "detail": {
            "source_text": "ramayana",
            "body": "While the three exiles were living in the Panchavati forest, Ravana's sister Shurpanakha attempted to seduce first Rama, then Lakshmana, and was disfigured by Lakshmana in the encounter. Seeking revenge, Ravana sent the demon Maricha to take the form of a golden deer to lure Rama away from the hermitage; when Rama, at Sita's request, pursued the deer and killed it, its dying cry (mimicking Rama's voice) drew Lakshmana away as well, leaving Sita alone. Ravana then appeared disguised as an ascetic, and when Sita offered him hospitality, seized her and carried her by aerial chariot to his kingdom of Lanka, killing the vulture-king Jatayu, who tried to stop him, along the way. Rama and Lakshmana searched desperately for Sita, eventually allying with the monkey-king Sugriva (whom Rama helped reclaim his throne from his usurping brother Vali) and Sugriva's general Hanuman. Hanuman leapt across the ocean to Lanka, located Sita in Ravana's captivity, and returned with news of her; Rama's forces then built a great bridge of stones across the sea to Lanka, and in the ensuing war, Rama killed Ravana, freeing Sita.",
        },
        "notes": [
            {"kind": "source", "text": "World History Encyclopedia, \"Rama: Seventh Avatar of Vishnu,\" https://www.worldhistory.org/Rama/; Study.com, \"Rama, the Hindu God,\" https://study.com/academy/lesson/rama-hindu-god-history-facts-overview.html (both summarizing Aranya Kanda through Yuddha Kanda); cross-checked against Wikipedia's \"Ramayana\"-adjacent article, https://en.wikipedia.org/wiki/Ayodhya_Kanda."},
        ],
    },
    {
        "slug": "return-to-ayodhya-sita-trial-and-final-exile",
        "node_type": "story",
        "title": "The Return to Ayodhya, Sita's Trial by Fire, and Her Final Exile",
        "summary": "Sita passes through the fire, Rama is crowned king, and the epic's darker Uttara Kanda coda recounts Sita's second exile and disappearance.",
        "detail": {
            "source_text": "ramayana",
            "body": "After Ravana's defeat, Rama initially hesitated to take Sita back, given rumors and suspicion about her conduct during her long captivity in another man's household; to silence such doubt, Sita voluntarily underwent Agni Pariksha, a trial by fire, walking into a blazing pyre and emerging unharmed, proof (in the narrative's own terms) of her unblemished chastity. The couple, along with Lakshmana and Hanuman, then returned by aerial chariot to Ayodhya, where Rama's fourteen years of exile having concluded, he was crowned king and began a celebrated reign of peace and prosperity remembered as Rama Rajya. According to the later Uttara Kanda, however, gossip among Ayodhya's citizens about Sita's time in Lanka persisted even after the fire ordeal, and Rama, as king, felt bound to satisfy public doubt regardless of his personal conviction of her innocence; he exiled the pregnant Sita to the forest, where she was sheltered by the sage Valmiki (traditionally the Ramayana's own author) and gave birth to twin sons, Kusha and Lava. Years later, the sons, raised by Valmiki and taught to recite the very epic recounting their father's deeds, were reunited with Rama; when he asked Sita to again prove her innocence before the court, she instead called on the earth, her mother, to receive her if she had always been faithful — and the ground opened and swallowed her. Rama, grief-stricken, eventually followed his brothers into the Sarayu river, returning to his eternal form as Vishnu. The Uttara Kanda's authenticity relative to the rest of the epic is disputed by scholars, though it is traditionally read as part of the Ramayana.",
        },
        "notes": [
            {"kind": "source", "text": "Britannica, \"Rama,\" https://www.britannica.com/topic/Rama-Hindu-deity; World History Encyclopedia, \"Rama,\" https://www.worldhistory.org/Rama/; Wikipedia, \"Shatrughna,\" on the brothers' shared end in the Sarayu, https://en.wikipedia.org/wiki/Shatrughna."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "rama-navami",
        "node_type": "festival",
        "title": "Rama Navami",
        "summary": "Celebrates Rama's birth in Ayodhya, observed on the ninth day of Chaitra Navratri with fasting and Ramayana recitation.",
        "detail": {
            "significance": "Celebrates Rama's birth in Ayodhya to King Dasharatha and Queen Kaushalya, traditionally said to have occurred at midday (Madhyahna), since scripture holds the sun was at its zenith at the moment of his birth.",
            "calendar_rule": "Observed on the Navami (ninth day) of the Shukla Paksha (waxing fortnight) in the lunar month of Chaitra — the final day of Chaitra Navratri (Vasantha Navratri), the spring counterpart to the autumn Sharad Navratri. Drikpanchang lists the 2026 date as Thursday, 26 March.",
            "region": "Pan-Indian, with especially large observances in Ayodhya itself and across North India; also marks a related Vaishnava-tradition observance the following day in some communities.",
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Rama Navami,\" https://www.drikpanchang.com/hindu-festivals/rama-navami/rama-navami.html; Narayanseva.org (Drikpanchang-sourced), \"Ram Navami 2026,\" https://www.narayanseva.org/ram-navami-2026/; Vedantu.com (citing Drikpanchang), \"Shri Ram Navami,\" https://www.vedantu.com/blog/shri-ram-navami-celebration-and-significance."},
        ],
    },
    # Vijayadashami (Dussehra) is defined ONCE in durga.py, which merges the
    # Durga (Mahishasura) and Rama (Ravana) significance layers. It is linked
    # from this cluster via LINKS below but NOT re-created as a record here.
    # ---- Practices --------------------------------------------------------
    {
        "slug": "rama-navami-fasting-puja-ramayana-recitation",
        "node_type": "practice",
        "title": "Rama Navami fasting, puja, and Ramayana recitation",
        "summary": "A day of fasting, midday puja at the traditional hour of Rama's birth, and recitation from the Ramayana.",
        "detail": {
            "purpose": "To honor Rama's birth and invoke his blessings for righteousness, peace, and prosperity.",
            "frequency": "Annual, on Rama Navami.",
            "steps": [
                {"step_number": 1, "instruction": "Rise early, bathe, and wear clean clothes."},
                {"step_number": 2, "instruction": "Take a Sankalpa (vow) to observe a full-day or partial fast."},
                {"step_number": 3, "instruction": "Set up a small shrine or visit a temple with an image of Rama (often shown with Sita, Lakshmana, and Hanuman)."},
                {"step_number": 4, "instruction": "Perform puja around Madhyahna (midday), the traditional hour of Rama's birth, with offerings of flowers, fruit, and tulsi leaves."},
                {"step_number": 5, "instruction": "Recite or listen to readings from the Ramayana (in Sanskrit or in vernacular versions such as Tulsidas's Ramcharitmanas) and sing devotional bhajans."},
                {"step_number": 6, "instruction": "Break the fast after the midday puja is complete, or at day's end, depending on family tradition."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Vedantu.com, \"Shri Ram Navami,\" https://www.vedantu.com/blog/shri-ram-navami-celebration-and-significance; composite of Drikpanchang-sourced descriptions (Narayanseva.org, https://www.narayanseva.org/ram-navami-2026/) and Wikipedia, \"Rama Navami,\" https://en.wikipedia.org/wiki/Rama_Navami (listing \"puja, vrata (fast), recitation of the Ramayana and its various versions, charity, and bhajan\" as core observances)."},
        ],
    },
    {
        "slug": "ramlila-ravan-dahan",
        "node_type": "practice",
        "title": "Ramlila performance and Ravan Dahan",
        "summary": "Community reenactment of the Ramayana culminating on Vijayadashami with the burning of effigies of Ravana and his allies.",
        "detail": {
            "purpose": "A community dramatic reenactment of the Ramayana, staged over several nights or weeks and culminating on Vijayadashami with the burning of an effigy of Ravana, symbolizing the destruction of evil/ego and the triumph of dharma.",
            "frequency": "Annual, in the lead-up to and culminating on Vijayadashami/Dussehra.",
            "steps": [
                {"step_number": 1, "instruction": "Community groups stage nightly performances (Ramlila) reenacting episodes of the Ramayana across the days leading up to Dussehra — Rama's birth, his exile, Sita's abduction, the alliance with Hanuman and the monkey army, and the war in Lanka."},
                {"step_number": 2, "instruction": "Large effigies of Ravana, his son Meghnad, and his brother Kumbhakarna are constructed, often filled with firecrackers."},
                {"step_number": 3, "instruction": "On Vijayadashami itself, the Ramlila performance culminates in a dramatized battle between Rama and Ravana."},
                {"step_number": 4, "instruction": "The effigies are set alight (Ravan Dahan) at a public ground, typically in the evening, drawing large crowds."},
                {"step_number": 5, "instruction": "The occasion is treated as auspicious for new beginnings — starting ventures, making purchases, or beginning a course of study."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Nepalirudraksha.com, \"Dussehra 2026,\" https://nepalirudraksha.com/blogs/blog/dussehra-festival; Tirth.com, \"Dussehra Festival,\" https://www.tirth.com/blog/dussehra-festival."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "ramayana-2-19",
        "node_type": "verse",
        "title": "Ramayana, Book II, Canto XIX (\"Rama's Promise\")",
        "summary": "Rama's statement of the principle of filial duty that governs his acceptance of exile without protest.",
        "detail": {
            "text": "ramayana",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "translation": "\"Amid all duties, Queen, I count / This duty first and paramount, / That sons, obedient, aye fulfil / Their honoured fathers' word and will.\"",
            "commentary": "Rama's own statement of the principle of filial duty (pitru-vakya-paripalana) that governs his acceptance of exile without protest — one of the most frequently cited passages illustrating Rama's character as Maryada Purushottama, the ideal man bound by dharma.",
            "source_attribution": "The Ramayana of Valmiki, tr. Ralph T. H. Griffith (1870-1874), Book II, Canto XIX, sacred-texts.com, https://sacred-texts.com/hin/rama/ry097.htm.",
        },
    },
    {
        "slug": "ramayana-1-3",
        "node_type": "verse",
        "title": "Ramayana, Book I, Canto III (frame narrative)",
        "summary": "An early description of Sita's devotion to Rama and her choice to share his exile.",
        "detail": {
            "text": "ramayana",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 2,
            "translation": "\"And Sítá, Ráma's darling wife, / Loved even as he loved his life, / Whom happy marks combined to bless, / A miracle of loveliness... clung / To her dear lord, like Rohiní / Rejoicing with the Moon to be.\"",
            "commentary": "An early description, in the epic's own frame-narrative summary, of Sita's devotion to Rama and her choice to accompany him into exile rather than remain in the comforts of the palace.",
            "source_attribution": "The Ramayana of Valmiki, tr. Griffith, Book I, Canto III, sacred-texts.com, https://sacred-texts.com/hin/rama/ry003.htm.",
        },
    },
    {
        "slug": "ramayana-2-28",
        "node_type": "verse",
        "title": "Ramayana, Book II, Canto XXVIII (\"The Dangers of the Wood\")",
        "summary": "Rama's attempt to dissuade Sita from following him into exile by describing the forest's dangers.",
        "detail": {
            "text": "ramayana",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 3,
            "translation": "\"In the wild wood no joy I know, / A forest life is nought but woe.\"",
            "commentary": "Part of Rama's attempt to dissuade Sita from following him into exile by describing the forest's dangers — she ultimately refuses to be dissuaded, and the passage is often read for its portrait of Rama's protective concern balanced against Sita's own agency and resolve.",
            "source_attribution": "The Ramayana of Valmiki, tr. Griffith, Book II, Canto XXVIII, sacred-texts.com, https://sacred-texts.com/hin/rama/ry106.htm.",
        },
    },
    {
        "slug": "mahabharata-vana-parva-rama-story",
        "node_type": "verse",
        "title": "Mahabharata, Vana Parva (Rama's story as told within the Mahabharata)",
        "summary": "The condensed telling of Rama's story within the Mahabharata's Vana Parva.",
        "detail": {
            "text": "mahabharata",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 4,
            "translation": "A brief retelling of Rama's story appears within the Mahabharata's Vana Parva (Book III).",
            "commentary": "The Ramayana story is also recounted in brief within the Mahabharata's Vana Parva (Book III), which several sources cite as an early, condensed telling predating or paralleling Valmiki's full epic.",
            "source_attribution": "Referenced in World History Encyclopedia, \"Rama: Seventh Avatar of Vishnu,\" https://www.worldhistory.org/Rama/, citing \"the Vana Parva of the Mahabharata.\"",
        },
    },
    {
        "slug": "ramayana-2-48",
        "node_type": "verse",
        "title": "Ramayana, Book II, Canto XLVIII (\"The Women's Lament\")",
        "summary": "The grieving women of Ayodhya on Rama as protector and moral center of his kingdom even in his absence.",
        "detail": {
            "text": "ramayana",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 5,
            "translation": "\"Where Ráma stands is naught to fear, / No danger comes if he be near; / For all who live on him depend, / The world's support, and lord, and friend.\"",
            "commentary": "Spoken by the grieving women of Ayodhya after Rama's departure into exile, this passage is often cited as an expression of Rama's role as protector and moral center of his kingdom even in his absence.",
            "source_attribution": "The Ramayana of Valmiki, tr. Griffith, Book II, Canto XLVIII, sacred-texts.com, https://sacred-texts.com/hin/rama/ry126.htm.",
        },
    },
]

LINKS = [
    ("rama-navami", "rama", "associated_deity"),
    ("vijayadashami-dussehra", "rama", "associated_deity"),
    ("vijayadashami-dussehra", "abduction-of-sita-and-war-in-lanka", "origin_story"),
    ("rama-navami-fasting-puja-ramayana-recitation", "rama-navami", "ritual_of"),
    ("ramlila-ravan-dahan", "vijayadashami-dussehra", "ritual_of"),
    ("breaking-of-shivas-bow-and-winning-of-sita", "rama", "features_deity"),
    ("exile-to-the-forest", "rama", "features_deity"),
    ("abduction-of-sita-and-war-in-lanka", "rama", "features_deity"),
    ("return-to-ayodhya-sita-trial-and-final-exile", "rama", "features_deity"),
    ("exile-to-the-forest", "rama-navami", "origin_story"),
    ("return-to-ayodhya-sita-trial-and-final-exile", "ramayana", "contains_text"),
    ("ramayana", "breaking-of-shivas-bow-and-winning-of-sita", "contains_text"),
    ("ramayana", "exile-to-the-forest", "contains_text"),
    ("ramayana", "abduction-of-sita-and-war-in-lanka", "contains_text"),
    ("rama", "krishna", "associated_deity"),
    ("vijayadashami-dussehra", "durga", "associated_deity"),
]