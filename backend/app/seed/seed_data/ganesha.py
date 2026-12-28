"""Ganesha cluster — structured seed data.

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
        "slug": "taittiriya-aranyaka",
        "node_type": "text",
        "title": "Taittiriya Aranyaka",
        "summary": "A Vedic-era Aranyaka of the Taittiriya school; the verse cited here is the \"Ganesha Gayatri\" widely recited in Ganesha worship.",
        "detail": {
            "text_type": "other",
            "description": "The Taittiriya Aranyaka's verse 10.1 invokes a \"tusked,\" \"elephant-faced\" deity with a \"curved trunk,\" widely taken by later tradition (following the 14th-century commentator Sayana) to refer to Ganesha.",
        },
    },
    {
        "slug": "ganapati-atharvashirsha",
        "node_type": "text",
        "title": "Ganapati Atharvashirsha",
        "summary": "A Shaiva/Shakta Upanishad of late date identifying Ganesha with Om, Brahman, and the totality of the Trimurti and three worlds.",
        "detail": {
            "text_type": "upanishad",
            "description": "The Ganapati Atharvashirsha is a central text of the Ganapatya tradition, composed roughly in the 16th-17th century per the research report's scholarship summary.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "ganesha",
        "node_type": "deity",
        "title": "Ganesha (also Ganapati, Vinayaka, Pillaiyar)",
        "subtitle": "Vighneshvara, \"Lord of Obstacles\"; Pratham Pujya, \"the one to be worshipped first\"",
        "summary": "Ganesha is one of the best-known and most widely worshipped deities in Hinduism, immediately identifiable by his elephant head and revered as the remover of obstacles, patron of arts and sciences, and deity of intellect and wisdom. He is worshipped at the start of rites, ceremonies, and new undertakings by Hindus of virtually every denomination.",
        "detail": {
            "description": "Ganesha is identified by Hindu texts as the son of Shiva and Parvati, though the Puranas themselves give differing accounts of his birth and origin: some say he was created by Parvati alone (from clay or from the impurities of her body, given life in the Ganga), others that Shiva created him, others that both parents did, and still others that he appeared mysteriously and was simply discovered by his parents. The most recurrent motif across sources is that Parvati created Ganesha to guard her privacy while bathing; when he refused to let Shiva pass, Shiva beheaded him in the ensuing conflict, then — to console the grieving Parvati — replaced the lost head with that of an elephant, restoring him to life. Ganesha's name combines gana (\"a group, or the troops attending Shiva\") and isha (\"lord\"), so \"Lord of the Ganas.\" His earliest name, Ekadanta (\"one-tusked\"), refers to his single whole tusk (the other broken, in most accounts, either in a fight or as a pen with which he wrote down the Mahabharata for the sage Vyasa). Ganesha does not appear in the earliest layers of Hindu scripture; scholars date his clear emergence as an independent, iconographically recognizable deity to the 4th-5th century CE, and the principal texts specifically devoted to him — the Ganesha Purana, Mudgala Purana, and Ganapati Atharvashirsha — are considerably later (roughly 1100-1400 CE for the Puranas, and the 16th-17th century for the Atharvashirsha). Two verses in the Rigveda (2.23.1) and Rigveda (10.112.9) using the term \"ganapati\" (\"lord of hosts\") are sometimes cited by later Ganapatya (Ganesha-worshipping) tradition to claim Vedic origin, but mainstream scholarship (e.g., Ludo Rocher) holds that both verses in fact refer to other deities (Brahmanaspati/Brihaspati and Indra respectively), not to the elephant-headed Ganesha known today.",
            "domain": "Remover (and, traditionally, occasional placer) of obstacles; patron of intellect, wisdom, letters, learning, and new beginnings; worshipped by traders and merchants as a patron of successful ventures.",
            "aliases": [
                "Ganapati", "Vinayaka", "Pillaiyar", "Vighneshvara", "Ekadanta",
                "Lambodara", "Gajanana", "Heramba", "Vakratunda",
            ],
            "primary_mantra": "Om Gam Ganapataye Namah (\"Om, Gam, Salutation to the Lord of Hosts\"); also Om Shri Ganeshaya Namah.",
            "family": "Son of Shiva and Parvati and younger brother to Kartikeya (Skanda), born as a guardian created by Parvati and given an elephant's head by Shiva in the best-known tellings. In the household tradition he is connected with the sisters Buddhi (intellect) and Siddhi (accomplishment) and the sons Shubha and Labha, and his vahana is the mouse (mushika) that rides at his feet.",
            "iconography": "Instantly recognizable by his elephant head with a single intact tusk — the other broken as the pen that wrote down the Mahabharata — a rounded belly (Lambodara), and a love of the sweet dumpling modak. One hand bears a rope (pasha) to draw devotees toward truth, another an axe or elephant-goad (ankusha) to cut away obstacles, a lower hand rests in the boon-granting posture or holds a modak, and the mouse waits below. He is frequently depicted in red or vermilion.",
            "forms": "Named in the old texts Ekadanta and Gajanana; worshipped as Vighneshvara, the Lord of Obstacles, and as the elephant-headed deity of the Ganapatya sect in forms such as Bala Ganapati, Taruna Ganapati, Bhakti Ganapati, Vira Ganapati, Shakti Ganapati, and Maha Ganapati — including the eight Ashtavinayaka manifestations honoured at a circuit of temples in Maharashtra.",
            "temples": "Notable temples include: Shri Siddhivinayak temple (Prabhadevi, Mumbai), Chintaman Ganesh (Ujjain), Dagdusheth Halwai Ganpati and Kasba Ganapati (Pune), Sri Kanipakam (Andhra Pradesh), and the eight Ashtavinayaka temples of Maharashtra; Ganesha also sits in a household shrine first at the start of any new undertaking.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Ganesha,\" https://en.wikipedia.org/wiki/Ganesha (\"Birth and legends,\" \"Vighneshvara,\" \"God of intellect and wisdom,\" \"Names,\" \"Worship and festivals,\" and textual-history sections, citing the Amarakosha's eight synonyms for Ganesha)."},
            {"kind": "uncertainty", "text": "Ganesha's pre-history is genuinely contested among scholars, and Wikipedia documents several competing hypotheses (a \"Dravidian\"/non-Vedic origin; connection to the four troublesome Vinayaka-demons of the Yajurveda; possible Indus Valley elephant-associated imagery) alongside scholarly rebuttals of each (e.g., Courtright's explicit dismissal of speculative origin theories for lack of independent evidence). This report does not take a position on Ganesha's ultimate origin."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "parvati-creation-of-ganesha",
        "node_type": "story",
        "title": "Parvati's Creation of Ganesha and the Elephant Head",
        "summary": "Parvati creates a guardian boy who refuses Shiva entry; Shiva beheads him and restores him with an elephant's head, declaring him Lord of the Ganas.",
        "detail": {
            "source_text": None,
            "body": "According to the most commonly repeated version, Parvati, wishing for a guardian to protect her privacy while she bathed, created a boy from clay (or, in some versions, from the turmeric paste and impurities of her own body) and breathed life into him. She set him to guard the entrance to her chambers and admit no one. When Shiva returned home and found this unfamiliar boy blocking his way, refusing him entry even after Shiva identified himself as Parvati's husband, a fight broke out; in the best-known telling, Shiva beheaded the boy in anger before Parvati could explain who he was. Seeing Parvati's grief, Shiva agreed to restore the boy to life, and sent his attendants to bring back the head of the first living creature they found facing north — which turned out to be an elephant. The elephant's head was fixed onto the boy's body, and Shiva declared him Ganesha, \"Lord of the Ganas\" (Shiva's attendant troops), and decreed that he would be worshipped before all other deities at the start of any undertaking.",
        },
        "notes": [
            {"kind": "source", "text": "Told with variants across the Shiva Purana, Skanda Purana, Varaha Purana, and Brahmavaivarta Purana. See Wikipedia, \"Ganesha,\" \"Birth and legends\" section, https://en.wikipedia.org/wiki/Ganesha, citing Shiva Purana IV.17.47-57 and Varaha Purana 23.18-59 among the Puranic sources for variant birth accounts."},
            {"kind": "uncertainty", "text": "Wikipedia is explicit that \"the Puranic texts give different versions about his birth,\" including several origin stories other than the one summarized here (Ganesha created by Shiva alone, by both parents together, or appearing mysteriously); this is the most frequently repeated version but not the only one."},
        ],
    },
    {
        "slug": "broken-tusk-mahabharata",
        "node_type": "story",
        "title": "The Broken Tusk and the Writing of the Mahabharata",
        "summary": "Ganesha scribes the Mahabharata as the sage Vyasa dictates — writing with his own broken tusk as his pen.",
        "detail": {
            "source_text": "mahabharata",
            "body": "According to this well-known but textually late story, the sage Vyasa, preparing to compose the Mahabharata, asked Ganesha to serve as his scribe, writing down the great epic as Vyasa dictated it aloud. Ganesha agreed on one condition: that Vyasa recite without ever pausing, for if the flow of dictation stopped, Ganesha would stop writing and leave. Vyasa, in turn, set his own condition — that Ganesha understand each verse fully before writing it down. To buy himself time to compose difficult sections, Vyasa periodically recited especially dense, complex verses that Ganesha needed a moment to parse, allowing Vyasa brief pauses to think even while never technically breaking his promise. In the course of writing, Ganesha's pen — his own broken-off tusk, according to the fuller tradition — never stopped moving until the entire epic was complete. This story is one of the reasons Ganesha is honored as patron of letters, learning, and writers.",
        },
        "notes": [
            {"kind": "source", "text": "A late interpolation to the Mahabharata (Adiparvan 1.1.75-79 in some manuscript traditions). See Wikipedia, \"Ganesha,\" \"Ganesha and the Mahabharata\" section, https://en.wikipedia.org/wiki/Ganesha."},
            {"kind": "uncertainty", "text": "Wikipedia notes explicitly that this episode is not part of the critical edition of the Mahabharata — it is a later interpolation found in only 37 of the 59 manuscripts consulted for that edition, and it is entirely absent from South Indian manuscript traditions. It should be presented in the app as a beloved traditional story about Ganesha, not as part of the core Mahabharata text."},
        ],
    },
    {
        "slug": "race-around-the-world",
        "node_type": "story",
        "title": "The Race Around the World and the Winning of the Mango",
        "summary": "Ganesha outwits his brother Kartikeya by circling his parents instead of the world, winning the mango of supreme wisdom.",
        "detail": {
            "source_text": None,
            "body": "The sage Narada once brought Shiva and Parvati a extraordinary fruit (in most versions, a mango), said to grant supreme wisdom to whoever ate it, but there was only one fruit to share between their two sons, Ganesha and Kartikeya. To settle who should have it, their parents proposed a contest: whichever son could circle the world three times and return first would win the fruit. Kartikeya immediately set off on his swift mount, the peacock, confident of an easy victory. Ganesha, whose mount was a small mouse and whose body was not built for speed, instead walked a slow, deliberate circle around his own seated parents three times, then bowed and claimed the prize. When his puzzled parents asked why, Ganesha explained that they, his mother and father, contained the entire universe within themselves — to circle them was to circle the world. Moved by his wisdom and devotion, Shiva and Parvati awarded him the fruit, and this cleverness is cited as one reason Ganesha is worshipped before any other deity at the start of undertakings.",
        },
        "notes": [
            {"kind": "source", "text": "A widely told Puranic story (commonly associated with the Shiva Purana / Skanda Purana tradition of tales about Ganesha and his brother Kartikeya); narrative synthesized from multiple consistent popular retellings (e.g., Cottage9.com, Artisanscrest.in, Shreeganesh.com)."},
            {"kind": "uncertainty", "text": "This story could not be verified against a specific named public-domain line-by-line translation in the research session. It should be checked against a specific named translation (most likely the Shiva Purana or a regional Purana) before being labeled as sourced from a particular scripture rather than \"traditional story.\""},
        ],
    },
    {
        "slug": "curse-on-the-moon",
        "node_type": "story",
        "title": "Ganesha's Curse on the Moon",
        "summary": "The moon laughs at a fallen Ganesha and is cursed to wane — the origin of the custom of avoiding moon-sight on Ganesh Chaturthi.",
        "detail": {
            "source_text": None,
            "body": "One version of this story holds that after a great feast on the night of his birth celebration, Ganesha, full and heavy-bellied, took a fall while riding his mouse; the moon (Chandra), watching from the sky, laughed mockingly at his appearance. Offended and angered by the taunting, Ganesha cursed the moon: that whoever looked upon it that night would be falsely accused of wrongdoing. The moon, distressed, begged forgiveness, and Ganesha softened the curse rather than removing it entirely — the moon's waning and reappearance became a permanent monthly cycle, and the specific prohibition on moon-gazing was limited to the night of Ganesh Chaturthi itself. This story is the scriptural basis for the still-observed custom (called avoiding \"Mithya Dosh\" or \"Chandra Darshan Dosh\") of not looking at the moon on Ganesh Chaturthi night.",
        },
        "notes": [
            {"kind": "source", "text": "Told in the Ganesha Purana and related Puranic material. Narrative summarized from multiple consistent popular retellings and cross-checked against Drikpanchang's own festival FAQ, which confirms the custom (though not the full narrative) directly: \"Q2. Why is moon sighting avoided? To avoid Mithya Dosh as per tradition,\" https://panchang.org/ganesh-chaturthi-2026-date-puja-vidhi-vrat-visarjan-significance/."},
            {"kind": "uncertainty", "text": "The specific Ganesha Purana chapter/verse for this story could not be verified in the research session; it is included because the custom itself is well-documented and widely observed, but the story text should be checked against a named public-domain or scholarly translation before being presented as directly scriptural."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "ganesh-chaturthi",
        "node_type": "festival",
        "title": "Ganesh Chaturthi (Vinayaka Chaturthi)",
        "summary": "Celebrates Ganesha's birth: clay idols are installed, worshipped, and later immersed in water.",
        "detail": {
            "significance": "Celebrates Ganesha's birth; devotees install clay idols in homes and public pandals for a period of one and a half to ten days, worship him daily, and understand his presence as blessing new beginnings, wisdom, and the removal of obstacles.",
            "calendar_rule": "Observed on the Chaturthi (fourth day) of the Shukla Paksha (waxing fortnight) in the lunar month of Bhadrapada (typically August/September). The festival culminates ten days later on Ananta Chaturdashi with Ganesh Visarjan, the ceremonial immersion of the idol in water, though many families immerse earlier (on the 2nd, 3rd, 5th, or 7th day).",
            "region": "Pan-Indian, but by far most prominent in Maharashtra (especially Mumbai and Pune), where it became a mass public festival after social reformer Lokmanya Tilak transformed it from a private family observance into a large public event in 1893 as part of the Indian independence movement; also celebrated as Vinayaka Chavithi in Andhra Pradesh/Telangana and Vinayagar Chaturthi in Tamil Nadu.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Ganesha,\" \"Festivals\" section, https://en.wikipedia.org/wiki/Ganesha; Drikpanchang.com, \"Ganesh Visarjan,\" https://www.drikpanchang.com/festivals/ganesh-visarjan/ganesh-visarjan-date-time.html; Temples.bio festival guide (regional naming variants), https://www.temples.bio/festivals/ganesh-chaturthi."},
            {"kind": "uncertainty", "text": "Significantly conflicting reported Gregorian dates for Ganesh Chaturthi 2026 appeared across secondary festival-calendar sites in the research (14 September, 27 August, and 17 August all appeared in different sources), an unusually wide spread suggesting some sources are stale, mis-scraped, or referencing the wrong year. The discrepancy could not be resolved by directly loading drikpanchang.com's own Ganesh Chaturthi page in the research session. The 2026 Gregorian date must be re-verified directly against drikpanchang.com before entering production — the calendar rule (Bhadrapada Shukla Chaturthi) is reliable; the specific 2026 Gregorian date is not, as reported here."},
        ],
    },
    {
        "slug": "sankashti-chaturthi",
        "node_type": "festival",
        "title": "Sankashti Chaturthi (monthly; Angarki Chaturthi when it falls on a Tuesday)",
        "summary": "A monthly fasting observance to Ganesha, seeking deliverance from troubles; its day is fixed by moonrise rather than sunrise.",
        "detail": {
            "significance": "\"Sankashti\" means deliverance from troubles; devotees fast to Ganesha, \"the supreme lord of intelligence... the remover of all obstacles,\" seeking relief from difficulties. When Sankashti Chaturthi falls on a Tuesday it is called Angarki Chaturthi and considered especially auspicious.",
            "calendar_rule": "Occurs every lunar month, on the Chaturthi of the Krishna Paksha (waning fortnight) following the full moon. Unlike most tithi-based observances, the exact day for fasting is fixed by moonrise (not sunrise or midnight): the fast is observed on the day when moonrise occurs while the Chaturthi tithi is still prevailing, which can mean the correct day differs between cities even within the same state or country. The most significant annual occurrence falls in the lunar month of Magha (Purnimanta) / Paush (Amanta).",
            "region": "Pan-Indian, but most widely and intensively observed in Maharashtra and Tamil Nadu.",
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Sankashti Chaturthi,\" https://www.drikpanchang.com/vrats/sankashti-chaturthi-dates.html."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "sankashti-chaturthi-fast",
        "node_type": "practice",
        "title": "Sankashti Chaturthi fasting (Vrat)",
        "summary": "A monthly fast to Ganesha observed from sunrise until moonrise, when the fast is broken after an offering to the moon and the deity.",
        "detail": {
            "purpose": "To seek Ganesha's help in overcoming obstacles and troubles; observed monthly by devotees seeking his grace.",
            "frequency": "Monthly, on the Krishna Paksha Chaturthi (see calendar rule above); some devotees observe it only on the most significant annual occurrence (Magha/Paush month) or specifically on Angarki Chaturthi (when it falls on a Tuesday).",
            "steps": [
                {"step_number": 1, "instruction": "Begin the fast at sunrise."},
                {"step_number": 2, "instruction": "Maintain the fast — traditionally without food or water for the strictest observance, though many devotees permit fruit and milk — through the day."},
                {"step_number": 3, "instruction": "Perform Ganesha puja during the day, offering red flowers, durva grass, and modak (sweet dumplings)."},
                {"step_number": 4, "instruction": "Continue the fast until moonrise, checking the locally correct moonrise time (which determines the correct fasting day itself, as noted above)."},
                {"step_number": 5, "instruction": "On sighting the moon, offer arghya (a water offering) to it and to Ganesha, then break the fast."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Sankashti Chaturthi,\" https://www.drikpanchang.com/vrats/sankashti-chaturthi-dates.html and https://www.drikpanchang.com/vrats/sankashti-chaturthi-dates.html?geoname-id=1880252."},
        ],
    },
    {
        "slug": "ganesh-chaturthi-home-puja-visarjan",
        "node_type": "practice",
        "title": "Ganesh Chaturthi home puja and Visarjan (idol installation and immersion)",
        "summary": "Installing a clay Ganesha, worshipping him through the festival, and ceremonially returning him to Mount Kailasa by immersion.",
        "detail": {
            "purpose": "To welcome Ganesha's presence into the home or community for the duration of the festival and then ceremonially send him back to Mount Kailasa, symbolizing both his visit and the impermanence of material form.",
            "frequency": "Annual, during the Ganesh Chaturthi festival period (1.5 to 10 days).",
            "steps": [
                {"step_number": 1, "instruction": "Clean and decorate a dedicated space in the home or a public pandal; set up a wooden platform (chowki) covered with cloth, facing north or east."},
                {"step_number": 2, "instruction": "Perform Pranapratishtha — the ritual invocation and installation of life/divine presence into the clay idol."},
                {"step_number": 3, "instruction": "Conduct Shodashopachara Puja, a sixteen-step ceremonial worship sequence, offering red flowers, red sandalwood paste, durva grass, and modak."},
                {"step_number": 4, "instruction": "Perform daily aarti (lamp-waving ritual) morning and evening for the duration of the observance."},
                {"step_number": 5, "instruction": "On the chosen immersion day (commonly the 1.5th, 3rd, 5th, 7th, or 11th/Ananta Chaturdashi day), perform a final aarti and prayer, then carry the idol in procession — chanting \"Ganpati Bappa Morya\" — to a river, lake, sea, or a container of water at home, and immerse it."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Composite of Drikpanchang-derived festival-guide descriptions (e.g., https://luxeartisanship.com/blogs/article/ganesh-chaturthi-2026-date-puja-time-tithi-visarjan-full-guide) and Wikipedia's \"Ganesha\" festival section."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "rigveda-2-23-1",
        "node_type": "verse",
        "title": "Rigveda 2.23.1 (\"Ganapati\" in context)",
        "summary": "The earliest occurrence of the word \"Ganapati\" in Sanskrit literature, addressed in context to Brahmanaspati/Brihaspati.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 4,
            "text_content": "गणानां त्वा गणपतिं हवामहे कविं कवीनामुपमश्रवस्तमम् । ज्येष्ठराजं ब्रह्मणां ब्रह्मणस्पत आ नः शृण्वन्नूतिभिः सीद सादनम् ॥",
            "translation": "\"We invoke the Brahmanaspati, chief leader of the (heavenly) bands; a sage of sages.\"",
            "commentary": "This is the earliest occurrence of the word \"Ganapati\" (\"lord of the [heavenly] bands/hosts\") in Sanskrit literature, later adopted by the Ganapatya tradition for the worship of Ganesha even though mainstream scholarship (e.g., Ludo Rocher) holds it originally addressed a different deity (Brahmanaspati/Brihaspati) entirely.",
            "source_attribution": "Rigveda 2.23.1, tr. H. H. Wilson, Rgveda Samhita, Vol. II (Parimal Publications, revised ed. 2001), as quoted in Wikipedia, \"Ganesha,\" https://en.wikipedia.org/wiki/Ganesha.",
        },
    },
    {
        "slug": "rigveda-10-112-9",
        "node_type": "verse",
        "title": "Rigveda 10.112.9 (\"Ganapati\" in context)",
        "summary": "The second of two Rigvedic \"ganapati\" verses, addressed in context to Indra rather than to Ganesha.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 5,
            "translation": "\"Lord of the companies (of the Maruts), sit down among the companies (of the worshippers); they call you the most sage of sages.\"",
            "commentary": "The second of the two Rigvedic \"ganapati\" verses cited by later tradition; scholars agree this one refers unambiguously to Indra rather than to Ganesha.",
            "source_attribution": "Rigveda 10.112.9, tr. H. H. Wilson, Rgveda Samhita, Vol. IV (Parimal Publications, revised ed. 2001), as quoted in Wikipedia, \"Ganesha,\" https://en.wikipedia.org/wiki/Ganesha.",
        },
    },
    {
        "slug": "taittiriya-aranyaka-10-1",
        "node_type": "verse",
        "title": "Taittiriya Aranyaka 10.1 (the \"Ganesha Gayatri\")",
        "summary": "A meditation verse on the tusked, elephant-faced one, widely recited in Ganesha worship.",
        "detail": {
            "text": "taittiriya-aranyaka",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "text_content": "तत्पुरुषाय विद्महे वक्रतुण्डाय धीमहि । तन्नो दन्तिः प्रचोदयात् ॥",
            "translation": "\"tat purusaya vidmahe vakratundaya dhimahi | tan no danti pracodayat ||\" (Sanskrit, transliterated; roughly: \"We know that Purusha [supreme being], we meditate on the one with the curved trunk; may that tusked one inspire/impel us.\")",
            "commentary": "One of two closely related Vedic-era verses (the other in the Maitrayaniya Samhita) invoking a \"tusked,\" \"elephant-faced\" deity with a \"curved trunk\" — descriptions widely taken by later tradition (following the 14th-century commentator Sayana) to refer to Ganesha, though some modern scholars (e.g., Dhavalikar) argue these specific passages are late interpolations into the Vedic texts rather than original Vedic material.",
            "source_attribution": "Taittiriya Aranyaka 10.1, Sanskrit text and scholarly discussion as given in Wikipedia, \"Ganesha,\" https://en.wikipedia.org/wiki/Ganesha.",
        },
    },
    {
        "slug": "ganapati-atharvashirsha-7-8",
        "node_type": "verse",
        "title": "Ganapati Atharvashirsha, invocatory passage (\"upamantra 7-8\")",
        "summary": "Ganesha identified with Om, the Trimurti, and the three worlds.",
        "detail": {
            "text": "ganapati-atharvashirsha",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "translation": "\"(O Lord Ganapati!) You are (the Trimurti) Brahma, Vishnu, and Mahesa. You are Indra. You are fire and air. You are the sun and the moon. You are Brahman. You are (the three worlds) Bhuloka, Antariksha-loka, and Swargaloka. You are Om.\"",
            "commentary": "A central theological statement of the Ganapatya tradition, identifying Ganesha directly with the syllable Om and with the totality of the Trimurti and the three worlds.",
            "source_attribution": "Ganapati Atharvashirsha, tr. Swami Chinmayananda (1987), p. 127, as quoted in Wikipedia, \"Ganesha,\" https://en.wikipedia.org/wiki/Ganesha.",
        },
    },
    {
        "slug": "om-gam-ganapataye-namah",
        "node_type": "verse",
        "title": "Om Gam Ganapataye Namah (the most common Ganesha mantra)",
        "summary": "The single most widely used mantra in Ganesha devotion.",
        "detail": {
            "text": "ganapati-atharvashirsha",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 2,
            "text_content": "ॐ गं गणपतये नमः ॥",
            "translation": "\"Om, Gam [the seed-syllable of Ganesha], salutation to the Lord of Hosts.\"",
            "commentary": "The single most widely used mantra in Ganesha devotion, chanted at the start of pujas, ceremonies, and new undertakings generally. This is a mantra rather than a scriptural narrative verse, so no single named translator/edition applies; its wording is stable and uncontroversial across sources.",
            "source_attribution": "Cited via Wikipedia, \"Ganesha,\" \"Worship and iconography\" section, https://en.wikipedia.org/wiki/Ganesha.",
        },
    },
]

LINKS = [
    ("ganesh-chaturthi", "ganesha", "associated_deity"),
    ("ganesh-chaturthi", "parvati-creation-of-ganesha", "origin_story"),
    ("sankashti-chaturthi", "ganesha", "associated_deity"),
    ("ganesh-chaturthi-home-puja-visarjan", "ganesh-chaturthi", "ritual_of"),
    ("sankashti-chaturthi-fast", "sankashti-chaturthi", "ritual_of"),
    # Ganesha's Curse on the Moon --> "Ganesh Chaturthi moon-avoidance custom"
    # (an external, uncovered target with no node); run_seed reports & skips.
    ("broken-tusk-mahabharata", "mahabharata", "contains_text"),
    ("race-around-the-world", "ganesha", "features_deity"),
    ("parvati-creation-of-ganesha", "ganesha", "origin_story"),
    ("ganesha", "shiva", "associated_deity"),
    ("ganesha", "durga", "associated_deity"),
]