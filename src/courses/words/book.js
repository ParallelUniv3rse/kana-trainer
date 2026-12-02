// The picture book reader: a full-screen view the words course draws itself,
// without the lesson runner and without hearts. First a mode choice, then one
// page at a time: the scene (picture.js), the line as large running kana with
// each word a button, Back and Next, and a page count.
//   Listen       each line is spoken; the page turns when the voice ends
//   Read along   each line is spoken, then a "Say it" pause ("Mouth it" with
//                Quiet) and an "I said it" button; with Say it off, no pause
//   Read alone   no voice until a word is tapped
// Tapping a content word speaks it and opens its ずかん card; a sound word or
// particle is only spoken. Buttons and prompts are English, book text is kana.
import * as store from '../../store.js';
import { hasVoice, stop as stopSpeaking } from '../../speech.js';
import * as router from '../../core/router.js';
import { h, esc, ICON } from '../../core/dom.js';
import { WORDS } from './content.js';
import { picture } from './picture.js';
import { openCard } from './card.js';
import { bookById, lineParts, resolveWord } from './books.js';

export const MODES = [
  { id: 'listen', name: 'Listen', note: 'Hear each page. Pages turn by themselves.' },
  { id: 'along', name: 'Read along', note: 'Hear each line, then say it yourself.' },
  { id: 'alone', name: 'Read alone', note: 'No voice. Tap a word to hear it.' },
];

/** Roughly how long the voice takes to say a line (rate 0.8). */
export const lineTime = (text) => 700 + [...String(text).replace(/\s/g, '')].length * 230;

// Pause after the voice ends before a Listen page turns.
const TURN_PAUSE = 700;

/**
 * Calls `done` once `text` has been said: when the browser's speechSynthesis
 * stops speaking, or, where it can't tell (no voice, sound off, a stand-in
 * voice), after lineTime(text). Returns a cancel function.
 */
function whenSaid(text, audible, done) {
  const start = Date.now();
  const est = lineTime(text);
  let timer = null;
  const tick = () => {
    const t = Date.now() - start;
    const speaking = audible ? globalThis.speechSynthesis?.speaking : undefined;
    const over = typeof speaking === 'boolean'
      ? (!speaking && t > 400) || t > est * 3 + 4000
      : t >= est;
    if (over) { timer = null; done(); } else timer = setTimeout(tick, 150);
  };
  timer = setTimeout(tick, 150);
  return () => { if (timer) clearTimeout(timer); timer = null; };
}

/**
 * The reader for `book` as an element that redraws itself.
 *   say(text)   speaks (the store's sound setting applies)
 *   settings    the store's settings (sound, sayIt, quiet)
 *   onClose()   the close button
 *   onFinish()  after the last page; without it the reader shows "The end"
 * Returns { el, destroy }.
 */
