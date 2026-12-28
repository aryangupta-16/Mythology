export type SacredSite = {
  name: string;
  detail?: string;
};

const LEAD_STRIPS: RegExp[] = [
  /^among the most \w+(?:,|:)?\s*/i,
  /^worshipped[^;]+;\s*(?:of her dedicated shrines there are\s+)?/i,
  /^there are\s+/i,
  /^the twelve jyotirlingas\s+—\s+including\s+/i,
];

const NAME_PREFIXES: RegExp[] = [
  /^(?:along with|besides|including|such as|and)\s+(?:the\s+)?/i,
  /^(?:an?|the)\s+/i,
];

/** Inline descriptive clauses such as "the Himalayan valleys WHERE her body lies". */
const RELATIVE_INLINE = /\s+(?:where|which|who|while|when)\s+.+$/i;

const RELATIVE_CLAUSE = /^(?:where|which|who|while|when)\b/i;

const NARRATIVE =
  /\b(?:nearly every|in virtually every|household shrine|as (?:his|her) consort|also sits|consort)\b/i;

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function stripLead(text: string): string {
  let out = text;
  for (const re of LEAD_STRIPS) out = out.replace(re, '');
  return out;
}

function cleanName(raw: string): string {
  let name = raw.replace(/\s+/g, ' ').replace(/[\s.,;:’'"]+$/g, '').trim();
  for (const re of NAME_PREFIXES) name = name.replace(re, '');
  name = name.replace(RELATIVE_INLINE, '').trim();
  return name.replace(/\s+/g, ' ').trim();
}

/** Splits a paren-free run on commas, semicolons, dashes, and " and " clauses. */
function splitRun(run: string): string[] {
  return run
    .split(/[,;—–]/)
    .flatMap((part) => part.split(/\s+\band\b\s+/i))
    .map((part) => part.trim())
    .filter(Boolean);
}

function isDropout(name: string): boolean {
  return RELATIVE_CLAUSE.test(name) || NARRATIVE.test(name);
}

/**
 * Parses the free-form `temples` text on a deity into best-effort sacred-site
 * cards. Every `(detail)` parenthetical is attributed to the preceding temple
 * ("last site of the group"), intro filler ("Among the most celebrated…") is
 * stripped, and blanket narrative clauses ("Lakshmi worship in nearly every
 * Vishnu temple…") are dropped so the cards only carry named places.
 */
export function parseSacredSites(text: string | null | undefined): SacredSite[] {
  if (!text) return [];
  const src = stripLead(normalize(text));
  if (!src) return [];

  const sites: SacredSite[] = [];
  const re = /\(([^()]*)\)/g;
  let match: RegExpExecArray | null;
  let pos = 0;
  while ((match = re.exec(src)) !== null) {
    const run = src.slice(pos, match.index);
    for (const raw of splitRun(run)) {
      const name = cleanName(raw);
      if (!name || isDropout(name)) continue;
      sites.push({ name });
    }
    const detail = match[1].replace(/\s+/g, ' ').trim();
    if (detail && sites.length) {
      sites[sites.length - 1] = { ...sites[sites.length - 1], detail };
    }
    pos = re.lastIndex;
  }

  const tail = src.slice(pos);
  for (const raw of splitRun(tail)) {
    const name = cleanName(raw);
    if (!name || isDropout(name)) continue;
    sites.push({ name });
  }

  return sites;
}

export function countSacredSites(text: string | null | undefined): number {
  return parseSacredSites(text).length;
}

/**
 * Slugs of every temple node on the backend (`app/seed/seed_data/temples.py`).
 * `templeSlug` only ever returns one of these, so a gallery card can never
 * deep-link to a destination that does not exist.
 */
const KNOWN_TEMPLE_SLUGS = new Set([
  // Durga
  'vaishno-devi',
  'ambaji',
  'kalighat',
  'kamakhya',
  'chamunda-devi-temple-kangra',
  'kanaka-durga-temple',
  'mahalakshmi-temple-kolhapur',
  'mumba-devi',
  // Ganesha
  'shri-siddhivinayak-temple',
  'chintaman-ganesh',
  'dagdusheth-halwai-ganpati',
  'kasba-ganapati',
  'sri-kanipakam',
  'eight-ashtavinayaka-temples-of-maharashtra',
  // Hanuman
  'sankat-mochan-hanuman-temple-of-varanasi',
  'hanuman-temple-at-connaught-place-in-delhi',
  'mehandipur-balaji',
  'salasar-balaji-in-rajasthan',
  'anjaneri-hill-near-nashik',
  // Krishna
  'dwarkadhish-temple',
  'krishna-janmabhoomi',
  'banke-bihari',
  'krishna-balaram-mandir',
  'jagannath-temple',
  'sri-krishna-matha',
  'guruvayur-temple',
  'shrinathji',
  // Lakshmi
  'padmavati-temple-tiruchanur',
  'lakshmi-shrine-srirangam',
  'mahalakshmi-temple-mumbai',
  // Parvati
  'gauri-shankar-temple-at-delhi',
  'mangalagauri-temple-gaya',
  'shrines-along-the-himalayan-valleys',
  'annapurna-temple-varanasi',
  // Rama
  'ram-mandir-ayodhya',
  'ramanathaswamy',
  'bhadrachalam-sita-ramachandraswamy',
  'kalaram-mandir',
  // Shiva
  'kashi-vishwanath',
  'somnath',
  'mahakaleshwar',
  'kedarnath',
  'brihadeeswarar',
  'nataraja-temple-chidambaram',
  'amarnath',
  // Vishnu
  'venkateswara-temple-tirumala',
  'ranganathaswamy-temple-srirangam',
  'padmanabhaswamy-at-thiruvananthapuram',
  'badrinath',
  'vithoba-temple-at-pandharpur',
]);

/**
 * Spelling variants a sacred-site card uses that must resolve to one canonical
 * temple node. Keyed by the *exact* name the parser produces, so a card named
 * "Jagannath at Puri" (Vishnu's vignette) and "Jagannath Temple" (Krishna's)
 * both settle on the same page.
 */
const TEMPLE_ALIASES: Record<string, string> = {
  // Durga
  'Mahalakshmi': 'mahalakshmi-temple-kolhapur',
  'Mahalakshmi temple at Kolhapur': 'mahalakshmi-temple-kolhapur',
  'Chamunda Devi at Kangra': 'chamunda-devi-temple-kangra',
  'Kanaka Durga': 'kanaka-durga-temple',
  // Hanuman
  'shrines of Rameswaram': 'ramanathaswamy',
  // Krishna's vignette spells differ from Vishnu's for shared sites.
  'Jagannath at Puri': 'jagannath-temple',
  'Dwarkadhish at Dwarka': 'dwarkadhish-temple',
  'Guruvayur': 'guruvayur-temple',
  // Lakshmi
  'Padmavati temple at Tiruchanur near Tirumala': 'padmavati-temple-tiruchanur',
  'Lakshmi shrine of the Sri Ranganathaswamy temple at Srirangam': 'lakshmi-shrine-srirangam',
  'Mahalakshmi temple at Mumbai': 'mahalakshmi-temple-mumbai',
  // Parvati
  'Mangalagauri temple at Gaya': 'mangalagauri-temple-gaya',
  'Annapurna temple at Varanasi facing Kashi Vishwanath': 'annapurna-temple-varanasi',
  // Rama
  'Ram Mandir at Ram Janmabhoomi': 'ram-mandir-ayodhya',
  // Shiva
  'Nataraja temple at Chidambaram': 'nataraja-temple-chidambaram',
  'ice-lingam cave of Amarnath': 'amarnath',
  // Vishnu
  'Venkateswara temple at Tirumala': 'venkateswara-temple-tirumala',
  'Ranganathaswamy at Srirangam': 'ranganathaswamy-temple-srirangam',
};

/**
 * Resolves a sacred-site card name to its canonical temple-node slug, or
 * `null` when the site has no destination page. Folds spelling variants
 * through {@link TEMPLE_ALIASES} first, then slugs the name directly.
 */
export function templeSlug(name: string): string | null {
  const alias = TEMPLE_ALIASES[name];
  if (alias) return KNOWN_TEMPLE_SLUGS.has(alias) ? alias : null;

  const slug = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug && KNOWN_TEMPLE_SLUGS.has(slug) ? slug : null;
}