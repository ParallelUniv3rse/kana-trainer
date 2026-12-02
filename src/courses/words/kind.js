// The word item kind: ids `w:いぬ`. A word is shown by its picture and its kana,
// each character in a practice square; rōmaji only when the Rōmaji setting is
// on, and never English.
import { WORDS } from './content.js';
import { picture } from './picture.js';
import { esc } from '../../core/dom.js';
import { kanaSquares, romajiHtml } from './card.js';

const pic = (item, size) => picture(item.pic, { label: item.kana, size }).outerHTML;

function verdict(item) {
  const romaji = romajiHtml(item.kana);
  return `<span class="word-verdict">${pic(item, 'm')}`
    + `<span class="word-verdict-kana">${kanaSquares(item.kana).outerHTML}${romaji}</span></span>`;
}

export default {
  prefixes: ['w:'],
  item: (id) => WORDS[id],
  speakText: (item) => item.kana,
  verdict,
  // The finish screen's cell is sized for one kana; .word-cell (styles.css)
  // widens it so the picture and the whole word fit on one line.
  chip: (item) => `<span class="word-cell" style="--n:${[...item.kana].length}">${pic(item, 's')}`
    + `<small class="jp" lang="ja">${esc(item.kana)}</small></span>`,
};
