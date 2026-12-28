"""Variety cluster — deities, festivals and practices that broaden the app past
the central trinity: Saraswati, Surya, Indra, Kartikeya and Kali; Ratha Yatra,
Guru Purnima and Onam; and the everyday practices of aarti and japa-mala.

Written in plain, human prose for a general reader. Common-knowledge
well-attested details, kept factual and unhyped.
"""

RECORDS = [
    # ---- Deities ----------------------------------------------------------
    {
        "slug": "saraswati",
        "node_type": "deity",
        "title": "Saraswati",
        "subtitle": "Goddess of learning, music and the arts",
        "summary": "Saraswati is the goddess of knowledge, music, speech and the arts, worshipped before study begins and honoured every day on the tongue that reads aloud.",
        "detail": {
            "description": "Saraswati is the goddess of learning, music, speech and the creative arts. Students, musicians and teachers invoke her before beginning serious work, and her festival days are quiet ones of books, pens and instruments. In the Vedic imagination she began as a great river- goddess whose name meant \"she who flows,\" and she kept that movement — of waters, speech and melody — into her later form. As the consort of Brahma she is the energy behind creation itself: the word that sets things in motion.",
            "domain": "Knowledge, learning, speech, music, poetry, the arts and sciences.",
            "aliases": ["Sharada", "Savitri", "Bharati", "Vagdevi", "Brahmani"],
            "primary_mantra": "Om Aim Saraswatyai Namah",
            "family": "Consort of Brahma, and in that role the creative power behind the world; in the inner pantheon she is grouped with Lakshmi as a goddess of auspicious gifts who blesses both virtue and wealth.",
            "iconography": "Dressed in white, seated on a white lotus or riding a white swan. She holds a veena (lute), a book of palm-leaf manuscript in one hand, a water pot and a garland of beads; her white colour stands for pure knowledge and her swan for discernment — the bird that can separate milk from water.",
            "forms": "Worshipped as Sharada in Kashmir and in the south, as the patron of scholars, and as one of the trinity of goddesses with Lakshmi and the demon-slaying Devi; her name also runs through several rivers and towns that carry her blessing.",
            "temples": "Gnana Saraswati Temple at Basar (Telangana), the Sharada temple at Sringeri (Karnataka), Saraswati shrines in Pushkar (Rajasthan), and the Kenopanishad-associated Sharada site at Sharda, Kashmir region.",
        },
    },
    {
        "slug": "surya",
        "node_type": "deity",
        "title": "Surya",
        "subtitle": "The sun — witness of every vow",
        "summary": "Surya is the sun deity who rides a chariot drawn by seven horses and is the father of gods, men and the story of Karna.",
        "detail": {
            "description": "Surya is the sun, worshipped in the Vedas as the one who sees everything, the witness without whom no vow is complete. His chariot, drawn by seven horses, marks out the year, and his light is the first thing acknowledged in morning prayer. The Gita itself remembers him — Krishna tells Arjuna of the sun-cult that transmits the eternal teaching from age to age. Devout households greet him at dawn with water offerings and the declaration that the sun's glory is the mind's own clarity.",
            "domain": "Light, health, courage, clarity and the rhythm of time; the witness of oaths.",
            "aliases": ["Aditya", "Ravi", "Bhaskara", "Surya Narayana", "Savita (Savitr)"],
            "primary_mantra": "Om Surya Namah; Surya Gayatri and the Savitri-Gayatri are the classical sun-mantras",
            "family": "Son of the goddess Aditi (hence one of the twelve Adityas) and the sage Kashyapa; father of Yama and of Shani; father by Princess Kunti of Karna, the forgotten elder brother of the Pandavas in the Mahabharata.",
            "iconography": "Golden-complexioned, seated in a chariot drawn by seven horses with a single shaft for the year, holding two lotuses, with a radiant disc of light behind him; his wheels turn the seasons.",
            "forms": "As Surya Narayana he carries the Narayana epithet; the twelve Adityas are solar aspects; in temple lineage he is paired with his consorts Usha (dawn) and Pratyusha.",
            "temples": "Konark Sun Temple at Konark (Odisha), the Suryanar Kovil temple in Kumbakonam (Tamil Nadu), Modhera Sun Temple (Gujarat), and the sun- oriented sanctuaries at Arasavalli (Andhra Pradesh).",
        },
    },
    {
        "slug": "indra",
        "node_type": "deity",
        "title": "Indra",
        "subtitle": "King of the gods, lord of thunder",
        "summary": "Indra is the Vedic king of the gods, the thunderbolted storm-hero who taught that pride must answer for itself.",
        "detail": {
            "description": "Indra is the king of the gods in the Vedas, the storm-lord who carries a thunderbolt and rides a white elephant. In the oldest hymns he is the great warrior-hero of the pantheon — the slayer of the drought-demon Vritra, who holds backthe world's waters until Indra breaks him open with the vajra (thunderbolt). Down the centuries his story was retold in a gentler key: the proud god, humbled when a cowherd boy in Braj showed that even the king of heaven was not owed worship. The Gita remembers his place too — when it lists the divine glories, it names Indra as the chief of the gods, and Arjuna as his son.",
            "domain": "Weather, rain, thunder, battle, kingship of the heavens and the courage of the warrior.",
            "aliases": ["Shakra", "Devendra", "Vajrapani", "Purandara", "Maghavan"],
            "family": "Son of Aditi and the sage Kashyapa, and so one of the twelve Adityas; husband of Shachi (Indrani); and in the Mahabharata the legendary father of Arjuna, foremost in combat of the five Pandava brothers.",
            "iconography": "Fair and gold-armoured, holding the vajra (thunderbolt) in his hand, seated on the four-tusked white elephant Airavata; the rainbow is remembered in the sky as his bow, and the monsoon as his generosity.",
            "forms": "Joined by the other eleven Adityas as solar divinities; in later Puranic lore the recurring \"Indra of this age\" motif keeps him the name for the king of heaven in every epoch.",
            "temples": "Indra has no major standalone temple in living practice; he survives in the temple sculpture of most Hindu sanctuaries and is the centre of the Indra Jatra festival of Kathmandu (Nepal).",
        },
    },
    {
        "slug": "kartikeya",
        "node_type": "deity",
        "title": "Kartikeya",
        "subtitle": "Murugan, the six-faced god of war",
        "summary": "Kartikeya is the warrior-god of the divine army, the son of Shiva who rides a peacock and destroys the demons that besiege the gods.",
        "detail": {
            "description": "Kartikeya is the god of war and victory, the young general of the divine army. He was born, in the Puranic telling, from the divine energy of Shiva to lead the gods against the demon Taraka, and he has worn many names — Skanda, Kumara, Subrahmanya in the north, and above all Murugan in the Tamil south, where he is far more than a soldier. In the south he is the beloved teacher and family god, his shrines the six \"battle-camps\" (Arupadaiveedu) to which devotees walk in pilgrimage, and a temple near every home. He is the god of the brave, the young and the justly angry.",
            "domain": "War, victory, courage, discipline, youth and the removal of obstacles on the battlefield.",
            "aliases": ["Murugan", "Skanda", "Subrahmanya", "Kumara", "Shanmukha", "Velayudhan"],
            "primary_mantra": "Om Saravana Bhava (the \"Om\" plus the short mantra of victory, recited with the vel in hand)",
            "family": "Second son of Shiva and Parvati, brother of Ganesha; in the south his consorts are Valli and Devasena; his birth was aided by the six mothers (the Krittikas) who raised him.",
            "iconography": "A handsome young warrior, red-tinged, with either six faces (Shanmukha, seeing in every direction) or one face and four hands, riding a peacock and carrying the vel — the spear of divine purpose — in his hand. His peacock is legend's reminder that pride must be tamed.",
            "forms": "The six southern abodes of Arupadaiveedu; Subrahmanya as the teacher of the Gayatri; Shanmukha the six-faced; and Skanda-Subrahmanya in the north, where his worship is often folded into the wider pantheon.",
            "temples": "The six Arupadaiveedu in Tamil Nadu — Palani, Tiruchendur, Swamimalai, Thiruparankundram, Thiruthani and Pazhamudircholai — plus Kataragama in Sri Lanka and the Kartik Swami temple in Uttarakhand.",
        },
    },
    {
        "slug": "kali",
        "node_type": "deity",
        "title": "Kali",
        "subtitle": "She who is time itself",
        "summary": "Kali is the fierce form of the Goddess who drinks up evil: the mother who destroys so that the world may be renewed.",
        "detail": {
            "description": "Kali is the fearsome form of the Goddess, the power beyond the power of time. Kali means \"the black one,\" and she is time itself seen as the mother who swallows it whole. She appears in the Devi Mahatmya erupting from the brow of the Goddess to drink the demon Raktabija's every drop of blood so he cannot multiply; she is the battle-rage that ends what must end. Where Parvati mothers the world, Kali frees it. Devotees approach her not despite fear but through it: she is the honest witness who laughs at pretence and crowns courage. Bengal and Assam worship her without apology, and her fierce protection is read as a mother's love stripped of softness.",
            "domain": "Time, destruction of evil, protection of the powerless, fearlessness and the removal of illusion.",
            "aliases": ["Kalika", "Mahakali", "Bhadrakali", "Chamunda", "Shyama"],
            "primary_mantra": "Om Krim Kalikayai Namah",
            "family": "Emerged from the forehead of the Goddess Durga during battle; consort of Shiva in his transcendence; counted among the ten Mahavidyas of the Tantric Goddess tradition.",
            "iconography": "Jet-black, with a garland of skulls, dishevelled hair, a protruding tongue and upraised weapons, often standing on Shiva — the image that says: where she stands, he has overcome even the opposites of the mind. Her tongue, in her own account, is horror at what she would otherwise trample.",
            "forms": "Mahakali (as time itself), Bhadrakali (auspicious and fierce), Chamunda (slayer of the demons Chanda and Munda) and Shyama in Bengal; with the other Mahavidyas she is a face of the one Goddess.",
            "temples": "Kalighat in Kolkata (which names the city), Dakshineswar and Tarapith in West Bengal, the Kankalitala shrine in Bengal and the Kamakhya-centred Shakta sites of Assam.",
        },
    },
    # ---- Festivals ---------------------------------------------------------
    {
        "slug": "rath-yatra",
        "node_type": "festival",
        "title": "Ratha Yatra (Ratha Yatra of Jagannatha)",
        "summary": "The chariot festival of Puri, when the three deities Jagannatha, Balabhadra and Subhadra ride out of the temple in wooden chariots to meet their people.",
        "detail": {
            "significance": "The great chariot festival of the Jagannatha temple in Puri, Odisha. The deities Jagannatha, his brother Balabhadra and sister Subhadra are taken from the temple in three towering wooden chariots on a procession — an act of openness in which, for nine days, the deities leave the sanctuary and are seen by everyone, high or low, without the temple's usual barriers. Western word \"juggernaut\" derives from the immense temple chariots.",
            "calendar_rule": "Held on the second day (Dwitiya) of the waxing fortnight in the Hindu month of Ashadha, in June-July; the street festival runs about nine days until the return (Bahuda Yatra).",
            "region": "Chiefly Puri, Odisha; celebrations in every major Indian city and worldwide through the ISKCON and Jagannatha traditions.",
        },
    },
    {
        "slug": "guru-purnima",
        "node_type": "festival",
        "title": "Guru Purnima",
        "summary": "A day to honour teachers — the guru who is also the tradition itself, remembered on the full moon of Ashadha.",
        "detail": {
            "significance": "The full-moon day of Ashadha set aside to honour the guru — the one who removes darkness (gu = darkness, ru = remover). In the Hindu calendar tradition this day is tied to sage Vyasa, the compiler of the Vedas and composer of the Mahabharata, and so it is known in many families as Vyasa Purnima as well. People express gratitude to their teachers, renew the offerings of a student's discipline, and in monastic traditions the day marks the beginning of the four-month rainy-season retreat (Chaturmas) when wandering teachers settle and teach.",
            "calendar_rule": "The Purnima (full moon) of the Hindu month of Ashadha, falling in June-July.",
            "region": "Pan-Indian; especially observed by students, spiritual seekers and the monastic orders founded on a guru-disciple lineage.",
        },
    },
    {
        "slug": "onam",
        "node_type": "festival",
        "title": "Onam",
        "summary": "Kerala's harvest festival, ten days of flowers, boats and feasting that remembers the good rule of the legendary King Mahabali.",
        "detail": {
            "significance": "The great annual festival of Kerala, celebrated across ten days. It marks the start of the Malayalam new year and the harvest, but its heart is a story: the just demon-king Mahabali, whose rule was so good that even the gods envied his people, was asked to leave this world by Vishnu in his Vamana form — with the promise that he might return once a year. Onam is the festival of that return. Homes lay carpets of fresh flowers (pookalam), families feast on the grand vegetarian meal served on a banana leaf, boat races and dances of the panchar melam kind close the days, and the generosity that Mahabali stood for is the whole point of it.",
            "calendar_rule": "Observed in the Malayalam month of Chingam (August-September), over the ten days ending on the Thiruvonam asterism.",
            "region": "Kerala above all, with growing celebrations among Malayali communities worldwide.",
        },
    },
    # ---- Practices ---------------------------------------------------------
    {
        "slug": "aarti",
        "node_type": "practice",
        "title": "Aarti — the offering of light",
        "summary": "The waving of light before the divine, the most common act of everyday worship — and for most Hindus the sound of evening.",
        "detail": {
            "purpose": "To offer light — the element that stands for awareness — to the divine, and to receive back the flame's blessing. The aarti is the shared act of devotion that fills the evening hour of temple and home alike, usually set to song so that a whole room can worship together.",
            "frequency": "Daily, typically at sunrise, noon and sunset; the sunset aarti in temples is the most attended.",
            "steps": [
                {"step_number": 1, "instruction": "Ring the temple or home bell to announce the start of the offering and gather attention."},
                {"step_number": 2, "instruction": "Light the wicks of the aarti lamp — a holder of clarified butter (ghee) or oil — and place it facing the image of the deity."},
                {"step_number": 3, "instruction": "Circle the lamp in a slow clockwise motion in front of the deity while the aarti song is sung; move the light in arcs to touch every part of the image."},
                {"step_number": 4, "instruction": "Wave the flame to the faithful and to gathered household members, and let each person cup their palms over the flame."},
                {"step_number": 5, "instruction": "Touch the blessed palms to the eyes and forehead to accept the blessing, then offer and share prasad (blessed food or flowers)."},
            ],
        },
    },
    {
        "slug": "japa-mala",
        "node_type": "practice",
        "title": "Japa mala — counting the sacred name",
        "summary": "Repeating a mantra on a string of beads — the daily practice at the root of most Hindu prayer.",
        "detail": {
            "purpose": "Japa is the repetition of a mantra or divine name; a mala (garland) of beads, usually 108, lets the mind be carried by the count so the name itself can take root in the heart. It trains attention the way one trains a muscle — one repetition at a time.",
            "frequency": "Daily. Serious practitioners keep a fixed count — one round (108), two, or up to thousands — usually in the morning for stillness.",
            "steps": [
                {"step_number": 1, "instruction": "Hold the mala in the right hand, resting it on the index finger side so the thumb can reach the beads."},
                {"step_number": 2, "instruction": "Find the meru, the larger head-bead that marks the start and finish of the 108; never let the thumb cross this bead or the count begin mid-garland."},
                {"step_number": 3, "instruction": "Chant one repetition of the mantra for each bead, drawing each bead toward you with the thumb as one recitation ends."},
                {"step_number": 4, "instruction": "Complete exactly one full round (108) and, if continuing, do not cross the meru with the thumb — turn the mala and go back the way you came."},
                {"step_number": 5, "instruction": "Close with a moment of silence, and keep count on the fingers only if desired; the beads, the count and the breath align the mind on the name."},
            ],
        },
    },
]


LINKS = [
    ("saraswati", "lakshmi", "associated_deity"),
    ("saraswati", "ganesha", "associated_deity"),
    ("surya", "indra", "associated_deity"),
    ("indra", "govardhana-hill", "features_deity"),
    ("kartikeya", "shiva", "associated_deity"),
    ("kartikeya", "parvati", "associated_deity"),
    ("kali", "durga", "associated_deity"),
    ("kali", "shiva", "associated_deity"),
    ("rath-yatra", "krishna", "associated_deity"),
    ("onam", "vishnu", "associated_deity"),
]