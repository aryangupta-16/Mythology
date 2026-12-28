"""Temples and sacred sites cluster — structured seed data (Phase 5).

Every site here corresponds to one named entry in the nine deities' ``temples``
vignettes (the same prose the app parses into "Sacred sites" rich cards). Each
record's ``slug`` is the canonical destination for that entry: it matches
``lib/sacredSites.templeSlug`` on the app, which folds spelling variants
("Jagannath at Puri" vs "Jagannath Temple", for example) onto the same node so
a gallery card deep-links to exactly one page.

Conventions match the other cluster files: ``slug`` values are unique across
clusters, ``detail`` holds the type-specific fields, and ``LINKS`` are
``(source_slug, target_slug, relation_label)`` triples — here ``dedicated_to``
from a temple to the deity(deities) honoured there.
"""

TEMPLE_SLUG_ORDER = [
    # Durga's vignette
    "vaishno-devi",
    "ambaji",
    "kalighat",
    "kamakhya",
    "chamunda-devi-temple-kangra",
    "kanaka-durga-temple",
    "mahalakshmi-temple-kolhapur",
    "mumba-devi",
    # Ganesha's vignette
    "shri-siddhivinayak-temple",
    "chintaman-ganesh",
    "dagdusheth-halwai-ganpati",
    "kasba-ganapati",
    "sri-kanipakam",
    "eight-ashtavinayaka-temples-of-maharashtra",
    # Hanuman's vignette
    "sankat-mochan-hanuman-temple-of-varanasi",
    "hanuman-temple-at-connaught-place-in-delhi",
    "mehandipur-balaji",
    "salasar-balaji-in-rajasthan",
    "anjaneri-hill-near-nashik",
    # Krishna's vignette
    "dwarkadhish-temple",
    "krishna-janmabhoomi",
    "banke-bihari",
    "krishna-balaram-mandir",
    "jagannath-temple",
    "sri-krishna-matha",
    "guruvayur-temple",
    "shrinathji",
    # Lakshmi's vignette
    "padmavati-temple-tiruchanur",
    "lakshmi-shrine-srirangam",
    "mahalakshmi-temple-mumbai",
    # Parvati's vignette
    "gauri-shankar-temple-at-delhi",
    "mangalagauri-temple-gaya",
    "shrines-along-the-himalayan-valleys",
    "annapurna-temple-varanasi",
    # Rama's vignette
    "ram-mandir-ayodhya",
    "ramanathaswamy",
    "bhadrachalam-sita-ramachandraswamy",
    "kalaram-mandir",
    # Shiva's vignette
    "kashi-vishwanath",
    "somnath",
    "mahakaleshwar",
    "kedarnath",
    "brihadeeswarar",
    "nataraja-temple-chidambaram",
    "amarnath",
    # Vishnu's vignette
    "venkateswara-temple-tirumala",
    "ranganathaswamy-temple-srirangam",
    "padmanabhaswamy-at-thiruvananthapuram",
    "badrinath",
    "vithoba-temple-at-pandharpur",
]

