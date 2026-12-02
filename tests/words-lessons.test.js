// The words path (src/courses/words/path.js), the word lesson and review
// builders (src/courses/words/lesson.js) under a seeded Math.random, and the
// word exercises' registration.
import { test, eq, ok, seeded } from './harness.js';
import words from '../src/courses/words/course.js';
import kana from '../src/courses/kana/course.js';
import { makeRegistry } from '../src/core/registry.js';
import { WORDS, GROUPS, growsInto } from '../src/courses/words/content.js';
import { canonical } from '../src/courses/words/check.js';
import { PATH, pathLessons, lessonSizes, buildPath, frontier } from '../src/courses/words/path.js';
import { buildWordLesson, buildWordReview, dueWords, dueWordCount, pairsOf } from '../src/courses/words/lesson.js';

const FUTURE = 8.64e15;
const learned = (ids, box = 3, due = FUTURE) => Object.fromEntries(ids.map((id) => [id, { box, due, lapses: 0, reviews: box, last: 0 }]));
const types = (q) => q.map((ex) => ex.type);
const SEED = 42;
const CHOICE = ['listen-pick', 'what-is-this', 'karuta', 'baby-word'];
const SEVEN = ['new-word', 'listen-pick', 'what-is-this', 'karuta', 'baby-word', 'pairs', 'maru-batsu'];

// Every exercise names a real word; choice exercises have the answer among
// four options (six for karuta), all with different pictures and kana, and
// none of the answer's family. Baby word to word pairs a stage 0 root with
// the word, and no wrong option grows from it. Pairs has 3–5 words with
// different pictures and kana. Maru or batsu has a mark and a picture.
function wellFormed(q, allowed = null) {
  for (const ex of q) {
    if (ex.type === 'pairs') {
      ok(ex.items.length >= 3 && ex.items.length <= 5, `pairs has ${ex.items.length} words`);
      ok(ex.items.every((w) => WORDS[w.id] === w), 'pairs items');
      eq(new Set(ex.items.map((w) => canonical(w.pic))).size, ex.items.length, 'pairs pictures differ');
      eq(new Set(ex.items.map((w) => w.kana)).size, ex.items.length, 'pairs kana differ');
      continue;
    }
    ok(WORDS[ex.item.id] === ex.item, `${ex.type} item`);
    if (ex.type === 'maru-batsu') {
      ok(['⭕', '❌'].includes(ex.mark), 'maru-batsu mark');
      ok(ex.pic, 'maru-batsu picture');
      if (!ex.item.maruBatsu) eq(ex.mark === '⭕', canonical(ex.pic) === canonical(ex.item.pic), 'maru-batsu ⭕ only for its own picture');
      continue;
    }
    if (!CHOICE.includes(ex.type)) continue;
    eq(ex.options.length, ex.type === 'karuta' ? 6 : 4, `${ex.type} options`);
    ok(ex.options.includes(ex.item.id), `${ex.type} options include the answer`);
    eq(new Set(ex.options.map((id) => canonical(WORDS[id].pic))).size, ex.options.length, `${ex.type} pictures differ`);
    eq(new Set(ex.options.map((id) => WORDS[id].kana)).size, ex.options.length, `${ex.type} kana differ`);
    const fam = [...ex.item.roots.map((k) => `w:${k}`), ...growsInto(ex.item.id)];
    ok(!ex.options.some((id) => fam.includes(id)), `${ex.type} options leave out ${ex.item.kana}'s family`);
    if (ex.type === 'baby-word') {
      eq(WORDS[ex.baby].stage, 0, 'baby word is stage 0');
      ok(ex.item.roots.includes(WORDS[ex.baby].kana), `${ex.item.kana} grows from ${WORDS[ex.baby].kana}`);
      if (allowed) ok(allowed.includes(ex.baby) && allowed.includes(ex.item.id), 'baby word pair known or being introduced');
      ok(!ex.options.some((id) => id !== ex.item.id && (WORDS[id].roots.includes(WORDS[ex.baby].kana) || WORDS[id].stage === 0)), 'no other word from the same baby word, no baby words');
    }
  }
}

test('word exercises registered', () => {
  eq(words.exercises.map((e) => e.type), ['new-word', 'say-it', 'listen-pick', 'what-is-this', 'karuta', 'baby-word', 'pairs', 'maru-batsu'], 'types');
  ok(words.exercises.every((e) => typeof e.render === 'function'), 'each has render');
  // Same registry as the app builds: no clash with kana's types.
  const reg = makeRegistry();
  [...kana.exercises, ...words.exercises].forEach((e) => reg.register(e));
  ok(words.exercises.every((e) => reg.get(e.type) === e), 'registered');
});

