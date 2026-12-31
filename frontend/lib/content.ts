import creditsJson from '@content/credits.json';
import deitiesJson from '@content/deities.json';
import festivalsJson from '@content/festivals.json';
import gitaJson from '@content/gita.json';
import guidesJson from '@content/guides.json';
import prayersJson from '@content/prayers.json';
import seriesJson from '@content/series.json';
import storiesJson from '@content/stories.json';
import templesJson from '@content/temples.json';
import versesJson from '@content/verses.json';
import { dayKey, dayNumber, daysUntil } from './dates';
import type { ImageKey } from './images';

/** [English, Hindi] */
export type Pair = readonly [string, string];
/** Paragraphs in [English, Hindi]. */
type Body = readonly [string[], string[]];
type Base = { id: string; title: Pair; image: ImageKey; summary: Pair };

export type Story = Base & { deities: string[]; body: Body; lesson: Pair; series: string; /** Set when a story comes from somewhere other than its series. */ source?: Pair };
export type Series = Base & { source: Pair; stories: string[] };
export type Mood = 'courage' | 'grief' | 'work' | 'faith' | 'learning' | 'kindness' | 'peace' | 'anger';
export type Verse = { id: string; ref: Pair; text: string; meaning: Pair; mood: Mood | null; /** Sanskrit unless this says Hindi. */ lang?: 'hi' };
export type Chapter = { n: number; title: Pair; body: Pair; verse: string };
export type PrayerKind = 'chalisa' | 'aarti' | 'mantra' | 'stotra';
export type Prayer = Base & { kind: PrayerKind; deity: string | null; lang: 'hi' | 'sa'; verses: { text: string[]; meaning: Pair }[] };
export type Deity = Base & { days: number[]; prayer: string | null; aliases: string[]; body: Body; symbols: { name: Pair; meaning: Pair }[]; more: { family: Pair; forms: Pair; worship: Pair }; facts: Pair[] };
export type Festival = Base & { deities: string[]; dates: string[]; aliases: string[]; body: Body; observe: Pair[]; stories: string[]; prayers: string[]; /** What to keep ready for the puja. */ items: Pair[]; /** Words for a greeting card. Solemn days have none. */ greeting: Pair | null };
export type Temple = Base & { deities: string[]; place: Pair; lat: number; lon: number; groups: string[]; body: Body; season: Pair; reach: Pair; more: { legend: Pair; history: Pair; worship: Pair }; facts: Pair[] };
export type Guide = Base & { kind: 'practice' | 'idea'; body: Body; steps: Pair[] };
export type Credit = { image: ImageKey; title: string; by: string; licence: string; page: string; made?: boolean };

export const stories = storiesJson as unknown as Story[];
export const series = seriesJson as unknown as Series[];
export const verses = versesJson as unknown as Verse[];
export const gita = gitaJson as unknown as Chapter[];
export const prayers = prayersJson as unknown as Prayer[];
export const deities = deitiesJson as unknown as Deity[];
export const festivals = festivalsJson as unknown as Festival[];
export const temples = templesJson as unknown as Temple[];
export const guides = guidesJson as unknown as Guide[];
export const credits = creditsJson as unknown as Credit[];

const index = <T extends { id: string }>(list: T[]) => {
  const map = new Map(list.map((x) => [x.id, x]));
  return (id: string | null | undefined) => (id ? map.get(id) : undefined);
};
export const getStory = index(stories);
export const getSeries = index(series);
export const getVerse = index(verses);
export const getPrayer = index(prayers);
export const getDeity = index(deities);
export const getFestival = index(festivals);
export const getTemple = index(temples);
export const getGuide = index(guides);

/** Reading time from the English text. Hindi versions run to about the same length. */
export const minutes = (s: Story) => Math.max(1, Math.round(s.body[0].join(' ').split(/\s+/).length / 150));

// Sunday to Saturday. Where a day has two, they take turns by week.
const WEEK = [['surya'], ['shiva'], ['hanuman'], ['ganesha', 'krishna'], ['vishnu', 'rama'], ['lakshmi', 'durga'], ['hanuman']];

export function deityOfDay(now = new Date()): Deity {
  const today = WEEK[now.getDay()]!;
  return getDeity(today[Math.floor(dayNumber(now) / 7) % today.length])!;
}

/** Fasting stories belong to their own days, so they stay out of the daily turn. */
export const VRAT = 'vrat-katha';
const daily = series.filter((s) => s.id !== VRAT).flatMap((s) => s.stories);

/** The festival kept today, if there is one. */
export function festivalOfDay(now = new Date()): Festival | undefined {
  const today = dayKey(now);
  return festivals.find((f) => f.dates.includes(today));
}

/** A festival's own story on its day. Otherwise the next part of the series, so nothing repeats until all are told. */
export function storyOfDay(now = new Date()): Story {
  return getStory(festivalOfDay(now)?.stories[0]) ?? getStory(daily[dayNumber(now) % daily.length])!;
}

export const verseOfDay = (now = new Date()): Verse => verses[dayNumber(now) % verses.length]!;

export function prayerOfDay(now = new Date()): Prayer {
  const festive = getPrayer(festivalOfDay(now)?.prayers[0]);
  if (festive) return festive;
  const deity = deityOfDay(now);
  return (
    prayers.find((p) => p.deity === deity.id && (p.kind === 'chalisa' || p.kind === 'aarti')) ??
    getPrayer(deity.prayer) ??
    getPrayer('om-jai-jagdish')!
  );
}

export type Upcoming = { festival: Festival; date: string; days: number };

/** Every festival that still has a date ahead, soonest first. */
export function upcoming(now = new Date()): Upcoming[] {
  const today = dayKey(now);
  return festivals
    .flatMap((festival) => {
      const date = festival.dates.find((d) => d >= today);
      return date ? [{ festival, date, days: daysUntil(date, now) }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
