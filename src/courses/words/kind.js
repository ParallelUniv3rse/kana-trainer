// The word item kind: ids `w:いぬ`. A word is shown by its picture and kana only,
// never rōmaji or English.
import { esc } from '../../core/dom.js';
import { WORDS } from './content.js';
import { picture } from './picture.js';

const pic = (item, size) => picture(item.pic, { label: item.kana, size }).outerHTML;

export default {
  prefixes: ['w:'],
  item: (id) => WORDS[id],
  speakText: (item) => item.kana,
  verdict: (item) => `${pic(item, 's')} <span class="jp" lang="ja">${esc(item.kana)}</span>`,
  chip: (item) => `${pic(item, 's')}<small class="jp" lang="ja">${esc(item.kana)}</small>`,
};
