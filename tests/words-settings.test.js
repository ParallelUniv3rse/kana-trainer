// Word settings (src/store.js, src/courses/words/settings.js), the word
// verdict (src/courses/words/kind.js), rōmaji (src/courses/words/romaji.js),
// and kana counts that ignore word records.
import { test, eq, ok } from './harness.js';
import * as store from '../src/store.js';
import { settingsSection } from '../src/courses/words/settings.js';
import wordKind from '../src/courses/words/kind.js';
import { toRomaji } from '../src/courses/words/romaji.js';
import { WORDS } from '../src/courses/words/content.js';
import { settingsSection as kanaSettings } from '../src/courses/kana/settings.js';
import kana from '../src/courses/kana/course.js';

const KEY = 'kana.progress.v1';
const WORD_DEFAULTS = { romaji: false, peek: false, sayIt: true, quiet: false };

// Run fn with the saved progress and the live settings put back afterwards.
async function keeping(fn) {
  const raw = localStorage.getItem(KEY);
  const settings = { ...store.get().settings };
  const items = store.get().items;
  try {
    await fn();
  } finally {
    Object.assign(store.get().settings, settings);
    store.get().items = items;
    if (raw === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, raw);
  }
}

test('word settings: old saved progress loads with the word defaults', () => keeping(async () => {
  localStorage.setItem(KEY, JSON.stringify({ version: 1, items: {}, xp: 40, settings: { sound: false, dailyGoal: 30, unlockAll: true } }));
  const fresh = await import(`../src/store.js?old=${Date.now()}`);
  const s = fresh.get().settings;
  eq({ romaji: s.romaji, peek: s.peek, sayIt: s.sayIt, quiet: s.quiet }, WORD_DEFAULTS, 'word settings');
  eq([s.sound, s.dailyGoal, s.unlockAll, fresh.get().xp], [false, 30, true, 40], 'saved kana settings kept');
}));

test('word settings: four English toggles that persist', () => keeping(() => {
  Object.assign(store.get().settings, WORD_DEFAULTS);
  const [head, list] = settingsSection();
  eq(head.textContent, 'Words', 'section heading');
  const boxes = [...list.querySelectorAll('input[role="switch"]')];
  eq(boxes.map((b) => b.dataset.k), ['romaji', 'peek', 'sayIt', 'quiet'], 'toggles');
  eq([...list.querySelectorAll('.setting b')].map((b) => b.textContent), ['Rōmaji', 'English peek', 'Say it', 'Quiet'], 'labels');
  eq(boxes.map((b) => b.checked), [false, false, true, false], 'defaults');
  const romaji = boxes[0];
  romaji.checked = true;
  romaji.dispatchEvent(new Event('change', { bubbles: true }));
  eq(store.get().settings.romaji, true, 'store updated');
  eq(JSON.parse(localStorage.getItem(KEY)).settings.romaji, true, 'saved to the device');
}));

test('word verdict: picture and kana in practice squares, rōmaji only when on', () => keeping(() => {
  const item = WORDS['w:おかあさん'];
  eq(wordKind.speakText(item), 'おかあさん', 'speaks the kana');
  store.get().settings.romaji = false;
  const box = document.createElement('div');
  box.innerHTML = wordKind.verdict(item);
  ok(box.querySelector('.word-verdict .pic[role="img"]'), 'picture');
  eq(box.querySelectorAll('.word-sq').length, 5, 'one square per character');
  eq(box.querySelectorAll('.word-sq .grid-svg .guide').length, 10, 'dashed guides');
  ok(!/[A-Za-z]/.test(box.textContent), `no Latin text: ${box.textContent}`);
  store.get().settings.romaji = true;
  box.innerHTML = wordKind.verdict(item);
  eq(box.querySelector('.word-romaji')?.textContent, 'okaasan', 'rōmaji under the kana');
}));

test('word rōmaji: combos, small tsu, long vowels, n\'', () => {
  const cases = { おかあさん: 'okaasan', ワンワン: 'wanwan', ニャー: 'nyaa', いっしょ: 'issho', まっちゃ: 'matcha', きんえん: "kin'en", パン: 'pan' };
  for (const [k, r] of Object.entries(cases)) eq(toRomaji(k), r, k);
  for (const w of Object.values(WORDS)) ok(/^[a-z']+$/.test(toRomaji(w.kana)), `${w.kana} -> ${toRomaji(w.kana)}`);
});

test('kana counts ignore word records', () => keeping(() => {
  const learned = { box: 3, due: 0, lapses: 0, seen: 3 };
  store.get().items = { 'w:いぬ': learned, 'w:ママ': learned };
  const [list] = kanaSettings({ render() {} });
  ok(/^0 of \d+ characters learned/.test(list.querySelector('.setting.stack:last-child small').textContent), 'Settings count');
  const learn = kana.tabs[0].screen({ render() {}, startPractice() {} });
  eq(learn.querySelector('.practice h2').textContent, 'Already know some kana?', 'Learn screen sees no learned kana');
}));
