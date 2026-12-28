import type { Lang } from './store';

const MONTHS = [
  ['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'],
  ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर'],
] as const;
const DAYS = [
  ['Sunday', 'रविवार'], ['Monday', 'सोमवार'], ['Tuesday', 'मंगलवार'], ['Wednesday', 'बुधवार'],
  ['Thursday', 'गुरुवार'], ['Friday', 'शुक्रवार'], ['Saturday', 'शनिवार'],
] as const;

const i = (lang: Lang) => (lang === 'hi' ? 1 : 0);

export const weekday = (d: Date, lang: Lang) => DAYS[d.getDay()]![i(lang)];
export const monthName = (m: number, lang: Lang) => MONTHS[m]![i(lang)];

/** `YYYY-MM-DD` for the local day. */
export function dayKey(d = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export function parseDay(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

export const formatDay = (d: Date, lang: Lang) => `${weekday(d, lang)}, ${d.getDate()} ${monthName(d.getMonth(), lang)}`;

export function daysUntil(key: string, now = new Date()): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = key.split('-').map(Number);
  return Math.round((Date.UTC(y!, m! - 1, d!) - today) / 86400000);
}

/** A number that changes once a day, used to rotate the daily verse and story. */
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

export function inDays(n: number, lang: Lang): string {
  if (n === 0) return lang === 'hi' ? 'आज' : 'Today';
  if (n === 1) return lang === 'hi' ? 'कल' : 'Tomorrow';
  return lang === 'hi' ? `${n} दिन बाद` : `In ${n} days`;
}
