// A new character: its strokes drawn, its sound and a note.
import { h, esc } from '../../../core/dom.js';
import { strokeDemo } from '../../../trace.js';
import { noteFor, soundButton } from '../ui.js';

export default {
  type: 'intro',
  render(ex, ctx) {
    const it = ex.item;
    ctx.mark(it.id, false);
    ctx.stage.appendChild(h('<h1 class="prompt">New character</h1>'));
    const card = h(`<div class="intro-card"><div class="demo-slot"></div>
      <div class="intro-text"><p class="romaji">${it.romaji}</p>${noteFor(it) ? `<p class="note">${esc(noteFor(it))}</p>` : ''}</div></div>`);
    const demo = strokeDemo(it.kana);
    card.querySelector('.demo-slot').appendChild(demo);
    const row = h('<div class="row center"></div>');
    const sb = soundButton(ctx.say, it.kana);
    if (sb) { sb.classList.add('btn', 'secondary'); sb.insertAdjacentHTML('beforeend', ' Play'); row.appendChild(sb); }
    const rb = h('<button class="btn secondary" type="button">Replay strokes</button>');
    rb.onclick = () => demo.replay();
    row.appendChild(rb);
    card.querySelector('.intro-text').appendChild(row);
    ctx.stage.appendChild(card);
    ctx.say(it.kana);
    ctx.setFoot({ label: 'Continue', enabled: true, action: ctx.next });
  },
};
