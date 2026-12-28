"""Lakshmi cluster — structured seed data.

Conventions used by app/seed/run_seed.py (same as the other cluster files):

* ``notes`` — editorial reference only; never persisted into user content.
* ``text``, ``parent``, ``source_text`` values are **slugs** resolved against
  the union of all cluster files.
"""

RECORDS = [
    # ---- Texts referenced by this cluster -------------------------------
    {
        "slug": "shri-sukta",
        "node_type": "text",
        "title": "Shri Sukta",
        "summary": "The Vedic hymn to Shri, goddess of glory and fortune, the earliest liturgical source of the goddess later honoured as Lakshmi.",
        "detail": {
            "text_type": "other",
            "description": "The Shri Sukta is a hymn appended in the khila (supplementary) layer of the Rigveda, addressed to Shri — glory, splendour, and fortune — a goddess described as golden-hued, lotus-born, and garlanded, wreathed in lotuses, bedecked with gold and silver. The hymn is the liturgical root of the later goddess Lakshmi: Shri becomes her synonym, and the hymn's imagery of the lotus, the golden hue, and prosperity-fresh from the waters (born of the ocean of milk in the churning narrative) carries directly into her Puranic iconography. It is recited at the beginning of most rituals in Vaishnava and Shakta worship alike, and the Devī-Māhātmya tradition holds the goddesses of fortune and wisdom (Shri and Sarasvati) as its presiding forms.",
        },
    },
    # ---- Deity ------------------------------------------------------------
    {
        "slug": "lakshmi",
        "node_type": "deity",
        "title": "Lakshmi",
        "subtitle": "Shri, goddess of prosperity; consort of Vishnu",
        "summary": "Lakshmi is the goddess of wealth, beauty, and good fortune, the consort of Vishnu, and the object of the pan-Hindu worship that makes Diwali her festival.",
        "detail": {
            "description": "Lakshmi is one of the most widely worshipped goddesses in Hinduism, the embodiment of wealth, beauty, and auspiciousness (Shri), and the eternal consort of Vishnu, with whom she shares the heaven Vaikuntha and whose every avatar she accompanies — as Sita at Rama's side, Rukmini at Krishna's. Her Vedic roots lie in the Shri of the Rigvedic khila hymn the Shri Sukta, a goddess of golden splendour and lotus-born fortune; in the Puranas she appears in her best-known story, emerging full-grown from the churning of the cosmic ocean, seated on a lotus, one of the fourteen treasures yielded by the Samudra Manthan, and choosing Vishnu as her lord. She is the goddess of kingship's splendour (Rajya-Lakshmi), of wealth (Dhana-Lakshmi), of the harvest, and of victory; her worship ensures prosperity, and her departure spells ruin — which is why, on the night of her yearly visit (Diwali), householders whitewash, light, and open their doors to invite her in. Her association with the churning yields the ocean's gift of wealth; the owl she rides is the emblem of vigilance (and, traditionally, of the care that guards the treasure).",
            "domain": "Wealth, prosperity, fortune, beauty, and auspiciousness (Shri); the sustaining shakti of Vishnu and the mediatrix of his grace; in Vaishnavism the fit, consort, and measure of the divine.",
            "aliases": [
                "Shri", "Mahalakshmi", "Padma", "Kamala", "Padmavati",
                "Haripriya", "Hirañyavarnā", "Gaja-Lakshmi", "Lokamata",
            ],
            "primary_mantra": "Om Shri Mahalakshmyai Namah (\"Om, salutation to Mahalakshmi\"); the Shri Bija \"Shreem\" and the eight-syllable mantra \"Om Hrim Shrim Lakshmibhyo Namah\" are also widely chanted.",
            "family": "Consort of Vishnu, whom she chose at the churning of the ocean, and his companion in every avatar — Sita beside Rama, Rukmini beside Krishna; born without parents from the milk ocean among the fourteen treasures, and counted the sister of the moon-god, Chandra, in the churning lore. Her mount is the owl (Uluka) and her attendants are the two white elephants (Gaja-Lakshmi) that bathe her in lotus-water.",
            "iconography": "A serene golden goddess seated or standing on a fully open lotus, holding a lotus in one hand while the other pours forth gold coins, garlanded in gold and silver; two white elephants flank her, lifting lotuses to pour water over her head (the Gaja-Lakshmi form), and her owl perches beside or beneath her.",
            "forms": "Worshipped as the eight Ashta-Lakshmi (eight forms — wealth, victory, learning, progeny, courage, prosperity, the primeval, and the giver of grain), as Gaja-Lakshmi the elephant-bathed, as Mahalakshmi the supreme, and as the identifying goddess of the chief Vaishnava temples; her avatars as Sita and Rukmini are yet other celebrated forms.",
            "temples": "Notable temples include: the Mahalakshmi temple at Kolhapur (Maharashtra), the Padmavati temple at Tiruchanur near Tirumala, the Lakshmi shrine of the Sri Ranganathaswamy temple at Srirangam, the Mahalakshmi temple at Mumbai, and Lakshmi worship in nearly every Vishnu temple as his consort.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Lakshmi\" (iconography, Ashta-Lakshmi, Descent from the Vaikuntha, and myths sections); Wikipedia, \"Shri Sukta\"; Wikipedia, \"Lakshmi Puja\" and related Diwali pages."},
            {"kind": "uncertainty", "text": "The number and names of the eight Ashta-Lakshmi differ across texts and regions; several lists (eleven or nine) circulate. The identification of Lakshmi with the Shri Sukta's Shri is scholarly consensus on a development, not a single doctrine."},
        ],
    },
    # ---- Stories ----------------------------------------------------------
    {
        "slug": "lakshmi-birth-from-the-churning-ocean",
        "node_type": "story",
        "title": "Lakshmi Rises From the Churning of the Ocean",
        "summary": "When gods and demons churn the ocean for immortality, the treasure Lakshmi arises seated on a lotus and chooses Vishnu as her lord.",
        "detail": {
            "source_text": None,
            "body": "At the dawn of the present age, the gods, worn out and aging, sought the nectar of immortality hidden in the ocean of milk. With Vishnu's counsel they churned the sea with the mountain Mandara as the spindle and the serpent Vasuki as the rope, gods and demons pulling in turn for a thousand years. First there emerged a terrible poison, Halahala, which Shiva drank to save creation, staining his throat blue. Treasures followed one after another — the wish-granting cow, the tree of paradise, the moon, the conch, the bow, and at last, dressed in gold and seated on a full-blown lotus, the goddess Lakshmi herself. The sages sang her praises; the rivers bathed her; the elephants of the directions poured water over her with jars of gold. Seeing the gods and demons alike hesitate, unsure which of them she would favour, Lakshmi moved in grace around the assembled deities, laid a garland at the feet of Vishnu, and took her place at his side as his eternal consort. Her emergence is commemorated at Diwali, whose Lakshmi puja invokes her as the treasure risen from the deep.",
        },
        "notes": [
            {"kind": "source", "text": "Samudra Manthan as told in the Bhagavata Purana and Vishnu Purana; Wikipedia, \"Samudra Manthan\" and \"Lakshmi\" (emergence section)."},
            {"kind": "uncertainty", "text": "Ordering of the treasures and assorted details differ across Puranas; the year-day of Lakshmi's emergence is the common identification of Kartika Amavasya (Diwali night), widely echoed in festival lore."},
        ],
    },
    {
        "slug": "lakshmi-visits-the-households-on-diwali-night",
        "node_type": "story",
        "title": "Lakshmi's Night Visit: The Diwali Legend",
        "summary": "On the night of Kartika Amavasya, Lakshmi walks the earth and enters the household that is clean, lit, and wakeful.",
        "detail": {
            "source_text": None,
            "body": "On the new-moon night of the month Kartika, the night Hindus call Diwali, Lakshmi is said to leave her lotus in the ocean and wander the earth, visiting homes to bestow or withhold prosperity through the coming year. Where the house is swept, freshly whitewashed, and strung with lamps and rangoli; where the doors stand open and the bean-currier lights diyas at the inner shrine; where the family is awake and devout, there she enters and blesses the threshold with gold, grain, and sons. Where the house is dark, cluttered, or shameless with vain or wasteful talk, there she passes the gate, and the goddess of the unveiled night leaves Alakshmi (her shadow, inauspiciousness) in her place. So the festival's real work is the clean-up: the whitewash, the oil lamps at the windowsills, the coins and sweets laid for the goddess, and the family's vigil through the darkest night welcoming fortune in.",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Lakshmi Puja\" (\"houses are cleaned...\" and the associated legend); Wikipedia, \"Diwali\" (Lakshmi worship section)."},
            {"kind": "uncertainty", "text": "The contrast with Alakshmi is told with fuller narrative force in the Samudra Manthan cycles and Bhavishya Purana-era kathas; the Diwali night-visit legend itself is universally attached to the festival in western and northern India."},
        ],
    },
    # ---- Festivals --------------------------------------------------------
    {
        "slug": "deepavali",
        "node_type": "festival",
        "title": "Deepavali (Diwali), the Festival of Lights",
        "summary": "India's grand festival of lights on the Kartika new moon, when lamps are lit, homes cleaned, and Lakshmi worshipped for the prosperity of the year ahead.",
        "detail": {
            "significance": "The festival of returning light and renewed fortune: the night of Kartika Amavasya sacralized as the day Lakshmi emerged from the churning ocean and the night she visits prosperous homes. In northern tradition the same festival marks Rama's return to Ayodhya after fourteen years of exile, celebrated with rows of lit lamps; in Bengal the same night is Kali Puja. Central to all is the lamp: row upon uncounted row of oil lamps (diyas) at thresholds, windows, and shrines inviting the goddess in.",
            "calendar_rule": "Kartika Amavasya — the new-moon night of the Hindu month Kartika (October-November), as the main day of the multi-day Deepavali/Tihar complex.",
            "region": "Pan-Indian and Nepal (Tihar); especially prominent in western and northern India (Lakshmi puja), Bengal (Kali Puja), and the Tamil-Karnataka belt (Naraka Chaturdashi and Lakshmi puja).",
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Diwali\" and \"Lakshmi Puja\"; Wikipedia, \"Kali Puja\"; Wikipedia, \"Vijayadashami\" (which pairs with Deepavali in the Rama return cycle)."},
            {"kind": "uncertainty", "text": "Attribution of the festival differs regionally: Lakshmi's churning-emergence (west/north), Rama's coronation return (north), Kali puja (Bengal), and Narakasura's death (south) are all celebrated elements with shared iconography of lamps."},
        ],
    },
    # ---- Practices --------------------------------------------------------
    {
        "slug": "deepavali-lakshmi-puja",
        "node_type": "practice",
        "title": "Deepavali Lakshmi Puja",
        "summary": "The ceremonial worship of Lakshmi on the new-moon evening of Deepavali, welcoming the goddess into a cleaned, lamp-lit home.",
        "detail": {
            "purpose": "To invite Lakshmi's blessing of wealth, health, and auspiciousness for the year ahead, honouring the night of her emergence from the churning ocean and her promised visit to homes.",
            "frequency": "Annually, on Kartika Amavasya evening (the main night of Deepavali).",
            "steps": [
                {"step_number": 1, "instruction": "Thoroughly clean and decorate the home, whitewashing and drawing rangoli at the threshold; place rows of lit oil lamps at windowsill, doorway, and shrine."},
                {"step_number": 2, "instruction": "In the evening, set up the puja with an image or icon of Lakshmi (often with Ganesha beside her), a kalash (water pot) representing the cosmic ocean, coins, and sweet offerings."},
                {"step_number": 3, "instruction": "Offer incense, flowers, sweets, and the evening's first lamp while reciting the Lakshmi mantra and acknowledging the night's meaning — the goddess's emergence and her wakeful visit."},
                {"step_number": 4, "instruction": "Keep the home lit and the doors open late, share prasad and sweets among family and neighbours, and before retiring extinguish the lamps in honour of the darkened night."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Lakshmi Puja\" (ritual and the welcoming legend); Wikipedia, \"Diwali\" (Lakshmi puja section)."},
        ],
    },
    {
        "slug": "varalakshmi-vratam",
        "node_type": "practice",
        "title": "Varalakshmi Vratam",
        "summary": "A fast-and-worship of Lakshmi as Varalakshmi (boon-granting Lakshmi) kept by married women on the Friday before Shravana Purnima for the family's and the husband's welfare.",
        "detail": {
            "purpose": "To invoke Varalakshmi's boons of progeny, wealth, and the husband's long life — one of the most popular women's vratas of southern India.",
            "frequency": "Annually on the Friday that falls inder bet let the full moon of Shravana (July-August).",
            "steps": [
                {"step_number": 1, "instruction": "Purify the puja room and arrange a kalash or image of Lakshmi decorated with a face cloth and bangles."},
                {"step_number": 2, "instruction": "Offer new clothes, sweets, fruits, and the traditional kadubuu/paramannam dishes, reciting the vratam katha."},
                {"step_number": 3, "instruction": "Make the offering with the prayer placed on the husband's and family's long life; conclude with aarti and gift exchange among women attendees."},
            ],
        },
        "notes": [
            {"kind": "source", "text": "Wikipedia, \"Varalakshmi Vratam\" (date, purpose, and ritual); Wikipedia, \"Lakshmi Puja\" (lists it as a related observance)."},
        ],
    },
]

LINKS = [
    ("deepavali", "lakshmi", "associated_deity"),
    ("deepavali", "rama", "associated_deity"),
    ("deepavali", "return-to-ayodhya-sita-trial-and-final-exile", "origin_story"),
    ("deepavali", "lakshmi-birth-from-the-churning-ocean", "origin_story"),
    ("deepavali-lakshmi-puja", "deepavali", "ritual_of"),
    ("lakshmi-birth-from-the-churning-ocean", "lakshmi", "features_deity"),
    ("lakshmi-visits-the-households-on-diwali-night", "lakshmi", "features_deity"),
    ("churning-of-the-ocean", "lakshmi", "features_deity"),
    ("varalakshmi-vratam", "lakshmi", "ritual_of"),
    ("lakshmi", "vishnu", "associated_deity"),
    ("deepavali", "ganesha", "associated_deity"),
]