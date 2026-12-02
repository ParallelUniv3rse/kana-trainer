// The ずかん word card (src/courses/words/card.js).
import { test, eq, ok } from './harness.js';
import { openCard, kanaSquares } from '../src/courses/words/card.js';
import * as store from '../src/store.js';
import words from '../src/courses/words/course.js';
import wordKind from '../src/courses/words/kind.js';
import { WORDS } from '../src/courses/words/content.js';

test('word card: kana in practice squares', () => {
  const row = kanaSquares('おかあさん');
  eq(row.querySelectorAll('.word-sq').length, 5, 'one square per character');
  eq(row.querySelectorAll('.word-sq .grid-svg .guide').length, 10, 'two dashed guides per square');
  eq([...row.querySelectorAll('.word-sq .jp')].map((s) => s.textContent).join(''), 'おかあさん', 'characters in order');
});

test('word card: picture, play, family and まる・ばつ, no Latin text', () => {
  const said = [];
  openCard('w:おかあさん', { say: (t) => said.push(t) });
  const card = document.querySelector('.sheet .word-card');
  try {
    ok(card, 'card opens in a sheet');
    ok(card.querySelector('.word-pic .pic'), 'picture');
    eq(said, ['おかあさん'], 'says the word on open');
    card.querySelector('button[data-act="say"]').click();
    eq(said.length, 2, 'play button speaks');
    eq(card.querySelector('[aria-label="Grows from"]').querySelectorAll('.word-chip').length, 1, 'grows from ママ');
    eq(card.querySelectorAll('.word-mb .mb-row').length, 3, 'まる・ばつ rows');
    ok(!/[A-Za-z]/.test(card.textContent), `no Latin text: ${card.textContent}`);
  } finally {
    document.querySelector('.sheet-back')?.remove();
  }
});

// Run fn with romaji and peek set, putting the live settings back afterwards.
function withSettings(set, fn) {
  const s = store.get().settings;
  const was = { romaji: s.romaji, peek: s.peek };
  Object.assign(s, set);
  try { return fn(); } finally { Object.assign(s, was); }
}

function newWordStage(id) {
  const stage = document.createElement('div');
  const nw = words.exercises.find((e) => e.type === 'new-word');
  nw.render({ type: 'new-word', item: WORDS[id] }, {
    stage, say() {}, mark() {}, setFoot() {}, next() {},
    settings: store.get().settings, item: (i) => WORDS[i],
  });
  return stage;
}

function zukanCard(id) {
  openCard(id, { say() {} });
  return document.querySelector('.sheet .word-card');
}

test('rōmaji and peek off: no rōmaji, no Peek button, no gloss', () => withSettings({ romaji: false, peek: false }, () => {
  const stage = newWordStage('w:ラーメン');
  ok(!stage.querySelector('.word-romaji, .peek, .word-en'), 'new word card');
  ok(!stage.textContent.includes(WORDS['w:ラーメン'].en), 'no gloss on the new word card');
  const card = zukanCard('w:ラーメン');
  try {
    ok(!card.querySelector('.word-romaji, .peek, .word-en'), 'ずかん card');
  } finally { document.querySelector('.sheet-back')?.remove(); }
}));

test('rōmaji on: under the kana on the new word card, the ずかん card and verdicts', () => withSettings({ romaji: true, peek: false }, () => {
  const stage = newWordStage('w:ラーメン');
  eq(stage.querySelector('.word-read .word-kana + .word-romaji')?.textContent, 'raamen', 'new word card');
  const card = zukanCard('w:ラーメン');
  try {
    eq(card.querySelector('.word-read .word-romaji')?.textContent, 'raamen', 'ずかん card');
  } finally { document.querySelector('.sheet-back')?.remove(); }
  const v = document.createElement('div');
  v.innerHTML = wordKind.verdict(WORDS['w:ラーメン']);
  eq(v.querySelector('.word-romaji')?.textContent, 'raamen', 'verdict');
}));

test('peek on: a Peek button reveals the English gloss', () => withSettings({ romaji: false, peek: true }, () => {
  const w = WORDS['w:おかあさん'];
  const stage = newWordStage(w.id);
  const b = stage.querySelector('.word-peek .peek');
  eq(b?.textContent.trim(), 'Peek', 'new word card button');
  ok(!stage.textContent.includes(w.en), 'gloss hidden until pressed');
  b.click();
  eq(stage.querySelector('.word-en')?.textContent, w.en, 'gloss shown');
  const card = zukanCard(w.id);
  try {
    const cb = card.querySelector('.word-peek .peek');
    ok(cb, 'ずかん card button');
    cb.click();
    eq(card.querySelector('.word-en')?.textContent, w.en, 'ずかん gloss shown');
  } finally { document.querySelector('.sheet-back')?.remove(); }
}));
