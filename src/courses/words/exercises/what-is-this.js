// What is this: a picture; pick its kana from four.
import { h, esc } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, pic, answerWord } from '../ui.js';

export default {
  type: 'what-is-this',
  render(ex, ctx) {
    const w = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">What is this?</h1>'));
    // Unlabelled: its label would be the answer.
    ctx.stage.appendChild(h(`<div class="wit-pic">${pic(w, { size: 'l', label: '' })}</div>`));
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, w.id); answerWord(ctx, w, chosen === w.id); };
    const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja" style="--n:${[...ctx.item(id).kana].length}">${esc(ctx.item(id).kana)}</span>`, (id) => { chosen = id; ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('word-opts');
    ctx.stage.appendChild(grid);
    ctx.setFoot({ action: check });
  },
};
