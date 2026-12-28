import { countSacredSites, parseSacredSites, templeSlug } from '@/lib/sacredSites';

const FIXTURES: { slug: string; text: string; names: string[] }[] = [
  {
    slug: 'durga',
    text: 'Among the most celebrated: Vaishno Devi (Katra, Jammu), Ambaji (Gujarat), Kalighat (Kolkata), Kamakhya (Assam), Chamunda Devi at Kangra (Himachal Pradesh), Kanaka Durga (Vijayawada), Mahalakshmi (Kolhapur), and Mumba Devi (Mumbai).',
    names: [
      'Vaishno Devi',
      'Ambaji',
      'Kalighat',
      'Kamakhya',
      'Chamunda Devi at Kangra',
      'Kanaka Durga',
      'Mahalakshmi',
      'Mumba Devi',
    ],
  },
  {
    slug: 'ganesha',
    text: 'Among the most celebrated: Shri Siddhivinayak temple (Prabhadevi, Mumbai), Chintaman Ganesh (Ujjain), Dagdusheth Halwai Ganpati and Kasba Ganapati (Pune), Sri Kanipakam (Andhra Pradesh), and the eight Ashtavinayaka temples of Maharashtra; Ganesha also sits in a household shrine first at the start of any new undertaking.',
    names: [
      'Shri Siddhivinayak temple',
      'Chintaman Ganesh',
      'Dagdusheth Halwai Ganpati',
      'Kasba Ganapati',
      'Sri Kanipakam',
      'eight Ashtavinayaka temples of Maharashtra',
    ],
  },
  {
    slug: 'hanuman',
    text: 'Among the most visited: the Sankat Mochan Hanuman temple of Varanasi (traditionally founded by Tulsidas), the Hanuman temple at Connaught Place in Delhi, Mehandipur Balaji and Salasar Balaji in Rajasthan (sworn shrines for vows and for relief from affliction), Anjaneri hill near Nashik (his birthplace), and the shrines of Rameswaram, where the Ramayana closes over his farewell.',
    names: [
      'Sankat Mochan Hanuman temple of Varanasi',
      'Hanuman temple at Connaught Place in Delhi',
      'Mehandipur Balaji',
      'Salasar Balaji in Rajasthan',
      'Anjaneri hill near Nashik',
      'shrines of Rameswaram',
    ],
  },
  {
    slug: 'krishna',
    text: 'Among the most celebrated: Dwarkadhish Temple (Dwarka, Gujarat), Krishna Janmabhoomi (Mathura), Banke Bihari and the Krishna Balaram Mandir (Vrindavan), Jagannath Temple (Puri), Sri Krishna Matha (Udupi, Karnataka), Guruvayur Temple (Kerala), and Shrinathji (Nathdwara, Rajasthan).',
    names: [
      'Dwarkadhish Temple',
      'Krishna Janmabhoomi',
      'Banke Bihari',
      'Krishna Balaram Mandir',
      'Jagannath Temple',
      'Sri Krishna Matha',
      'Guruvayur Temple',
      'Shrinathji',
    ],
  },
  {
    slug: 'lakshmi',
    text: 'Among the most celebrated: the Mahalakshmi temple at Kolhapur (Maharashtra), the Padmavati temple at Tiruchanur near Tirumala, the Lakshmi shrine of the Sri Ranganathaswamy temple at Srirangam, the Mahalakshmi temple at Mumbai, and Lakshmi worship in nearly every Vishnu temple as his consort.',
    names: [
      'Mahalakshmi temple at Kolhapur',
      'Padmavati temple at Tiruchanur near Tirumala',
      'Lakshmi shrine of the Sri Ranganathaswamy temple at Srirangam',
      'Mahalakshmi temple at Mumbai',
    ],
  },
  {
    slug: 'parvati',
    text: 'Worshipped beside Shiva in virtually every Shiva temple of India; of her dedicated shrines there are the Gauri Shankar temple at Delhi (the union of the divine couple), the Mangalagauri temple at Gaya (a shakti pitha of Gauri), the shrines along the Himalayan valleys where the mountain itself is her body, and the Annapurna temple at Varanasi facing Kashi Vishwanath.',
    names: [
      'Gauri Shankar temple at Delhi',
      'Mangalagauri temple at Gaya',
      'shrines along the Himalayan valleys',
      'Annapurna temple at Varanasi facing Kashi Vishwanath',
    ],
  },
  {
    slug: 'rama',
    text: 'Among the most celebrated: the Ram Mandir at Ram Janmabhoomi (Ayodhya), Ramanathaswamy (Rameswaram) where the Ramayana places his worship of Shiva, Bhadrachalam Sita Ramachandraswamy (Telangana), the Kalaram Mandir (Nashik), and Rama temples in nearly every region of India.',
    names: [
      'Ram Mandir at Ram Janmabhoomi',
      'Ramanathaswamy',
      'Bhadrachalam Sita Ramachandraswamy',
      'Kalaram Mandir',
    ],
  },
  {
    slug: 'shiva',
    text: 'Among the most celebrated, the twelve jyotirlingas — including Kashi Vishwanath (Varanasi), Somnath (Gujarat), Mahakaleshwar (Ujjain), Kedarnath (Uttarakhand), Brihadeeswarar (Thanjavur), and Ramanathaswamy (Rameswaram) — along with the Nataraja temple at Chidambaram and the ice-lingam cave of Amarnath (Kashmir).',
    names: [
      'Kashi Vishwanath',
      'Somnath',
      'Mahakaleshwar',
      'Kedarnath',
      'Brihadeeswarar',
      'Ramanathaswamy',
      'Nataraja temple at Chidambaram',
      'ice-lingam cave of Amarnath',
    ],
  },
  {
    slug: 'vishnu',
    text: 'Among the most celebrated: Venkateswara temple at Tirumala (Andhra Pradesh), Ranganathaswamy at Srirangam, Padmanabhaswamy at Thiruvananthapuram, Badrinath (Uttarakhand), Jagannath at Puri, Dwarkadhish at Dwarka, Guruvayur (Kerala), and the Vithoba temple at Pandharpur (Maharashtra).',
    names: [
      'Venkateswara temple at Tirumala',
      'Ranganathaswamy at Srirangam',
      'Padmanabhaswamy at Thiruvananthapuram',
      'Badrinath',
      'Jagannath at Puri',
      'Dwarkadhish at Dwarka',
      'Guruvayur',
      'Vithoba temple at Pandharpur',
    ],
  },
];

