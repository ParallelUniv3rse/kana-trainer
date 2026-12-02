// Words content (src/content/words/) and the content checker (src/courses/words/check.js).
import { test, eq, ok } from './harness.js';
import { check, canonical } from '../src/courses/words/check.js';
import { GROUP_FILES, GROUPS, WORDS, wordOf, growsInto } from '../src/courses/words/content.js';
import drawings from '../src/content/drawings.js';

const problems = check(GROUP_FILES, drawings);
const matching = (re) => problems.filter((p) => re.test(p));
const show = (list) => list.slice(0, 5).join('; ');

test('curriculum counts', () => {
  eq(GROUP_FILES.map((g) => [g.id, g.words.length]),
    [['stage0', 44], ['people', 13], ['body', 12], ['animals', 22], ['food', 22]], 'entries per file');
  eq(GROUPS.map((g) => g.ids.length), [44, 13, 12, 22, 22], 'entries per ずかん section');
  eq(Object.keys(WORDS).length, 44 + 13 + 12 + 22 + 20, 'distinct words (パン and おちゃ once)');
  eq(GROUPS.map((g) => g.title), ['はじめての ことば', 'かぞく と ひと', 'からだ', 'どうぶつ', 'たべもの と のみもの'], 'titles');
});

test('content: no problems at all', () => {
  eq(problems, [], 'problems');
});

test('content: every word has a picture, group and stage', () => {
  const bad = matching(/missing (picture|group|stage)|empty|no known kind/);
  ok(!bad.length, show(bad));
  for (const w of Object.values(WORDS)) {
    ok(w.pic, `${w.kana}: picture`);
    ok(w.group, `${w.kana}: group`);
    ok(w.stage === 0 || w.stage === 1, `${w.kana}: stage`);
  }
});

test('content: every root exists', () => {
  const bad = matching(/unknown root/);
  ok(!bad.length, show(bad));
});

test('content: no two words share a picture unless one is a root of the other', () => {
  const bad = matching(/picture clash/);
  ok(!bad.length, show(bad));
});

test('content: every drawing name exists', () => {
  const bad = matching(/unknown drawing/);
  ok(!bad.length, show(bad));
});

test('content: every まる・ばつ example uses only words in the content', () => {
  const bad = matching(/まる・ばつ/);
  ok(!bad.length, show(bad));
  const cards = Object.values(WORDS).filter((w) => w.maruBatsu).map((w) => w.kana).sort();
  const people = GROUP_FILES.find((g) => g.id === 'people').words.map((w) => w.kana);
  eq(cards, [...people, 'ありがとう'].sort(), 'words with a card');
});

test('content: en glosses are one English word', () => {
  // Hyphens only where the hyphenated form is itself one English word.
  const hyphenated = ['bye-bye', 'clickety-clack', 'nee-naw', 'tidy-up'];
  const bad = Object.values(WORDS)
    .filter((w) => !/^[a-z]+(-[a-z]+)?$/i.test(w.en) || (w.en.includes('-') && !hyphenated.includes(w.en)))
    .map((w) => `${w.kana}: ${w.en}`);
  ok(!bad.length, show(bad));
});

test('content: refs, ids and links', () => {
  const pan = wordOf('w:パン');
  eq([pan.group, pan.stage], ['stage0', 0], 'パン lives in stage 0');
  ok(GROUPS.find((g) => g.id === 'food').ids.includes('w:パン'), 'food lists パン');
  ok(GROUPS.find((g) => g.id === 'food').ids.includes('w:おちゃ'), 'food lists おちゃ');
  eq(wordOf('w:いぬ').roots, ['ワンワン'], 'いぬ grows from ワンワン');
  eq(growsInto('w:ピヨピヨ'), ['w:とり', 'w:ひよこ'], 'ピヨピヨ grows into とり and ひよこ');
});

test('canonical picture forms', () => {
  eq(canonical('👁️'), canonical('👁'), 'variation selector ignored');
  eq(canonical({ scene: ['🍎'] }), canonical('🍎'), 'one-emoji scene is the emoji');
  ok(canonical({ compare: ['👦', '👧'], hi: 0 }) !== canonical({ compare: ['👦', '👧'], hi: 1 }), 'highlight matters');
  ok(canonical({ scene: ['🧍', '🐕'] }) !== canonical({ scene: [['🧍', { hi: true }], '🐕'] }), 'scene highlight matters');
});

test('content checker reports problems', () => {
  const fixture = [
    {
      id: 'g1', stage: 1, title: 'テスト',
      words: [
        { kana: 'いぬ', pic: '🐕', roots: ['ワンワン'], en: 'dog' }, // ワンワン is missing
        { kana: 'ねこ', pic: '🐕', roots: [], en: 'cat' }, // same picture as いぬ, not a root
        { kana: 'こいぬ', pic: '🐕️', roots: ['いぬ'], en: 'puppy' }, // same picture, but grows from いぬ
        { kana: 'え', pic: { draw: 'nope' }, en: 'picture',
          maruBatsu: [['⭕', '🖼️'], ['❌', '🐕', 'くま']] },
        { kana: 'なし', en: 'none' },
        { ref: 'ない' },
      ],
    },
    { id: 'g2', title: 'ステージなし', words: [] },
  ];
  const found = check(fixture, {});
  const has = (s) => found.some((p) => p.includes(s));
  ok(has('いぬ: unknown root "ワンワン"'), `missing root reported: ${found.join('; ')}`);
  ok(has('picture clash: いぬ and ねこ'), `clash reported: ${found.join('; ')}`);
  ok(!has('clash: いぬ and こいぬ'), 'root-linked shared picture allowed');
  ok(has('unknown drawing "nope"'), 'unknown drawing reported');
  ok(has('unknown word "くま"'), 'まる・ばつ word reported');
  ok(has('なし: missing picture'), 'missing picture reported');
  ok(has('ref to unknown word "ない"'), 'bad ref reported');
  ok(has('g2: missing stage'), 'missing stage reported');
});
