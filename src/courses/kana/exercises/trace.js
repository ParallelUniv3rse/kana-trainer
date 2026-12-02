// Trace a character stroke by stroke.
import { h, vibrate } from '../../../core/dom.js';
import { traceBoard } from '../../../trace.js';

export default {
  type: 'trace',
  render(ex, ctx) {
    const it = ex.item;
    ctx.stage.appendChild(h(`<h1 class="prompt">Trace <span class="jp" lang="ja">${it.kana}</span> in stroke order</h1>`));
    ctx.stage.appendChild(h('<p class="muted sub">Start at the dot. After two misses, the stroke is shown.</p>'));
    const board = traceBoard(it.kana, {
      onDone: ({ misses }) => {
        // Tracing is for learning, so it never costs a heart. Lots of misses still
        // counts as a weak answer for scheduling.
        ctx.mark(it.id, misses > 3);
        ctx.answer(true, {
          verdict: { ok: true, html: `<b>${misses === 0 ? 'Perfect strokes' : 'Done'}</b><span>${misses === 0 ? 'Every stroke right first time.' : `${misses} stroke${misses === 1 ? '' : 's'} redrawn.`}</span>` },
        });
      },
      onMiss: () => vibrate(30),
    });
    const wrap = h('<div class="trace-wrap"></div>');
    wrap.appendChild(board);
    ctx.stage.appendChild(wrap);
    requestAnimationFrame(() => board.ready());
    const row = h('<div class="row center"><button class="btn secondary" data-a="hint">Show next stroke</button><button class="btn quiet" data-a="skip">Can’t draw now</button></div>');
    row.addEventListener('click', (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (a === 'hint') board.showNext();
      if (a === 'skip') ctx.next();
    });
    ctx.stage.appendChild(row);
  },
};
