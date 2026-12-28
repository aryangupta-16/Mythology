"""Concepts cluster — structured seed data for core Hindu teachings.

Authored specifically to be grounded in the verses and stories that already
exist across the other clusters: each concept's description is written against
the actual Gita/Shvetashvatara verse translations already seeded, and the
``exemplifies``/``teaches`` links below wire verses and stories to the concepts
they demonstrate.

Conventions (same as the other cluster files):

* ``notes`` — editorial reference only; never persisted.
* ``text``/``parent``/``source_text`` values are **slugs** resolved by
  run_seed.py against the union of all cluster files.
"""

RECORDS = [
    # ---- Concepts --------------------------------------------------------
    {
        "slug": "dharma",
        "node_type": "concept",
        "title": "Dharma",
        "subtitle": "Righteous duty and cosmic order",
        "summary": "The moral and cosmic order that sustains the world, and the code of right action a person is called to uphold according to their role and circumstance.",
        "detail": {
            "description": "Dharma (from dhr-, \"to uphold, sustain\") names both the cosmic order that keeps the universe functioning and the pattern of right conduct that keeps a person in harmony with it. It is not a single fixed law but a duty that varies with role, stage of life, and circumstance — what is dharmic for a warrior in battle (to fight and protect) differs from what is dharmic for a renunciate (to withdraw and meditate). The Bhagavad Gita opens its teaching with a crisis of dharma: Arjuna, facing kinsmen on the battlefield, is overcome and asks how he can kill his own family; Krishna's entire response — delivered to restore him to his duty (svadharma) — becomes the text's central teaching. The Gita grounds the very idea of divine action in the restoration of dharma when it announces the avatar doctrine: \"Whensoever piety languishes, and impiety is in the ascendant, I create myself... for the protection of the good, for the destruction of evil-doers, and the establishment of piety\" (Gita 4.7-8). In the Ramayana, Rama is upheld as the embodiment of dharma — Maryada Purushottama, the ideal upholder of duty, who accepts exile without protest rather than let his father's word be broken. Dharma is thus both the order that the good work to protect and the standard by which divine and human action is judged.",
        },
    },
    {
        "slug": "karma",
        "node_type": "concept",
        "title": "Karma",
        "subtitle": "Action and its consequences",
        "summary": "The universal law that action produces results, and — at the Gita's core — the teaching that action done without attachment to its fruits frees rather than binds.",
        "detail": {
            "description": "Karma means \"action\" (from kr-, \"to do\"). In Hindu teaching it is the universal law that actions produce their results and that the accumulated fruit of action shapes one's circumstances across lifetimes. But the Gita's distinctive contribution is to distinguish between the action itself and the attachment behind it. Krishna's core instruction to Arjuna is: \"Your right is to work only, but never to the fruit thereof... Be not instrumental in causing any fruit of action\" (Gita 2.47). The problem with ordinary action is not that it happens but that it is performed with craving — a clinging to results that keeps the actor bound to the cycle of rebirth. Liberation (moksha) requires not the abandonment of action but the renunciation of attachment to its fruits. The Gita thereby redefines karma yoga: the path of work performed as selfless offering, doing one's duty \"without any concern for any fruit,\" which frees the doer from bondage even while fully engaged in the world. The traditional story of Ganesha writing the Mahabharata as Vyasa's tireless scribe — never pausing, using his own broken tusk as his pen — is the same discipline told as narrative: wholehearted service to the appointed task, performed for its own sake.",
        },
    },
    {
        "slug": "bhakti",
        "node_type": "concept",
        "title": "Bhakti",
        "subtitle": "Devotion and loving surrender",
        "summary": "The path of loving, personal surrender to God — the Gita's culminating teaching, and the devotional current that animates worship of Krishna, Ganesha, and the Goddess.",
        "detail": {
            "description": "Bhakti is devotion — from bhaj-, \"to share, to worship\" — the path of loving surrender to God rather than of intellectual knowledge alone. While dharma keeps a person right and karma yoga purifies action, bhakti gives the heart. The Bhagavad Gita's culminating teaching is bhakti's classic statement: \"On me place your mind, become my devotee, sacrifice to me, reverence me, you will certainly come to me... Forsaking all duties, come to me as your sole refuge\" (Gita 18.65-66), and its promise is that God responds to the devotee's love in kind — \"I declare to you truly, you are dear to me.\" The Gita presents this devotional surrender not as a replacement for the other paths but as their completion: the final instruction offered to Arjuna after chapters of dharma and karma. Outside the Gita, bhakti is the devotional current that animates much of Hindu worship — the faith of the Gopis' circle celebrated in the story of Govardhana Hill, where Krishna tells the cowherds to leave off elaborate offerings to Indra and trust in the simple worship of their own land, then shelters them by lifting the mountain itself. It runs through the votive devotion to Ganesha offered at the start of undertakings and the hymn-singing surrender of festivals such as Navratri. In its essential outline bhakti holds that the gap between the devotee and God is crossed by love: the seeker calls, and God in grace turns toward the seeker.",
        },
    },
    {
        "slug": "moksha",
        "node_type": "concept",
        "title": "Moksha",
        "subtitle": "Liberation from the cycle of rebirth",
        "summary": "Freedom from samsara — the ultimate goal of the spiritual life, attained through knowledge of the Self and surrender to God.",
        "detail": {
            "description": "Moksha is liberation — release from samsara, the wheel of birth, death, and rebirth, and in Hindu thought the ultimate aim of the spiritual life. The Gita frames it as release from the bondage of attachment: the person who acts without clinging to results, who controls the senses, who rests in the deathless Self, is freed from the womb of the world — no longer reborn, no longer bound by the fruit of past action. The deeper Vedic precedent appears in the Shvetashvatara Upanishad's statement about Shiva-Brahman: \"He who knows Siva, the blessed one hidden in all beings... is freed from all fetters.\" The two texts work as a matched pair — the Upanishad locating liberation in knowledge of the One hidden within all beings, the Gita in devotion and selfless action. What both share is the core conviction of the moksha doctrine: the fetters that bind us are the desires and misidentifications of the separate self, and freedom consists in realizing — through wisdom, right action, or devotion — the ground of being in which every individual self participates.",
        },
    },
    {
        "slug": "samsara",
        "node_type": "concept",
        "title": "Samsara",
        "subtitle": "The cycle of birth, death, and rebirth",
        "summary": "The wheel of becoming entered through desire and action, and exited through knowledge and liberation.",
        "detail": {
            "description": "Samsara is the wheel of becoming — the cycle of birth, death, and rebirth (punarbhava) in which every being, driven by desire and action, passes from life to life. Its logic follows from the law of karma: as long as action is performed with craving for results, the doer accumulates consequences that ripen and draw the being into a further birth in which to experience them. Samsara is thus not a place so much as a pattern — the self's repeated involvement in the world, born of the desire that binds it. The Gita describes the mechanics precisely in a single cascade: brooding on sense objects breeds attachment, attachment breeds desire, desire breeds anger, and anger breeds ruin — \"from anger comes delusion; from delusion loss of memory; from loss of memory loss of discrimination; and from loss of discrimination he perishes\" (Gita 2.62-63). This chain keeps the ordinary person turning within the world. Liberation (moksha) is exit from the cycle, and the whole of the Gita's teaching is, in outline, instruction in how to stop the engine — by disconnecting action from craving, knowledge from delusion, and the heart from bondage through devotion.",
        },
    },
    {
        "slug": "atman",
        "node_type": "concept",
        "title": "Atman",
        "subtitle": "The deathless Self within all beings",
        "summary": "The innermost, unchanging consciousness within every being — realizing it is knowledge in the Gita and liberation in the Upanishads.",
        "detail": {
            "description": "Atman is the Self — the innermost conscious principle within every being, the knower who is never the object known. The Gita's most essential teaching about it comes in Krishna's response to Arjuna's horror at killing his kin (Gita 2.20): \"He who thinks this to be a destroyer and he who thinks this to be destroyed, both of them are ignorant. This neither destroys nor is destroyed... it is never born... it never dies.\" The body passes but the Self does not, and to know this is to be released from the ordinary fear of death. The Shvetashvatara Upanishad extends the same insight to the universal: Shiva-Brahman, the blissful one, is \"hidden in all beings\" \"like the subtile film that rises from out the clarified butter\" — immanent in everything yet exhausted by nothing. The atman doctrine thereby carries two aspects: each being possesses the deathless Self, and all Selves rest on the same single ground. Misidentifying the Self with body, mind, and personality is the illusion called maya that keeps a being bound in samsara; knowing the Self is liberation.",
        },
    },
    {
        "slug": "maya",
        "node_type": "concept",
        "title": "Maya",
        "subtitle": "Illusion and the veil over the Self",
        "summary": "The mistaken identification of the changeless Self with the changing body and world, which binds beings to samsara.",
        "detail": {
            "description": "Maya denotes the cosmic power of illusion and, more practically, the fundamental misidentification by which a being mistakes the impermanent for the permanent and the self for the world. It is the veil over the mind that makes a person mistake the body, senses, and ego for the true Self, and mistake the flow of sense experience for reality. The Gita names the mechanism without needing the word: beings are led astray by the chain of desire — \"When a man broods over the objects of sense, attachment to them springs up; from attachment desire springs up; from desire anger springs up; from anger comes delusion; from delusion loss of memory; from loss of memory loss of discrimination; and from loss of discrimination he perishes\" (Gita 2.62-63). Maya is precisely this progression operating at scale: the world of sense contact and craving built up into a veil that hides the deathless Self. Dispelling maya is the task of all the spiritual paths, and in the Gita it is done by yoking the senses through discipline, engaging the world without attachment, and finally surrendering the whole self to God in bhakti — each dissolving the illusion from a different side. The Goddess herself is named in this tradition as Yogamaya, the power of illusion through whom the divine works, as when Durga takes the infant Krishna's place to conceal him from Kamsa.",
        },
    },
]

