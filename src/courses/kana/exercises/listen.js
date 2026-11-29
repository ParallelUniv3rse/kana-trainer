// A sound; pick its character.
import { h } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, soundButton } from '../ui.js';

export default {
  type: 'listen',
  render(ex, ctx) {
    const it = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">Which one do you hear?</h1>'));
    ctx.stage.appendChild(soundButton(ctx.say, it.kana, true));
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, it.id); ctx.answer(chosen === it.id); };
    const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja">${ctx.item(id).kana}</span>`, (id) => { chosen = id; ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('kana-opts');
    ctx.stage.appendChild(grid);
    setTimeout(() => ctx.say(it.kana), 250);
    ctx.setFoot({ action: check });
  },
};