RECORDS = [
    # ---- Durga's vignette ---------------------------------------------------
    {
        "slug": "vaishno-devi",
        "node_type": "temple",
        "title": "Vaishno Devi (Katra)",
        "summary": "A major Shakti pilgrimage shrine in the Trikuta hills, reached on foot from Katra, Jammu.",
        "detail": {
            "location": "Katra, Jammu",
            "temple_type": "Shakti Peetha pilgrimage",
            "description": "The shrine of the goddess Vaishno Devi, a form of Shakti associated with Mahalakshmi, Mahakali, and Mahasaraswati, sits high in the Trikuta hills of Jammu and Kashmir and is among the most-visited pilgrimage destinations of northern India. Devotees traditionally walk the ascent from Katra.",
        },
    },
    {
        "slug": "ambaji",
        "node_type": "temple",
        "title": "Ambaji Temple",
        "summary": "A Shakti Peetha in Gujarat, among the foremost shrines of the goddess in western India.",
        "detail": {
            "location": "Gujarat",
            "temple_type": "Shakti Peetha",
            "description": "Ambaji, in the Banaskantha district of Gujarat, is one of the most revered Shakti Peethas: the shrine of goddess Amba, (held by tradition to mark the fall of the divine heart), and the focus of the annual Navratri fair.",
        },
    },
    {
        "slug": "kalighat",
        "node_type": "temple",
        "title": "Kalighat Temple (Kolkata)",
        "summary": "The temple of Kali from which Kolkata takes its name, and a major Shakti Peetha of eastern India.",
        "detail": {
            "location": "Kolkata",
            "temple_type": "Shakti Peetha",
            "description": "The Kalighat Temple is dedicated to the goddess Kali and is widely held to be the shrine after which the city of Kolkata is named. It is one of the traditional 51 Shakti Peethas and an endlessly busy centre of Kali devotion.",
        },
    },
    {
        "slug": "kamakhya",
        "node_type": "temple",
        "title": "Kamakhya Temple (Guwahati)",
        "summary": "A major Shakti Peetha on the Nilachal hill of Guwahati, Assam, and a historic centre of goddess worship.",
        "detail": {
            "location": "Assam",
            "temple_type": "Shakti Peetha",
            "description": "Kamakhya, crowning the Nilachal hill above Guwahati, is a principal Shakti Peetha of the goddess Kamakhya and a historic centre of Tantric worship in Assam, celebrated for the Ambubachi festival.",
        },
    },
    {
        "slug": "chamunda-devi-temple-kangra",
        "node_type": "temple",
        "title": "Chamunda Devi Temple (Kangra)",
        "summary": "A temple of Chamunda, a fierce form of the goddess, on a hill spur above the Kangra valley.",
        "detail": {
            "location": "Kangra, Himachal Pradesh",
            "temple_type": "Shakti shrine",
            "description": "The Chamunda Devi temple near Kangra in Himachal Pradesh is dedicated to Chamunda, the wrathful aspect of Durga/Kali who defeated the demon generals Chanda and Munda. It stands on a hill spur where a stone protrudes as an ovoid the goddess is believed to embody.",
        },
    },
    {
        "slug": "kanaka-durga-temple",
        "node_type": "temple",
        "title": "Kanaka Durga Temple (Vijayawada)",
        "summary": "A major Durga temple on Indrakeeladri hill in Vijayawada, Andhra Pradesh, a key Shakti shrine of the south.",
        "detail": {
            "location": "Vijayawada",
            "temple_type": "Shakti shrine",
            "description": "The Kanaka Durga temple crowns Indrakeeladri hill in Vijayawada, Andhra Pradesh, honouring Kanaka Durga, the golden goddess in her aspects of Lakshmi, Saraswati, and Kali. It is among the principal Durga shrines of South India, most crowded during Navratri.",
        },
    },
    {
        "slug": "mahalakshmi-temple-kolhapur",
        "node_type": "temple",
        "title": "Mahalakshmi Temple (Kolhapur)",
        "summary": "The principal Mahalakshmi shrine of Kolhapur, Maharashtra, a traditional Shakti Peetha and one of India's principal goddess temples.",
        "detail": {
            "location": "Kolhapur, Maharashtra",
            "temple_type": "Shakti Peetha",
            "description": "The Mahalakshmi Temple of Kolhapur is dedicated to Mahalakshmi, the goddess of auspiciousness and plenty, and is counted among the traditional Shakti Peethas. It stands at the heart of the city after which the goddess is called Ambabai to her devotees.",
        },
    },
    {
        "slug": "mumba-devi",
        "node_type": "temple",
        "title": "Mumba Devi Temple (Mumbai)",
        "summary": "The temple of Mumba, the city's founding goddess, from whose name Mumbai is said to derive.",
        "detail": {
            "location": "Mumbai",
            "temple_type": "Shakti shrine",
            "description": "The Mumba Devi Temple, deep in old Mumbai, honours Mumba, the patron goddess of the Koli fishing community from whom the city of Mumbai is said to take its name (Mumbai derives from 'Mumba-ai', 'Mother Mumba'). It is one of the most prayed-to shrines of the city.",
        },
    },
    # ---- Ganesha's vignette ------------------------------------------------
    {
        "slug": "shri-siddhivinayak-temple",
        "node_type": "temple",
        "title": "Shri Siddhivinayak Temple (Prabhadevi)",
        "summary": "Mumbai's most-visited Ganesha temple, in Prabhadevi, thronged daily by devotees seeking the remover of obstacles.",
        "detail": {
            "location": "Prabhadevi, Mumbai",
            "temple_type": "Ganapati shrine",
            "description": "The Shri Siddhivinayak temple in Prabhadevi, Mumbai, is one of the most-visited Ganesha temples in India, a black-stoned image of Siddhivinayak — 'Vinayaka who grants success' — worshipped around the clock by a steady stream of petitioners.",
        },
    },
    {
        "slug": "chintaman-ganesh",
        "node_type": "temple",
        "title": "Chintaman Ganesh Temple (Ujjain)",
        "summary": "An ancient Ganesha temple of Ujjain, where Chintaman removes the cares and anxieties of devotees.",
        "detail": {
            "location": "Ujjain",
            "temple_type": "Ganapati shrine",
            "description": "The Chintaman Ganesh temple of Ujjain is among the oldest Ganesha shrines of the city, dedicated to Chintaman, the god who takes away chinta (worry). Tradition holds the marble image here to be of great antiquity.",
        },
    },
    {
        "slug": "dagdusheth-halwai-ganpati",
        "node_type": "temple",
        "title": "Dagdusheth Halwai Ganpati Temple (Pune)",
        "summary": "A Pune Ganesha temple founded by the confectioner Dagdusheth, known for its daily crowds and modak offerings.",
        "detail": {
            "location": "Pune",
            "temple_type": "Ganapati shrine",
            "description": "The Dagdusheth Halwai Ganpati temple in Pune was founded by the halwai (confectioner) Dagdusheth Gadve in the late 19th century in gratitude for his recovered prosperity, and has grown into one of Pune's most frequented Ganapati shrines. Its idol stands in the heart of the old city.",
        },
    },
    {
        "slug": "kasba-ganapati",
        "node_type": "temple",
        "title": "Kasba Ganapati (Pune)",
        "summary": "Pune's presiding-family Ganesha shrine, held to be the house-god (gramadevata) of the city.",
        "detail": {
            "location": "Pune",
            "temple_type": "Ganapati shrine",
            "description": "Kasba Ganapati is regarded as the gramadevata, the presiding village deity, of Pune: the eldest of the city's five Manache Ganapati (the Ganesha shrines ranked in order of precedence). Its silver-turbaned idol is carried out every year for Ganesh Chaturthi.",
        },
    },
    {
        "slug": "sri-kanipakam",
        "node_type": "temple",
        "title": "Sri Kanipakam (Brahmam Gari temple)",
        "summary": "A Vinayaka temple in the Chittoor district of Andhra Pradesh, whose image is believed to have risen from the earth.",
        "detail": {
            "location": "Andhra Pradesh",
            "temple_type": "Ganapati shrine",
            "description": "The Sri Kanipakam Ganesha temple in Chittoor district, Andhra Pradesh, is dedicated to a self-manifest image of Ganesha said to have grown from the earth, fed daily with the waters of the temple tank. Its festival of untying vows draws devotees from across the south.",
        },
    },
    {
        "slug": "eight-ashtavinayaka-temples-of-maharashtra",
        "node_type": "temple",
        "title": "The Eight Ashtavinayaka Shrines of Maharashtra",
        "summary": "The circuit of eight Ganesha temples across Maharashtra that embody the eight self-manifest forms of the god.",
        "detail": {
            "location": "Maharashtra",
            "temple_type": "Ashtavinayaka circuit",
            "description": "The Ashtavinayaka are the eight Swayambhu (self-manifest) Ganesha shrines of Maharashtra — Morgaon, Siddhatek, Pali, Mahad, Theur, Lenyadri, Ozar, and Ranjangaon — each embodying a different form of Ganesha. A devout circuit of all eight is a traditional pilgrimage.",
        },
    },
    # ---- Hanuman's vignette -------------------------------------------------
    {
        "slug": "sankat-mochan-hanuman-temple-of-varanasi",
        "node_type": "temple",
        "title": "Sankat Mochan Hanuman Temple (Varanasi)",
        "summary": "The Varanasi temple of Hanuman traditionally founded by the poet-saint Tulsidas, where devotees go to be delivered from troubles.",
        "detail": {
            "location": "Varanasi",
            "temple_type": "Hanuman shrine",
            "description": "The Sankat Mochan Hanuman temple of Varanasi, 'remover of distress', is attributed in tradition to the 16th-century poet-saint Tulsidas, author of the Ramcharitmanas. The temple hosts a respected classical-music festival and a refuge for monkeys who throng its grounds.",
        },
    },
    {
        "slug": "hanuman-temple-at-connaught-place-in-delhi",
        "node_type": "temple",
        "title": "Hanuman Temple (Connaught Place, Delhi)",
        "summary": "The Hanuman temple at the heart of New Delhi, one of the city's most visited shrines, holding a 108-foot murti.",
        "detail": {
            "location": "Delhi",
            "temple_type": "Hanuman shrine",
            "description": "Rising in the middle of Connaught Place, the Hanuman temple of central Delhi is one of the oldest and busiest shrines of the capital, reputed for the divine presence of Hanuman in its ancient image. A 108-foot murti of Hanuman now stands beside the temple.",
        },
    },
    {
        "slug": "mehandipur-balaji",
        "node_type": "temple",
        "title": "Mehandipur Balaji (Rajasthan)",
        "summary": "A Hanuman temple in Rajasthan, known as a place of exorcism and of vows for relief from affliction.",
        "detail": {
            "location": "Mehandipur, Rajasthan",
            "temple_type": "Hanuman shrine",
            "description": "Mehandipur Balaji in the Dausa district of Rajasthan is famous across northern India for the power of its Hanuman (Balaji) image, especially as a place where the possessed are brought for liberation and where devotees 'unite locks' of pilgrimage vows.",
        },
    },
    {
        "slug": "salasar-balaji-in-rajasthan",
        "node_type": "temple",
        "title": "Salasar Balaji (Rajasthan)",
        "summary": "A major Hanuman temple of Rajasthan, discovered as a dug-up image in a field and now an important pilgrimage centre.",
        "detail": {
            "location": "Salasar, Rajasthan",
            "temple_type": "Hanuman shrine",
            "description": "Salasar Balaji, in the Churu district of Rajasthan, is one of north India's foremost Hanuman pilgrimage sites. Its black-stone idol was, by tradition, found half-buried in a farmer's field, and the town that grew around it thrives on the constant stream of devotees.",
        },
    },
    {
        "slug": "anjaneri-hill-near-nashik",
        "node_type": "temple",
        "title": "Anjaneri Hill (Nashik)",
        "summary": "The hill above Nashik that legend names as the birthplace of Hanuman, born to the apsara Anjana.",
        "detail": {
            "location": "Near Nashik",
            "temple_type": "Birthplace (legendary)",
            "description": "Anjaneri, a hill near Nashik, is held in legend to be the birthplace of Hanuman, whose mother Anjana dwelt there. Pilgrims climb the summit to shrines honouring Hanuman and the five Pandavas who are said to have passed this way.",
        },
    },
    # ---- Krishna's vignette -------------------------------------------------
    {
        "slug": "dwarkadhish-temple",
        "node_type": "temple",
        "title": "Dwarkadhish Temple (Dwarka, Gujarat)",
        "summary": "The Dwarka temple of Krishna as Dwarkadhish, 'Lord of Dwarka', one of the four Char Dham shrines.",
        "detail": {
            "location": "Dwarka, Gujarat",
            "temple_type": "Char Dham",
            "description": "The Dwarkadhish Temple in the coastal town of Dwarka, Gujarat, is dedicated to Krishna as King of Dwarka and is one of the four Char Dham pilgrimages of the west. Its five-storey spire rises above the Gomti creek where Krishna's legendary capital once stood.",
        },
    },
    {
        "slug": "krishna-janmabhoomi",
        "node_type": "temple",
        "title": "Krishna Janmabhoomi (Mathura)",
        "summary": "The temple complex at Mathura that marks the prison cell where Krishna is believed to have been born.",
        "detail": {
            "location": "Mathura",
            "temple_type": "Birthplace (legendary)",
            "description": "Mathura's Krishna Janmabhoomi complex enshrines the site — within the bounds of an ancient prison, by tradition — where Krishna was born to Devaki and Vasudeva. Adjacent stands the Keshav Dev temple, a leading Vaishnava shrine.",
        },
    },
    {
        "slug": "banke-bihari",
        "node_type": "temple",
        "title": "Banke Bihari Temple (Vrindavan)",
        "summary": "The Vrindavan temple of Krishna as Banke Bihari, 'the supremely charming', known for its curtain-drawn darshan.",
        "detail": {
            "location": "Vrindavan",
            "temple_type": "Krishna temple",
            "description": "Banke Bihari — Krishna as the darling of Vrindavan — is worshipped here in a likeness discovered in nearby Nidhivan. The temple draws crowds for a famous darshan style in which the curtain is drawn and redrawn so that the beloved image is never seen uninterrupted.",
        },
    },
    {
        "slug": "krishna-balaram-mandir",
        "node_type": "temple",
        "title": "Krishna Balaram Mandir (Vrindavan)",
        "summary": "The ISKCON temple of Vrindavan housing the deities of Krishna and Balarama in Rama-Jamma-Bhoomi fashion.",
        "detail": {
            "location": "Vrindavan",
            "temple_type": "Krishna temple",
            "description": "Founded in 1975 by the International Society for Krishna Consciousness, the Krishna Balaram Mandir of Vrindavan houses deities of Krishna and Balarama as Iskcon's Vrindavan centre, alongside the samadhi of its founder, and serves thousands of pilgrims and festival-goers.",
        },
    },
    {
        "slug": "jagannath-temple",
        "node_type": "temple",
        "title": "Jagannath Temple (Puri)",
        "summary": "The temple of Jagannath at Puri, Odisha, one of the Char Dham, home of the annual Rath Yatra.",
        "detail": {
            "location": "Puri",
            "temple_type": "Char Dham",
            "description": "The Jagannath Temple of Puri, on the coast of Odisha, enshrines the triad of Jagannath ('Lord of the Universe'), Balabhadra, and Subhadra in richly decorated wooden images. It is one of the four Char Dham and the stage of the annual Rath Yatra chariot festival.",
        },
    },
    {
        "slug": "sri-krishna-matha",
        "node_type": "temple",
        "title": "Sri Krishna Matha (Udupi)",
        "summary": "The Udupi Krishna temple established by Madhvacharya, the seat of the Madhva tradition.",
        "detail": {
            "location": "Udupi, Karnataka",
            "temple_type": "Krishna temple",
            "description": "Sri Krishna Matha in Udupi, Karnataka, was established in the 13th century by the philosopher Madhvacharya, who installed the Krishna image and founded the Ashta Mathas to serve it. It is the historic seat of the Madhva (Dvaita) school of Vedanta.",
        },
    },
    {
        "slug": "guruvayur-temple",
        "node_type": "temple",
        "title": "Guruvayur Temple (Kerala)",
        "summary": "Kerala's most-visited Krishna temple, known as 'Bhooloka Vaikunta' — Vaikunta on earth.",
        "detail": {
            "location": "Guruvayur, Kerala",
            "temple_type": "Krishna temple",
            "description": "The Guruvayur temple of Kerala is dedicated to Krishna as the lord whose image, by tradition, was worshipped by Vishnu's own guru at Dwarka before being brought south. Known as 'Bhooloka Vaikunta' (Vaikunta on earth), it is the state's busiest temple.",
        },
    },
    {
        "slug": "shrinathji",
        "node_type": "temple",
        "title": "Shrinathji Temple (Nathdwara)",
        "summary": "The Nathdwara temple of Shrinathji, the Krishna of Pushtimarg, famed for its rolling wooden eyes.",
        "detail": {
            "location": "Nathdwara, Rajasthan",
            "temple_type": "Krishna temple",
            "description": "The Shrinathji temple of Nathdwara, Rajasthan, enshrines Krishna as Shrinathji ('the Lord of Nathdwara'), the central deity of the Pushtimarg founded by Vallabhacharya. The image's eyes 'roll' as devotees draw curtains in the eight daily darshans.",
        },
    },
    # ---- Lakshmi's vignette -------------------------------------------------
    {
        "slug": "padmavati-temple-tiruchanur",
        "node_type": "temple",
        "title": "Padmavati Temple (Tiruchanur)",
        "summary": "The temple of goddess Padmavati at Tiruchanur near Tirumala, consort of Sri Venkateswara.",
        "detail": {
            "location": "Tiruchanur, near Tirumala",
            "temple_type": "Lakshmi shrine",
            "description": "At the foot of the Tirumala hills in Tiruchanur stands the temple of Padmavati, the goddess who, in the region's tradition, married Sri Venkateswara of Tirumala. The site is celebrated for its annual floral chariot festival and a pond believed to remove adversities.",
        },
    },
    {
        "slug": "lakshmi-shrine-srirangam",
        "node_type": "temple",
        "title": "Lakshmi Shrine (Sri Ranganathaswamy Temple, Srirangam)",
        "summary": "The shrine of the goddess Lakshmi within the vast Ranganathaswamy temple-isle of Srirangam.",
        "detail": {
            "location": "Srirangam, Tamil Nadu",
            "temple_type": "Shrine",
            "description": "Within the vast Sri Ranganathaswamy temple of Srirangam — the largest functioning temple complex in India — the shrine of the goddess Thayar (Lakshmi) sits beside that of the reclining Ranganatha, kept company by its own congregation of devotees through the day.",
        },
    },
    {
        "slug": "mahalakshmi-temple-mumbai",
        "node_type": "temple",
        "title": "Mahalakshmi Temple (Mumbai)",
        "summary": "The Mahalakshmi temple of Mumbai, one of the city's oldest goddess shrines.",
        "detail": {
            "location": "Mumbai",
            "temple_type": "Lakshmi shrine",
            "description": "Standing beside the sea wall in South Mumbai, the Mahalakshmi Temple honours Mahalakshmi, the goddess of wealth and fortune, and is regarded as one of Mumbai's oldest goddess temples. The adjacent Mahalaxmi racecourse takes its name from the shrine.",
        },
    },
    # ---- Parvati's vignette -------------------------------------------------
    {
        "slug": "gauri-shankar-temple-at-delhi",
        "node_type": "temple",
        "title": "Gauri Shankar Temple (Delhi)",
        "summary": "A Delhi temple enshrining the divine couple Shiva and Parvati in a six-foot linga-form image.",
        "detail": {
            "location": "Delhi",
            "temple_type": "Shiva temple",
            "description": "The Gauri Shankar temple of Old Delhi houses a six-foot stone image of the Gauri-Shankar — the divine couple Shiva and Parvati together — and, in the same sanctum, a Shiva linga said to be among the oldest in the city.",
        },
    },
    {
        "slug": "mangalagauri-temple-gaya",
        "node_type": "temple",
        "title": "Mangalagauri Temple (Gaya)",
        "summary": "The temple of Mangalagauri at Gaya, held to be a Shakti Peetha of the goddess Gauri.",
        "detail": {
            "location": "Gaya, Bihar",
            "temple_type": "Shakti Peetha",
            "description": "On the Mangalagauri hill at Gaya, this temple is dedicated to Mangalagauri, an auspicious form of Parvati (Gauri). Sanskrit litterateur tradition counts it among the eighteen Maha Shakti Peethas, and it is thronged in the Navratri days.",
        },
    },
    {
        "slug": "shrines-along-the-himalayan-valleys",
        "node_type": "temple",
        "title": "Shrines of the Himalayan Valleys",
        "summary": "The goddess shrines of the high valleys, where Parvati — 'she of the mountain' — is venerated as the mountain itself.",
        "detail": {
            "location": "Himalayan valleys",
            "temple_type": "Sacred sites",
            "description": "Across the Himalayan valleys of Himachal Pradesh, Uttarakhand, and the high reaches beyond, Parvati is honoured in place after place as 'she of the mountain': at Nanda Devi's home, at the river shrines of the high watersheds, and in village sanctuaries where the peaks themselves are her body.",
        },
    },
    {
        "slug": "annapurna-temple-varanasi",
        "node_type": "temple",
        "title": "Annapurna Temple (Varanasi)",
        "summary": "The Varanasi temple of Annapurna, the goddess Parvati as giver of food, facing Kashi Vishwanath.",
        "detail": {
            "location": "Varanasi",
            "temple_type": "Shakti shrine",
            "description": "Near the Kashi Vishwanath temple in Varanasi, the Annapurna temple is dedicated to Parvati as Annapurna, the goddess who feeds the world. Its best-known feature is a golden image, and the shrine is thronged each morning with a special rice offering.",
        },
    },
    # ---- Rama's vignette ----------------------------------------------------
    {
        "slug": "ram-mandir-ayodhya",
        "node_type": "temple",
        "title": "Ram Mandir (Ayodhya)",
        "summary": "The grand temple at Ram Janmabhoomi, Ayodhya, marking the birthplace of Rama, consecrated in 2024.",
        "detail": {
            "location": "Ayodhya",
            "temple_type": "Ram shrine",
            "description": "The Ram Mandir at Ram Janmabhoomi in Ayodhya, Uttar Pradesh, was consecrated in 2024 on the site tradition identifies as the birthplace of Rama, the hero of the Ramayana. Its pink sandstone towers have already made it one of India's most-visited shrines.",
        },
    },
    {
        "slug": "ramanathaswamy",
        "node_type": "temple",
        "title": "Ramanathaswamy Temple (Rameswaram)",
        "summary": "The Shiva jyotirlinga at Rameswaram, where the Ramayana places Rama's worship of Shiva.",
        "detail": {
            "location": "Rameswaram, Tamil Nadu",
            "temple_type": "Jyotirlinga",
            "description": "Ramanathaswamy, on Rameswaram island, is one of the twelve jyotirlingas and the southernmost of them. The Ramayana places here the worship of Shiva by Rama before he crossed to Lanka, and its corridors of carved pillars are among the longest temple colonnades in India.",
        },
    },
    {
        "slug": "bhadrachalam-sita-ramachandraswamy",
        "node_type": "temple",
        "title": "Bhadrachalam Sita Ramachandraswamy Temple (Telangana)",
        "summary": "The Sita-Rama temple of Bhadrachalam, Telangana, famed for the poet-devotee Ramadasu.",
        "detail": {
            "location": "Bhadrachalam, Telangana",
            "temple_type": "Ram shrine",
            "description": "The Bhadrachalam temple of Telangana enshrines Sita, Rama, and Lakshmana, and is inseparable from the story of Kancharla Gopanna — Bhaktakavi Ramadasu — the 17th-century devotee said to have built the shrine with temple funds and to have sung of Rama awaiting his darshan.",
        },
    },
    {
        "slug": "kalaram-mandir",
        "node_type": "temple",
        "title": "Kalaram Mandir (Nashik)",
        "summary": "A prominent Rama temple of Nashik, known for its black stone idols of Rama, Sita, and Lakshmana.",
        "detail": {
            "location": "Nashik",
            "temple_type": "Ram shrine",
            "description": "The Kalaram temple of Nashik, Maharashtra, takes its name from its kala (black) idols of Rama, Sita, and Lakshmana, carved of black stone. The temple compound, with its dominant black and white Ganesha images, is a landmark of the city's pilgrimage life.",
        },
    },
    # ---- Shiva's vignette ---------------------------------------------------
    {
        "slug": "kashi-vishwanath",
        "node_type": "temple",
        "title": "Kashi Vishwanath Temple (Varanasi)",
        "summary": "The Varanasi jyotirlinga, where Shiva is worshipped as Vishwanath, Lord of the Universe.",
        "detail": {
            "location": "Varanasi",
            "temple_type": "Jyotirlinga",
            "description": "The Kashi Vishwanath temple of Varanasi enshrines one of the twelve jyotirlingas, laying claim to the oldest continuous pilgrimage geography of India. Shiva here is Vishwanath, Lord of the Universe, and the temple's golden spire rises among the lanes of old Kashi.",
        },
    },
    {
        "slug": "somnath",
        "node_type": "temple",
        "title": "Somnath Temple (Gujarat)",
        "summary": "The first of the twelve jyotirlingas, on the Gujarat coast, its history marked by repeated cycles of destruction and rebuilding.",
        "detail": {
            "location": "Gujarat coastline",
            "temple_type": "Jyotirlinga",
            "description": "Somnath, on the Saurashtra coast of Gujarat, is traditionally counted the first of the twelve jyotirlingas, 'Lord of the Moon'. Its recorded history of destruction and rebuilding — across conquests and centuries — made it a symbol of resilience in Indian pilgrimage.",
        },
    },
    {
        "slug": "mahakaleshwar",
        "node_type": "temple",
        "title": "Mahakaleshwar Temple (Ujjain)",
        "summary": "The jyotirlinga of Mahakal at Ujjain, among the oldest cities of India, famous for its dawn Rudra Abhishek ceremony.",
        "detail": {
            "location": "Ujjain",
            "temple_type": "Jyotirlinga",
            "description": "The Mahakaleshwar temple of Ujjain, Madhya Pradesh, is the jyotirlinga of Mahakal — 'the Great Time' or Ultimate Destroyer. Its daily Rudra Abhishek (the dawn bathing of the linga with ash) draws crowds from far beyond the city, and the temple itself is held in special reverence across the region.",
        },
    },
    {
        "slug": "kedarnath",
        "node_type": "temple",
        "title": "Kedarnath Temple (Uttarakhand)",
        "summary": "The Himalayan jyotirlinga at Kedarnath, high in the Garhwal range, and one of the four Himalayan Char Dham shrines.",
        "detail": {
            "location": "Kedarnath, Uttarakhand",
            "temple_type": "Jyotirlinga",
            "description": "Kedarnath, at 3,583 metres in the Garhwal Himalayas, is the highest of the twelve jyotirlingas and one of the four Char Dham of the hills, closed by snow six months of the year. Its grey stone temple is reached by a long mountain pilgrimage on foot.",
        },
    },
    {
        "slug": "brihadeeswarar",
        "node_type": "temple",
        "title": "Brihadeeswarar Temple (Thanjavur)",
        "summary": "The Shiva temple built by Rajaraja Chola I at Thanjavur, a World Heritage monument of Chola architecture.",
        "detail": {
            "location": "Thanjavur, Tamil Nadu",
            "temple_type": "Great temple",
            "description": "The Brihadeeswarar ('the Great Lord') temple of Thanjavur was built in the early 11th century by the Chola king Rajaraja I. Its 66-metre vimana, capped by a single 80-tonne granite capstone, makes it one of the grandest and best-documented temples of India, and a UNESCO World Heritage monument.",
        },
    },
    {
        "slug": "nataraja-temple-chidambaram",
        "node_type": "temple",
        "title": "Nataraja Temple (Chidambaram)",
        "summary": "The hallowed Chidambaram temple where Shiva is worshipped as Nataraja, the cosmic dancer, in the Golden Hall.",
        "detail": {
            "location": "Chidambaram, Tamil Nadu",
            "temple_type": "Shiva temple",
            "description": "Chidambaram's temple of Nataraja — Shiva as the cosmic dancer — enshrines the god in the Chit Sabha, the Golden Hall, and is treasured for its architecture, bronze Nataraja, and the classical meaning the dance carries. Its thousand-pillared hall is a chorus of sculpted dancers.",
        },
    },
    {
        "slug": "amarnath",
        "node_type": "temple",
        "title": "Amarnath Cave (Kashmir)",
        "summary": "The high-altitude Kashmir cave where an ice stalagmite is worshipped as the Shivlinga, reached by one of India's major pilgrimages.",
        "detail": {
            "location": "Kashmir",
            "temple_type": "Sacred site",
            "description": "The Amarnath cave at roughly 3,900 metres in the Kashmir Himalayas holds an ice stalagmite worshipped each summer as the swayambhu (self-manifest) Shivlinga, formed and to be 'seen' in the weeks it reaches full size. The mountain yatra to it is among the largest annual pilgrimages of India.",
        },
    },
    # ---- Vishnu's vignette --------------------------------------------------
    {
        "slug": "venkateswara-temple-tirumala",
        "node_type": "temple",
        "title": "Venkateswara Temple (Tirumala)",
        "summary": "The hilltop shrine of Sri Venkateswara at Tirumala, among the world's most-visited pilgrimage sites.",
        "detail": {
            "location": "Tirumala, Andhra Pradesh",
            "temple_type": "Vaishnava shrine",
            "description": "The Venkateswara temple crowns the Tirumala hills of Andhra Pradesh, drawing millions of pilgrims a year in what is often called the world's busiest pilgrimage traffic. The dark, towering image of Venkateswara, crowned with a golden cupola, is the heart of a vast temple economy of service.",
        },
    },
    {
        "slug": "ranganathaswamy-temple-srirangam",
        "node_type": "temple",
        "title": "Ranganathaswamy Temple (Srirangam)",
        "summary": "The island temple of Vishnu reclining as Ranganatha at Srirangam, Tamil Nadu, encircled by seven prakarams.",
        "detail": {
            "location": "Srirangam, Tamil Nadu",
            "temple_type": "Vaishnava shrine",
            "description": "On the island of Srirangam in the river Cauvery stands the temple of Ranganatha, Vishnu reclining on the serpent — the largest functioning temple complex in India, with seven prakarams (enclosures) and ranked first among the 108 Divya Desams of South Indian Vaishnavism.",
        },
    },
    {
        "slug": "padmanabhaswamy-at-thiruvananthapuram",
        "node_type": "temple",
        "title": "Padmanabhaswamy Temple (Thiruvananthapuram)",
        "summary": "The Thiruvananthapuram temple of Vishnu as Padmanabha, one of South India's largest Vaishnava shrines.",
        "detail": {
            "location": "Thiruvananthapuram, Kerala",
            "temple_type": "Vaishnava shrine",
            "description": "The Padmanabhaswamy temple of Thiruvananthapuram enshrines Padmanabha, Vishnu reclining with the lotus of creation rising from his nave, and gave the city its name. Its gopuram, murals, and famous hidden-vault treasure make it one of the most storied shrines of Kerala.",
        },
    },
    {
        "slug": "badrinath",
        "node_type": "temple",
        "title": "Badrinath Temple (Uttarakhand)",
        "summary": "The high Himalayan temple of Vishnu as Badrinath, one of the four Char Dham, in the Badri-forest region.",
        "detail": {
            "location": "Badrinath, Uttarakhand",
            "temple_type": "Char Dham",
            "description": "The Badrinath temple, at 3,300 metres in the Chamoli district of Uttarakhand, is dedicated to Vishnu as Badrinarayana and is one of the four Char Dham of the Himalayan pilgrimage. Between the Nar and Narayan peaks, it is closed by snow from November to April.",
        },
    },
    {
        "slug": "vithoba-temple-at-pandharpur",
        "node_type": "temple",
        "title": "Vithoba Temple (Pandharpur)",
        "summary": "The Pandharpur shrine of Vithoba, the standing Krishna-Vishnu of the Varkari movement, on the bank of the Bhima.",
        "detail": {
            "location": "Pandharpur, Maharashtra",
            "temple_type": "Vaishnava shrine",
            "description": "The Vithoba temple of Pandharpur, on the banks of the Chandrabhaga, enshrines the standing image of Vithoba — Krishna-Vishnu with hands on hips — that is the focus of the Varkari movement. Twice a year, processions of pilgrims walk to Pandharpur from across Maharashtra.",
        },
    },
]

