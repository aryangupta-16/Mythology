"""Vishnu cluster — structured seed data.

Conventions used by app/seed/run_seed.py (same as the other cluster files):

* ``notes`` — editorial reference only; never persisted into user content.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved against
  the union of all cluster files.
* Verse translations quote public-domain editions (here: Griffith's Rigveda,
  1889) with attribution on the record.
"""

RECORDS = [
    # ---- Texts referenced by this cluster -------------------------------
    {
        "slug": "vishnu-sahasranama",
        "node_type": "text",
        "title": "Vishnu Sahasranama",
        "subtitle": "The thousand names of Vishnu",
        "summary": "A hymn of the thousand names of Vishnu, recited by Bhishma from the battlefield to Yudhishthira in the Mahabharata's Anushasana Parva, and the most widely chanted litany in Vaishnavism.",
        "detail": {
            "text_type": "other",
            "description": "A devotional hymn of one thousand names of Vishnu embedded in the Mahabharata (Anushasana Parva, Chapter 149), recited there by Bhishma on his deathbed in answer to Yudhishthira's question as to the one supreme deity worthy of meditation and praise. Broadly popular tradition teaches that repeating any single name of Vishnu is a complete act of worship; the Sahasranama itself proclaims that he who hears or recites the thousand names attains the highest happiness and freedom from sin. It is recited daily in Vaishnava temples and households, particularly on the eleventh lunar day (Ekadashi) and during the month of Kartika.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "vishnu",
        "node_type": "deity",
        "title": "Vishnu",
        "subtitle": "Narayana, \"the one who rests on the waters\"; Hari, the preserver",
        "summary": "Vishnu is a principal deity of the Trimurti with Brahma and Shiva, and the Supreme Being of Vaishnavism, the world's largest devotional tradition. The Preserver who upholds dharma, he descends in avatar forms such as Rama and Krishna whenever righteousness declines.",
        "detail": {
            "description": "Vishnu (from the root vish-, \"to pervade\") is the preserver of the universe among the three deities of the Trimurti — with Brahma the creator and Shiva the dissolver — and the Supreme Being of Vaishnavism. The Rigveda already sings his mighty acts: the god who \"measured out the earthly regions\" and \"with three wide-extended paces\" encompasses all living creatures, an image of Vishnu as the cosmic upholder who pervades the worlds and measures them out by his strides. In the epics and Puranas he becomes the savior who descends whenever dharma languishes — the avatar appears \"for the protection of the good, for the destruction of evil-doers, and the establishment of piety\" in the Gita's own statement of the doctrine. The classic dashavatara (ten descents) lists Matsya the fish, Kurma the turtle, Varaha the boar, Narasimha the man-lion, Vamana the dwarf, Parashurama, Rama, Krishna, the Buddha (or Balarama in some lists), and Kalki the yet-to-come rider; as Krishna he delivers the Bhagavad Gita, and as Rama he embodies righteous kingship (Rama Rajya). His consort is Lakshmi, goddess of prosperity, who accompanies him in each descent — Sita beside Rama, Rukmini beside Krishna. His heaven is Vaikuntha; his thousand names, the Vishnu Sahasranama, are the supreme litany of Vaishnavism.",
            "domain": "Preservation, protection, and the maintenance of cosmic order (dharma); the upholder who measures out and pervades the worlds and descends as an avatar whenever righteousness declines; in Vaishnavism, the Supreme Being himself.",
            "aliases": [
                "Narayana", "Hari", "Vasudeva", "Govinda", "Madhava",
                "Purushottama", "Janardana", "Achyuta", "Ananta", "Padmanabha",
            ],
            "primary_mantra": "Om Namo Narayanaya (\"Om, salutation to Narayana\"); the Vishnu Sahasranama; also Om Vishnave Namah.",
            "family": "Consort of Lakshmi, goddess of prosperity and auspiciousness, who shares his heaven Vaikuntha and accompanies each of his avatars (as Sita beside Rama, Rukmini beside Krishna); in some traditions his consorts include Bhudevi (earth) in his boar form. His mount is the eagle Garuda, and the serpent Adishesha serves as his couch and canopy. As an immortal god without a mortal lineage, his family varies avatar to avatar — a royal family in Ayodhya as Rama, a cowherd and princely household at Dvaraka as Krishna, and gods among the Trimurti themselves.",
            "iconography": "Traditionally shown dark blue, four-armed, standing on a lotus or lying on the serpent Adishesha upon the cosmic ocean, bearing the conch Panchajanya, the discus Sudarshana Chakra, the mace Kaumodaki, and a lotus; a jewel (Kaustubha) on his breast and the curl Sri-vatsa of fortune; Garuda carries him, and Lakshmi stands or sits beside him.",
            "forms": "Worshipped as the ten avatars of the dashavatara and as the four-armed emperors of Vaishnava temples (e.g. Venkateshvara, Ranganatha, Padmanabha); meditated on as the cosmic Hiranyagarbha and the child of Vaikuntha; adored in the narrative forms Rama and Krishna as the two great avatar heroes of the epics.",
            "temples": "Notable temples include: Venkateswara temple at Tirumala (Andhra Pradesh), Ranganathaswamy at Srirangam, Padmanabhaswamy at Thiruvananthapuram, Badrinath (Uttarakhand), Jagannath at Puri, Dwarkadhish at Dwarka, Guruvayur (Kerala), and the Vithoba temple at Pandharpur (Maharashtra).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Vishnu,\" https://en.wikipedia.org/wiki/Vishnu (Etymology, Dashavatara, Trimurti, Vaishnavism sections); Wikipedia, \"Vishnu Sahasranama\"; Rigveda 1.154 as translated by Ralph T. H. Griffith (see verse record)."},
            {"kind": "uncertainty", "text": "The composition and identity of the tenth avatar differ across denominations: the Shiva Purana and later southern lists give the ninth as Balarama and the tenth as Kalki, while most northern lists insert the Buddha as the ninth. Both arrangements are attested; this record follows the common Bhagavata-style list while noting the Balarama variant in the description."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "vamana-avatar-and-the-three-strides",
        "node_type": "story",
        "title": "Vamana, the Dwarf Who Measured the Universe",
        "summary": "Bali the demon-king, having won the three worlds, grants the dwarf Vamana a step of land — and is measured out of his kingdom in three cosmological strides.",
        "detail": {
            "source_text": None,
            "body": "The demon-king Bali had conquered the three worlds through the power of his founding penance, displacing the gods, and his rule was generous but contravening of the heavenly order. The gods turned to Vishnu, who was born as Vamana, a dwarf ascetic, from the sage Kashyapa and his wife Aditi, and sent him to Bali's sacrifice grounds during a fire ritual. Approaching with a water pot and a wooden parasol, Vamana asked the king for one gift: as much land as his three steps could measure. Warned by his guru Shukra that the dwarf was no ordinary mendicant, Bali was at first refused, but stood firm that a promise made to a guest must never be broken, even at the cost of his kingdom. Vamana then grew to cosmic size, took his first stride across earth, his second across heaven, and asked where the third might be placed; Bali offered his own head. Vishnu's foot pressed Bali into the netherworld, yet pleased by his wordkeeping, the god granted him kingship of the underworld and let him visit the earth each year. The myth is the Puranic elaboration of the Rigveda's refrain that Vishnu \"thrice set down his footstep, widely striding,\" and it is the story behind the festival of Onam in Kerala and the associational reading of Bali's generosity as a lesson in dharma kept at any cost.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Vamana\", \"Bali (Asura)\", and \"Rigveda\" sections on Vishnu's three strides; Rigveda 1.154 (Griffith translation, see verse record)."},
            {"kind": "uncertainty", "text": "The exact list of the treasures and territories granted to Bali on being pressed down varies across the Bhagavata Purana, Vishnu Purana, and Matsya Purana tellings; the core of the myth — dwarf, three strides, Bali's offered head — is constant."},
        ],
    },
    {
        "slug": "narasimha-hiranyakashipu-and-prahlada",
        "node_type": "story",
        "title": "Narasimha, the Man-Lion, and the Devotee Prahlada",
        "summary": "When the king-demon Hiranyakashipu tortures his own son Prahlada for worshipping Vishnu, Vishnu answers from a pillar as half-man half-lion, neither god nor demon, and restores the devotee.",
        "detail": {
            "source_text": None,
            "body": "Hiranyakashipu, king of the demons, had been granted by Brahma that no god, man, or beast could kill him, neither by day nor night, neither indoors nor out. His son Prahlada was a devotee of Vishnu from infancy, and the demon-king — unable to break the child's faith by coaxing or cruelty — pressed him to end his allegiance. Prahlada answered that Vishnu is everywhere, present in the pillar of the palace as in all things. Struck by the staircase pillar, Hiranyakashipu's impatience to prove Vishnu absent met its answer: Vishnu emerged from the pillar in the dusk, at the palace threshold, as Narasimha, neither man nor beast, seized the king and tore him open on his thighs — no god, no animal, no killing by day or night, indoors or out. The boy was restored and soon ruled. In devotional tradition Narasimha is the avatar of the devotee's protection, and Prahlada the archetype of bhakti that trusts God to the last. The myth also underlies the Holika episode of Holi: Hiranyakashipu's sister Holika, who had a boon against fire, took Prahlada into a pyre, but the fire consumed her while the devotee walked out unharmed — the origin commonly retold for the festival's bonfires.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Narasimha\" and \"Prahlada\"; the Holika episode in \"Holi\" (legends section), https://en.wikipedia.org/wiki/Holi."},
            {"kind": "uncertainty", "text": "The Narasimha myth is extant in many recensions (Vishnu Purana, Bhagavata Purana, Devi Bhagavata) with variations in the exact conditions of the boon and the details of Holika's death; the Holi link to Holika dahan is a later folk association, acknowledged as such in the Holi article."},
        ],
    },
    {
        "slug": "vishvarupa-darshana-in-the-gita",
        "node_type": "story",
        "title": "The Vishvarupa: Krishna's Universal Form in the Gita",
        "summary": "To convince Arjuna of his divine identity, Krishna reveals the vision of his all-encompassing cosmic form — the entire universe as the body of Vishnu.",
        "detail": {
            "source_text": "bhagavad-gita",
            "body": "In the eleventh chapter of the Bhagavad Gita, Krishna, concluding his long teaching of dharma and devotion, grants Arjuna the divine eye required to see his imperishable, universal form (vishvarupa). Arjuna beholds Krishna extending as all gods, all creatures, and all elements — a form with countless faces and eyes, arms reaching everywhere, the sun and moon for eyes, fire blazing from its mouths, and the entire creation streaming into and out of it; he sees the two armies of Kurukshetra themselves entering its maws like rivers into the sea. Gods, sages, and perfected beings enter the form in reverence; some faces are serene, others fearful with fangs. Terrified, Arjuna begs Krishna to return to his familiar, four- or two-armed shape; Krishna resumes his mortal human form and explains that the cosmic vision cannot be won by rites or study, only by devotion. The passage is Vaishnavism's classic statement that the Bhagavad Gita's teacher is Vishnu himself, the Supreme Being disclosed in full revelation.",
        },
        "notes": [
            {"kind": "source", "text": "Bhagavad Gita, chapter 11; the translation underlying this summary is Kashinath Trimbak Telang, The Bhagavadgita, SBE vol. 8 (Oxford: Clarendon Press, 1882), whose renderings are also used in the Krishna cluster."},
            {"kind": "uncertainty", "text": "Gita 11 does not name Vishnu, identifying the form as Krishna's own; the identification of this universal form with Vishnu is the classical Vaishnava doctrine (Bhagavad Gita 10.20-21 names Vishnu among the forms) and is presented here as such."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "vaikuntha-ekadashi",
        "node_type": "festival",
        "title": "Vaikuntha Ekadashi",
        "summary": "The eleventh lunar day of the Margashirsha shukla fortnight, when the gates of Vishnu's heaven Vaikuntha are held to open; a major fasting day for Vaishnavas.",
        "detail": {
            "significance": "Held to be the day on which the doors of Vaikuntha open, the festival honours Vishnu as the giver of liberation; devotees observe a total fast and the night vigil of Vishnu worship in the posture of Vishnu lying on the serpent.",
            "calendar_rule": "Shukla (waxing) Ekadashi of the Hindu month of Margashirsha (December-January).",
            "region": "Pan-Indian; especially prominent at Vishnu temples such as Srirangam and Tirumala.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Vaikuntha Ekadashi\"; Drikpanchang pages on Ekadashi."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "vishnu-sahasranama-recitation",
        "node_type": "practice",
        "title": "Recitation of the Vishnu Sahasranama",
        "summary": "Chanting, or hearing, the thousand names of Vishnu, held to wash away sin and bestow health, wealth, and liberation to the reciter.",
        "detail": {
            "purpose": "Praise of Vishnu and acquisition of his grace; tradition holds that naming the god is a complete act of worship and that the Sahasranama confers freedom from sin and attainment of the highest good.",
            "frequency": "Daily recitation is common; especially recommended on Ekadashi (the eleventh lunar day), on Tuesdays for family well-being, and during the month of Kartika.",
            "steps": [
                {"step_number": 1, "instruction": "Sit facing East or North in a clean place, optionally after a bath, and briefly meditate on Vishnu."},
                {"step_number": 2, "instruction": "Recite the hundred-eight sacred names or, for full practice, the complete thousand names, dwelling on their meaning."},
                {"step_number": 3, "instruction": "Conclude with the closing verses and an offering of tulasi (holy basil) leaves or water to the image of Vishnu."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Vishnu Sahasranama\"; the hymn's own closing verses promise release from sin to the hearer."},
        ],
    },
    {
        "slug": "ekadashi-vrat",
        "node_type": "practice",
        "title": "Ekadashi Vrat",
        "summary": "The fortnightly fast of the eleventh lunar day, devoted to Vishnu, when his name replaces solid food.",
        "detail": {
            "purpose": "To honour Vishnu as the deity of the eleventh day and thereby cultivate self-discipline, devotion, and freedom from the consequences of past action; Vaishnava teaching holds the Ekadashi fast of special grace.",
            "frequency": "Twice each lunar month — on the eleventh day after both the full and the new moon (two Ekadashis per moon).",
            "steps": [
                {"step_number": 1, "instruction": "On the day before (Dashami), take a single light meal anticipating the fast."},
                {"step_number": 2, "instruction": "On Ekadashi, abstain from grains and beans; a full fast, partial fast of fruit and milk, or one meal of non-grain foods are the commonly observed degrees."},
                {"step_number": 3, "instruction": "Spend the day in prayer and the recitation of Vishnu's names (e.g. the Vishnu Sahasranama), and break the fast the following morning after sunrise."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Ekadashi\" (vrat rules and the Vaishnava significance of the day); the observance is described across the Padma and Skanda Puranas."},
        ],
    },
    # ---- Verses -----------------------------------------------------------
    {
        "slug": "rigveda-1-154-1-2",
        "node_type": "verse",
        "title": "Rigveda 1.154, verses 1-2",
        "summary": "\"I WILL declare the mighty deeds of Viṣṇu, of him who measured out the earthly regions…\" — the Rigveda's great hymn to Vishnu's three strides.",
        "detail": {
            "text": "rigveda",
            "parent": None,
            "unit_type": "verse",
            "sequence_number": 1,
            "text_content": "विष्णोर्नु कं वीर्याणि प्रवोचं यः पार्थिवानि विममे रजांसि । यो अस्कभायदुत्तरं सधस्थं विचक्रमाणस्त्रेधोरुगायः ॥ प्र तद्विष्णुः स्तवते वीर्येण मृगो न भीमः कुचरो गिरिष्ठाः । यस्योरुषु त्रिषु विक्रमणेष्वधिक्षियन्ति भुवनानि विश्वा ॥",
            "translation": "\"I WILL declare the mighty deeds of Viṣṇu, of him who measured out the earthly regions, / Who propped the highest place of congregation, thrice setting down his footstep, widely striding. / For this his mighty deed is Viṣṇu lauded, like some wild beast, dread, prowling, mountain-roaming; / He within whose three wide-extended paces all living creatures have their habitation.\"",
            "commentary": "The Rigveda's portrait of Vishnu as the cosmic god who measures out the universe in three strides — the earliest layer of the theology later elaborated in the Vamana myth and throughout Vaishnavism.",
            "source_attribution": "Rigveda 1.154 (Hymn CLIV, Viṣṇu), tr. Ralph T. H. Griffith, The Hymns of the Rigveda (1889), at sacred-texts.com, https://sacred-texts.com/hin/rigveda/rv01154.htm.",
        },
    },
]

LINKS = [
    ("vaikuntha-ekadashi", "vishnu", "associated_deity"),
    ("vishnu-sahasranama-recitation", "vishnu", "ritual_of"),
    ("ekadashi-vrat", "vaikuntha-ekadashi", "ritual_of"),
    ("vamana-avatar-and-the-three-strides", "vishnu", "features_deity"),
    ("narasimha-hiranyakashipu-and-prahlada", "vishnu", "features_deity"),
    ("vishvarupa-darshana-in-the-gita", "vishnu", "features_deity"),
    ("vishvarupa-darshana-in-the-gita", "bhagavad-gita", "contains_text"),
    ("holi", "narasimha-hiranyakashipu-and-prahlada", "origin_story"),
    ("narasimha-hiranyakashipu-and-prahlada", "bhakti", "teaches"),
    ("rigveda-1-154-1-2", "vamana-avatar-and-the-three-strides", "teaches_in"),
    ("vishnu", "krishna", "associated_deity"),
    ("vishnu", "rama", "associated_deity"),
    ("vishnu", "lakshmi", "associated_deity"),
    ("kartik-purnima-tripurotsav", "vishnu", "associated_deity"),
    ("churning-of-the-ocean", "vishnu", "features_deity"),
]