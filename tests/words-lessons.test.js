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
import { buildWordLesson, buildWordReview, dueWords, dueWordCount } from '../src/courses/words/lesson.js';

const FUTURE = 8.64e15;
const learned = (ids, box = 3, due = FUTURE) => Object.fromEntries(ids.map((id) => [id, { box, due, lapses: 0, reviews: box, last: 0 }]));
const types = (q) => q.map((ex) => ex.type);
const SEED = 42;
const CHOICE = ['listen-pick', 'what-is-this'];

// Every exercise names a real word; choice exercises have four options with
// the answer, four different pictures and kana, and none of the answer's family.
function wellFormed(q) {
  for (const ex of q) {
    ok(WORDS[ex.item.id] === ex.item, `${ex.type} item`);
    if (!CHOICE.includes(ex.type)) continue;
    eq(ex.options.length, 4, `${ex.type} options`);
    ok(ex.options.includes(ex.item.id), `${ex.type} options include the answer`);
    eq(new Set(ex.options.map((id) => canonical(WORDS[id].pic))).size, 4, `${ex.type} pictures differ`);
    eq(new Set(ex.options.map((id) => WORDS[id].kana)).size, 4, `${ex.type} kana differ`);
    const fam = [...ex.item.roots.map((k) => `w:${k}`), ...growsInto(ex.item.id)];
    ok(!ex.options.some((id) => fam.includes(id)), `${ex.type} options leave out ${ex.item.kana}'s family`);
  }
}

test('word exercises registered', () => {
  eq(words.exercises.map((e) => e.type), ['new-word', 'say-it', 'listen-pick', 'what-is-this'], 'types');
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
    for (const l of lessons.slice(0, -1)) {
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

test('word lesson builder: new word, say it, two exercises each, then known words', () => {
  const lesson = pathLessons().find((l) => l.type === 'lesson' && l.group === 'animals');
  const known = PATH[0].lessons[0].new;
  const q = seeded(SEED, () => buildWordLesson(lesson.id, learned(known), { voice: true, sayIt: true }));
  wellFormed(q);
  const n = lesson.new.length;
  eq(types(q.slice(0, 3 * n)), lesson.new.flatMap(() => ['new-word', 'say-it', 'what-is-this']), 'head');
  q.slice(0, 3 * n).forEach((ex, i) => eq(ex.item.id, lesson.new[Math.floor(i / 3)], `head ${i}`));
  const body = q.slice(3 * n);
  eq(body.length, n + 3, 'one more per new word, three known');
  for (const id of lesson.new) eq(body.filter((ex) => ex.item.id === id).map((ex) => ex.type), ['listen-pick'], `${id} second exercise`);
  ok(body.filter((ex) => known.includes(ex.item.id)).length === 3, 'known words mixed in');
  eq(types(seeded(SEED, () => buildWordLesson(lesson.id, learned(known), { voice: true, sayIt: true }))), types(q), 'same seed, same queue');
});

test('word lesson builder: Say it off leaves the step out; no voice, no listening', () => {
  const lesson = PATH[0].lessons[0];
  const q = seeded(SEED, () => buildWordLesson(lesson.id, {}, { voice: false, sayIt: false }));
  wellFormed(q);
  ok(!types(q).includes('say-it'), 'no say-it');
  ok(!types(q).includes('listen-pick'), 'no listen-pick');
  eq(q.length, lesson.new.length * 3, 'new word and two exercises each, nothing known yet');
});

test('word review builder: a group review and due words', () => {
  const g = PATH.find((p) => p.group.id === 'people');
  const review = g.lessons[g.lessons.length - 1];
  const recs = learned(review.review, 2);
  const q = seeded(SEED, () => buildWordLesson(review.id, recs, { voice: true }));
  wellFormed(q);
  eq(q.length, 12, 'twelve exercises');
  ok(q.every((ex) => CHOICE.includes(ex.type)), 'choice exercises only');
  ok(q.every((ex) => review.review.includes(ex.item.id)), 'group words only');

  const due = learned(['w:いぬ', 'w:ねこ', 'w:ママ'], 2, 1);
  const kanaDue = { 'h:あ': { box: 2, due: 1, lapses: 0, reviews: 2, last: 0 } };
  const all = { ...due, ...kanaDue, ...learned(['w:うし']) };
  eq(dueWords(all).sort(), Object.keys(due).sort(), 'due words, not kana, not words not due');
  eq(dueWordCount(all), 3, 'due count');
  const r = seeded(SEED, () => buildWordReview(dueWords(all), all, { voice: false, size: 8 }));
  wellFormed(r);
  eq(r.length, 8, 'size');
  eq(new Set(types(r)), new Set(['what-is-this']), 'no voice, no listening');
});