test('words path: stage 0 then the groups, lessons of 3–5 new words, each group ends with a review', () => {
  eq(PATH.map((p) => p.group.id), GROUPS.map((g) => g.id), 'groups in content order');
  eq(PATH[0].group.stage, 0, 'stage 0 first');
  const seen = [];
  for (const { group, lessons } of PATH) {
    const last = lessons[lessons.length - 1];
    eq(last.type, 'review', `${group.id} ends with a review`);
    eq(last.review, group.ids, `${group.id} review covers the group`);
    for (const l of lessons.slice(0, -1).filter((x) => x.type !== 'book')) {
      eq(l.type, 'lesson', `${l.id} is a lesson`);
      ok(l.new.length >= 3 && l.new.length <= 5, `${l.id} has ${l.new.length} new words`);
      seen.push(...l.new);
    }
  }
  eq(seen.length, new Set(seen).size, 'no word introduced twice');
  eq(seen.length, Object.keys(WORDS).length, 'every word introduced');
  const ids = pathLessons().map((l) => l.id);
  eq(ids.length, new Set(ids).size, 'lesson ids unique');
  ok(ids.every((id) => id.startsWith('words:')), 'lesson ids apart from kana ones');
  eq([lessonSizes(3), lessonSizes(6), lessonSizes(13), lessonSizes(22)], [[3], [3, 3], [5, 4, 4], [5, 5, 4, 4, 4]], 'sizes');
});

test('words path: a ref is not new again; the frontier moves with done lessons', () => {
  const p = buildPath([
    { id: 'a', stage: 0, title: 'A', ids: ['w:ママ', 'w:パパ', 'w:ばあば'] },
    { id: 'b', stage: 1, title: 'B', ids: ['w:いぬ', 'w:ねこ', 'w:うし', 'w:ママ'] },
  ], WORDS);
  eq(p[1].lessons[0].new, ['w:いぬ', 'w:ねこ', 'w:うし'], 'ref left out of the lesson');
  eq(p[1].lessons[1].review, ['w:いぬ', 'w:ねこ', 'w:うし', 'w:ママ'], 'ref in the review');
  const ls = pathLessons();
  eq(frontier({}), 0, 'nothing done');
  eq(frontier({ [ls[0].id]: true, [ls[1].id]: true }), 2, 'two done');
});

test('word lesson builder: new word, say it, two exercises each, then known words, then pairs', () => {
  const lesson = pathLessons().find((l) => l.type === 'lesson' && l.group === 'animals');
  const known = PATH[0].lessons[0].new;
  const recs = learned(known);
  const q = seeded(SEED, () => buildWordLesson(lesson.id, recs, { voice: true, sayIt: true }));
  wellFormed(q, [...known, ...lesson.new]);
  const n = lesson.new.length;
  eq(types(q.slice(0, 3 * n)), lesson.new.flatMap(() => ['new-word', 'say-it', 'what-is-this']), 'head');
  q.slice(0, 3 * n).forEach((ex, i) => eq(ex.item.id, lesson.new[Math.floor(i / 3)], `head ${i}`));
  const body = q.slice(3 * n, -1);
  eq(body.length, n + 3, 'one more per new word, three known');
  for (const id of lesson.new) eq(body.filter((ex) => ex.item.id === id).length, 1, `${id} second exercise`);
  ok(body.every((ex) => ['listen-pick', 'karuta', 'maru-batsu', 'baby-word', 'what-is-this'].includes(ex.type)), 'body types');
  ok(body.filter((ex) => known.includes(ex.item.id)).length === 3, 'known words mixed in');
  const last = q[q.length - 1];
  eq(last.type, 'pairs', 'ends with pairs');
  ok(lesson.new.every((id) => last.items.some((w) => w.id === id) || last.items.length === 5), 'pairs has the new words');
  eq(types(seeded(SEED, () => buildWordLesson(lesson.id, recs, { voice: true, sayIt: true }))), types(q), 'same seed, same queue');
});

test('word lesson builder: baby word to word only when both words are known or new', () => {
  const animals = PATH.find((p) => p.group.id === 'animals');
  const lesson = animals.lessons[0]; // いぬ, ねこ, ... grow from stage 0 words
  ok(lesson.new.some((id) => WORDS[id].roots.length), 'first animals lesson has words with baby words');
  const stage0 = PATH[0].group.ids;
  // Stage 0 known: every new word with a baby word gets baby-word as its second exercise.
  const q = seeded(SEED, () => buildWordLesson(lesson.id, learned(stage0), { voice: true }));
  wellFormed(q, [...stage0, ...lesson.new]);
  for (const id of lesson.new.filter((x) => WORDS[x].roots.length)) {
    ok(q.some((ex) => ex.type === 'baby-word' && ex.item.id === id), `${WORDS[id].kana} gets baby word to word`);
  }
  // Nothing known: no baby words.
  for (let seed = 1; seed < 20; seed++) {
    const r = seeded(seed, () => buildWordLesson(lesson.id, {}, { voice: true }));
    ok(!types(r).includes('baby-word'), `seed ${seed}: no baby word without its baby word known`);
  }
});