# Link labels: verses "exemplify" the concepts they teach; stories "teach"
# them as narrative. Slugs here resolve against the union of all clusters.
LINKS = [
    # ---- Verses that exemplify concepts ----------------------------------
    ("gita-2-20", "atman", "exemplifies"),
    ("gita-2-20", "moksha", "exemplifies"),
    ("gita-2-47", "karma", "exemplifies"),
    ("gita-2-47", "dharma", "exemplifies"),
    ("gita-2-62-63", "maya", "exemplifies"),
    ("gita-2-62-63", "samsara", "exemplifies"),
    ("gita-4-7-8", "dharma", "exemplifies"),
    ("gita-18-65-66", "bhakti", "exemplifies"),
    ("gita-18-65-66", "moksha", "exemplifies"),
    ("shvetashvatara-upanishad-4-14-16", "atman", "exemplifies"),
    ("shvetashvatara-upanishad-4-14-16", "moksha", "exemplifies"),
    # ---- Stories that teach concepts -------------------------------------
    ("teaching-of-the-bhagavad-gita", "dharma", "teaches"),
    ("teaching-of-the-bhagavad-gita", "karma", "teaches"),
    ("teaching-of-the-bhagavad-gita", "bhakti", "teaches"),
    ("teaching-of-the-bhagavad-gita", "atman", "teaches"),
    ("teaching-of-the-bhagavad-gita", "moksha", "teaches"),
    ("govardhana-hill", "bhakti", "teaches"),
    ("broken-tusk-mahabharata", "karma", "teaches"),
]