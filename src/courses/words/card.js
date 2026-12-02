// A word's card in the ずかん: its picture, its kana in practice squares, a
// play button, the word it grows from and the words that grow from it, and its
// まる・ばつ examples, and the picture books it is in. Only pictures and kana are shown, plus rōmaji with the
// Rōmaji setting and a Peek button for the English gloss with English peek.
import * as store from '../../store.js';
import { gridSvg } from '../../trace.js';
import { h, esc, ICON, sheet } from '../../core/dom.js';
import { WORDS, wordId, growsInto } from './content.js';
import { picture } from './picture.js';
import { toRomaji } from './romaji.js';
import { pathBooks } from './path.js';
import { bookById } from './books.js';

const ARROW = '<svg class="word-link-ic" viewBox="0 0 24 24" aria-hidden="true">'
  + '<path d="M5 12h12M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Each character of `kana` in a practice square with dashed centre guides. */
export function kanaSquares(kana) {
  const chars = [...kana];
  const row = h(`<div class="word-kana" lang="ja" style="--n:${chars.length}" aria-label="${esc(kana)}" role="img"></div>`);
  for (const ch of chars) {
    const sq = h(`<span class="word-sq" aria-hidden="true"><span class="jp">${esc(ch)}</span></span>`);
    sq.prepend(gridSvg());
    row.appendChild(sq);
  }
  return row;
}

/** The word's rōmaji as HTML, or '' while the Rōmaji setting is off. */
export function romajiHtml(kana) {
  if (!store.get().settings.romaji) return '';
  return `<small class="word-romaji" lang="ja-Latn">${esc(toRomaji(kana))}</small>`;
}

/** The kana in practice squares, with the rōmaji under them when that setting is on. */
export function wordKana(kana) {
  const wrap = h('<div class="word-read"></div>');
  wrap.appendChild(kanaSquares(kana));
  wrap.insertAdjacentHTML('beforeend', romajiHtml(kana));
  return wrap;
}

/**
 * A "Peek" button that reveals the word's English gloss, or null while the
 * English peek setting is off (then the gloss is not in the page at all).
 */
export function peekButton(word) {
  if (!store.get().settings.peek || !word.en) return null;
  const row = h(`<div class="word-peek">
    <button class="btn secondary peek" type="button" aria-expanded="false">Peek</button>
  </div>`);
  const b = row.querySelector('.peek');
  b.onclick = () => {
    b.replaceWith(h(`<span class="word-en" lang="en">${esc(word.en)}</span>`));
  };
  return row;
}

/** A chip for a related word: a button when met, a "?" when not. */
function chip(id, items) {
  const w = WORDS[id];
  if (!items[id]) {
    return `<span class="chip word-chip unmet" role="img" aria-label="?"><span aria-hidden="true">?</span></span>`;
  }
  return `<button class="chip word-chip" type="button" data-word="${esc(id)}" aria-label="${esc(w.kana)}">`
    + `${picture(w.pic, { size: 's' }).outerHTML}<small class="jp" lang="ja">${esc(w.kana)}</small></button>`;
}

// The word's family on one line: the words it grows from, an arrow, the word
// itself, an arrow, the words that grow from it.
function family(word, roots, kids, items) {
  if (!roots.length && !kids.length) return '';
  const group = (label, ids) => `<span class="word-links" role="group" aria-label="${label}">${ids.map((i) => chip(i, items)).join('')}</span>`;
  return '<div class="word-family">'
    + (roots.length ? group('Grows from', roots) + ARROW : '')
    + `<span class="chip word-chip self" lang="ja"><small class="jp">${esc(word.kana)}</small></span>`
    + (kids.length ? ARROW + group('Grows into', kids) : '')
    + '</div>';
}

function maruBatsu(word) {
  if (!word.maruBatsu) return '';
  const rows = word.maruBatsu.map(([mark, pic, kana]) => {
    const k = kana || word.kana;
    return `<li class="mb-row ${mark === '⭕' ? 'mb-yes' : 'mb-no'}">`
      + `<span class="mb-mark pic-e" aria-hidden="true">${esc(mark)}</span>`
      + `${picture(pic, { label: k }).outerHTML}`
      + `<span class="jp" lang="ja">${esc(k)}</span></li>`;
  }).join('');
  return `<ul class="word-mb" lang="ja" aria-label="まる・ばつ">${rows}</ul>`;
}

/**
 * The books the word is in: a book you've finished is a button that reads it
 * again (with `startBook`), one you haven't is shown dimmed. Inside the reader
 * there is no `startBook`, so every book is shown and none opens.
 */
function bookList(id, startBook) {
  const nodes = pathBooks().filter((n) => n.words.includes(id));
  if (!nodes.length) return '';
  const read = store.get().books || {};
  const rows = nodes.map((n) => {
    const book = bookById(n.book);
    const count = read[book.id]?.count || 0;
    const cover = picture(book.pages[0].scene, { size: 's' }).outerHTML;
    const title = `<span class="jp" lang="ja">${esc(book.title)}</span>`;
    if (count && startBook) {
      return `<li><button class="word-book read" type="button" data-book="${esc(book.id)}" aria-label="Read again: ${esc(book.title)}">${cover}${title}</button></li>`;
    }
    return `<li><span class="word-book ${count ? 'read' : 'unread'}" aria-label="${esc(book.title)}${count ? '' : ', not read yet'}">${cover}${title}</span></li>`;
  }).join('');
  return `<section class="word-books" aria-label="Books"><h3 class="jp" lang="ja">えほん</h3><ul>${rows}</ul></section>`;
}

/**
 * Open the card for a met word. `say` speaks text; `startBook(bookId)`, when
 * given, lets a finished book in the card's book list be read again.
 */
export function openCard(id, opts) {
  const { say, startBook } = opts;
  const word = WORDS[id];
  if (!word) return;
  const items = store.get().items;
  const roots = word.roots.map(wordId).filter((r) => WORDS[r]);
  const body = h(`<div class="word-card" data-id="${esc(id)}">
    <div class="word-pic"></div>
    <div class="word-say"></div>
    <button class="sound" type="button" data-act="say" aria-label="Play sound">${ICON.sound}</button>
    ${family(word, roots, growsInto(id), items)}
    ${maruBatsu(word)}
    ${bookList(id, startBook)}
  </div>`);
  body.querySelector('.word-pic').appendChild(picture(word.pic, { label: word.kana, size: 'l' }));
  body.querySelector('.word-say').appendChild(wordKana(word.kana));
  const peek = peekButton(word);
  if (peek) body.querySelector('.sound').after(peek);
  const close = sheet(body);
  body.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act === 'say') say(word.kana);
    else if (b.dataset.word) { close(); openCard(b.dataset.word, opts); }
    else if (b.dataset.book) { close(); startBook(b.dataset.book); }
  });
  say(word.kana);
}
