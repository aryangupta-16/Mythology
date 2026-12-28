const C: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h',
};
const V: Record<string, string> = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au' };
const M: Record<string, string> = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };

/** One syllable: consonants, then a vowel. `inherent` marks the unwritten "a" that Hindi often drops. */
type Unit = { onset: string; vowel: string; inherent: boolean; coda: string; size: number };

function word(w: string, hindi: boolean): string {
  const units: Unit[] = [];
  let onset = '';
  let size = 0;
  const chars = [...w];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i]!;
    const next = chars[i + 1];
    if (C[c]) {
      const nukta = next === '़';
      if (nukta) i++;
      const after = chars[i + 1];
      const pair = c === 'ज' && after === '्' && chars[i + 2] === 'ञ';
      if (pair) {
        onset += 'gy';
        i += 2;
      } else {
        onset += nukta && (c === 'ड' || c === 'ढ') ? (c === 'ड' ? 'r' : 'rh') : C[c];
      }
      size += 1;
      const mark = chars[i + 1];
      if (mark === '्') {
        i++;
        continue;
      }
      if (mark && M[mark]) {
        units.push({ onset, vowel: M[mark]!, inherent: false, coda: '', size });
        i++;
      } else {
        units.push({ onset, vowel: 'a', inherent: true, coda: '', size });
      }
      onset = '';
      size = 0;
    } else if (V[c]) {
      units.push({ onset, vowel: V[c]!, inherent: false, coda: '', size: 0 });
      onset = '';
    } else if ((c === 'ं' || c === 'ँ') && units.length) {
      units.at(-1)!.coda = next && 'पफबभम'.includes(next) ? 'm' : !next && !hindi ? 'm' : 'n';
    } else if (c === 'ः' && units.length) {
      units.at(-1)!.coda = 'h';
    } else if (c === 'ॐ') {
      units.push({ onset: '', vowel: 'Om', inherent: false, coda: '', size: 0 });
    }
  }
  if (hindi && units.length > 1) {
    const drop = (u: Unit) => u.inherent && !u.coda && u.size === 1;
    const last = units.at(-1)!;
    if (drop(last)) last.vowel = '';
    for (let i = units.length - 2; i > 0; i--) {
      if (drop(units[i]!) && units[i - 1]!.vowel && units[i + 1]!.vowel && units[i + 1]!.size === 1) units[i]!.vowel = '';
    }
  }
  return units.map((u) => u.onset + u.vowel + u.coda).join('') + onset;
}

/** Reads Devanagari in everyday English letters, for people who speak the language but do not read the script. */
export function toRoman(text: string, lang: 'hi' | 'sa'): string {
  const out = text
    .replace(/ऽ/g, '')
    .replace(/[\u0900-\u0963\u0970-\u097f]+/g, (w) => word(w, lang === 'hi'))
    .replace(/[।॥]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return out.charAt(0).toUpperCase() + out.slice(1);
}
