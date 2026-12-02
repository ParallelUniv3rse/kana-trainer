// Book nodes, the pre-book lesson, the questions, grading and rereading
// (src/courses/words/sessions.js, book.js, nodes.js, card.js, src/store.js).
import { test, eq, ok, seeded } from './harness.js';
import * as store from '../src/store.js';
import { WORDS } from '../src/courses/words/content.js';
import { pathBooks } from '../src/courses/words/path.js';
import { nodeTypes } from '../src/courses/words/nodes.js';
import { openCard } from '../src/courses/words/card.js';
import { questionsView } from '../src/courses/words/book.js';
import { buildBookQuestions, buildNewWordsLesson } from '../src/courses/words/lesson.js';
import { bookNode, bookState, unknownWords, gradeBook, BOOK_XP, BOOK_PERFECT_XP } from '../src/courses/words/sessions.js';
import { newRecord, grade } from '../src/srs.js';

const KEY = 'kana.progress.v1';
const learned = () => grade(newRecord(), true, Date.now() - 1e9);

// Run fn with the saved progress and the live state put back afterwards.
async function keeping(fn) {
  const raw = localStorage.getItem(KEY);
  const st = store.get();
  const saved = JSON.parse(JSON.stringify({ items: st.items, done: st.done, xp: st.xp, days: st.days, streak: st.streak, books: st.books, settings: st.settings }));
  try {
    await fn(st);
  } finally {
    Object.assign(st, saved);
    if (raw === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, raw);
    document.querySelector('.sheet-back')?.remove();
  }
}

test('book flow: old saved progress without books loads', async () => {
  const raw = localStorage.getItem(KEY);
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, items: {}, done: {}, xp: 12 }));
    const fresh = await import(`../src/store.js?nobooks=${Date.now()}`);
    eq(fresh.get().books, {}, 'books defaults to {}');
    eq(fresh.get().xp, 12, 'xp kept');
    eq(fresh.recordBook('x'), { count: 1, last: fresh.dayKey() }, 'a read is counted');
  } finally {
    if (raw === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, raw);
  }
});

test('book flow: a book opens with at most four unknown words', () => keeping((st) => {
  st.settings.unlockAll = false;
  st.done = {};
  const node = bookNode('inaiinaibaa');
  st.items = {};
  eq(unknownWords(node, st.items).length, 5, 'five words, none known');
  eq(bookState(node, st).open, false, 'locked with five');
  st.items = { 'w:ワンワン': learned() };
  const s = bookState(node, st);
  eq([s.open, s.unknown.length], [true, 4], 'open with four');
  st.settings.unlockAll = true;
  st.items = {};
  eq(bookState(node, st).open, true, 'Unlock all opens it');
  st.settings.unlockAll = false;
  st.done[node.id] = true;
  eq(bookState(node, st).open, true, 'a finished book stays open');
}));

test('book flow: a locked book node shows how many new words it has', () => {
  const node = bookNode('mogumogu');
  const group = { id: 'food', title: 'たべもの' };
  const locked = nodeTypes.get('book').draw({ lesson: node, group, state: 'locked', current: false, done: false, x: 0, unknown: 7 });
  ok(locked.includes('7 new'), 'count on the node');
  ok(locked.includes('7 new words, locked'), 'count in the label');
  ok(locked.includes('book-node') && locked.includes('disabled'), 'book style, locked');
  const open = nodeTypes.get('book').draw({ lesson: node, group, state: 'open', current: false, done: false, x: 0, unknown: 2 });
  ok(!open.includes('new'), 'no count when open');
});

test('book flow: the pre-book lesson teaches the unknown words', () => seeded(5, () => {
  const fresh = ['w:いないいないばあ', 'w:ママ'];
  const q = buildNewWordsLesson(fresh, {}, { voice: true, sayIt: true });
  eq(q.filter((e) => e.type === 'new-word').map((e) => e.item.id), fresh, 'a new word card each');
  ok(q.every((e) => (e.type === 'pairs' ? e.items.every((w) => fresh.includes(w.id)) : fresh.includes(e.item.id))), 'only those words');
}));

