// Karuta: hear a word, tap its card in a grid of six. A tap answers at once;
// there is no timer, so nothing costs a heart but a wrong card.
import { h, esc } from '../../../core/dom.js';
import { choiceGrid, lockAndReveal, soundButton, pic, answerWord } from '../ui.js';

export default {
  type: 'karuta',
  render(ex, ctx) {
    const w = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">Tap the card you hear</h1>'));
    const sb = soundButton(ctx.say, w.kana, true);
    if (sb) ctx.stage.appendChild(sb);
    const card = (id) => {
      const it = ctx.item(id);
      return `<span class="karuta-card">${pic(it, { label: '' })}<span class="jp" lang="ja" style="--n:${[...it.kana].length}">${esc(it.kana)}</span></span>`;
    };
    const grid = choiceGrid(ex.options, card, (id) => { lockAndReveal(grid, id, w.id); answerWord(ctx, w, id === w.id); });
    grid.classList.add('karuta');
    ctx.stage.appendChild(grid);
    setTimeout(() => { if (ctx.stage.isConnected && !grid.dataset.locked) ctx.say(w.kana); }, 250);
    ctx.setFoot({ enabled: false });
  },
};
