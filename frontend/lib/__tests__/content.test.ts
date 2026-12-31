import * as c from '../content';
import { images } from '../images';
import { MOODS, versesFor } from '../moods';
import { getPanchang } from '../panchang';
import { parseDay } from '../dates';

const lists = { stories: c.stories, series: c.series, prayers: c.prayers, deities: c.deities, festivals: c.festivals, temples: c.temples, guides: c.guides };

/** Walks a value and reports every [English, Hindi] pair and text that is empty or in the wrong script. */
function problems(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (!value.trim() || value !== value.trim()) out.push(`${path}: blank or padded`);
    if (/TODO|lorem|undefined|\*\*|—/i.test(value)) out.push(`${path}: leftover "${value.slice(0, 40)}"`);
  } else if (Array.isArray(value)) value.forEach((v, i) => problems(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) problems(v, `${path}.${k}`, out);
  return out;
}

const hindi = /[\u0900-\u097f]/;

test('ids are unique and every image exists', () => {
  for (const [name, list] of Object.entries(lists)) {
    const ids = list.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of list) if (!(x.image in images)) throw new Error(`${name}/${x.id}: no image ${x.image}`);
  }
});

test('every page has clean text in both languages', () => {
  const out: string[] = [];
  for (const [name, list] of Object.entries(lists)) {
    for (const x of list) {
      problems(x, `${name}/${x.id}`, out);
      for (const pair of [x.title, x.summary]) if (hindi.test(pair[0]) || !hindi.test(pair[1])) out.push(`${name}/${x.id}: scripts swapped`);
      if ('body' in x) {
        if (x.body[0].length !== x.body[1].length) out.push(`${name}/${x.id}: ${x.body[0].length} English and ${x.body[1].length} Hindi paragraphs`);
        if (hindi.test(x.body[0].join('')) || !x.body[1].every((s) => hindi.test(s))) out.push(`${name}/${x.id}: body scripts swapped`);
      }
    }
  }
  for (const x of [...c.deities, ...c.temples]) {
    if (x.facts.length < 4) out.push(`${x.id}: too few facts`);
    for (const pair of [...Object.values(x.more), ...x.facts]) if (hindi.test(pair[0]) || !hindi.test(pair[1])) out.push(`${x.id}: detail scripts swapped`);
  }
  for (const v of c.verses) if (!hindi.test(v.text) || hindi.test(v.meaning[0]) || !hindi.test(v.meaning[1])) out.push(`verse/${v.id}: scripts swapped`);
  expect(out).toEqual([]);
});

test('every link between pages leads somewhere', () => {
  const missing: string[] = [];
  const need = (ok: unknown, what: string) => ok || missing.push(what);
  for (const x of [...c.stories, ...c.festivals, ...c.temples]) for (const d of x.deities) need(c.getDeity(d), `${x.id} -> deity ${d}`);
  for (const s of c.series) for (const id of s.stories) need(c.getStory(id)?.series === s.id, `${s.id} -> story ${id}`);
  for (const s of c.stories) need(c.getSeries(s.series)?.stories.includes(s.id), `story ${s.id} is not in its series`);
  for (const p of c.prayers) need(!p.deity || c.getDeity(p.deity), `prayer ${p.id} -> ${p.deity}`);
  for (const d of c.deities) need(!d.prayer || c.getPrayer(d.prayer), `deity ${d.id} -> ${d.prayer}`);
  for (const f of c.festivals) {
    for (const id of f.stories) need(c.getStory(id), `festival ${f.id} -> story ${id}`);
    for (const id of f.prayers) need(c.getPrayer(id), `festival ${f.id} -> prayer ${id}`);
  }
  for (const m of MOODS) {
    need(c.getStory(m.story), `mood ${m.id} -> story ${m.story}`);
    need(c.getPrayer(m.prayer), `mood ${m.id} -> prayer ${m.prayer}`);
    need(versesFor(m.id).length > 4, `mood ${m.id} has too few verses`);
  }
  for (const g of c.gita) need(c.getVerse(g.verse), `gita ${g.n} -> ${g.verse}`);
  expect(missing).toEqual([]);
  expect(c.gita.map((g) => g.n)).toEqual([...Array(18)].map((_, i) => i + 1));
});

