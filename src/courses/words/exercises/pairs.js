// Pairs: tap a picture, then its kana (or the other way round), until every
// word is paired. Ends each lesson. Slips count as mistakes but cost no heart.
// The verdict lists every word as the word kind draws it (picture, kana in
// practice squares), made smaller in styles.css so 3-5 words fit the footer.
import { h, esc, vibrate } from '../../../core/dom.js';
import { shuffle } from '../lesson.js';
import { pic } from '../ui.js';
import wordKind from '../kind.js';

export default {
  type: 'pairs',
  render(ex, ctx) {
    ctx.stage.appendChild(h('<h1 class="prompt">Tap the matching pairs</h1>'));
    const grid = h('<div class="match pairs"><div class="col l"></div><div class="col r"></div></div>');
    shuffle(ex.items).forEach((it) => grid.querySelector('.l').appendChild(h(`<button class="opt m" data-id="${esc(it.id)}">${pic(it)}</button>`)));
    shuffle(ex.items).forEach((it) => grid.querySelector('.r').appendChild(h(`<button class="opt m" data-id="${esc(it.id)}"><span class="jp" lang="ja" style="--n:${[...it.kana].length}">${esc(it.kana)}</span></button>`)));
    ctx.stage.appendChild(grid);
    let sel = null;
    let unpaired = ex.items.length;
    let slips = 0;
    const missed = new Set();
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('button.m');
      if (!b || b.disabled) return;
      const side = b.closest('.col').classList.contains('l') ? 'l' : 'r';
      if (side === 'r') ctx.say(ctx.item(b.dataset.id).kana);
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
        if (side === 'l') ctx.say(ctx.item(b.dataset.id).kana);
        if (--unpaired === 0) {
          ex.items.forEach((it) => ctx.mark(it.id, missed.has(it.id)));
          ctx.answer(true, {
            slips,
            heard: true,
            verdict: { ok: true, html: `<b>${missed.size ? 'All paired' : 'All paired, no slips'}</b><span class="pairs-done">${ex.items.map((it) => wordKind.verdict(it)).join('')}</span>` },
          });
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
