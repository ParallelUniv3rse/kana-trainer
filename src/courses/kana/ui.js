// Pieces shared by the kana course's screens and exercises.
import * as store from '../../store.js';
import { hasVoice } from '../../speech.js';
import { gridSvg } from '../../trace.js';
import { h, esc, ICON } from '../../core/dom.js';
import { isSingle } from './lesson.js';

const NOTES = {
  'は': 'Read “wa” when it marks the topic of a sentence.',
  'ハ': 'Same sound as は.',
  'へ': 'Read “e” when it means “to” (a direction).',
  'を': 'Sounds like “o”. Used almost only to mark the object of a sentence.',
  'ヲ': 'Sounds like “o”. Rare in katakana.',
  'ん': 'Sounds like “m” before b, p and m.',
  'ぢ': 'Sounds the same as じ and is rare. Most words use じ.',
  'づ': 'Sounds the same as ず and is rare. Most words use ず.',
  'ヂ': 'Sounds the same as ジ and is rare.',
  'ヅ': 'Sounds the same as ズ and is rare.',
  'ふ': 'Between “fu” and “hu”: blow softly, lips barely rounded.',
  'つ': 'Like the “ts” in “cats”, followed by “u”.',
  'し': 'Like English “she”.',
  'シ': 'Strokes go up and to the right. Compare ツ, whose strokes go down.',
  'ツ': 'Strokes go down. Compare シ, whose strokes go up and to the right.',
  'ソ': 'The long stroke goes down from the top. Compare ン, which sweeps up from the bottom.',
  'ン': 'The long stroke sweeps up from the bottom. Compare ソ.',
};

export function noteFor(item) {
  if (NOTES[item.kana]) return NOTES[item.kana];
  if (!isSingle(item)) {
    const [a, b] = [...item.kana];
    return `${a} with a small ${b}. Said as one beat.`;
  }
  return '';
}

export function scriptSwitch(onChange) {
  const s = store.get().ui.script;
  const el = h(`<div class="seg" role="tablist" aria-label="Script">
    <button role="tab" data-s="hiragana" aria-selected="${s === 'hiragana'}"><span class="jp">ひ</span> Hiragana</button>
    <button role="tab" data-s="katakana" aria-selected="${s === 'katakana'}"><span class="jp">カ</span> Katakana</button>
  </div>`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-s]');
    if (!b) return;
    store.setUi('script', b.dataset.s);
    onChange();
  });
  return el;
}

// ---------- Exercise helpers -----------------------------------------------------

/** A play button for `text`, or null when the device has no Japanese voice. */
export function soundButton(say, text, big = false) {
  if (!hasVoice()) return null;
  const b = h(`<button class="sound ${big ? 'big' : ''}" type="button" aria-label="Play sound">${ICON.sound}</button>`);
  b.onclick = () => say(text);
  return b;
}

/** Numbered options; `render(o)` draws one, `onPick(o)` hears about a choice. */
export function choiceGrid(options, render, onPick) {
  const grid = h(`<div class="opts" role="radiogroup"></div>`);
  options.forEach((o, i) => {
    const b = h(`<button class="opt" role="radio" aria-checked="false" data-v="${esc(o)}"><kbd>${i + 1}</kbd>${render(o)}</button>`);
    b.onclick = () => {
      if (grid.dataset.locked) return;
      grid.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-checked', 'false'));
      b.setAttribute('aria-checked', 'true');
      onPick(o);
    };
    grid.appendChild(b);
  });
  return grid;
}

export function lockAndReveal(grid, chosen, correct) {
  grid.dataset.locked = '1';
  grid.querySelectorAll('.opt').forEach((b) => {
    if (b.dataset.v === correct) b.classList.add('right');
    else if (b.dataset.v === chosen) b.classList.add('wrong');
  });
}

/** A character in its practice square. */
export function bigKana(kana) {
  const box = h(`<div class="big-kana"><span class="jp" lang="ja">${kana}</span></div>`);
  box.prepend(gridSvg());
  if ([...kana].length > 1) box.classList.add('two');
  return box;
}