test('word lesson builder: uses all seven types across the path', () => {
  const seen = new Set();
  const done = [];
  for (const l of pathLessons()) {
    for (let seed = 1; seed <= 3; seed++) {
      const q = seeded(seed, () => buildWordLesson(l.id, learned(done), { voice: true }));
      wellFormed(q, l.type === 'lesson' ? [...done, ...l.new] : null);
      types(q).forEach((t) => seen.add(t));
    }
    if (l.type === 'lesson') done.push(...l.new);
  }
  ok(SEVEN.every((t) => seen.has(t)), `seen ${[...seen].join(', ')}`);
});

test('pairs: new words topped up to four, distinct pictures (ひよこ and ピヨピヨ share one)', () => {
  eq(pairsOf(['w:ママ', 'w:パパ', 'w:ばあば'], [], []), ['w:ママ', 'w:パパ', 'w:ばあば'], 'three new, nothing known');
  eq(pairsOf(['w:ママ', 'w:パパ', 'w:ばあば'], ['w:いぬ'], []).length, 4, 'topped up to four');
  eq(pairsOf(['w:ひよこ'], ['w:ピヨピヨ', 'w:いぬ', 'w:ねこ'], []), ['w:ひよこ', 'w:いぬ', 'w:ねこ'], 'same picture left out');
  eq(pairsOf(['w:いぬ', 'w:ねこ', 'w:うし', 'w:とり', 'w:ぶた'], ['w:ママ'], []).length, 5, 'five new, no more');
});

test('word lesson builder: Say it off leaves the step out; no voice, no listening', () => {
  const lesson = PATH[0].lessons[0];
  const q = seeded(SEED, () => buildWordLesson(lesson.id, {}, { voice: false, sayIt: false }));
  wellFormed(q);
  ok(!types(q).includes('say-it'), 'no say-it');
  ok(!types(q).includes('listen-pick') && !types(q).includes('karuta'), 'no listen-pick, no karuta');
  eq(q.length, lesson.new.length * 3 + 1, 'new word and two exercises each, nothing known yet, then pairs');
  eq(q[q.length - 1].type, 'pairs', 'pairs last');
});

test('word review builder: a group review and due words', () => {
  const g = PATH.find((p) => p.group.id === 'people');
  const review = g.lessons[g.lessons.length - 1];
  const recs = learned(review.review, 2);
  const q = seeded(SEED, () => buildWordLesson(review.id, recs, { voice: true }));
  wellFormed(q);
  eq(q.length, 12, 'twelve exercises');
  ok(q.every((ex) => [...CHOICE, 'maru-batsu'].includes(ex.type)), 'one-word exercises only');
  ok(q.every((ex) => review.review.includes(ex.item.id)), 'group words only');

  const due = learned(['w:いぬ', 'w:ねこ', 'w:ママ'], 2, 1);
  const kanaDue = { 'h:あ': { box: 2, due: 1, lapses: 0, reviews: 2, last: 0 } };
  const all = { ...due, ...kanaDue, ...learned(['w:うし']) };
  eq(dueWords(all).sort(), Object.keys(due).sort(), 'due words, not kana, not words not due');
  eq(dueWordCount(all), 3, 'due count');
  const r = seeded(SEED, () => buildWordReview(dueWords(all), all, { voice: false, size: 8 }));
  wellFormed(r);
  eq(r.length, 8, 'size');
  ok(!types(r).some((t) => t === 'listen-pick' || t === 'karuta'), 'no voice, no listening');
});

test('pairs verdict: every word in practice squares, as the word kind draws it', () => {
  const pairs = words.exercises.find((e) => e.type === 'pairs');
  const items = ['w:いぬ', 'w:ねこ', 'w:いないいないばあ'].map((id) => WORDS[id]);
  const stage = document.createElement('div');
  let answered = null;
  const ctx = {
    stage, say() {}, mark() {}, setFoot() {},
    item: (id) => WORDS[id],
    answer: (okay, opts) => { answered = { okay, opts }; },
  };
  pairs.render({ type: 'pairs', items }, ctx);
  for (const it of items) {
    stage.querySelector(`.l .m[data-id="${it.id}"]`).click();
    stage.querySelector(`.r .m[data-id="${it.id}"]`).click();
  }
  ok(answered && answered.okay, 'answered ok');
  const v = document.createElement('div');
  v.innerHTML = answered.opts.verdict.html;
  eq(v.querySelectorAll('.pairs-done .word-verdict').length, 3, 'one word verdict per word');
  eq([...v.querySelectorAll('.word-kana')].map((k) => k.getAttribute('aria-label')), items.map((w) => w.kana), 'kana squares per word');
  eq(v.querySelectorAll('.word-kana .word-sq').length, items.reduce((n, w) => n + [...w.kana].length, 0), 'one square per character');
});
