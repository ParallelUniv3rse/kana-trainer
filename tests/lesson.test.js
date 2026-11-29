// The kana lesson, review and drill builders (src/courses/kana/lesson.js)
// under a seeded Math.random: queue length and exercise types.
import { test, eq, ok, seeded } from './harness.js';
import { buildLesson, buildReview, buildDrill, checkRomaji } from '../src/courses/kana/lesson.js';
import { ITEMS } from '../src/data/kana.js';

// Learned records with nothing due (due far in the future), so Date.now() doesn't matter.
const FUTURE = 8.64e15;
const learned = (ids, box) => Object.fromEntries(ids.map((id) => [id, { box, due: FUTURE, lapses: 0, reviews: box, last: 0 }]));
const VOWELS = ['h:あ', 'h:い', 'h:う', 'h:え', 'h:お'];
const K_ROW = ['h:か', 'h:き', 'h:く', 'h:け', 'h:こ'];
const types = (q) => q.map((ex) => ex.type);
const SEED = 42;

const check = (name, q, expected) => eq(types(q), expected, `${name} types`);
// Every exercise refers to a real item and carries valid options.
function wellFormed(q) {
  for (const ex of q) {
    if (ex.type === 'match') { ok(ex.items.length >= 3 && ex.items.length <= 5, 'match size'); continue; }
    ok(ITEMS[ex.item.id] === ex.item, `${ex.type} item`);
    if (ex.options) {
      eq(ex.options.length, 4, `${ex.type} options`);
      ok(ex.options.includes(ex.item.id), `${ex.type} options include the answer`);
      eq(new Set(ex.options.map((id) => ITEMS[id].romaji)).size, 4, `${ex.type} options read differently`);
    }
  }
}

test('kana lesson builder: first lesson', () => {
  const q = seeded(SEED, () => buildLesson('h-vowels-1', {}, { voice: true }));
  check('first lesson', q, EXPECT['first lesson']);
  eq(types(q).slice(0, 6), ['intro', 'pick-reading', 'intro', 'pick-reading', 'intro', 'pick-reading'], 'head');
  eq(q.filter((ex) => ex.type === 'intro').map((ex) => ex.item.id), ['h:あ', 'h:い', 'h:う'], 'intros');
  wellFormed(q);
  eq(types(seeded(SEED, () => buildLesson('h-vowels-1', {}, { voice: true }))), types(q), 'same seed, same queue');
});

test('kana lesson builder: mixes in learned characters, no listening without a voice', () => {
  const q = seeded(SEED, () => buildLesson('h-k-1', learned(VOWELS, 3), { voice: false }));
  check('second unit lesson', q, EXPECT['second unit lesson']);
  ok(!types(q).includes('listen'), 'no listen');
  eq(q.filter((ex) => ex.item && VOWELS.includes(ex.item.id) && ex.type !== 'match').length, 4, 'four review exercises');
  wellFormed(q);
});

test('kana review builder: unit review', () => {
  const q = seeded(SEED, () => buildLesson('h-vowels-review', learned(VOWELS, 2), { voice: true }));
  check('unit review', q, EXPECT['unit review']);
  eq(q.length, 14, 'twelve exercises, a trace and a match');
  eq(q.filter((ex) => ex.type === 'trace').length, 1, 'one trace');
  eq(q[q.length - 1].type, 'match', 'ends with match');
  wellFormed(q);
});

test('kana review builder: practice size', () => {
  const ids = [...VOWELS, ...K_ROW];
  const q = seeded(SEED, () => buildReview(ids, learned(ids, 6), { voice: true, size: 14 }));
  check('practice', q, EXPECT.practice);
  eq(q.length, 16, 'size plus trace and match');
  wellFormed(q);
});

test('kana drill builder', () => {
  const ids = ['h:あ', 'k:ア', 'h:きゃ', 'k:シ'];
  const q = seeded(SEED, () => buildDrill(ids, learned(['h:あ'], 4), { voice: false, size: 20 }));
  check('drill', q, EXPECT.drill);
  eq(q.length, 23, 'twenty, a trace and two matches');
  eq(q.filter((ex) => ex.type === 'match').length, 2, 'matches');
  ok(!types(q).includes('listen'), 'no listen');
  for (let i = 1; i < q.length; i++) {
    if (q[i].item && q[i - 1].item) ok(q[i].item.id !== q[i - 1].item.id || q[i].type === 'trace' || q[i - 1].type === 'trace', `no repeat at ${i}`);
  }
  wellFormed(q);
});

test('kana romaji check accepts alternatives', () => {
  ok(checkRomaji(ITEMS['h:し'], ' SHI '), 'shi');
  ok(checkRomaji(ITEMS['h:し'], 'si'), 'si');
  ok(!checkRomaji(ITEMS['h:し'], 'chi'), 'not chi');
});

// Exercise types for seed 42, recorded from the builders as they stand (moved unchanged from src/lesson.js).
const EXPECT = {
  "first lesson": ['intro', 'pick-reading', 'intro', 'pick-reading', 'intro', 'pick-reading', 'trace', 'trace', 'type', 'listen', 'type', 'pick-char', 'trace', 'pick-char', 'type', 'match'],
  "second unit lesson": ['intro', 'pick-reading', 'intro', 'pick-reading', 'intro', 'pick-reading', 'pick-char', 'pick-char', 'pick-reading', 'type', 'type', 'pick-reading', 'trace', 'trace', 'pick-char', 'type', 'trace', 'type', 'type', 'match'],
  "unit review": ['pick-reading', 'pick-reading', 'pick-char', 'pick-char', 'pick-reading', 'pick-reading', 'trace', 'pick-reading', 'pick-reading', 'pick-char', 'pick-reading', 'pick-reading', 'pick-reading', 'match'],
  practice: ['listen', 'type', 'type', 'type', 'type', 'type', 'listen', 'trace', 'type', 'type', 'type', 'type', 'listen', 'type', 'type', 'match'],
  drill: ['type', 'pick-reading', 'pick-char', 'pick-char', 'pick-char', 'pick-char', 'pick-reading', 'pick-reading', 'pick-char', 'pick-char', 'match', 'trace', 'pick-reading', 'pick-char', 'pick-reading', 'pick-char', 'pick-char', 'type', 'pick-char', 'type', 'pick-reading', 'match', 'pick-reading'],
};