export function readerView(book, { say, settings, onClose, onFinish }) {
  const el = h(`<main class="screen book-reader" data-book="${esc(book.id)}"></main>`);
  const s = { phase: 'modes', mode: 'listen', page: 0, waiting: false, paused: false };
  let cancel = null;
  const audible = () => hasVoice() && !!settings.sound;
  const clear = () => { cancel?.(); cancel = null; };

  const top = (label) => {
    const head = h(`<header class="book-top">
      <button class="icon-btn" type="button" data-act="close" aria-label="Close book">${ICON.close}</button>
      <span class="book-count">${label}</span>
    </header>`);
    return head;
  };

  function drawModes() {
    el.appendChild(top(''));
    const box = h(`<section class="book-cover">
      <div class="book-cover-pic"></div>
      <h1 class="book-title jp" lang="ja">${esc(book.title)}</h1>
      <p class="muted">${book.pages.length} pages</p>
      <div class="book-modes" role="radiogroup" aria-label="How to read">
        ${MODES.map((m) => `<button class="book-mode" type="button" role="radio" data-mode="${m.id}" aria-checked="${m.id === s.mode}">
          <b>${m.name}</b><small>${m.note}</small></button>`).join('')}
      </div>
      <button class="btn primary wide" type="button" data-act="begin">Start reading</button>
    </section>`);
    box.querySelector('.book-cover-pic').appendChild(picture(book.pages[0].scene, { size: 'l' }));
    el.appendChild(box);
  }

  // Each word with the punctuation after it is one unit that never breaks, so
  // a 。 or ！ doesn't wrap onto a line of its own; lines break at spaces.
  function lineHtml(text) {
    let html = '';
    let open = false;
    lineParts(text).forEach((p, i) => {
      const lead = p.text.match(/^\S*/)[0];
      const rest = p.text.slice(lead.length);
      if (!p.word) {
        html += esc(lead);
        if (rest) { if (open) html += '</span>'; open = false; html += esc(rest); }
        return;
      }
      if (open) html += '</span>';
      html += '<span class="book-unit">';
      open = true;
      const r = resolveWord(p.text, WORDS);
      if (!r) { html += `<span class="book-w">${esc(p.text)}</span>`; return; }
      const data = r.kind === 'word' ? `data-word="${esc(r.id)}"` : 'data-sound="1"';
      html += `<button class="book-w" type="button" data-i="${i}" ${data}>${esc(p.text)}</button>`;
    });
    return open ? `${html}</span>` : html;
  }

  function drawPage() {
    const page = book.pages[s.page];
    const last = s.page === book.pages.length - 1;
    el.appendChild(top(`${s.page + 1} / ${book.pages.length}`));
    const sayPrompt = s.mode === 'along' && s.waiting;
    const view = h(`<section class="book-page${s.turned ? ` turn-${s.turned}` : ''}" aria-live="polite">
      <div class="book-scene"></div>
      <p class="book-line jp" lang="ja" data-line="${esc(page.text)}">${lineHtml(page.text)}</p>
      <div class="book-say">
        <button class="sound" type="button" data-act="line" aria-label="Play page">${ICON.sound}</button>
        ${sayPrompt ? `<span class="book-prompt">${settings.quiet ? 'Mouth it' : 'Say it'}</span>` : ''}
      </div>
    </section>`);
    view.querySelector('.book-scene').appendChild(picture(page.scene, { size: 'l', label: page.text }));
    el.appendChild(view);
    const nav = h(`<nav class="book-nav" aria-label="Pages">
      <button class="btn secondary" type="button" data-act="back" ${s.page === 0 ? 'disabled' : ''}>Back</button>
      ${sayPrompt
        ? '<button class="btn primary" type="button" data-act="said">I said it</button>'
        : `<button class="btn primary" type="button" data-act="next">${last ? 'Finish' : 'Next'}</button>`}
    </nav>`);
    el.appendChild(nav);
  }

  function drawEnd() {
    el.appendChild(top(''));
    el.appendChild(h(`<section class="book-end">
      <div class="book-cover-pic"></div>
      <h1>The end</h1>
      <div class="row center">
        <button class="btn secondary" type="button" data-act="again">Read again</button>
        <button class="btn primary" type="button" data-act="close">Done</button>
      </div></section>`));
    el.querySelector('.book-cover-pic').appendChild(picture(book.pages[book.pages.length - 1].scene, { size: 'l' }));
  }

  function draw() {
    el.innerHTML = '';
    if (s.phase === 'modes') drawModes();
    else if (s.phase === 'end') drawEnd();
    else drawPage();
    s.turned = null;
    el.querySelector('[data-act="next"], [data-act="said"], [data-act="begin"]')?.focus({ preventScroll: true });
  }

  /** Show page i and start its mode's voice. */
  function show(i, dir = null) {
    clear();
    s.page = i;
    s.waiting = false;
    s.paused = false;
    s.turned = dir;
    draw();
    const text = book.pages[i].text;
    if (s.mode === 'alone') return;
    say(text);
    cancel = whenSaid(text, audible(), () => {
      cancel = null;
      if (s.mode === 'listen') {
        if (s.paused) return;
        cancel = after(TURN_PAUSE, () => { cancel = null; if (!s.paused) next(); });
      } else if (settings.sayIt) {
        s.waiting = true;
        draw();
      }
    });
  }

  const after = (ms, fn) => { const t = setTimeout(fn, ms); return () => clearTimeout(t); };

  function next() {
    if (s.page < book.pages.length - 1) return show(s.page + 1, 'next');
    finish();
  }

  function finish() {
    clear();
    if (onFinish) return onFinish();
    s.phase = 'end';
    draw();
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (b.dataset.mode) {
      s.mode = b.dataset.mode;
      el.querySelectorAll('.book-mode').forEach((m) => m.setAttribute('aria-checked', String(m === b)));
    } else if (act === 'begin') {
      s.phase = 'page';
      show(0);
    } else if (act === 'close') {
      onClose?.();
    } else if (act === 'next') {
      next();
    } else if (act === 'back') {
      if (s.page > 0) show(s.page - 1, 'back');
    } else if (act === 'said') {
      clear();
      // Say it (not Quiet) plays the line again, as in lessons, then turns.
      if (!settings.quiet && audible()) {
        const text = book.pages[s.page].text;
        say(text);
        b.disabled = true;
        cancel = whenSaid(text, true, () => { cancel = null; next(); });
      } else next();
    } else if (act === 'line') {
      say(book.pages[s.page].text);
    } else if (b.classList.contains('book-w')) {
      // A tapped word pauses Listen's page turn; Next carries on.
      if (s.mode === 'listen') { clear(); s.paused = true; }
      if (b.dataset.word) openCard(b.dataset.word, { say });
      else say(b.textContent);
    }
  });

  const onKey = (e) => {
    if (s.phase !== 'page' || document.querySelector('.sheet-back') || !el.isConnected) return;
    if (e.key === 'ArrowRight') el.querySelector('[data-act="next"], [data-act="said"]')?.click();
    if (e.key === 'ArrowLeft') el.querySelector('[data-act="back"]')?.click();
  };
  document.addEventListener('keydown', onKey);

  draw();
  return {
    el,
    destroy() { clear(); document.removeEventListener('keydown', onKey); },
    /** For tests and the smoke run: the reader's state. */
    state: () => ({ phase: s.phase, mode: s.mode, page: s.page, waiting: s.waiting }),
  };
}

let open = null;

/** Open a book full screen over the tabs. `onFinish` runs after the last page. */
export function openBook(bookId, { say, onFinish } = {}) {
  const book = bookById(bookId);
  if (!book) return;
  closeBook(false);
  const close = () => closeBook();
  open = readerView(book, {
    say,
    settings: store.get().settings,
    onClose: close,
    onFinish: onFinish && (() => { closeBook(false); onFinish(); }),
  });
  const view = open;
  router.setFullScreen(() => router.rootEl().appendChild(view.el));
  router.render();
}

/** Close the reader and go back to the tabs (with `render`). */
export function closeBook(render = true) {
  if (!open) return;
  open.destroy();
  open = null;
  stopSpeaking();
  router.setFullScreen(null);
  if (render) router.render();
}