LINKS = [
    # Durga's sites
    ("vaishno-devi", "durga", "dedicated_to"),
    ("ambaji", "durga", "dedicated_to"),
    ("kalighat", "durga", "dedicated_to"),
    ("kamakhya", "durga", "dedicated_to"),
    ("chamunda-devi-temple-kangra", "durga", "dedicated_to"),
    ("kanaka-durga-temple", "durga", "dedicated_to"),
    ("mahalakshmi-temple-kolhapur", "durga", "dedicated_to"),
    ("mahalakshmi-temple-kolhapur", "lakshmi", "dedicated_to"),
    ("mumba-devi", "durga", "dedicated_to"),
    # Ganesha's sites
    ("shri-siddhivinayak-temple", "ganesha", "dedicated_to"),
    ("chintaman-ganesh", "ganesha", "dedicated_to"),
    ("dagdusheth-halwai-ganpati", "ganesha", "dedicated_to"),
    ("kasba-ganapati", "ganesha", "dedicated_to"),
    ("sri-kanipakam", "ganesha", "dedicated_to"),
    ("eight-ashtavinayaka-temples-of-maharashtra", "ganesha", "dedicated_to"),
    # Hanuman's sites
    ("sankat-mochan-hanuman-temple-of-varanasi", "hanuman", "dedicated_to"),
    ("hanuman-temple-at-connaught-place-in-delhi", "hanuman", "dedicated_to"),
    ("mehandipur-balaji", "hanuman", "dedicated_to"),
    ("salasar-balaji-in-rajasthan", "hanuman", "dedicated_to"),
    ("anjaneri-hill-near-nashik", "hanuman", "dedicated_to"),
    # Krishna's sites
    ("dwarkadhish-temple", "krishna", "dedicated_to"),
    ("dwarkadhish-temple", "vishnu", "dedicated_to"),
    ("krishna-janmabhoomi", "krishna", "dedicated_to"),
    ("banke-bihari", "krishna", "dedicated_to"),
    ("krishna-balaram-mandir", "krishna", "dedicated_to"),
    ("jagannath-temple", "krishna", "dedicated_to"),
    ("jagannath-temple", "vishnu", "dedicated_to"),
    ("sri-krishna-matha", "krishna", "dedicated_to"),
    ("guruvayur-temple", "krishna", "dedicated_to"),
    ("guruvayur-temple", "vishnu", "dedicated_to"),
    ("shrinathji", "krishna", "dedicated_to"),
    # Lakshmi's sites
    ("padmavati-temple-tiruchanur", "lakshmi", "dedicated_to"),
    ("lakshmi-shrine-srirangam", "lakshmi", "dedicated_to"),
    ("mahalakshmi-temple-mumbai", "lakshmi", "dedicated_to"),
    # Parvati's sites
    ("gauri-shankar-temple-at-delhi", "parvati", "dedicated_to"),
    ("mangalagauri-temple-gaya", "parvati", "dedicated_to"),
    ("shrines-along-the-himalayan-valleys", "parvati", "dedicated_to"),
    ("annapurna-temple-varanasi", "parvati", "dedicated_to"),
    # Rama's sites
    ("ram-mandir-ayodhya", "rama", "dedicated_to"),
    ("ramanathaswamy", "rama", "dedicated_to"),
    ("ramanathaswamy", "shiva", "dedicated_to"),
    ("bhadrachalam-sita-ramachandraswamy", "rama", "dedicated_to"),
    ("kalaram-mandir", "rama", "dedicated_to"),
    # Shiva's sites
    ("kashi-vishwanath", "shiva", "dedicated_to"),
    ("somnath", "shiva", "dedicated_to"),
    ("mahakaleshwar", "shiva", "dedicated_to"),
    ("kedarnath", "shiva", "dedicated_to"),
    ("brihadeeswarar", "shiva", "dedicated_to"),
    ("nataraja-temple-chidambaram", "shiva", "dedicated_to"),
    ("amarnath", "shiva", "dedicated_to"),
    # Vishnu's sites
    ("venkateswara-temple-tirumala", "vishnu", "dedicated_to"),
    ("ranganathaswamy-temple-srirangam", "vishnu", "dedicated_to"),
    ("padmanabhaswamy-at-thiruvananthapuram", "vishnu", "dedicated_to"),
    ("badrinath", "vishnu", "dedicated_to"),
    ("vithoba-temple-at-pandharpur", "vishnu", "dedicated_to"),
]