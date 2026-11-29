// The registry (src/core/registry.js) and the registries built on it.
import { test, eq, ok, throws } from './harness.js';
import { makeRegistry } from '../src/core/registry.js';
import COURSES from '../src/courses/index.js';
import exercises from '../src/courses/kana/exercises/index.js';
import { nodeTypes, nodeTypeOf } from '../src/courses/kana/nodes.js';
import { UNITS, ITEMS } from '../src/data/kana.js';

test('registry: register, get, list in order', () => {
  const r = makeRegistry();
  const a = { type: 'a' };
  const b = { type: 'b' };
  eq(r.register(a) === a, true, 'register returns the entry');
  r.register(b);
  ok(r.get('a') === a && r.get('b') === b, 'get');
  eq(r.get('c'), undefined, 'missing');
  eq(r.list().map((e) => e.type), ['a', 'b'], 'list');
});

test('registry: keyed by a field name or a function', () => {
  const byId = makeRegistry('id');
  byId.register({ id: 'kana' });
  ok(byId.get('kana'), 'by field');
  const byFn = makeRegistry((e) => e.name.toUpperCase());
  byFn.register({ name: 'x' });
  ok(byFn.get('X'), 'by function');
});

test('registry: rejects duplicates and entries without a key', () => {
  const r = makeRegistry();
  r.register({ type: 'a' });
  throws(() => r.register({ type: 'a' }), 'duplicate');
  throws(() => r.register({}), 'no key');
  eq(r.list().length, 1, 'still one entry');
});

test('kana exercises registered', () => {
  const r = makeRegistry();
  exercises.forEach((ex) => r.register(ex));
  eq(r.list().map((e) => e.type), ['intro', 'pick-reading', 'pick-char', 'listen', 'type', 'trace', 'match'], 'types');
  for (const ex of r.list()) eq(typeof ex.render, 'function', `${ex.type}.render`);
  const kana = COURSES.find((c) => c.id === 'kana');
  ok(kana && kana.exercises === exercises, 'the kana course supplies them');
});

test('kana node types', () => {
  eq(nodeTypes.list().map((t) => t.type), ['lesson', 'review'], 'types');
  for (const t of nodeTypes.list()) ok(typeof t.draw === 'function' && typeof t.start === 'function', `${t.type} has draw and start`);
  // Every lesson on the path has a registered node type.
  for (const u of UNITS) for (const l of u.lessons) ok(nodeTypes.get(nodeTypeOf(l)), `${l.id}`);
  const [unit] = UNITS;
  const lesson = nodeTypes.get('lesson').draw({ lesson: unit.lessons[0], unit, state: 'open', current: true, done: false, x: 0 });
  eq(lesson.replace(/\s+/g, ' ').trim(),
    '<li style="--x:0"> <button class="node open" data-id="h-vowels-1" aria-label="Lesson: あ い う"> <span class="here">Start</span> <span class="jp k-m" lang="ja">あいう</span> </button></li>',
    'lesson node');
  const review = nodeTypes.get('review').draw({ lesson: unit.lessons[2], unit, state: 'locked', current: false, done: false, x: 1 });
  ok(review.includes('class="node locked" data-id="h-vowels-review" disabled aria-label="Vowels review, locked"'), 'review node: ' + review);
  ok(review.includes('<span class="lock">'), 'locked review shows the lock');
  eq(ITEMS['h:あ'].kana, 'あ', 'data');
});
