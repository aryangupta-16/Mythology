"""Krishna cluster — structured seed data.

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
        "slug": "mahabharata",
        "node_type": "text",
        "title": "Mahabharata",
        "summary": "The great Sanskrit epic of ancient India, encompassing the Bhagavad Gita and the stories of its central families, the Kauravas and the Pandavas.",
        "detail": {
            "text_type": "itihasa",
            "description": "Sanskrit epic narrating the dynastic struggle between the Kauravas and the Pandavas in the Kurukshetra War; its Bhishma Parva contains the Bhagavad Gita.",
        },
    },
    {
        "slug": "bhagavad-gita",
        "node_type": "text",
        "title": "Bhagavad Gita",
        "subtitle": "Song of the Lord",
        "summary": "An eighteen-chapter dialogue between Krishna and Arjuna on the battlefield of Kurukshetra, preserved as part of the Mahabharata (Bhishma Parva, chapters 23-40).",
        "detail": {
            "text_type": "gita",
            "description": "The Bhagavad Gita (\"Song of the Lord\") sets out paths of selfless action (karma yoga), knowledge, and devotion (bhakti) as complementary routes to liberation.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "krishna",
        "node_type": "deity",
        "title": "Krishna",
        "subtitle": "Govinda, the Dark Lord; Parthasarathi, Charioteer of Arjuna; Svayam Bhagavan (\"God Himself\") in Krishnaite traditions",
        "summary": "Krishna is worshipped as the eighth avatar of Vishnu and, in several bhakti traditions, as the Supreme God in his own right. He is central to the Mahabharata (as Arjuna's charioteer and speaker of the Bhagavad Gita) and to the Bhagavata Purana and Harivamsa (as the cowherd child and youth of Vrindavan).",
        "detail": {
            "description": "According to the Mahabharata, Harivamsa, Bhagavata Purana, and Vishnu Purana, Krishna was born in a Mathura prison to Devaki and Vasudeva; his maternal uncle King Kamsa, warned that Devaki's eighth child would kill him, had been killing her children at birth. Vasudeva smuggled the infant Krishna across the Yamuna river to Gokul, exchanging him for the newborn daughter of the cowherd couple Nanda and Yashoda, who raised Krishna and his brother Balarama. His childhood and youth in Gokul and Vrindavan are remembered through the lila (\"divine play\") stories: stealing butter, lifting Govardhana Hill to shelter the villagers from Indra's storm, and the Rasa-lila dances with the gopis, especially Radha. As a young man he returned to Mathura and killed Kamsa, reinstating Kamsa's father Ugrasena as king. He later founded the city of Dvaraka. In the Mahabharata he serves as Arjuna's charioteer and counsellor in the Kurukshetra War, and his battlefield discourse to the despairing Arjuna forms the Bhagavad Gita. After the war, following a clan feud among the Yadavas and a curse from Gandhari, Krishna died after a hunter named Jara mistakenly shot him in the foot; he forgave Jara and, per tradition, returned to his heavenly abode, Vaikuntha. Life-story details vary significantly between the Harivamsa (realistic pastoral style, ends on a triumphal note rather than with Krishna's death), the Vishnu Purana (more mystical/eulogistic), and the Bhagavata Purana (cosmic, symbolic register) — scholars note these three sources \"share the basic storyline but vary significantly in their specifics, details, and styles.\"",
            "domain": "Protection, compassion, tenderness, love, divine play (lila), dharma, devotion (bhakti); in the Gita, teacher of selfless action, knowledge, and devotion as paths to liberation.",
            "aliases": [
                "Govinda", "Madhava", "Gopala", "Vasudeva", "Keshava", "Hari",
                "Mohan", "Murlidhara", "Ghanashyam", "Dwarkadhish", "Jagannatha",
                "Vithoba", "Shrinathji", "Guruvayurappan", "Ranchhod",
            ],
            "primary_mantra": "Om Namo Bhagavate Vasudevaya; also the Hare Krishna maha-mantra (\"Hare Krishna Hare Krishna, Krishna Krishna Hare Hare; Hare Rama Hare Rama, Rama Rama Hare Hare\"), drawn from the Kali-Santarana Upanishad and popularized by the Gaudiya Vaishnava (ISKCON) tradition.",
            "family": "Born to Devaki and Vasudeva, the warden-prisoners of Mathura, and carried for safety at birth to his foster parents, the cowherd Nanda and his wife Yashoda in Vrindavan; elder brother to Balarama and cousin-favourite of the cowherd girls, with Subhadra in some lineages counted as his younger sister. In his youth he is the beloved of Radha in the Gaudiya Vaishnava tradition; in his princely household at Dvaraka his chief queens are Rukmini and Satyabhama, and his sons include Pradyumna. He is the eighth avatar of Vishnu in the dashavatara.",
            "iconography": "Typically shown with a dark blue-black complexion (shyama), a peacock plume or crown, a yellow silk dhoti (pitambara) and golden garland, and a bamboo flute (venu) held to his lips — the imagery of the cowherd of Vrindavan. In the Gita context he appears as Arjuna's charioteer directing the four horses of the chariot through the battlefield; in his four-armed divine form he bears the discus (Sudarshana chakra), conch (Panchajanya), mace (Kaumodaki), and lotus.",
            "forms": "Worshipped across a wealth of regional forms: the infant Bala-Krishna of Janmashtami; the cowherd Gopala of Vrindavan; the husband and ruler of Dvaraka; Vithoba at Pandharpur (Maharashtra); Jagannatha at Puri with Balarama and Subhadra; Shrinathji at Nathdwara (Rajasthan); and Guruvayurappan in Kerala. As an avatar of Vishnu he is the eighth of the classical dashavatara.",
            "temples": "Notable temples include: Dwarkadhish Temple (Dwarka, Gujarat), Krishna Janmabhoomi (Mathura), Banke Bihari and the Krishna Balaram Mandir (Vrindavan), Jagannath Temple (Puri), Sri Krishna Matha (Udupi, Karnataka), Guruvayur Temple (Kerala), and Shrinathji (Nathdwara, Rajasthan).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Krishna,\" https://en.wikipedia.org/wiki/Krishna (accessed 2026; citing Matchett 2001 and Rocher 1986 for the source-variation point)."},
            {"kind": "source", "text": "Wikipedia, \"Krishna\" (domain, aliases, mantra infobox)."},
            {"kind": "uncertainty", "text": "Krishna's historicity is treated differently across scholarly and devotional sources. Wikipedia reports that \"most scholars of Hinduism and Indian history accept the historicity of Krishna... who likely lived on Indian soil at least prior to 1000 BCE,\" per religious-studies scholar Guy Beck, while also noting \"enormous... contradictions and discrepancies surrounding the chronology of Krishna's life.\" This report treats Krishna's life story as scriptural/traditional narrative, not verified history."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "birth-in-mathura-prison",
        "node_type": "story",
        "title": "The Birth in Mathura's Prison and the Exchange at Gokul",
        "summary": "Krishna's infancy: born at midnight in a Mathura prison, smuggled across the Yamuna, and exchanged for a cowherd's daughter so the tyrant Kamsa could not kill him.",
        "detail": {
            "source_text": None,
            "body": "Kamsa, the tyrant king of Mathura, imprisoned his sister Devaki and her husband Vasudeva after a prophecy (in some tellings, a divine voice) warned that Devaki's eighth child would cause his death. One by one, Kamsa killed the children as they were born. When the eighth child, Krishna, was born at midnight, the prison guards fell into a mysterious sleep and the doors opened on their own. Vasudeva carried the infant through a storm across the flooding Yamuna river to Gokul, where he exchanged Krishna for the newborn daughter of the cowherd chief Nanda and his wife Yashoda, then returned to the prison with the girl. When Kamsa tried to kill this child, she rose into the air as the goddess Yogamaya and warned him that his killer was already alive elsewhere in his kingdom, then vanished. Krishna was raised in secret by Nanda and Yashoda in Gokul and later Vrindavan, safely out of Kamsa's reach, while his elder brother Balarama and sister Subhadra also survived. This episode establishes the recurring theme of divine intervention protecting Krishna in infancy, and it is the narrative reason Janmashtami is celebrated at midnight.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Krishna,\" \"Birth\" and \"Childhood and youth\" sections, https://en.wikipedia.org/wiki/Krishna (synthesizing Mahabharata, Harivamsa, Bhagavata Purana, and Vishnu Purana)."},
            {"kind": "uncertainty", "text": "Wikipedia itself notes these texts \"vary, and contain significant inconsistencies\" in details of the birth narrative; this summary follows the commonly-cited composite version."},
        ],
    },
    {
        "slug": "govardhana-hill",
        "node_type": "story",
        "title": "The Lifting of Govardhana Hill",
        "summary": "Krishna persuades the cowherds of Vrindavan to honor Govardhana Hill instead of Indra, then shelters them from Indra's storm by holding the hill aloft for seven days.",
        "detail": {
            "source_text": None,
            "body": "According to the Puranic tradition, the cowherds of Vrindavan customarily performed a seasonal sacrifice to Indra, king of the gods, to ensure good rains for their cattle. As a youth, Krishna questioned this practice and persuaded the community to instead honor Govardhana Hill and the land that directly sustained their herds. Angered at being denied his offering, Indra sent devastating storms and floods to punish the villagers. Krishna responded by lifting the entire hill of Govardhana on the tip of his little finger, holding it aloft like an umbrella for seven days so that the cowherds, their families, and their cattle could shelter beneath it, safe from the deluge. Indra, recognizing Krishna's divinity, eventually relented and withdrew the storm. This story is presented in Hindu texts as an example of Krishna's lila (divine play) — performing a cosmic feat of protection with the same lightness as a child's game — and it remains one of the most frequently depicted episodes of Krishna's youth in temple art and dance.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Krishna,\" section describing Krishna lifting \"the Govardhana hill to protect the inhabitants of Vrindavana from devastating rains and floods,\" https://en.wikipedia.org/wiki/Krishna."},
        ],
    },
    {
        "slug": "teaching-of-the-bhagavad-gita",
        "node_type": "story",
        "title": "Arjuna's Despair and the Teaching of the Bhagavad Gita",
        "summary": "On the eve of the Kurukshetra War, a grieving Arjuna refuses to fight; Krishna's reply — the Bhagavad Gita — teaches the eternal Self and the paths to liberation.",
        "detail": {
            "source_text": "mahabharata",
            "body": "As the armies of the Kauravas and Pandavas stood ready for battle at Kurukshetra, Arjuna asked Krishna, who had agreed to serve as his charioteer without personally fighting, to draw the chariot between the two armies so he could see who stood ready for war. Seeing his own grandfather, teachers, cousins, and friends arrayed on both sides, Arjuna was overcome with grief and refused to fight, arguing that killing his kinsmen for a kingdom would be a greater sin than any suffered by living in poverty. He let his bow fall and sat down in the chariot. Krishna, responding first with a gentle rebuke and then with sustained philosophical teaching, told Arjuna that the true Self (atman) within every being is never born and never dies, and that grieving over the body's destruction shows a failure to distinguish the eternal soul from its temporary covering. Krishna went on to describe several complementary paths to liberation — selfless action performed without attachment to its fruits (karma yoga), disciplined meditation, and loving devotion (bhakti) — and revealed his own cosmic, universal form to Arjuna. Convinced, Arjuna took up his bow and fought. This dialogue, spanning eighteen chapters, is preserved as the Bhagavad Gita.",
        },
        "notes": [
            {"kind": "source", "text": "Mahabharata, Bhishma Parva, tr. Kisari Mohan Ganguli, sacred-texts.com, https://sacred-texts.com/hin/m06/m06025.htm; cross-checked against Wikipedia, \"Bhagavad Gita,\" https://en.wikipedia.org/wiki/Bhagavad_Gita."},
        ],
    },
    {
        "slug": "death-of-kamsa",
        "node_type": "story",
        "title": "The Death of Kamsa",
        "summary": "Returning to Mathura for a festival that is really a trap, Krishna and Balarama defeat Kamsa's assassins and wrestlers, and Krishna kills the tyrant himself.",
        "detail": {
            "source_text": None,
            "body": "Once grown, Krishna and Balarama were invited to Mathura, ostensibly to attend a festival but in fact as part of a plot by Kamsa to have them killed by a series of assassins and trained fighters, including a wrestling match against Kamsa's champions. Krishna and Balarama survived and defeated each threat put before them. In the arena itself, Krishna confronted Kamsa directly, overthrew him, and killed him, ending his tyranny over Mathura. Krishna then freed his birth parents, Devaki and Vasudeva, from imprisonment and restored Kamsa's father, Ugrasena, to the throne of the Yadava kingdom rather than ruling himself. This episode marks Krishna's transition in the narrative from the pastoral child of Vrindavan to a prince and political actor in Mathura, and it precedes his founding of the city of Dvaraka.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Krishna,\" \"Return to Mathura\" section, https://en.wikipedia.org/wiki/Krishna."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "krishna-janmashtami",
        "node_type": "festival",
        "title": "Krishna Janmashtami",
        "subtitle": "Ashtami Rohini, Sri Jayanthi, Gokulashtami",
        "summary": "Commemorates Krishna's midnight birth in the Mathura prison; alongside Holi, one of the two festivals most closely associated with Krishna.",
        "detail": {
            "significance": "Commemorates Krishna's birth at midnight in Mathura. It is, alongside Holi, one of the two festivals Wikipedia identifies as most closely associated with Krishna.",
            "calendar_rule": "Observed on the Ashtami (eighth) tithi of the Krishna Paksha (dark/waning fortnight) in the lunar month of Bhadrapada (per the purnimanta tradition) or Shravana (per the amanta tradition), which usually falls in late August or early September on the Gregorian calendar. Drikpanchang lists the 2026 date as Friday, 4 September, with the principal Nishita Puja (midnight worship) window in New Delhi from approximately 11:57 PM on 4 September to 12:43 AM on 5 September; exact timings shift by city because they depend on the precise moment the Ashtami tithi and Rohini Nakshatra prevail.",
            "region": "Pan-Indian, but the largest observances are in the Braj region of Uttar Pradesh (Mathura and Vrindavan), which receive several million pilgrims on this single day; also very widely observed in South Indian states (where it is called Ashtami Rohini, Sri Jayanthi, or Gokulashtami) and by ISKCON communities worldwide.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Krishna,\" \"Festivals\" section; Drikpanchang.com, \"Krishna Janmashtami,\" https://www.drikpanchang.com/hindu-festivals/krishna-janmashtami/krishna-janmashtami.html; and city-specific pages, https://www.drikpanchang.com/dashavatara/lord-krishna/krishna-janmashtami-date-time.html."},
            {"kind": "uncertainty", "text": "In most years, including 2026, Smarta-tradition households and ISKCON/Vaishnava temples calculate the correct observance day slightly differently (prioritizing the Ashtami tithi versus the Rohini Nakshatra at a given hour), which can put the festival one day apart between traditions. Drikpanchang and secondary reporting note 2026 as a year when both calculations converge on the same date (4 September), but this convergence does not happen every year and should be re-checked for other years."},
        ],
    },
    {
        "slug": "holi",
        "node_type": "festival",
        "title": "Holi",
        "summary": "The spring festival of colors, marking the victory of good over evil and, in the Braj region, the playful romance of Radha and Krishna.",
        "detail": {
            "significance": "Primarily a spring festival marking the victory of good over evil, centered on the Puranic story of the devotee Prahlada and the demoness Holika (burned for trying to kill Prahlada, who survives by Vishnu's grace). Regionally, especially in the Braj region associated with Krishna's youth, Holi is also strongly linked to the playful, colour-throwing romance of Radha and Krishna, and is extended locally into distinct observances such as Lathmar Holi and Ranga Panchami, on which tradition holds that Krishna played Holi with Radha.",
            "calendar_rule": "Celebrated on Purnima (the full moon) of the lunar month of Phalguna, with Holika Dahan (the bonfire) performed the evening before, during Pradosh Kaal, while the Purnima tithi is prevailing. In 2026, Drikpanchang and other calendar sources place the main color-throwing day (Rangwali Holi/Dhulandi) on Wednesday, 4 March, with Holika Dahan the evening before.",
            "region": "Pan-Indian, with especially elaborate Krishna-themed observances (Lathmar Holi, week-long Holi festivities) in the Braj region towns of Mathura, Vrindavan, and Barsana.",
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Holi,\" https://www.drikpanchang.com/hindu-festivals/holi/holi.html; and Drikpanchang, \"Ranga Panchami\" notes, https://www.drikpanchang.com/festivals/holi/festivals-holi-rangwali.html."},
            {"kind": "uncertainty", "text": "Because Holi's core mythological anchor (Holika/Prahlada) belongs primarily to the Vishnu-Narasimha/Vishnu-devotee cycle rather than the Krishna cycle specifically, its classification as a \"Krishna festival\" is a regional/devotional emphasis (strongest in Braj) rather than a pan-Indian scriptural given. This report includes it under Krishna because the app's brief specifically requested Holi as one of Krishna's two festivals, and because Wikipedia's Krishna article itself names Holi as one of the two festivals \"associated with Krishna.\""},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "janmashtami-nishita-puja-and-vrat",
        "node_type": "practice",
        "title": "Krishna Janmashtami Nishita Puja and fasting (Vrat)",
        "summary": "The day-long fast and midnight Shodashopachara puja honoring Krishna's birth at Nishita Kaal.",
        "detail": {
            "purpose": "To honor Krishna's midnight birth and to earn the spiritual merit associated with devoted fasting and worship, as described in the Skanda Purana, Padma Purana, Narada Purana, and the Hari Bhakti Vilasa.",
            "frequency": "Annual, on the Janmashtami date described above (some devotees also observe a monthly \"Masik Krishna Janmashtami\" fast).",
            "steps": [
                {"step_number": 1, "instruction": "Take a single, light meal the day before, then rise and bathe on the morning of Janmashtami."},
                {"step_number": 2, "instruction": "Take a formal vow (Sankalpa) to observe the day-long fast."},
                {"step_number": 3, "instruction": "Maintain the fast through the day, traditionally avoiding grains."},
                {"step_number": 4, "instruction": "In the evening, prepare the puja space and the idol/image of the infant Krishna."},
                {"step_number": 5, "instruction": "At Nishita Kaal (the midnight window calculated for that year and city), perform the sixteen-step Shodashopachara puja, offering Panchamrita, tulsi leaves, makhan-mishri (butter and sugar), milk, fruit, incense, and a lit diya."},
                {"step_number": 6, "instruction": "Recite verses from the Srimad Bhagavatam or Bhagavad Gita and sing devotional songs (bhajans/kirtans) through the night."},
                {"step_number": 7, "instruction": "Break the fast the following morning after both the Ashtami tithi and Rohini Nakshatra have ended (some devotees break it once either one has ended, per their family/regional tradition)."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Drikpanchang.com, \"Krishna Janmashtami Vrat,\" https://www.drikpanchang.com/vrats/krishna-janmashtami-dates.html; and city puja-timing pages, e.g. https://www.drikpanchang.com/dashavatara/lord-krishna/krishna-janmashtami-date-time.html?geoname-id=5128581."},
        ],
    },
    {
        "slug": "recitation-and-study-of-bhagavad-gita",
        "node_type": "practice",
        "title": "Recitation and study of the Bhagavad Gita",
        "summary": "Reading, chanting, or studying verses of the Gita as a devotional and philosophical practice cultivating detachment, devotion, and right action.",
        "detail": {
            "purpose": "A daily or occasional devotional and philosophical practice in which a verse or chapter of the Gita is read, chanted, or studied as a means of cultivating detachment, devotion, and right action; widely recommended across Vaishnava and non-sectarian Hindu practice, and explicitly encouraged by commentators such as Swami Sivananda of the Divine Life Society.",
            "frequency": "Varies by household — daily (a chapter or set number of verses), weekly, or concentrated during Janmashtami and other Vaishnava observances.",
            "steps": [
                {"step_number": 1, "instruction": "Sit facing an image of Krishna or in a quiet, clean space; light a lamp or incense if desired."},
                {"step_number": 2, "instruction": "Begin with a short invocation or prayer of intention."},
                {"step_number": 3, "instruction": "Read or chant the chosen verses aloud or silently in Sanskrit and/or translation."},
                {"step_number": 4, "instruction": "Reflect on or study a commentary (e.g., Sivananda's) to draw out the verse's meaning for daily life."},
                {"step_number": 5, "instruction": "Close with a moment of silent reflection or a closing prayer."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "General pattern paraphrased from Divine Life Society Gita-study materials, dlshq.org; this is a widely described devotional structure rather than a single fixed liturgical rule, and the exact step order varies by lineage and household."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "gita-2-20",
        "node_type": "verse",
        "title": "Bhagavad Gita 2.20",
        "summary": "The eternal Self is never born and never dies, and is not killed when the body is killed.",
        "detail": {
            "text": "bhagavad-gita",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "text_content": "न जायते म्रियते वा कदाचिन् नायं भूत्वा भविता वा न भूयः । अजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥",
            "translation": "\"It kills not, is not killed. It is not born, nor does it ever die, nor, having existed, does it exist no more. Unborn, everlasting, unchangeable, and primeval, it is not killed when the body is killed.\"",
            "commentary": "Krishna is describing the eternal, indestructible Self (atman), distinct from the perishable body, as the philosophical basis for Arjuna's obligation to act without fear of death.",
            "source_attribution": "The Bhagavadgita, tr. Kashinath Trimbath Telang, Sacred Books of the East, vol. 8 (Oxford: Clarendon Press, 1882), Chapter II, at sacred-texts.com, https://sacred-texts.com/hin/sbe08/sbe0804.htm.",
        },
    },
    {
        "slug": "gita-2-47",
        "node_type": "verse",
        "title": "Bhagavad Gita 2.47",
        "summary": "Your business is with action alone, never with its fruits.",
        "detail": {
            "text": "bhagavad-gita",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 2,
            "text_content": "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥",
            "translation": "\"Your business is with action alone; not by any means with fruit. Let not the fruit of action be your motive (to action). Let not your attachment be (fixed) on inaction.\"",
            "commentary": "The Gita's central statement of nishkama karma — acting rightly while releasing attachment to outcomes.",
            "source_attribution": "The Bhagavadgita, tr. Telang, SBE vol. 8, Chapter II, https://sacred-texts.com/hin/sbe08/sbe0804.htm.",
        },
    },
    {
        "slug": "gita-2-62-63",
        "node_type": "verse",
        "title": "Bhagavad Gita 2.62-2.63",
        "summary": "How attachment passes step by step into desire, anger, and ruin.",
        "detail": {
            "text": "bhagavad-gita",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 3,
            "text_content": "ध्यायतो विषयान् पुंसः सङ्गस्तेषूपजायते । सङ्गात्संजायते कामः कामात्क्रोधोऽभिजायते ॥ क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः । स्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात् प्रणश्यति ॥",
            "translation": "\"The man who ponders over objects of sense forms an attachment to them; from (that) attachment is produced desire; and from desire anger is produced; from anger results want of discrimination; from want of discrimination, confusion of the memory; from confusion of the memory, loss of reason; and in consequence of loss of reason, he is utterly ruined.\"",
            "commentary": "A causal chain describing how unchecked attachment leads step by step to spiritual ruin; a frequently cited passage in Gita commentary for its psychological precision.",
            "source_attribution": "The Bhagavadgita, tr. Telang, SBE vol. 8, Chapter II, https://sacred-texts.com/hin/sbe08/sbe0804.htm.",
        },
    },
    {
        "slug": "gita-4-7-8",
        "node_type": "verse",
        "title": "Bhagavad Gita 4.7-4.8",
        "summary": "Whenever dharma languishes, Krishna declares, he is born age after age to restore it.",
        "detail": {
            "text": "bhagavad-gita",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 4,
            "text_content": "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत । अभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥ परित्राणाय साधूनां विनाशाय च दुष्कृताम् । धर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥",
            "translation": "\"Whensoever, O descendant of Bharata! piety languishes, and impiety is in the ascendant, I create myself. I am born age after age, for the protection of the good, for the destruction of evil-doers, and the establishment of piety.\"",
            "commentary": "Krishna's statement of the avatar doctrine — the periodic descent of the divine to restore dharma — foundational to the theology of Vishnu's avatars generally, including Krishna and Rama.",
            "source_attribution": "The Bhagavadgita, tr. Telang, SBE vol. 8, Chapter IV, https://sacred-texts.com/hin/sbe08/sbe0806.htm.",
        },
    },
    {
        "slug": "gita-18-65-66",
        "node_type": "verse",
        "title": "Bhagavad Gita 18.65-18.66",
        "summary": "\"Forsaking all duties, come to me as (your) sole refuge\" — the Gita's culminating statement of bhakti.",
        "detail": {
            "text": "bhagavad-gita",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 5,
            "text_content": "मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु । मामेवैष्यसि युक्त्वैवमात्मानं मत्परायणः ॥ सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज । अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥",
            "translation": "\"On me (place) your mind, become my devotee, sacrifice to me, reverence me, you will certainly come to me. I declare to you truly, you are dear to me. Forsaking all duties, come to me as (your) sole refuge.\"",
            "commentary": "Widely regarded as the Gita's culminating statement of bhakti (devotional surrender) as the final teaching offered to Arjuna.",
            "source_attribution": "The Bhagavadgita, tr. Telang, SBE vol. 8, Chapter XVIII.",
        },
    },
]

LINKS = [
    ("krishna-janmashtami", "krishna", "associated_deity"),
    ("holi", "krishna", "associated_deity"),
    ("krishna-janmashtami", "birth-in-mathura-prison", "origin_story"),
    # Holi --> Radha (external cluster, not covered in this report) — target
    # node does not exist yet; run_seed reports and skips it.
    ("gita-2-20", "teaching-of-the-bhagavad-gita", "teaches_in"),
    ("gita-2-47", "teaching-of-the-bhagavad-gita", "teaches_in"),
    ("gita-4-7-8", "teaching-of-the-bhagavad-gita", "teaches_in"),
    ("gita-18-65-66", "teaching-of-the-bhagavad-gita", "teaches_in"),
    ("teaching-of-the-bhagavad-gita", "mahabharata", "contains_text"),
    ("janmashtami-nishita-puja-and-vrat", "krishna-janmashtami", "ritual_of"),
    ("recitation-and-study-of-bhagavad-gita", "krishna", "ritual_of"),
    ("govardhana-hill", "krishna", "features_deity"),
    ("death-of-kamsa", "krishna", "features_deity"),
    ("birth-in-mathura-prison", "krishna", "features_deity"),
]