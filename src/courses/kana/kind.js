// The kana item kind: ids `h:あ` (hiragana) and `k:ア` (katakana).
import { ITEMS } from '../../data/kana.js';

export default {
  prefixes: ['h:', 'k:'],
  item: (id) => ITEMS[id],
  speakText: (item) => item.kana,
  verdict: (item) => `<span class="jp" lang="ja">${item.kana}</span> is ${item.romaji}`,
  chip: (item) => `<span class="jp">${item.kana}</span><small>${item.romaji}</small>`,
};
