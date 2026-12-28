"""Durga cluster — structured seed data.

Transcribed verbatim from the Phase 1 research report (phase1.md). Conventions used by app/seed/run_seed.py:

* ``notes`` — list of {"kind": "source" | "uncertainty", "text": ...} dicts,
  kept as editorial reference only; they are **not** persisted into user-facing
  content fields, which stay clean unflagged prose.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved by
  run_seed.py against the union of all cluster files.
* ``steps`` is a JSONB-ordered list of {"step_number": n, "instruction": str}.

``vijayadashami-dussehra`` is deliberately defined **once here** (merging the
Durga and Rama significance layers); the Rama cluster references it by slug.

Flagged/uncertain content is preserved as-is per the Phase 2 brief — do not
"fix" it here; correct rows later via ``scripts/edit_node.py``.
"""

RECORDS = [
    # ---- Texts referenced by this cluster -------------------------------
    {
        "slug": "devi-mahatmya",
        "node_type": "text",
        "title": "Devi Mahatmya (Durga Saptashati / Chandi Patha)",
        "summary": "A 700-verse text embedded in the Markandeya Purana (c. 400-600 CE) that established the classic account of Durga's victory over Mahishasura and the theology of the supreme Goddess.",
        "detail": {
            "text_type": "purana",
            "description": "Also called the Durga Saptashati or Chandi Patha, the Devi Mahatmya is part of the Markandeya Purana, generally dated to between 400 and 600 CE — the text that established the classic account of the slaying of Mahishasura, and the foundational Shakta theology of the Great Goddess as the supreme reality.",
        },
    },
    {
        "slug": "devi-atharvashirsha",
        "node_type": "text",
        "title": "Devi Atharvashirsha",
        "summary": "A Shakta Upanishad of uncertain and likely late date, identified in this cluster as the source of a direct identification of Durga with the absolute Brahman.",
        "detail": {
            "text_type": "upanishad",
            "description": "The Devi Atharvashirsha is a Shakta Upanishad of uncertain and likely late date (not part of the ancient core Vedic corpus despite its title), quoted via Wikipedia's \"Durga\" article for the claim that the Goddess alone is the Supreme and absolute facet of Brahman.",
        },
    },
    {
        "slug": "mahishasura-mardini-stotra",
        "node_type": "text",
        "title": "Mahishasura Mardini Stotra",
        "summary": "A devotional hymn to Durga as slayer of Mahishasura, traditionally attributed to Adi Shankara and widely recited during Navratri.",
        "detail": {
            "text_type": "other",
            "description": "A celebrated devotional hymn to Durga in her form as slayer of Mahishasura, traditionally attributed to the 8th-century philosopher Adi Shankara and widely recited during Navratri. A public-domain verse text could not be verified in the research session; see the flagged verse below.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "durga",
        "node_type": "deity",
        "title": "Durga",
        "subtitle": "Mahishasuramardini, \"Slayer of the Buffalo Demon Mahishasura\"; Devi, \"the Goddess\"",
        "summary": "Durga is one of the most important deities in Hinduism, worshipped as the principal aspect of Mahadevi (the Great Goddess) by the Shakta tradition and revered across Shaivism and Vaishnavism as well. Associated with protection, strength, and motherhood, she is best known for combating demonic forces that threaten dharma and cosmic order.",
        "detail": {
            "description": "The word Durga (\"impassable, invincible, unassailable\") appears already in Vedic literature (Rigveda hymns 4.28, 5.34, 8.27, 8.47, 8.93, 10.127; Atharvaveda 10.1 and 12.4), though these early usages lack the narrative detail found in later texts. Durga's clear emergence as a demon-slaying warrior goddess with an independent identity is dated by scholars to the early centuries CE, culminating in the composition of the Devi Mahatmya (also called the Durga Saptashati or Chandi Patha), part of the Markandeya Purana, generally dated to between 400 and 600 CE — the text that gave Durga her best-known story. According to this narrative, the buffalo-demon Mahishasura, having secured from Brahma a boon that no man or god could kill him, defeated the assembled gods, including the Trimurti (Brahma, Vishnu, and Shiva) themselves. In response, the gods combined their radiance and power into a single female form: Durga. Himavat, personification of the Himalayas, gave her a lion as her mount, and the gods armed her with their own weapons — trident, discus, conch, bow, sword, and more. Durga rode out to meet Mahishasura, who shape-shifted repeatedly to evade her, and ultimately slew him with her trident as he took buffalo form. In different regional and sectarian traditions, Durga is understood as either an independent, celibate warrior goddess, or — especially in Bengal — as identified with Parvati, wife of Shiva and mother of Ganesha, Kartikeya, Lakshmi, and Sarasvati.",
            "domain": "Protection, strength, motherhood, and the destruction of demonic/evil forces threatening dharma; in Shakta theology, the embodiment of creation, preservation, destruction, maya (illusion), shakti (power), and prakriti (nature) — effectively the Brahman, ultimate reality, in female form.",
            "aliases": [
                "Mahishasuramardini", "Vindhyavasini", "Chandika", "Chandi",
                "Ambika", "Yogamaya", "Shakti", "Navadurga",
            ],
            "primary_mantra": "Om Aim Hrim Klim Chamundaye Vicche; also Om Shri Durgayai Namah.",
            "family": "Her family standing varies by tradition, exactly as the researchers note: in Bengali Shakta folk tradition she is venerated as Shiva's consort and the mother of Ganesha, Kartikeya, Lakshmi, and Sarasvati, while across much of the rest of India she is reverenced as an independent warrior goddess who stands apart from any household. In the Devi Mahatmya she is not born of any mortal parent at all: the gods, defeated by Mahishasura, combine their radiance into her single form, and the mountain-king Himavat gives her the lion as her mount.",
            "iconography": "Shown riding a lion or tiger, often red-clad, with many arms bearing the weapons the gods lent her — Shiva's trident, Vishnu's discus, Indra's thunderbolt, a sword, spear, bow, conch, and lotus. In her best-known depiction she transfixes the shape-shifting buffalo-demon Mahishasura, who emerges from the slain buffalo in the form of a man only to be speared again by her trident.",
            "forms": "Worshipped as the nine Navadurga forms honoured across the nine nights of Navratri (Shailaputri, Brahmacharini, Chandraghanta, Kushmanda, Skandamata, Katyayani, Kalaratri, Mahagauri, and Siddhidatri); as Mahishasuramardini the Slayer of the Buffalo Demon; as Chandika/Chandi of the Devi Mahatmya; as Yogamaya, the divine illusive power by whom Krishna's concealment at birth was worked; in her ferocious aspect as Kali, with the Matrikas she manifests in battle; and, within Shaktism, as Mahadevi, the supreme Goddess encompassing creation, preservation, and destruction.",
            "temples": "Notable temples include: Vaishno Devi (Katra, Jammu), Ambaji (Gujarat), Kalighat (Kolkata), Kamakhya (Assam), Chamunda Devi at Kangra (Himachal Pradesh), Kanaka Durga (Vijayawada), Mahalakshmi (Kolhapur), and Mumba Devi (Mumbai).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" https://en.wikipedia.org/wiki/Durga (\"Etymology and nomenclature,\" \"Textual history,\" \"Legend of Mahishasura\" sections and lead section; infobox)."},
            {"kind": "uncertainty", "text": "Durga's status relative to Parvati varies significantly by region and sect. Wikipedia notes she is \"typically portrayed as an independent warrior goddess,\" usually celibate, but that in Bengali Shakta folk tradition specifically she is venerated as Shiva's consort and mother of Ganesha and Kartikeya. This report presents both views rather than resolving them."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "creation-of-durga-slaying-of-mahishasura",
        "node_type": "story",
        "title": "The Creation of Durga and the Slaying of Mahishasura",
        "summary": "The gods combine their radiance into Durga, who defeats the shape-shifting buffalo-demon Mahishasura and restores the gods to their thrones.",
        "detail": {
            "source_text": "devi-mahatmya",
            "body": "Mahishasura, a demon who could take either human or buffalo form at will, performed severe penance to win a boon from Brahma. When Brahma refused him outright immortality, Mahishasura asked instead that no man or god should ever be able to kill him — a request Brahma granted, since Mahishasura had not thought to guard against a woman. Believing himself now invincible, Mahishasura made war on the gods, defeated them one by one, and eventually overpowered even the Trimurti — Brahma, Vishnu, and Shiva — driving them from heaven. In desperation, the assembled gods combined their individual radiance and power into a single blazing point of light, which took the form of a woman: Durga. Each god contributed something to her — Himavat gave her a lion to ride, and the others gave her their own signature weapons, so that she rode into battle armed with Shiva's trident, Vishnu's discus, Indra's thunderbolt, and more besides. Durga confronted Mahishasura, who tried to escape her by shifting rapidly between forms — buffalo, lion, elephant, man — but she matched and overcame him at every turn. In the end, as he attempted to half-emerge from his buffalo body in human form, she struck him down with her trident, ending his reign of terror and restoring the gods to their thrones.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" \"Legend of Mahishasura\" section, https://en.wikipedia.org/wiki/Durga, drawing on the Devi Mahatmya/Markandeya Purana."},
        ],
    },
    {
        "slug": "durga-as-yogamaya-and-birth-of-krishna",
        "node_type": "story",
        "title": "Durga as Yogamaya and the Birth of Krishna",
        "summary": "Durga, identified as Vishnu's illusory power Yogamaya, is born as the infant Krishna's substitute and enables the Janmashtami concealment.",
        "detail": {
            "source_text": None,
            "body": "According to Vaishnava sources, when Vishnu arranged for his avatar Krishna to be born to Devaki in order to destroy the tyrant Kamsa, he called upon Durga — here identified as Yogamaya, his own illusory power and, in this tradition, his sister — to help conceal the plan. Durga first transferred Devaki's unborn seventh child (who would become Balarama) into the womb of Rohini, sparing him from Kamsa's threat. She then arranged to be born herself, on the same night as Krishna, as the daughter of the cowherds Yashoda and Nanda in Gokul, so that the infant Krishna could be secretly exchanged for her in the prison where Devaki and Vasudeva were held. When Kamsa, learning of the birth, seized the child to kill her along with Devaki's other children, the infant slipped from his grasp, rose into the sky, and revealed her true form as an eighteen-armed goddess wearing a garland of lemons. She declared that the one who would kill Kamsa had already been born safely elsewhere, and then vanished. This episode is the scriptural basis for treating Durga (as Yogamaya) as intimately connected to the Krishna Janmashtami narrative in some traditions.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" \"Vaishnavism\" and \"Legend of Mahishasura\" sections, https://en.wikipedia.org/wiki/Durga, citing the Vishnu Purana and Bhagavata Purana traditions."},
        ],
    },
    {
        "slug": "durga-battle-with-shumbha-and-nishumbha",
        "node_type": "story",
        "title": "Durga's Battle with Shumbha and Nishumbha",
        "summary": "Durga defeats the demon brothers Shumbha and Nishumbha, manifesting the Matrikas and Kali to aid her in combat.",
        "detail": {
            "source_text": "devi-mahatmya",
            "body": "In a later episode of the same text that narrates the Mahishasura story, two other demon brothers, Shumbha and Nishumbha, having conquered heaven and driven out the gods, sent emissaries to Devi (Durga), demanding she become Shumbha's bride, since they considered no being more beautiful or more worthy in the three worlds. Durga replied that she had made a vow to marry only whoever could defeat her in battle, and refused. Enraged, Shumbha sent his generals and armies against her one after another; in the course of these battles Durga manifested other fierce goddesses from her own body and brow to aid her — including the Matrikas (\"Mother\" goddesses, each an embodiment of a different god's power) and the terrifying Kali, who emerged from Durga's forehead in the heat of combat to slaughter the demon hordes. Durga and her manifested allies eventually killed both Shumbha and Nishumbha, restoring the gods to heaven a second time.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" lead section (\"In accounts of her battles with other demons such as Shumbha and Nishumbha, Durga manifests other warrior goddesses, the Matrikas, and Kali, to aid in combat\"), https://en.wikipedia.org/wiki/Durga."},
        ],
    },
    {
        "slug": "nine-night-battle-and-vijayadashami",
        "node_type": "story",
        "title": "The Nine-Night Battle and Vijayadashami",
        "summary": "Popular tradition frames the nine nights of Navratri as the days of Durga's fight against Mahishasura, with the tenth day marking her triumph.",
        "detail": {
            "source_text": "devi-mahatmya",
            "body": "Popular tradition frames the nine nights of Navratri as reenacting the days of Durga's fight against Mahishasura, with the tenth day, Vijayadashami (\"victory on the tenth\"), marking her final triumph. Each of the nine nights is dedicated to one of the Navadurga, the nine forms of the goddess (Shailaputri, Brahmacharini, Chandraghanta, Kushmanda, Skandamata, Katyayani, Kalaratri, Mahagauri, and Siddhidatri), worshipped in sequence as devotees fast, chant, and (in Bengal and much of eastern India) install and later immerse elaborate clay images of the goddess. In much of northern India, the same tenth day is simultaneously celebrated as Dussehra, commemorating Rama's victory over the demon-king Ravana — so Vijayadashami carries a double layer of meaning depending on region: Durga's victory over Mahishasura, and/or Rama's victory over Ravana.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" \"Worship and festivals\" section, https://en.wikipedia.org/wiki/Durga."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "sharad-navratri-durga-puja",
        "node_type": "festival",
        "title": "Sharad Navratri / Durga Puja",
        "subtitle": "Culminating in Vijayadashami/Dussehra",
        "summary": "A nine-night (sometimes ten-calendar-day) festival honoring the nine forms of Durga and celebrating the victory of divine power over evil.",
        "detail": {
            "significance": "A nine-night (sometimes ten-calendar-day, due to lunar tithi overlaps) festival honoring the nine forms of Durga (Navadurga), celebrating the victory of divine power over evil; in Bengal, Odisha, Assam, Jharkhand, and Bihar the culminating four days are observed as the major public festival of Durga Puja, with elaborate clay images of the goddess installed in pandals and later immersed in water.",
            "calendar_rule": "Observed during the Shukla Paksha (waxing fortnight) of the lunar month of Ashvina (September/October), beginning with Ghatasthapana (Kalash Sthapana), the ritual installation of a sacred water-pot invoking the goddess's presence, and running for nine tithis (lunar days) from Pratipada through Navami, with Vijayadashami/Dussehra the day after. Because a lunar tithi can occasionally span two sunrises, the festival sometimes runs ten calendar days even though only nine tithis are observed.",
            "region": "Pan-Indian and observed across Nepal (as Dashain, the country's longest public holiday) and Bangladesh, but with the most elaborate public pandal-based Durga Puja celebrations concentrated in Bengal, Odisha, Assam, Jharkhand, and Bihar; the festival is also major in Gujarat (associated with Garba and Dandiya dance) and across South India (where the goddess is worshipped in a different form each day).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" \"Worship and festivals\" section, https://en.wikipedia.org/wiki/Durga; Drikpanchang.com, \"Shardiya Navratri Ghatasthapana,\" https://www.drikpanchang.com/navratri/shardiya-navratri-ghatasthapana.html."},
        ],
    },
    {
        "slug": "vijayadashami-dussehra",
        "node_type": "festival",
        "title": "Vijayadashami (Dussehra)",
        "subtitle": "Durga's victory over Mahishasura and, in North India, Rama's victory over Ravana",
        "summary": "\"Victory on the tenth\" — the day after Navratri, carrying a double layer of meaning depending on region: Durga's defeat of Mahishasura and/or Rama's defeat of Ravana.",
        "detail": {
            "significance": "\"Victory on the tenth\" — the day after Navratri concludes, marking Durga's defeat of Mahishasura; in northern India this same day is simultaneously celebrated as Dussehra, marking Rama's victory over Ravana, so the day carries layered meaning depending on region and tradition.",
            "calendar_rule": "The tenth day (Dashami) of the Ashvina Shukla Paksha, immediately following the nine nights of Navratri.",
            "region": "Pan-Indian; called Vijayadashami in most of India, Bijoya in Bengali-speaking regions (marking the emotional farewell to the goddess as her image is taken for immersion), and Dashain in Nepal.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Durga,\" \"Worship and festivals\" section, https://en.wikipedia.org/wiki/Durga."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "ghatasthapana-navratri-worship",
        "node_type": "practice",
        "title": "Ghatasthapana (Kalash Sthapana) and daily Navratri worship",
        "summary": "Ritual installation of a sacred water-pot and daily worship of the nine forms of the goddess across the nine nights.",
        "detail": {
            "purpose": "To ritually invoke and install the presence of the goddess in the home or temple for the duration of Navratri, and to worship her nine forms in sequence across the nine nights.",
            "frequency": "Annual, on the first day of Sharad Navratri (a comparable Chaitra Navratri also occurs in spring, culminating in Rama Navami).",
            "steps": [
                {"step_number": 1, "instruction": "Clean the puja space thoroughly and sprinkle it with Ganga water (or ordinary water treated as sacred for the occasion)."},
                {"step_number": 2, "instruction": "Set a clay pot (kalash) filled with water, into which leaves, grains, and often a coconut are placed."},
                {"step_number": 3, "instruction": "Sow barley seeds nearby in a small bed of soil, to be watched sprouting over the nine days as a symbol of fertility and growth."},
                {"step_number": 4, "instruction": "Light an Akhand Jyoti — an oil lamp kept continuously burning for the full nine days."},
                {"step_number": 5, "instruction": "Each day, offer the day's designated form of the goddess (one of the Navadurga) fresh flowers and a lamp, and — especially from the seventh day (Saptami) onward — recite from the Durga Saptashati/Devi Mahatmya."},
                {"step_number": 6, "instruction": "On the final days (Ashtami and/or Navami), many households perform Kanya Puja, ritually honoring young girls as living representations of the goddess, along with a Havan (fire ritual)."},
                {"step_number": 7, "instruction": "Conclude with Navratri Parana (breaking the fast) and, where a clay image was installed, Durga Visarjan (immersion) on or after Vijayadashami."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Shardiya Navratri Ghatasthapana,\" https://www.drikpanchang.com/navratri/shardiya-navratri-ghatasthapana.html; composite drawn from Drikpanchang's Ghatasthapana page and multiple cross-checked festival-guide descriptions (e.g., HinduLab, Daanyam, AjmerAstro) that describe consistent core steps."},
        ],
    },
    {
        "slug": "recitation-of-devi-mahatmya",
        "node_type": "practice",
        "title": "Recitation of the Devi Mahatmya / Durga Saptashati",
        "summary": "Reciting all or part of the 700-verse Devi Mahatmya, especially during Navratri, as an act of praise and invocation of the goddess's protection.",
        "detail": {
            "purpose": "A devotional and scriptural practice in which all or part of the 700-verse Devi Mahatmya is recited, especially during Navratri, as an act of praise and a means of invoking the goddess's protection.",
            "frequency": "Most intensively during the nine nights of Navratri (both Chaitra and Sharad), but also performed on other occasions throughout the year by individual devotees and reciters.",
            "steps": [
                {"step_number": 1, "instruction": "Purify oneself (bathing, clean clothes) and the recitation space."},
                {"step_number": 2, "instruction": "Begin with an invocatory prayer (often the \"Devi Kavacham,\" a protective hymn recited before the main text)."},
                {"step_number": 3, "instruction": "Recite the thirteen chapters of the Devi Mahatmya in Sanskrit, often divided across the nine nights of Navratri so the full text is completed by the festival's end."},
                {"step_number": 4, "instruction": "Conclude with a closing prayer of gratitude and, where performed communally, an aarti."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Devi Mahatmya,\" https://en.wikipedia.org/wiki/Devi_Mahatmya; Wikipedia, \"Durga,\" \"Worship and festivals\" section; general devotional pattern for Durga Saptashati recitation (exact sequencing of how the chapters are divided across nine nights varies by regional and family tradition)."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "rigveda-10-125-3",
        "node_type": "verse",
        "title": "Rigveda 10.125.3 (Devi Sukta, \"Hymn of the Goddess\")",
        "summary": "The Goddess declares herself \"the Queen, the gatherer-up of treasures,\" first of those who merit worship.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "text_content": "अहं राष्ट्री संगमनी वसूनां चिकितुषी प्रथमा यज्ञियानाम् । तां मां देवा व्यदधुः पुरुत्रा भूरिस्थात्रां भूर्यावेशयन्तीम् ॥",
            "translation": "\"I am the Queen, the gatherer-up of treasures, most thoughtful, first of those who merit worship. Thus Gods have stablished me in many places with many homes to enter and abide in.\"",
            "commentary": "Part of the Devi Sukta, the earliest and most important Vedic hymn to the divine feminine, later regarded by Shaktism as one of the foundational scriptural statements of the Goddess's supremacy; not a narrative verse about Durga specifically, but foundational to the theology later applied to her.",
            "source_attribution": "Rig-Veda, tr. Ralph T. H. Griffith (1896), Book X, Hymn CXXV, sacred-texts.com, https://sacred-texts.com/hin/rigveda/rv10125.htm.",
        },
    },
    {
        "slug": "rigveda-10-125-4",
        "node_type": "verse",
        "title": "Rigveda 10.125.4 (Devi Sukta)",
        "summary": "The Goddess as the animating, sustaining principle within all beings and all perception.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 2,
            "text_content": "मया सोऽन्नमत्ति यो विपश्यति यः प्राणिति य ईं शृणोत्युक्तम् । अमन्तवो मां त उपक्षियन्ति श्रुधि श्रुत श्रद्धिवं ते वदामि ॥",
            "translation": "\"Through me alone all eat the food that feeds them, each man who sees, breathes, hears the word outspoken. They know it not, but yet they dwell beside me. Hear, one and all, the truth as I declare it.\"",
            "commentary": "Continues the Devi Sukta's declaration of the Goddess as the animating, sustaining principle within all beings and all perception.",
            "source_attribution": "Rig-Veda, tr. Griffith, Book X, Hymn CXXV, https://sacred-texts.com/hin/rigveda/rv10125.htm.",
        },
    },
    {
        "slug": "rigveda-10-125-5",
        "node_type": "verse",
        "title": "Rigveda 10.125.5 (Devi Sukta)",
        "summary": "The Goddess speaking as the source of both worldly strength and spiritual knowledge for her devotee.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 3,
            "text_content": "अहमेव स्वयमिदं वदामि जुष्टं देवेभिरुत मानुषेभिः । यं कामये तं तमुग्रं कृणोमि तं ब्रह्माणं तमृषिं तं सुमेधाम् ॥",
            "translation": "\"I, verily, myself announce and utter the word that Gods and men alike shall welcome. I make the man I love exceedingly mighty, make him nourished, a sage, and one who knows Brahman.\"",
            "commentary": "The Goddess here speaks as the source of both worldly strength and spiritual/Brahman-knowledge for her devotee — a dual material-and-spiritual blessing pattern echoed in later Durga devotional literature.",
            "source_attribution": "Rig-Veda, tr. Griffith, Book X, Hymn CXXV, https://sacred-texts.com/hin/rigveda/rv10125.htm.",
        },
    },
    {
        "slug": "devi-atharvashirsha-24",
        "node_type": "verse",
        "title": "Devi Atharvashirsha, verse 24",
        "summary": "\"She who is renowned by the name 'Durga' is the being superior to whom no one exists.\"",
        "detail": {
            "text": "devi-atharvashirsha",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "text_content": "यस्याः परतरं नास्ति सैषा दुर्गा प्रकीर्तिता",
            "translation": "\"यस्याः परतरं नास्ति सैषा दुर्गा प्रकीर्तिता\" — \"She who is renowned by the name 'Durga' is the being superior to whom no one exists.\"",
            "commentary": "A direct scriptural identification of Durga with the absolute, unsurpassed Brahman — cited by Wikipedia as textual support for the claim that \"the Vedic Texts concluded Durga alone to be the Supreme and the Absolute facet of Brahman\" (a claim itself flagged as needing citation on Wikipedia).",
            "source_attribution": "Devi Atharvashirsha, verse 24, Sanskrit text and English gloss as reproduced at stotranidhi.com, https://stotranidhi.com/en/sri-devi-atharvashirsha-in-english/, via Wikipedia, \"Durga,\" https://en.wikipedia.org/wiki/Durga.",
        },
    },
    {
        "slug": "mahishasura-mardini-stotra-opening",
        "node_type": "verse",
"title": "Mahishasura Mardini Stotra (opening verse)",
            "summary": "The opening of the hymn to Durga as slayer of Mahishasura.",
            "detail": {
                "text": "mahishasura-mardini-stotra",
                "parent": None,
                "unit_type": "verse",
                "sequence_number": 1,
                "text_content": "अयि गिरिनन्दिनि नन्दितमेदिनि विश्वविनोदिनि नन्दनुते",
                "translation": "\"अयि गिरिनंदिनि नंदितमेदिनि विश्वविनोदिनि नंदनुते\" — a celebrated Sanskrit stanza invoking the Goddess; an authoritative public-domain verse text and translation for this hymn was not available at source time, so the hymn is referenced here without a full verse rendering.",
                "commentary": "A celebrated devotional hymn to Durga in her form as slayer of Mahishasura, traditionally attributed to the 8th-century philosopher Adi Shankara and widely recited during Navratri.",
                "source_attribution": "Referenced in Wikipedia, \"Durga,\" https://en.wikipedia.org/wiki/Durga.",
        },
    },
]

LINKS = [
    ("sharad-navratri-durga-puja", "durga", "associated_deity"),
    ("vijayadashami-dussehra", "durga", "associated_deity"),
    ("vijayadashami-dussehra", "creation-of-durga-slaying-of-mahishasura", "origin_story"),
    ("vijayadashami-dussehra", "rama", "associated_deity"),
    ("ghatasthapana-navratri-worship", "sharad-navratri-durga-puja", "ritual_of"),
    ("recitation-of-devi-mahatmya", "durga", "ritual_of"),
    ("recitation-of-devi-mahatmya", "creation-of-durga-slaying-of-mahishasura", "contains_text"),
    ("recitation-of-devi-mahatmya", "durga-battle-with-shumbha-and-nishumbha", "contains_text"),
    ("durga-as-yogamaya-and-birth-of-krishna", "krishna-janmashtami", "origin_story"),
    ("durga-as-yogamaya-and-birth-of-krishna", "durga", "features_deity"),
    ("creation-of-durga-slaying-of-mahishasura", "durga", "features_deity"),
    ("durga-battle-with-shumbha-and-nishumbha", "durga", "features_deity"),
    ("durga", "shiva", "associated_deity"),
    ("durga", "ganesha", "associated_deity"),
]