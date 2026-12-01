// Pieces shared by the word exercises: option grids, a play button, and the
// answer helper that speaks the word on every verdict.
import { hasVoice } from '../../speech.js';
import { h, esc, ICON } from '../../core/dom.js';
import { picture } from './picture.js';

/** A play button for `text`, or null when the device has no Japanese voice. */
export function soundButton(say, text, big = false) {
  if (!hasVoice()) return null;
  const b = h(`<button class="sound ${big ? 'big' : ''}" type="button" aria-label="Play sound">${ICON.sound}</button>`);
  b.onclick = () => say(text);
  return b;
}

/** Numbered options (the runner's 1–4 keys press `.opt`); `render(o)` draws one, `onPick(o)` hears about a choice. */
export function choiceGrid(options, render, onPick) {
  const grid = h('<div class="opts" role="radiogroup"></div>');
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

/** A word's picture as HTML, labelled with its kana (or unlabelled). */
export const pic = (word, { size = 'm', label = word.kana } = {}) => picture(word.pic, { label, size }).outerHTML;

/**
 * Answer through the runner. The runner speaks a right answer; a wrong one is
 * spoken here, so every word verdict is heard.
 */
export function answerWord(ctx, word, ok, opts) {
  ctx.answer(ok, opts);
  if (!ok) ctx.say(word.kana);
}