test('every photograph is credited with its licence', () => {
  const credited = new Map(c.credits.map((x) => [x.image, x]));
  for (const key of Object.keys(images)) {
    const credit = credited.get(key as never);
    if (!credit?.by || !credit.licence || !credit.page.startsWith('https://')) throw new Error(`no credit for ${key}`);
  }
});

test('temples are inside or near India', () => {
  for (const t of c.temples) {
    expect(t.lat).toBeGreaterThan(6);
    expect(t.lat).toBeLessThan(36);
    expect(t.lon).toBeGreaterThan(67);
    expect(t.lon).toBeLessThan(98);
  }
});

// Festivals named by a lunar day should fall on it, or a day before when it is kept by moonrise, midnight or evening.
const LUNAR: Record<string, [month: string, tithis: number[]]> = {
  'vasant-panchami': ['Magha', [5, 4]], 'maha-shivaratri': ['Phalguna', [28, 29]], ugadi: ['Chaitra', [1, 30]], 'ram-navami': ['Chaitra', [9, 8]],
  'hanuman-jayanti': ['Chaitra', [15]], 'akshaya-tritiya': ['Vaishakha', [3, 2]], 'rath-yatra': ['Ashadha', [2]], 'guru-purnima': ['Ashadha', [15]],
  'raksha-bandhan': ['Shravana', [15]], janmashtami: ['Bhadrapada', [23, 22]], 'ganesh-chaturthi': ['Bhadrapada', [4, 3]], navratri: ['Ashwin', [1, 30]],
  dussehra: ['Ashwin', [10, 9]], 'karwa-chauth': ['Kartik', [18, 19]], dhanteras: ['Kartik', [27, 28]], diwali: ['Kartik', [29, 30]], 'govardhan-puja': ['Kartik', [1, 30]],
  'bhai-dooj': ['Kartik', [2]], chhath: ['Kartik', [6, 5]], 'tulsi-vivah': ['Kartik', [12, 11]], 'gita-jayanti': ['Margashirsha', [11]],
  'nag-panchami': ['Shravana', [5]], 'hartalika-teej': ['Bhadrapada', [3, 2]], 'pitru-paksha': ['Ashwin', [16, 15]], 'sharad-purnima': ['Ashwin', [15, 14]],
};

test('festival dates agree with the calculated calendar', () => {
  const wrong: string[] = [];
  for (const [id, [month, tithis]] of Object.entries(LUNAR)) {
    for (const date of c.getFestival(id)!.dates) {
      const p = getPanchang(parseDay(date));
      const nearMonth = p.month[0] === month || tithis.includes(30);
      if (!nearMonth || !tithis.includes(p.tithi)) wrong.push(`${id} ${date}: ${p.full[0]} (${p.tithi})`);
    }
  }
  expect(wrong).toEqual([]);
});

test('there is always a verse, story and prayer for the day, and festivals ahead', () => {
  for (let i = 0; i < 400; i++) {
    const d = new Date(2027, 0, 1 + i);
    expect(c.verseOfDay(d) && c.storyOfDay(d) && c.prayerOfDay(d)).toBeTruthy();
  }
  const next = c.upcoming(new Date(2026, 11, 28));
  expect(next).toHaveLength(c.festivals.length);
  expect(next[0]).toMatchObject({ date: '2027-01-14', days: 17 });
});

test('every story gets its day before any repeats, and a festival brings its own', () => {
  const told = c.series.filter((s) => s.id !== c.VRAT).flatMap((s) => s.stories);
  const ordinary = [...Array(told.length)].map((_, i) => new Date(2027, 5, 1 + i)).filter((d) => !c.festivalOfDay(d));
  const seen = ordinary.map((d) => c.storyOfDay(d).id);
  expect(new Set(seen).size).toBe(seen.length);
  for (const [day, story] of Object.entries({ '2027-03-22': 'vishnu-prahlada', '2027-09-12': 'vishnu-vamana', '2027-10-29': 'ram-return', '2027-10-30': 'krishna-govardhan', '2027-12-09': 'mb-gita' })) {
    expect(c.storyOfDay(parseDay(day)).id).toBe(story);
  }
});
