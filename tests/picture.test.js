// The picture renderer (src/courses/words/picture.js) and its kind registry.
import { test, eq, ok } from './harness.js';
import { picture, pictureKinds, kindOf } from '../src/courses/words/picture.js';
import { WORDS } from '../src/courses/words/content.js';

const latin = (el) => /[A-Za-z]/.test(el.textContent);

test('picture kinds', () => {
  eq(pictureKinds.list().map((k) => k.type), ['emoji', 'scene', 'compare', 'seq', 'draw'], 'registered kinds');
  const box = document.createElement('div');
  document.body.appendChild(box);
  try {
    const emoji = picture('🐕', { label: 'いぬ' });
    const scene = picture({ scene: ['👨', ['👧', { hi: true }], '👶'] });
    const compare = picture({ compare: ['👦', '👧'], hi: 1 });
    const seq = picture({ seq: ['🧸', '📦'] });
    const draw = picture({ draw: 'head' });
    box.append(emoji, scene, compare, seq, draw);

    for (const el of [emoji, scene, compare, seq, draw]) {
      eq(el.getAttribute('role'), 'img', 'role');
      ok(!latin(el), `no Latin text in ${el.className}`);
      ok(el.isConnected, 'in the DOM');
    }
    eq(emoji.getAttribute('aria-label'), 'いぬ', 'emoji label is the kana');
    eq(emoji.textContent, '🐕', 'emoji');
    ok(emoji.classList.contains('pic-emoji'), 'emoji class');

    eq(scene.querySelectorAll('.pic-e').length, 3, 'scene items');
    eq(scene.querySelectorAll('.pic-hi').length, 1, 'scene highlight');
    eq(scene.querySelector('.pic-hi').textContent, '👧', 'highlighted scene item');

    const sides = compare.querySelectorAll('.pic-side');
    eq(sides.length, 2, 'compare sides');
    ok(sides[1].classList.contains('pic-hi') && !sides[0].classList.contains('pic-hi'), 'compare highlight on side hi');

    eq([...seq.querySelectorAll('.pic-step')].map((s) => s.textContent), ['🧸', '📦'], 'seq steps in order');
    eq(seq.querySelectorAll('.pic-arrow').length, 1, 'seq arrow between steps');

    ok(draw.querySelector('svg.pic-placeholder'), 'placeholder drawing');
    eq(draw.querySelector('rect').getAttribute('stroke-dasharray') !== null, true, 'dashed square');
    eq(draw.textContent.trim(), '', 'placeholder has no text');
  } finally {
    box.remove();
  }
});

test('picture: unknown drawings and specs render as the placeholder', () => {
  for (const spec of [{ draw: 'no-such-drawing' }, { what: 1 }, null]) {
    const el = picture(spec);
    ok(el.querySelector('svg.pic-placeholder'), `placeholder for ${JSON.stringify(spec)}`);
    eq(el.textContent.trim(), '', 'no text');
  }
});

test('picture: every word picture has a kind and renders without Latin text', () => {
  for (const w of Object.values(WORDS)) {
    ok(kindOf(w.pic), `${w.kana}: kind`);
    const el = picture(w.pic, { label: w.kana });
    ok(!latin(el) && el.getAttribute('aria-label') === w.kana, `${w.kana}: rendered`);
    for (const [, pic] of w.maruBatsu || []) ok(kindOf(pic), `${w.kana}: まる・ばつ picture kind`);
  }
});
