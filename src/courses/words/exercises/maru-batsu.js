// Maru or batsu: a picture and a word under it. Is that the word? ⭕ or ❌.
import { h, esc } from '../../../core/dom.js';
import { picture } from '../picture.js';
import { kanaSquares } from '../card.js';
import { choiceGrid, lockAndReveal, answerWord } from '../ui.js';

export default {
  type: 'maru-batsu',
  render(ex, ctx) {
    const w = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">Is this right?</h1>'));
    // Unlabelled: the label would say which word the picture is.
    const card = h(`<div class="mb-card"><div class="wit-pic">${picture(ex.pic, { label: '', size: 'l' }).outerHTML}</div></div>`);
    card.appendChild(kanaSquares(w.kana));
    ctx.stage.appendChild(card);
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, ex.mark); answerWord(ctx, w, chosen === ex.mark); };
    const grid = choiceGrid(['⭕', '❌'], (m) => `<span class="pic-e" aria-label="${m === '⭕' ? 'Right' : 'Wrong'}">${esc(m)}</span>`, (m) => { chosen = m; ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('mb-opts');
    ctx.stage.appendChild(grid);
    ctx.setFoot({ action: check });
  },
};
