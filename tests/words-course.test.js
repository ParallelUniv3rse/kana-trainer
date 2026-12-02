// The words course's registration (src/courses/words/course.js).
import { test, eq } from './harness.js';
import words from '../src/courses/words/course.js';

test('words course: the Words nav button gets an aria-label', async () => {
  eq(words.tabs.map((t) => t.id), ['words'], 'one Words tab');
  // A nav drawn the way the router draws it, added after the course loaded.
  const box = document.createElement('div');
  box.innerHTML = '<nav class="tabs"><button data-tab="learn"><span>Learn</span></button>'
    + '<button data-tab="words"><span>Words</span></button></nav>';
  document.body.appendChild(box);
  try {
    await new Promise((r) => setTimeout(r, 0));
    eq(box.querySelector('[data-tab="words"]').getAttribute('aria-label'), 'Words', 'Words button');
    eq(box.querySelector('[data-tab="learn"]').getAttribute('aria-label'), null, 'other buttons untouched');
  } finally {
    box.remove();
  }
});
