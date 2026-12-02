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
// After the last page, questionsView asks two or three picture questions with
// the word exercises, through a ctx built here (no runner, so no hearts), and
// bookFinishView shows the XP and the read count.
import * as store from '../../store.js';
import { hasVoice, stop as stopSpeaking } from '../../speech.js';
import * as router from '../../core/router.js';
import { h, esc, ICON } from '../../core/dom.js';
import { WORDS } from './content.js';
import wordKind from './kind.js';
import exerciseList from './exercises/index.js';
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

const EXERCISES = new Map(exerciseList.map((e) => [e.type, e]));

/**
 * The questions after a book, one at a time, drawn by the word exercises with
 * the runner's look (stage, footer, verdict) but no hearts and no retries.
 *   queue      the exercises (buildBookQuestions)
 *   say, settings  as for the reader
 *   onClose()  the close button (nothing is graded)
 *   onDone(results, mistakes)  after the last one: results is a Map of word
 *              id -> { missed }
 * Returns { el, state }.
 */
export function questionsView(queue, { say, settings, onClose, onDone }) {
  const el = h(`<main class="screen lesson book-quiz">
    <header class="lesson-top">
      <button class="icon-btn" type="button" data-act="close" aria-label="Close book">${ICON.close}</button>
      <div class="progress" role="progressbar" aria-label="Questions" aria-valuemin="0" aria-valuemax="${queue.length}"><span></span></div>
      <span class="book-qcount"></span>
    </header>
    <section class="stage" aria-live="polite"></section>
    <footer class="foot"><div class="foot-inner"><div class="verdict" role="status"></div><button class="btn primary check" type="button" disabled>Check</button></div></footer>
  </main>`);
  const stage = el.querySelector('.stage');
  const foot = el.querySelector('.foot');
  const verdictEl = el.querySelector('.verdict');
  const btn = el.querySelector('.check');
  const results = new Map();
  let index = 0;
  let mistakes = 0;
  let action = null;

  function setFoot({ label = 'Check', enabled = false, action: act, verdict = null }) {
    foot.classList.remove('ok', 'bad');
    verdictEl.innerHTML = '';
    if (verdict) {
      foot.classList.add(verdict.ok ? 'ok' : 'bad');
      verdictEl.innerHTML = verdict.html;
    }
    btn.textContent = label;
    btn.disabled = !enabled;
    action = act;
  }

  const mark = (id, missed) => {
    const prev = results.get(id);
    results.set(id, { missed: !!(prev?.missed || missed) });
  };

  function next() {
    stopSpeaking();
    index += 1;
    if (index >= queue.length) { onDone(results, mistakes); return; }
    showQuestion();
  }

  function answer(ex, ok, { heard = false, verdict = null, slips = 0 } = {}) {
    const it = ex.item;
    mistakes += slips + (ok ? 0 : 1);
    if (it) mark(it.id, !ok);
    if (ok && !heard && it) say(wordKind.speakText(it));
    if (!verdict) {
      verdict = ok
        ? { ok: true, html: `<b>Correct</b><span>${wordKind.verdict(it)}</span>` }
        : { ok: false, html: `<b>Not quite</b><span>${wordKind.verdict(it)}</span>` };
    }
    setFoot({ label: index === queue.length - 1 ? 'Finish' : 'Continue', enabled: true, action: next, verdict });
    progress(index + 1);
    btn.focus();
  }

  function progress(n) {
    el.querySelector('.progress span').style.width = `${(n / queue.length) * 100}%`;
    el.querySelector('.progress').setAttribute('aria-valuenow', String(n));
    el.querySelector('.book-qcount').textContent = `${Math.min(index + 1, queue.length)} / ${queue.length}`;
  }

  function showQuestion() {
    const ex = queue[index];
    stage.innerHTML = '';
    stage.className = `stage ex-${ex.type}`;
    progress(index);
    setFoot({ enabled: false });
    EXERCISES.get(ex.type).render(ex, {
      stage,
      answer: (ok, opts) => answer(ex, ok, opts),
      mark,
      setFoot,
      next,
      say,
      settings,
      item: (id) => WORDS[id],
    });
  }

  btn.addEventListener('click', () => { if (!btn.disabled) action?.(); });
  el.querySelector('[data-act="close"]').addEventListener('click', () => { stopSpeaking(); onClose?.(); });
  // The runner's number keys: 1-4 pick an option.
  el.addEventListener('keydown', (e) => {
    if (/^[1-4]$/.test(e.key) && !document.querySelector('.sheet-back')) stage.querySelectorAll('.opt')[Number(e.key) - 1]?.click();
  });
  showQuestion();
  return { el, state: () => ({ index, mistakes, results }) };
}

/**
 * After a book's questions: the XP, how many words were read and how many
 * times the book has been read, then Read again or Done.
 */
export function bookFinishView(book, { xp, count, words, streak, streakUp, onAgain, onDone }) {
  const el = h(`<main class="screen finish book-finish" data-book="${esc(book.id)}">
    <div class="book-cover-pic"></div>
    <h1>Book finished</h1>
    <p class="book-title jp" lang="ja">${esc(book.title)}</p>
    <div class="tally">
      <div><b>+${xp}</b><span>XP</span></div>
      <div><b>${words}</b><span>words read</span></div>
      <div class="${streakUp ? 'up' : ''}"><b>${streak}</b><span>day streak</span></div>
    </div>
    <p class="muted book-reads">${count === 1 ? 'First read. Read it again any time from the path or a word’s card.' : `Read ${count} times.`}</p>
    <div class="finish-actions">
      <button class="btn primary wide" type="button" data-act="done">Continue</button>
      <button class="btn secondary wide" type="button" data-act="again">Read again</button>
    </div>
  </main>`);
  el.querySelector('.book-cover-pic').appendChild(picture(book.pages[book.pages.length - 1].scene, { size: 'l' }));
  el.querySelector('[data-act="done"]').onclick = onDone;
  el.querySelector('[data-act="again"]').onclick = onAgain;
  queueMicrotask(() => el.querySelector('[data-act="done"]').focus({ preventScroll: true }));
  return { el };
}
