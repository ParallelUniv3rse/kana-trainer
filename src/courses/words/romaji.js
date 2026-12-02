// Kana to rōmaji for words, from the kana course's readings (ITEMS). Shown only
// when the Rōmaji setting is on. Handles combos (しゃ), small っ/ッ (doubles the
// next consonant), the long vowel mark ー (repeats the last vowel), and ん
// before a vowel or y (n').
import { ITEMS } from '../../data/kana.js';

const READ = {};
for (const it of Object.values(ITEMS)) READ[it.kana] = it.romaji;

const SMALL_TSU = new Set(['っ', 'ッ']);
const LONG = 'ー';

export function toRomaji(kana) {
  const chars = [...kana];
  let out = '';
  let double = false;
  let afterN = false;
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (SMALL_TSU.has(c)) { double = true; continue; }
    if (c === LONG) {
      const v = out.match(/[aeiou]$/);
      if (v) out += v[0];
      afterN = false;
      continue;
    }
    const pair = c + (chars[i + 1] || '');
    let r;
    if (READ[pair]) { r = READ[pair]; i++; } else r = READ[c] ?? c;
    if (double) {
      out += r.startsWith('ch') ? 't' : /^[a-z]/.test(r) && !/^[aeiou]/.test(r) ? r[0] : '';
      double = false;
    }
    if (afterN && /^[aeiouy]/.test(r)) out += "'";
    afterN = c === 'ん' || c === 'ン';
    out += r;
  }
  return out;
}
