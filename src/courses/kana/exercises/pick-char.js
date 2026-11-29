// A reading; pick its character.
import { h } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal } from '../ui.js';

export default {
  type: 'pick-char',
  render(ex, ctx) {
    const it = ex.item;
    ctx.stage.appendChild(h(`<h1 class="prompt">Which one is “${it.romaji}”?</h1>`));
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, it.id); ctx.answer(chosen === it.id, { heard: true }); };
    const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja">${ctx.item(id).kana}</span>`, (id) => { chosen = id; ctx.say(ctx.item(id).kana); ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('kana-opts');
    ctx.stage.appendChild(grid);
    ctx.setFoot({ action: check });
  },
};
