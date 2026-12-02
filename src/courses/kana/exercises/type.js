// A character; type its reading in rōmaji.
import { h, esc } from '../../../core/dom.js';
import { checkRomaji } from '../lesson.js';
import { bigKana } from '../ui.js';

export default {
  type: 'type',
  render(ex, ctx) {
    const it = ex.item;
    ctx.stage.appendChild(h('<h1 class="prompt">Type it in rōmaji</h1>'));
    ctx.stage.appendChild(bigKana(it.kana));
    const input = h('<input class="romaji-input" type="text" inputmode="latin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Reading in rōmaji" placeholder="e.g. ka">');
    const check = () => {
      input.readOnly = true;
      const ok = checkRomaji(it, input.value);
      input.classList.add(ok ? 'right' : 'wrong');
      ctx.answer(ok, { correction: ok ? '' : `You typed “${esc(input.value.trim())}”` });
    };
    input.addEventListener('input', () => ctx.setFoot({ enabled: input.value.trim().length > 0, action: check }));
    ctx.stage.appendChild(input);
    setTimeout(() => input.focus(), 50);
    ctx.setFoot({ action: check });
  },
};
