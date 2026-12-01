// Baby word to word: a baby word (ワンワン) and four words; pick the one that
// grows from it (いぬ). The options are kana only, so the picture doesn't give
// it away.
import { h, esc } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, soundButton, pic, answerWord } from '../ui.js';
import { kanaSquares } from '../card.js';

const ARROW = '<svg class="word-link-ic bw-arrow" viewBox="0 0 24 24" aria-hidden="true">'
  + '<path d="M12 5v12M7 13l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default {
  type: 'baby-word',
  render(ex, ctx) {
    const w = ex.item;
    const baby = ctx.item(ex.baby);
    ctx.stage.appendChild(h('<h1 class="prompt">What does this grow into?</h1>'));
    const card = h(`<div class="baby-word"><div class="bw-baby">${pic(baby)}</div></div>`);
    card.firstElementChild.appendChild(kanaSquares(baby.kana));
    const sb = soundButton(ctx.say, baby.kana);
    if (sb) card.firstElementChild.appendChild(sb);
    card.insertAdjacentHTML('beforeend', ARROW);
    ctx.stage.appendChild(card);
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, w.id); answerWord(ctx, w, chosen === w.id); };
    const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja" style="--n:${[...ctx.item(id).kana].length}">${esc(ctx.item(id).kana)}</span>`, (id) => { chosen = id; ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('word-opts');
    ctx.stage.appendChild(grid);
    ctx.say(baby.kana);
    ctx.setFoot({ action: check });
  },
};