test('book flow: two or three picture questions from the book', () => {
  const node = bookNode('mogumogu');
  for (const voice of [true, false]) {
    seeded(voice ? 3 : 4, () => {
      const q = buildBookQuestions(node.words, {}, { voice, n: 3 });
      eq(q.length, 3, 'three');
      ok(q.every((e) => node.words.includes(e.item.id)), 'about the book');
      ok(q.every((e) => e.options.includes(e.item.id) && e.options.length === 4), 'four options with the answer');
      const types = q.map((e) => e.type);
      if (voice) ok(types.includes('listen-pick') && types.includes('what-is-this'), `both types: ${types}`);
      else eq(types, ['what-is-this', 'what-is-this', 'what-is-this'], 'no listening without a voice');
    });
  }
});

test('book flow: the questions run without hearts and report each word', () => {
  const node = bookNode('mogumogu');
  const queue = seeded(9, () => buildBookQuestions(node.words, {}, { voice: false, n: 2 }));
  const said = [];
  let done = null;
  const v = questionsView(queue, { say: (t) => said.push(t), settings: store.get().settings, onDone: (r, m) => { done = { r, m }; } });
  document.body.appendChild(v.el);
  try {
    ok(!v.el.querySelector('.hearts'), 'no hearts');
    const pick = (right) => {
      const id = queue[v.state().index].item.id;
      const opt = [...v.el.querySelectorAll('.opt')].find((o) => (o.dataset.v === id) === right);
      opt.click();
      v.el.querySelector('.check').click();
      v.el.querySelector('.check').click();
    };
    pick(false);
    pick(true);
    ok(done, 'done after the last question');
    eq(done.m, 1, 'one mistake');
    eq(done.r.get(queue[0].item.id), { missed: true }, 'missed word');
    eq(done.r.get(queue[1].item.id), { missed: false }, 'right word');
  } finally { v.el.remove(); }
});

test('book flow: finishing grades the words, counts the read, marks done, gives XP', () => keeping((st) => {
  const node = bookNode('inaiinaibaa');
  st.items = {};
  st.done = {};
  st.books = {};
  const xp = st.xp;
  const r1 = gradeBook('inaiinaibaa', new Map([['w:ママ', { missed: true }]]), 1);
  eq(r1.xp, BOOK_XP, 'XP without the perfect bonus');
  eq(st.xp, xp + BOOK_XP, 'shared XP total');
  ok(node.words.every((id) => st.items[id]?.reviews === 1), 'every word graded once');
  eq(st.items['w:ママ'].lapses, 1, 'a missed word lapses');
  eq(st.done[node.id], true, 'node done');
  eq(st.books.inaiinaibaa.count, 1, 'read once');
  eq(st.books.inaiinaibaa.last, store.dayKey(), 'last date');
  const saved = JSON.parse(localStorage.getItem(KEY));
  eq(saved.books.inaiinaibaa.count, 1, 'saved');
  const r2 = gradeBook('inaiinaibaa', new Map(), 0);
  eq([r2.xp, r2.count], [BOOK_XP + BOOK_PERFECT_XP, 2], 'a reread counts again');
  ok(node.words.every((id) => st.items[id].reviews === 2), 'a reread grades again');
}));

test('book flow: a word card lists its books; a finished one reads again', () => keeping((st) => {
  st.books = { inaiinaibaa: { count: 1, last: store.dayKey() } };
  const opened = [];
  openCard('w:ワンワン', { say: () => {}, startBook: (id) => opened.push(id) });
  const card = document.querySelector('.sheet .word-card');
  const ids = pathBooks().filter((n) => n.words.includes('w:ワンワン')).map((n) => n.book);
  eq(ids, ['inaiinaibaa', 'doubutsu'], 'the books with ワンワン');
  eq(card.querySelectorAll('.word-books .word-book').length, 2, 'both listed');
  ok(card.querySelector('.word-book.unread[aria-label$="not read yet"]'), 'an unread book is not a button');
  ok(!/[A-Za-z]/.test(card.textContent), `no Latin text: ${card.textContent}`);
  card.querySelector('button.word-book[data-book="inaiinaibaa"]').click();
  eq(opened, ['inaiinaibaa'], 'reads again');
  ok(!document.querySelector('.sheet .word-card'), 'card closed');
  // Inside the reader there is no startBook: listed, not buttons.
  openCard('w:ワンワン', { say: () => {} });
  ok(!document.querySelector('.sheet button.word-book'), 'no book buttons in the reader');
  ok(WORDS['w:ワンワン'], 'word exists');
}));
