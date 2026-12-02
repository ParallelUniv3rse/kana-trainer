// The ずかん word card (src/courses/words/card.js).
import { test, eq, ok } from './harness.js';
import { openCard, kanaSquares } from '../src/courses/words/card.js';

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
