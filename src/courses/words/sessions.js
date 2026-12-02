// Starting word lessons, reviews and picture books. Lessons and reviews build a
// queue and hand it to the runner, which gives them hearts, XP, the streak and
// spaced repetition, as for kana. A book is read in the reader (book.js), then
// its picture questions run in the reader's own question view: no hearts.
import * as store from '../../store.js';
import { isLearned } from '../../srs.js';
import { hasVoice } from '../../speech.js';
import { run, say, active } from '../../core/runner.js';
import * as router from '../../core/router.js';
import { h, esc, sheet } from '../../core/dom.js';
import { WORDS } from './content.js';
import { buildWordLesson, buildWordReview, buildNewWordsLesson, buildBookQuestions, dueWords } from './lesson.js';
import { lessonById } from './path.js';
import { bookById, bookNodeId } from './books.js';
import { MAX_NEW } from './book-check.js';
import { openBook, questionsView, bookFinishView } from './book.js';
import { pic } from './ui.js';

export function startWordLesson(lessonId) {
  const st = store.get();
  const queue = buildWordLesson(lessonId, st.items, { voice: hasVoice(), sayIt: st.settings.sayIt });
  const { group, lesson } = lessonById(lessonId);
  run({ kind: 'lesson', lessonId, title: lesson.type === 'review' ? `${group.title} review` : group.title, queue, retry: () => startWordLesson(lessonId) });
}

export function startWordPractice() {
  const st = store.get();
  const ids = dueWords(st.items);
  if (!ids.length) return;
  const queue = buildWordReview(ids, st.items, { voice: hasVoice(), size: Math.max(8, Math.min(14, ids.length * 2)) });
  run({ kind: 'practice', title: 'Review', queue, retry: startWordPractice });
}

/* ---------- picture books ---------- */

/** XP for a finished book, and the bonus when every question was right. */
export const BOOK_XP = 10;
export const BOOK_PERFECT_XP = 5;

/** The book's path node. */
export const bookNode = (bookId) => lessonById(bookNodeId(bookId))?.lesson || null;

/** The book's content words you don't know yet (never graded). */
export const unknownWords = (node, items) => node.words.filter((id) => !isLearned(items[id]));

/**
 * A book node's state for the path: `unknown` its words you don't know yet,
 * `done` read at least once, `open` when it has at most MAX_NEW unknown words
 * (or it was read, or Unlock all is on).
 */
export function bookState(node, st = store.get()) {
  const unknown = unknownWords(node, st.items);
  const done = !!st.done[node.id];
  return { unknown, done, open: done || !!st.settings.unlockAll || unknown.length <= MAX_NEW };
}

// A book waiting for its pre-book lesson to finish: { bookId, xp } with the
// XP total before the lesson. The runner has no "after" hook, so the Words tab
// checks it on its next draw (resumeBook): a completed lesson added XP.
let pending = null;

/**
 * Open a book from the path or a ずかん card. With words you don't know yet, a
 * sheet offers a short lesson for them first (at most MAX_NEW; more only with
 * Unlock all); the book opens when that lesson is complete.
 */
export function startBook(bookId) {
  const node = bookNode(bookId);
  const book = bookById(bookId);
  if (!node || !book) return;
  const st = store.get();
  const fresh = unknownWords(node, st.items).slice(0, MAX_NEW);
  if (!fresh.length) { readBook(bookId); return; }
  const n = fresh.length;
  const body = h(`<div class="word-sheet book-first" data-book="${esc(bookId)}">
    <h2><span class="jp" lang="ja">${esc(book.title)}</span></h2>
    <p class="muted">This book has ${n} word${n === 1 ? '' : 's'} you haven’t learned yet. Learn ${n === 1 ? 'it' : 'them'} first, then the book opens.</p>
    <div class="chips word-sheet-pics" aria-hidden="true">${fresh.map((id) => `<span class="chip word-chip">${pic(WORDS[id], { size: 's', label: '' })}</span>`).join('')}</div>
    <button class="btn primary wide" type="button" data-act="learn">Learn ${n} new word${n === 1 ? '' : 's'}</button>
  </div>`);
  const close = sheet(body);
  body.querySelector('[data-act="learn"]').onclick = () => {
    close();
    const now = store.get();
    pending = { bookId, xp: now.xp };
    const queue = buildNewWordsLesson(fresh, now.items, { voice: hasVoice(), sayIt: now.settings.sayIt });
    run({ kind: 'lesson', lessonId: null, title: book.title, queue, retry: () => startBook(bookId) });
  };
}

/**
 * Called whenever the Words tab draws: after a pre-book lesson's finish
 * screen, opens the book if the lesson was completed (it added XP), and
 * forgets it if the lesson was quit or ran out of hearts.
 */
export function resumeBook() {
  if (!pending || active()) return;
  const { bookId, xp } = pending;
  pending = null;
  // Open after the current render has finished drawing the tab.
  if (store.get().xp > xp) queueMicrotask(() => readBook(bookId));
}

/** Read a book now: the reader, then its questions, then grading. */
export function readBook(bookId) {
  openBook(bookId, { say, onFinish: () => askQuestions(bookId) });
}

function show(view) {
  router.setFullScreen(() => router.rootEl().appendChild(view.el));
  router.render();
}

function leave() {
  router.setFullScreen(null);
  router.render();
}

function askQuestions(bookId) {
  const node = bookNode(bookId);
  const st = store.get();
  const n = node.words.length >= 6 ? 3 : 2;
  const queue = buildBookQuestions(node.words, st.items, { voice: hasVoice(), n });
  show(questionsView(queue, {
    say,
    settings: st.settings,
    onClose: leave,
    onDone: (results, mistakes) => finishBook(bookId, results, mistakes),
  }));
}

/**
 * A finished book: every content word is graded as a review (missed when its
 * question was answered wrong), the read is counted in `books`, the node is
 * marked done, and XP goes to the shared total.
 */
export function gradeBook(bookId, results = new Map(), mistakes = 0) {
  const node = bookNode(bookId);
  const graded = new Map(node.words.map((id) => [id, { missed: !!results.get(id)?.missed }]));
  const xp = BOOK_XP + (mistakes === 0 ? BOOK_PERFECT_XP : 0);
  const streakBefore = store.currentStreak();
  store.applySession({ results: graded, lessonId: node.id, completed: true, xp });
  const read = store.recordBook(bookId);
  const streak = store.currentStreak();
  return { xp, count: read.count, words: node.words.length, streak, streakUp: streak > streakBefore };
}

function finishBook(bookId, results, mistakes) {
  show(bookFinishView(bookById(bookId), {
    ...gradeBook(bookId, results, mistakes),
    onAgain: () => { leave(); startBook(bookId); },
    onDone: leave,
  }));
}
