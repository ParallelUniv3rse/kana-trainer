// Pair characters with their readings.
import { h, vibrate } from '../../../core/dom.js';
import { shuffle } from '../lesson.js';

export default {
  type: 'match',
  render(ex, ctx) {
    ctx.stage.appendChild(h('<h1 class="prompt">Tap the matching pairs</h1>'));
    const left = shuffle(ex.items);
    const right = shuffle(ex.items);
    const grid = h('<div class="match"><div class="col l"></div><div class="col r"></div></div>');
    left.forEach((it) => grid.querySelector('.l').appendChild(h(`<button class="opt m" data-id="${it.id}"><span class="jp" lang="ja">${it.kana}</span></button>`)));
    right.forEach((it) => grid.querySelector('.r').appendChild(h(`<button class="opt m" data-id="${it.id}"><span>${it.romaji}</span></button>`)));
    ctx.stage.appendChild(grid);
    let sel = null;
    let unpaired = ex.items.length;
    let slips = 0;
    const missed = new Set();
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('button.m');
      if (!b || b.disabled) return;
      const side = b.closest('.col').classList.contains('l') ? 'l' : 'r';
      if (side === 'l') ctx.say(ctx.item(b.dataset.id).kana);
      if (!sel || sel.side === side) {
        grid.querySelectorAll(`.col.${side} .m`).forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        sel = { b, side };
        return;
      }
      const a = sel.b;
      sel = null;
      a.classList.remove('sel');
      if (a.dataset.id === b.dataset.id) {
        [a, b].forEach((x) => { x.classList.add('paired'); x.disabled = true; });
        if (--unpaired === 0) {
          ex.items.forEach((it) => ctx.mark(it.id, missed.has(it.id)));
          ctx.answer(true, { slips, verdict: { ok: true, html: `<b>${missed.size ? 'All paired' : 'All paired, no slips'}</b><span></span>` } });
        }
      } else {
        missed.add(a.dataset.id); missed.add(b.dataset.id);
        slips += 1;
        vibrate(40);
        [a, b].forEach((x) => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 400); });
      }
    });
    ctx.setFoot({ enabled: false });
  },
};
