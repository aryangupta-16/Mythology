import { deities, festivals, gita, guides, prayers, stories, temples, verses, type Pair } from './content';
import type { ImageKey } from './images';

export type Hit = { kind: 'deity' | 'story' | 'prayer' | 'festival' | 'temple' | 'guide' | 'gita' | 'verse'; id: string; title: Pair; note: Pair; image?: ImageKey };
type Entry = Hit & { titles: string[]; names: string[]; text: string };

/** Folds the many ways Indian words are typed: Laxmi and Lakshmi, Shiv and Shiva, Durgaa and Durga. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .toLowerCase()
    .replace(/[\u0300-\u036f\u093c]/g, '')
    .replace(/[ँं]/g, 'ं')
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()
    .split(' ')
    .map((w) =>
      /[a-z]/.test(w)
        ? w
            .replace(/x/g, 'ks')
            .replace(/chh/g, 'ch')
            .replace(/sh/g, 's')
            .replace(/([bcdgjkpt])h/g, '$1')
            .replace(/ee/g, 'i')
            .replace(/oo/g, 'u')
            .replace(/w/g, 'v')
            .replace(/y$/, 'i')
            .replace(/(.)\1+/g, '$1')
            .replace(/(.{2,})a$/, '$1')
        : w,
    )
    .join(' ');
}

const entry = (h: Hit, names: string[] = [], text = ''): Entry => ({
  ...h,
  titles: h.title.map(fold),
  names: names.map(fold),
  text: fold(`${h.note.join(' ')} ${text}`),
});

let cache: Entry[] | undefined;
function entries(): Entry[] {
  cache ??= [
    ...deities.map((d) => entry({ kind: 'deity', id: d.id, title: d.title, note: d.summary, image: d.image }, d.aliases)),
    ...festivals.map((f) => entry({ kind: 'festival', id: f.id, title: f.title, note: f.summary, image: f.image }, f.aliases)),
    ...prayers.map((p) => entry({ kind: 'prayer', id: p.id, title: p.title, note: p.summary, image: p.image }, [p.kind, p.deity ?? ''], p.verses[0]!.text.join(' '))),
    ...stories.map((s) => entry({ kind: 'story', id: s.id, title: s.title, note: s.summary, image: s.image }, s.deities, `${s.body[0].join(' ')} ${s.body[1].join(' ')}`)),
    ...temples.map((t) => entry({ kind: 'temple', id: t.id, title: t.title, note: t.place, image: t.image }, [...t.groups, ...t.deities], t.summary.join(' '))),
    ...guides.map((g) => entry({ kind: 'guide', id: g.id, title: g.title, note: g.summary, image: g.image })),
    ...gita.map((c) => entry({ kind: 'gita', id: String(c.n), title: c.title, note: [`Bhagavad Gita, chapter ${c.n}`, `भगवद्गीता, अध्याय ${c.n}`] }, ['gita', 'geeta', 'गीता'])),
    ...verses.map((v) => entry({ kind: 'verse', id: v.id, title: v.ref, note: v.meaning }, [v.mood ?? ''], v.text)),
  ];
  return cache;
}

function score(e: Entry, q: string): number {
  const starts = (list: string[]) => list.some((x) => x.startsWith(q));
  const word = (list: string[]) => list.some((x) => x.includes(` ${q}`));
  if (e.titles.includes(q)) return 100;
  if (e.names.includes(q)) return e.kind === 'deity' ? 95 : 60;
  if (starts(e.titles)) return 80;
  if (word(e.titles)) return 70;
  if (starts(e.names)) return 50;
  if (word(e.names)) return 45;
  if (q.length > 2 && e.titles.some((x) => x.includes(q))) return 40;
  const words = q.split(' ');
  if (words.length > 1 && words.every((w) => e.titles.concat(e.names).some((x) => x.includes(w)))) return 35;
  if (q.length > 2 && ` ${e.text}`.includes(` ${q}`)) return 20;
  return 0;
}

export function search(query: string, limit = 30): Hit[] {
  const q = fold(query);
  if (!q) return [];
  return entries()
    .map((e, i) => ({ e, i, s: score(e, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(({ e }) => e);
}