describe('parseSacredSites', () => {
  it.each(FIXTURES)('parses $slug into named sacred sites without narrative filler', ({ text, names }) => {
    const sites = parseSacredSites(text);
    expect(sites.map((s) => s.name)).toEqual(names);
  });

  it('attributes each parenthetical detail to the preceding temple', () => {
    expect(parseSacredSites('Vaishno Devi (Katra, Jammu), Mumba Devi (Mumbai).')).toEqual([
      { name: 'Vaishno Devi', detail: 'Katra, Jammu' },
      { name: 'Mumba Devi', detail: 'Mumbai' },
    ]);
  });

  it('applies a detail to the last name of a shared group', () => {
    expect(parseSacredSites('Mehandipur Balaji and Salasar Balaji in Rajasthan (oath shrines).')).toEqual([
      { name: 'Mehandipur Balaji' },
      { name: 'Salasar Balaji in Rajasthan', detail: 'oath shrines' },
    ]);
  });

  it('strips "Among the most celebrated" style intros', () => {
    expect(parseSacredSites('Among the most celebrated, the twelve jyotirlingas — including Kashi Vishwanath (Varanasi).')).toEqual([
      { name: 'Kashi Vishwanath', detail: 'Varanasi' },
    ]);
  });

  it('drops bare place clauses and blanket statements but keeps plain temples', () => {
    expect(parseSacredSites('The great temple.')).toEqual([{ name: 'great temple' }]);
    expect(parseSacredSites('Lakshmi worship in nearly every Vishnu temple as his consort.')).toEqual([]);
    expect(parseSacredSites('The temple at Varanasi.')).toEqual([{ name: 'temple at Varanasi' }]);
  });

  it('handles empty and blank input', () => {
    expect(parseSacredSites('')).toEqual([]);
    expect(parseSacredSites('   ')).toEqual([]);
    expect(parseSacredSites(null)).toEqual([]);
    expect(parseSacredSites(undefined)).toEqual([]);
  });

  it('is stable across repeated calls', () => {
    const text = FIXTURES[0].text;
    expect(parseSacredSites(text)).toEqual(parseSacredSites(text));
  });
});

describe('countSacredSites', () => {
  it('counts the entries for every live fixture', () => {
    expect(FIXTURES.map((f) => countSacredSites(f.text))).toEqual([8, 6, 6, 8, 4, 4, 4, 8, 8]);
  });

  it('returns zero for blank input', () => {
    expect(countSacredSites('')).toBe(0);
    expect(countSacredSites(null)).toBe(0);
  });
});

describe('templeSlug', () => {
  it('resolves vignette spellings through the alias map', () => {
    expect(templeSlug('Jagannath at Puri')).toBe('jagannath-temple');
    expect(templeSlug('Guruvayur')).toBe('guruvayur-temple');
    expect(templeSlug('Dwarkadhish at Dwarka')).toBe('dwarkadhish-temple');
    expect(templeSlug('Mahalakshmi')).toBe('mahalakshmi-temple-kolhapur');
    expect(templeSlug('shrines of Rameswaram')).toBe('ramanathaswamy');
    expect(templeSlug('ice-lingam cave of Amarnath')).toBe('amarnath');
  });

  it('reaches every named site in the corpus without dead links', () => {
    for (const fixture of FIXTURES) {
      for (const name of fixture.names) {
        expect(templeSlug(name)).not.toBeNull();
      }
    }
  });

  it('returns null for sites with no destination page', () => {
    expect(templeSlug('A temple that has no page yet')).toBeNull();
    expect(templeSlug('Temple of Dawn')).toBeNull();
    expect(templeSlug('')).toBeNull();
    expect(templeSlug('   ')).toBeNull();
  });
});