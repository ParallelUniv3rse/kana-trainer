// Say it: after a new word, the word plays and you say it out loud; "I said
// it" plays it again and moves on. With Quiet on you mouth it, and nothing
// plays before the button. Never graded, never costs a heart.
import { h } from '../../../core/dom.js';
import { hasVoice } from '../../../speech.js';
import { kanaSquares } from '../card.js';
import { pic } from '../ui.js';

// Roughly how long the voice takes to say a word, so the replay isn't cut off.
const sayTime = (kana) => Math.min(3000, 500 + [...kana].length * 260);

export default {
  type: 'say-it',
  render(ex, ctx) {
    const w = ex.item;
    const quiet = !!ctx.settings.quiet;
    ctx.stage.appendChild(h(`<h1 class="prompt">${quiet ? 'Mouth it' : 'Say it'}</h1>`));
    const card = h(`<div class="new-word say-it"><div class="nw-pic">${pic(w, { size: 'l' })}</div></div>`);
    card.appendChild(kanaSquares(w.kana));
    ctx.stage.appendChild(card);
    if (!quiet) ctx.say(w.kana);
    const done = () => {
      ctx.say(w.kana);
      const audible = hasVoice() && ctx.settings.sound;
      if (!audible) return ctx.next();
      ctx.setFoot({ label: 'I said it', enabled: false });
      // Quitting meanwhile removes the stage; don't move a finished session on.
      setTimeout(() => { if (ctx.stage.isConnected) ctx.next(); }, sayTime(w.kana));
    };
    ctx.setFoot({ label: 'I said it', enabled: true, action: done });
  },
};
