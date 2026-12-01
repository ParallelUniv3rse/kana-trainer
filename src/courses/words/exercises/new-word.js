// A new word: its picture, its kana in practice squares, its voice, and the
// word it grows from beside it (ワンワン → いぬ). With Quiet on it isn't
// played until you press Play. Rōmaji under the kana and a Peek button for
// the English gloss come with their settings (card.js).
import { h, esc } from '../../../core/dom.js';
import { WORDS } from '../content.js';
import { wordKana, peekButton } from '../card.js';
import { soundButton, pic } from '../ui.js';

const ARROW = '<svg class="word-link-ic" viewBox="0 0 24 24" aria-hidden="true">'
  + '<path d="M5 12h12M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default {
  type: 'new-word',
  render(ex, ctx) {
    const w = ex.item;
    ctx.mark(w.id, false);
    ctx.stage.appendChild(h('<h1 class="prompt">New word</h1>'));
    const roots = w.roots.map((k) => WORDS[`w:${k}`]).filter(Boolean);
    const card = h(`<div class="new-word">
      <div class="nw-pic">${roots.length ? `<span class="nw-roots" role="group" aria-label="Grows from">${roots.map((r) => `<span class="chip word-chip">${pic(r, { size: 's' })}<small class="jp" lang="ja">${esc(r.kana)}</small></span>`).join('')}</span>${ARROW}` : ''}${pic(w, { size: 'l' })}</div>
    </div>`);
    card.appendChild(wordKana(w.kana));
    const sb = soundButton(ctx.say, w.kana);
    if (sb) {
      sb.classList.add('btn', 'secondary');
      sb.insertAdjacentHTML('beforeend', ' Play');
      const row = h('<div class="row center"></div>');
      row.appendChild(sb);
      card.appendChild(row);
    }
    const peek = peekButton(w);
    if (peek) card.appendChild(peek);
    ctx.stage.appendChild(card);
    if (!ctx.settings.quiet) ctx.say(w.kana);
    ctx.setFoot({ label: 'Continue', enabled: true, action: ctx.next });
  },
};
