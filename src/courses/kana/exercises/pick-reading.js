// A character; pick its reading.
import { h } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, bigKana } from '../ui.js';

export default {
  type: 'pick-reading',
  render(ex, ctx) {
    const it = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">What sound is this?</h1>'));
    ctx.stage.appendChild(bigKana(it.kana));
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, it.romaji); ctx.answer(chosen === it.romaji); };
    const grid = choiceGrid(ex.options.map((id) => ctx.item(id).romaji), (r) => `<span>${r}</span>`, (r) => { chosen = r; ctx.setFoot({ enabled: true, action: check }); });
    ctx.stage.appendChild(grid);
    ctx.setFoot({ action: check });
  },
};
