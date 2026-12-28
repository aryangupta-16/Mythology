import { EclipticGeoMoon, MakeTime, Observer, SearchMoonPhase, SearchRiseSet, SunPosition, type AstroTime, Body } from 'astronomy-engine';
import { dayKey } from './dates';
import type { Pair } from './content';

/**
 * Tithi and lunar month at sunrise in New Delhi, which is how most Indian
 * calendars name the day. Months follow the purnimanta reckoning used in north
 * India; in the south and west the dark fortnight belongs to the month before.
 */
const DELHI = new Observer(28.6139, 77.209, 216);

const MONTHS: Pair[] = [
  ['Chaitra', 'चैत्र'], ['Vaishakha', 'वैशाख'], ['Jyeshtha', 'ज्येष्ठ'], ['Ashadha', 'आषाढ़'], ['Shravana', 'श्रावण'], ['Bhadrapada', 'भाद्रपद'],
  ['Ashwin', 'आश्विन'], ['Kartik', 'कार्तिक'], ['Margashirsha', 'मार्गशीर्ष'], ['Paush', 'पौष'], ['Magha', 'माघ'], ['Phalguna', 'फाल्गुन'],
];
const TITHIS: Pair[] = [
  ['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पंचमी'],
  ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'],
  ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी'], ['Purnima', 'पूर्णिमा'],
];
// Names by purnimanta month: [dark fortnight, bright fortnight].
const EKADASHIS: [Pair, Pair][] = [
  [['Papmochani', 'पापमोचनी'], ['Kamada', 'कामदा']],
  [['Varuthini', 'वरुथिनी'], ['Mohini', 'मोहिनी']],
  [['Apara', 'अपरा'], ['Nirjala', 'निर्जला']],
  [['Yogini', 'योगिनी'], ['Devshayani', 'देवशयनी']],
  [['Kamika', 'कामिका'], ['Shravana Putrada', 'श्रावण पुत्रदा']],
  [['Aja', 'अजा'], ['Parivartini', 'परिवर्तिनी']],
  [['Indira', 'इंदिरा'], ['Papankusha', 'पापांकुशा']],
  [['Rama', 'रमा'], ['Dev Uthani', 'देवउठनी']],
  [['Utpanna', 'उत्पन्ना'], ['Mokshada', 'मोक्षदा']],
  [['Saphala', 'सफला'], ['Paush Putrada', 'पौष पुत्रदा']],
  [['Shattila', 'षटतिला'], ['Jaya', 'जया']],
  [['Vijaya', 'विजया'], ['Amalaki', 'आमलकी']],
];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const ayanamsa = (t: AstroTime) => 23.85675 + (t.tt / 365.25) * 0.0139722; // Lahiri
const tithiAt = (t: AstroTime) => Math.floor(mod(EclipticGeoMoon(t).lon - SunPosition(t).elon, 360) / 12) + 1;
const solarSign = (t: AstroTime) => Math.floor(mod(SunPosition(t).elon - ayanamsa(t), 360) / 30);

/** Midnight IST of the calendar day that `d` shows on the phone. */
const midnight = (d: Date) => MakeTime(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), -5, -30)));
const sunrise = (d: Date) => SearchRiseSet(Body.Sun, DELHI, +1, midnight(d), 1)!;

/** 1 to 15 is the bright fortnight, 16 to 30 the dark one. */
export const tithiNumber = (d: Date) => tithiAt(sunrise(d));

export type Panchang = { tithi: number; name: Pair; month: Pair; bright: boolean; full: Pair; sunrise: string; sunset: string };

const clock = (t: AstroTime) => {
  const ist = new Date(t.date.getTime() + 330 * 60000);
  const h = ist.getUTCHours();
  return `${h % 12 || 12}:${String(ist.getUTCMinutes()).padStart(2, '0')}`;
};

function lunarMonth(at: AstroTime, bright: boolean): { index: number; extra: boolean } {
  let start = SearchMoonPhase(0, at.AddDays(-30.2), 40)!;
  let next = SearchMoonPhase(0, start.AddDays(1), 40)!;
  if (next.tt <= at.tt) {
    start = next;
    next = SearchMoonPhase(0, start.AddDays(1), 40)!;
  }
  const extra = solarSign(start) === solarSign(next);
  const amanta = mod(solarSign(start) + 1, 12);
  return { index: bright || extra ? amanta : mod(amanta + 1, 12), extra };
}

const cache = new Map<string, Panchang>();

export function getPanchang(d = new Date()): Panchang {
  const key = dayKey(d);
  const hit = cache.get(key);
  if (hit) return hit;
  const rise = sunrise(d);
  const set = SearchRiseSet(Body.Sun, DELHI, -1, rise, 1)!;
  const tithi = tithiAt(rise);
  const bright = tithi <= 15;
  const { index, extra } = lunarMonth(rise, bright);
  const name: Pair = tithi === 30 ? ['Amavasya', 'अमावस्या'] : TITHIS[(tithi - 1) % 15]!;
  const base = MONTHS[index]!;
  const month: Pair = extra ? [`Adhik ${base[0]}`, `अधिक ${base[1]}`] : base;
  const plain = tithi === 15 || tithi === 30;
  const full: Pair = plain
    ? [`${month[0]} ${name[0]}`, `${month[1]} ${name[1]}`]
    : [`${month[0]} ${bright ? 'Shukla' : 'Krishna'} ${name[0]}`, `${month[1]} ${bright ? 'शुक्ल' : 'कृष्ण'} ${name[1]}`];
  const value: Panchang = { tithi, name, month, bright, full, sunrise: clock(rise), sunset: clock(set) };
  cache.set(key, value);
  return value;
}

export type SacredDay = { date: Date; kind: 'ekadashi' | 'purnima' | 'amavasya'; title: Pair };

/**
 * Ekadashi, Purnima and Amavasya in the given span. A tithi can miss sunrise
 * altogether, in which case the day it falls inside is used, and it can cover
 * two sunrises, in which case the second day is used. An Ekadashi fast is broken
 * during Dwadashi, so when Dwadashi will miss sunrise households fast a day early.
 */
export function sacredDays(from: Date, days: number): SacredDay[] {
  const out: SacredDay[] = [];
  const at = (i: number) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
  let today = tithiNumber(at(0));
  let next = tithiNumber(at(1));
  for (let i = 0; i < days; i++) {
    const after = tithiNumber(at(i + 2));
    const ends = (t: number) => (today === t && next !== t) || (today === t - 1 && next === mod(t, 30) + 1);
    const fast = (t: number) => (ends(t) && next !== t + 2) || (today === t - 1 && next === t && after === t + 2);
    const date = at(i);
    if (fast(11) || fast(26)) {
      const p = getPanchang(date);
      const plain = p.month[0].startsWith('Adhik');
      const n = plain
        ? ((fast(11) ? ['Padmini', 'पद्मिनी'] : ['Parama', 'परमा']) as Pair)
        : EKADASHIS[MONTHS.findIndex((m) => m[0] === p.month[0])]![fast(11) ? 1 : 0];
      out.push({ date, kind: 'ekadashi', title: [`${n[0]} Ekadashi`, `${n[1]} एकादशी`] });
    } else if (ends(15) || ends(30)) {
      const full = ends(15);
      const m = getPanchang(date).month;
      out.push({
        date,
        kind: full ? 'purnima' : 'amavasya',
        title: full ? [`${m[0]} Purnima`, `${m[1]} पूर्णिमा`] : [`${m[0]} Amavasya`, `${m[1]} अमावस्या`],
      });
    }
    today = next;
    next = after;
  }
  return out;
}
