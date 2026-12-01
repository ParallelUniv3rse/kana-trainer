// Listen and pick: hear a word, pick its picture from four.
import { h } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, soundButton, pic, answerWord } from '../ui.js';

export default {
  type: 'listen-pick',
  render(ex, ctx) {
    const w = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">Which one do you hear?</h1>'));
    const sb = soundButton(ctx.say, w.kana, true);
    if (sb) ctx.stage.appendChild(sb);
    let chosen = null;
    const check = () => { lockAndReveal(grid, chosen, w.id); answerWord(ctx, w, chosen === w.id); };
    const grid = choiceGrid(ex.options, (id) => pic(ctx.item(id)), (id) => { chosen = id; ctx.setFoot({ enabled: true, action: check }); });
    grid.classList.add('pic-opts');
    ctx.stage.appendChild(grid);
    setTimeout(() => { if (ctx.stage.isConnected && !grid.dataset.locked) ctx.say(w.kana); }, 250);
    ctx.setFoot({ action: check });
  },
};
