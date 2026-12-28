"""Parvati cluster — structured seed data.

Conventions used by app/seed/run_seed.py (same as the other cluster files):

* ``notes`` — editorial reference only; never persisted into user content.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved against
  the union of all cluster files.
"""

RECORDS = [
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "parvati",
        "node_type": "deity",
        "title": "Parvati",
        "subtitle": "Uma, Gauri, daughter of the Himalayas; Shiva's consort",
        "summary": "Parvati is the daughter of the mountain king, the gracious goddess who won Shiva by penance, mother of Ganesha and Skanda, and the benign face of the Goddess in her Shakta forms.",
        "detail": {
            "description": "Parvati ('she of the mountain') is the daughter of Himavan, king of the Himalayas, and his queen Mena, and, in the Puranic telling, the rebirth of Sati, Shiva's first wife, whose self-immolation had driven the ascetic god into a grief that unmoored the world. As a girl she resolved to win Shiva alone, and by years of hard penance on the mountain slopes — fasting through the seasons, sitting amid fires in summer and in snow in winter — she turned his devoted gaze upon her, and the two were married at the Himalaya's court with the gods in attendance. From that union came Ganesha and Skanda. Where Shiva is the transcendent renouncer, Parvati is his household side: the gracious, mothering goddess of Kailash, patron of married life and its felicity, giver of children, and the energy (shakti) without which he is incomplete — for even the great ascetic, in the Annapurna tale, must beg for his food. The Shaktas revere her as the Goddess herself in her sweet aspect; her fierce faces, Durga and Kali, are the same goddess armed for war. Her many forms are celebrated through the year — as Shailaputri at Navaratri, as Gauri at the Teej festival of married women, as Annapurna at Varanasi.",
            "domain": "The benign and sustaining face of the Goddess: marriage, conjugal felicity and long life of the spouse, children, motherhood, and nourishment; the shakti that complements Shiva's transcendence.",
            "aliases": [
                "Uma", "Gauri", "Haimavati", "Shailaputri", "Girija",
                "Ambika", "Annapurna", "Bhavani", "Lalita", "Tripurasundari",
                "Bhagavati",
            ],
            "primary_mantra": "Om Parvatyai Namah (\"Om, salutation to Parvati\"); the Gauri mantra \"Om Aim Hrim Shrim Parvatyai Namah\" belongs to the Teej worship of the goddess as the fair one of the mountain.",
            "family": "Daughter of Himavan, king of the mountains, and Queen Mena; sister of the river goddess Ganga; the rebirth of Sati, daughter of Daksha; consort of Shiva, whom she won by penance; mother of Ganesha and of Skanda (Kartikeya); and worshipped as one with the goddesses Durga and Kali — the fierce forms of her own divinity.",
            "iconography": "The serene mountain daughter in the elegant garb of a hill queen, sitting with Shiva on Kailash or riding her lion; two or four arms, the lotus and rosary in her hands; the fair Gauri of the golden skin, the green-skinned Shyama of the Bengali imagination; when the goddess takes the Teej form she is dressed in the bridal red with the vermilion of marriage on her brow.",
            "forms": "As the nine Shailaputri-neviline Navadurga of Navaratri (Shailaputri, Brahmacharini, Chandraghanta, Kushmanda, Skandamata, Katyayani, Kalaratri, Mahagauri, Siddhidhatri); as Gauri, the fair spouse of the vratas of married women; as Annapurna, the goddess of the kitchen and food in Varanasi; and, in her fierce or supreme aspects, as Durga and Kali and the Tantric Lalita (Tripurasundari).",
            "temples": "Worshipped beside Shiva in virtually every Shiva temple of India; of her dedicated shrines there are the Gauri Shankar temple at Delhi (the union of the divine couple), the Mangalagauri temple at Gaya (a shakti pitha of Gauri), the shrines along the Himalayan valleys where the mountain itself is her body, and the Annapurna temple at Varanasi facing Kashi Vishwanath.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Parvati\" (birth as daughter of Himavan, penance, forms and role as Sati's rebirth); Wikipedia, \"Annapurna (goddess)\"; Wikipedia, \"Teej\" and \"Haritalika Teej\" (festival links)."},
            {"kind": "uncertainty", "text": "The story of Sati's rebirth as Parvati is a Puranic and later-devotional synthesis; the Shaiva Puranas differ on the details of the penance and the wedding; the Annapurna episode belongs to the Kashi-centric devotional (and city-priest) tradition."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "parvati-wins-shiva-through-tapasya",
        "node_type": "story",
        "title": "Parvati Wins Shiva by Penance",
        "summary": "The daughter of the mountains undertakes a penance of years to win the meditation-lost ascetic Shiva, and her devotion turns the lord's heart toward her.",
        "detail": {
            "source_text": None,
            "body": "After Sati's death the whole world had lost its laughter, for Shiva, its lord, had withdrawn into a grief and a meditation that forgot creation. The gods, seeking a bride for him, turned to the mountain king and his daughter Parvati, whom the scriptures had foretold as the vessel of Sati's soul. Though a princess, Parvati resolved to win the ascetic by asceticism: she forsook her silks, dressed in bark, and kept the seasons' rigour on the mountainside — through the burning months she sat ringed by fire, and through the winter's snow she fasted and stood within the freezing streams, fixing her mind on Shiva alone. Years passed. The god, whose own austerity was the envy of the heavens, was drawn to the sight of such penance by the same ardour he himself practised; pleased, he tested her devotion, appearing as an old brahmachari who argued with her and reviled the object of her worship, and heard her answer without a wavering of faith. Whether moved by her purity or confounded by her vow, Shiva accepted her. The heavens celebrated the wedding of the mountain's daughter — the pale ascetic and the golden bride, the utmost of pairs — and Ganesha and Skanda were born of their union.",
        },
        "notes": [
            {"kind": "source", "text": "The penance, the testing, and the wedding are told in the Kumara Sambhava of Kalidasa and the Shaiva Puranas; summarised in Wikipedia, \"Parvati\" (mythology sections)."},
            {"kind": "uncertainty", "text": "Kalidasa's version (where Parvati's penance is interrupted by the gods) differs in detail from the Puranic versions; the festival lore of Haritalika Teej ties one telling of the penance to Parvati's childhood and the sacred third day."},
        ],
    },
    {
        "slug": "annapurna-feeds-the-world",
        "node_type": "story",
        "title": "Annapurna Feeds the World",
        "summary": "When Parvati teaches Shiva that even the ascetic must eat, she becomes Annapurna, the goddess of food, and feeds all of Kashi as the first alms.",
        "detail": {
            "source_text": None,
            "body": "At Kashi, the city on the Ganges, Shiva lived as the great renouncer while his household goddess Parvati kept the divine kitchen. In the telling of the city, it fell out once that Shiva refused the call to dinner, insisting that the world of food was no more than a veil of the world-soul — a philosophy the hungry could not curse and the full could not disprove. Parvati answered him with a gift: she caused the kitchen itself to be given away, and, taking the form of the gracious goddess of grain, Annapurna, she made food appear for all who came. When the lord himself at last grew hungry and went begging, 'bhiksham dehi' — alms, alms — the goddess at the door of Kashi looked on him and gave him his bowl, and the city heard the lesson in her generosity: none is so high that the gift of food may not nourish him, and the goddess of the kitchen is the first principle of the world's continuance. Thus in Varanasi, beside the great temple of Vishwanath, stands the shrine of Annapurna, and the feeding of the hungry at her shrine is counted among the holiest of the city's charities.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Annapurna (goddess)\" and the Kashi temple tradition; the story is devotional (city) lore attached to the goddess of Kashi."},
            {"kind": "uncertainty", "text": "The episode is a didactic legend of Kashi-shakti devotion rather than a classical Puranic myth; variants differ in Shiva's initial refusal and in the fate of the kitchen."},
        ],
    },
    # ---- Festival ---------------------------------------------------------
    {
        "slug": "teej",
        "node_type": "festival",
        "title": "Teej",
        "summary": "The women's monsoon festival of Parvati and Shiva's reunion, with fasting, swings, henna, and songs for the felicity of marriage.",
        "detail": {
            "significance": "Teej greets the monsoon with the sacred marriage of Parvati and Shiva, honouring the goddess's penance and her wedding, and, as its name marks the 'third day', crowns a series of women's observances — Haryali Teej at the green turning of Shravana and the chief Haritalika Teej at the bright third of Bhadrapada. Married women fast and pray for long life and well-being of their husbands; unmarried women for a good match; the green of the season, the swings hung from the trees, the henna on the hands, and the wedding songs of Gauri make Teej the festival of the bride's monsoon.",
            "calendar_rule": "Haryali Teej on the third day of the bright half of Shravana (July-August); the principal Haritalika Teej on the bright third of Bhadrapada (August-September).",
            "region": "Rajasthan, Punjab, Haryana, Uttar Pradesh, Bihar, and Nepal; celebrated with special grandeur in Jaipur and other Rajasthani capitals.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Teej\" (the three Teej observances, the season, and the regional spread); Wikipedia, \"Haritalika Teej\" (the Parvati-Shiva penance origin)."},
            {"kind": "uncertainty", "text": "The exact days and regional names (Haryali, Kajari, Hartalika/Haritalika) vary by state; some regions count Teej as primarily the Haryali date, others as Haritalika."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "teej-vrat",
        "node_type": "practice",
        "title": "Teej Vrat",
        "summary": "The women's fast kept through the Teej day in honour of Parvati, for the happiness and long life of marriage and for a good match.",
        "detail": {
            "purpose": "To win Parvati's (Gauri's) blessing on marriage — for the husband's long life and health, the happiness of home, and, for the unmarried, a worthy partner; the fast is kept as the goddess kept hers.",
            "frequency": "Annually, on the day of Haritalika Teej (the bright third of Bhadrapada), with some women also keeping the earlier Haryali Teej.",
            "steps": [
                {"step_number": 1, "instruction": "Rise at dawn, bathe, and dress in the festival's red and green; apply mehndi on the hands and dashes of the day's celebration."},
                {"step_number": 2, "instruction": "Observe the day's fast, most faithfully without water until the puja; if kept, the fast remembers Parvati's own in the forest."},
                {"step_number": 3, "instruction": "In the afternoon or evening perform the Gauri puja — image or kalash, flowers, sweets — telling the vrat katha of Parvati's penance and wedding; married women offer for the husband, the unmarried for a good bridegroom."},
                {"step_number": 4, "instruction": "Break the fast after the puja with the offering made sacred, feed family and the poor, and close the day with the swings, songs, and henna of the monsoon festival."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Haritalika Teej\" (the vrat and its keeping); Wikipedia, \"Teej\" (observances and customs)."},
            {"kind": "uncertainty", "text": "Degree of fasting (nirjala vs. fruit-only) and the timing of the puja vary widely by region and family practice."},
        ],
    },
]

LINKS = [
    ("teej", "parvati", "associated_deity"),
    ("teej", "parvati-wins-shiva-through-tapasya", "origin_story"),
    ("teej-vrat", "teej", "ritual_of"),
    ("parvati-wins-shiva-through-tapasya", "parvati", "features_deity"),
    ("parvati-wins-shiva-through-tapasya", "shiva", "features_deity"),
    ("annapurna-feeds-the-world", "parvati", "features_deity"),
    ("annapurna-feeds-the-world", "shiva", "features_deity"),
    ("burning-of-kamadeva-marriage-to-parvati", "parvati", "features_deity"),
    ("parvati-creation-of-ganesha", "parvati", "features_deity"),
    ("maha-shivaratri", "parvati", "associated_deity"),
    ("parvati", "shiva", "associated_deity"),
    ("parvati", "durga", "associated_deity"),
]