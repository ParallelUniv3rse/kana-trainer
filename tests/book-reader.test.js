// The picture book reader (src/courses/words/book.js), driven without the router.
import { test, eq, ok } from './harness.js';
import { readerView, lineTime } from '../src/courses/words/book.js';
import { bookById } from '../src/courses/words/books.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A reader for `id` in the document, with a recording voice.
function reader(id, settings = {}, opts = {}) {
  const said = [];
  const r = readerView(bookById(id), {
    say: (t) => said.push(t),
    settings: { sound: true, sayIt: true, quiet: false, ...settings },
    ...opts,
  });
  document.body.appendChild(r.el);
  const done = () => { r.destroy(); r.el.remove(); document.querySelector('.sheet-back')?.remove(); };
  const click = (sel) => r.el.querySelector(sel).click();
  const start = (mode) => { click(`[data-mode="${mode}"]`); click('[data-act="begin"]'); };
  return { r, said, done, click, start };
}

test('book reader: mode choice, Listen by default', () => {
  const { r, done } = reader('inaiinaibaa');
  try {
    const modes = [...r.el.querySelectorAll('.book-mode')];
    eq(modes.map((m) => m.querySelector('b').textContent), ['Listen', 'Read along', 'Read alone'], 'modes');
    eq(r.el.querySelector('[aria-checked="true"]').dataset.mode, 'listen', 'default mode');
    ok(r.el.querySelector('[data-act="close"][aria-label]'), 'close button has a label');
  } finally { done(); }
});

test('book reader: a page is a scene, running kana as word buttons, a count, Back and Next', () => {
  const { r, said, done, start, click } = reader('mogumogu');
  try {
    start('alone');
    eq(said, [], 'Read alone says nothing');
    eq(r.el.querySelector('.book-count').textContent, '1 / 8', 'page count');
    ok(r.el.querySelector('.book-scene .pic'), 'scene');
    ok(!r.el.querySelector('.word-sq'), 'no practice squares on the page');
    eq(r.el.querySelector('[data-act="back"]').disabled, true, 'no Back on page 1');
    click('[data-act="next"]');
    eq(r.el.querySelector('.book-count').textContent, '2 / 8', 'Next turns');
    const line = r.el.querySelector('.book-line');
    eq(line.textContent, 'りんご。シャリシャリ。', 'line as written');
    eq([...line.querySelectorAll('button.book-w')].map((b) => b.textContent), ['りんご', 'シャリシャリ'], 'one button per word');
    ok(!/[A-Za-z]/.test(line.textContent), 'kana only');
    click('[data-act="back"]');
    eq(r.state().page, 0, 'Back turns back');
  } finally { done(); }
});

test('book reader: a content word speaks and opens its card; a sound word only speaks', () => {
  const { r, said, done, start, click } = reader('mogumogu');
  try {
    start('alone');
    click('[data-act="next"]');
    r.el.querySelector('button.book-w[data-sound]').click();
    eq(said, ['シャリシャリ'], 'sound word spoken');
    ok(!document.querySelector('.sheet .word-card'), 'no card for a sound word');
    r.el.querySelector('button.book-w[data-word="w:りんご"]').click();
    ok(document.querySelector('.sheet .word-card[data-id="w:りんご"]'), 'card opens');
    eq(said.at(-1), 'りんご', 'word spoken');
  } finally { done(); }
});

test('book reader: Read along says the line, then Say it and I said it; Quiet says Mouth it', async () => {
  for (const quiet of [false, true]) {
    const { r, said, done, start } = reader('inaiinaibaa', { quiet });
    try {
      start('along');
      eq(said, ['いない いない…'], 'line spoken');
      ok(!r.el.querySelector('[data-act="said"]'), 'no prompt while the line plays');
      await wait(lineTime('いない いない…') + 400);
      eq(r.el.querySelector('.book-prompt')?.textContent, quiet ? 'Mouth it' : 'Say it', 'prompt');
      r.el.querySelector('[data-act="said"]').click();
      eq(r.state().page, 1, 'I said it turns the page');
    } finally { done(); }
  }
});

test('book reader: Listen says each line and turns the page, then the end', async () => {
  const { r, said, done, start } = reader('inaiinaibaa');
  try {
    start('listen');
    eq(said, ['いない いない…'], 'first line spoken');
    await wait(lineTime('いない いない…') + 1200);
    eq(r.state().page, 1, 'turned by itself');
    eq(said, ['いない いない…', 'ばあ！ ワンワン！'], 'second line spoken');
    r.el.querySelector('button.book-w[data-word]').click();
    await wait(lineTime('ばあ！ ワンワン！') + 1200);
    eq(r.state().page, 1, 'a tapped word pauses the turn');
  } finally { done(); }
});

test('book reader: Finish after the last page calls onFinish', () => {
  let finished = 0;
  const { r, done, start, click } = reader('inaiinaibaa', {}, { onFinish: () => finished++ });
  try {
    start('alone');
    for (let i = 0; i < 7; i++) click('[data-act="next"]');
    eq(r.el.querySelector('[data-act="next"]').textContent, 'Finish', 'last page says Finish');
    click('[data-act="next"]');
    eq(finished, 1, 'onFinish');
  } finally { done(); }
});
