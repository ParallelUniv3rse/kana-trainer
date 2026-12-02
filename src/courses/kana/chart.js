// The Characters tab: the kana chart, and a sheet per character.
import { ITEMS, UNITS } from '../../data/kana.js';
import * as store from '../../store.js';
import { strength, isLearned, MAX_BOX } from '../../srs.js';
import { hasVoice } from '../../speech.js';
import { strokeDemo } from '../../trace.js';
import { h, esc, ICON, sheet } from '../../core/dom.js';
import { noteFor, scriptSwitch } from './ui.js';

export function chartScreen(env) {
  const st = store.get();
  const script = st.ui.script;
  const screen = h('<main class="screen chart"></main>');
  const top = h('<header class="top"></header>');
  top.appendChild(scriptSwitch(env.render));
  screen.appendChild(top);
  screen.appendChild(h('<p class="muted intro-line">Darker squares are characters you know well. Tap one to hear it and see its strokes.</p>'));

  const units = UNITS.filter((u) => u.script === script);
  const ids = (u) => [...new Set(u.lessons.flatMap((l) => l.new))];
  const cell = (id) => {
    if (!id) return '<span class="cell gap"></span>';
    const it = ITEMS[id];
    const r = st.items[id];
    const s = strength(r);
    return `<button class="cell ${isLearned(r) ? 'learned' : ''}" data-id="${id}" style="--s:${s.toFixed(2)}" aria-label="${it.kana}, ${it.romaji}">
      <span class="jp" lang="ja">${it.kana}</span><small>${it.romaji}</small></button>`;
  };
  const rowsOf5 = [];
  for (const u of units.slice(0, 10)) {
    const list = ids(u);
    if (u.id.endsWith('-y')) rowsOf5.push([list[0], null, list[1], null, list[2]]);
    else if (u.id.endsWith('-w')) { rowsOf5.push([list[0], null, null, null, list[1]]); rowsOf5.push([list[2], null, null, null, null]); }
    else rowsOf5.push(list);
  }
  const block = (title, rows, cols) => `<section class="chart-block"><h2>${title}</h2>
    <div class="cells" style="--cols:${cols}">${rows.flat().map(cell).join('')}</div></section>`;

  const daku = units.slice(10, 12).flatMap(ids);
  const combo = units.slice(12).flatMap(ids);
  const chunk = (a, n) => a.reduce((r, x, i) => (i % n ? r[r.length - 1].push(x) : r.push([x]), r), []);
  screen.appendChild(h(`<div>${block('Basic', rowsOf5, 5)}${block('With marks', chunk(daku, 5), 5)}${block('Combined sounds', chunk(combo, 3), 3)}</div>`));
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('button.cell');
    if (b) charSheet(b.dataset.id, env);
  });
  return screen;
}

const LEVELS = ['Not learned yet', 'Just learned', 'Learning', 'Learning', 'Getting there', 'Familiar', 'Familiar', 'Strong', 'Strong', 'Mastered'];

function charSheet(id, { say }) {
  const it = ITEMS[id];
  const r = store.get().items[id];
  const box = r ? r.box : 0;
  const body = h(`<div class="char-sheet">
    <div class="demo-slot"></div>
    <p class="romaji">${it.romaji}</p>
    <p class="muted">${LEVELS[Math.min(box, MAX_BOX)]}${r && r.reviews ? `, reviewed ${r.reviews} time${r.reviews === 1 ? '' : 's'}` : ''}</p>
    ${noteFor(it) ? `<p class="note">${esc(noteFor(it))}</p>` : ''}
    <div class="row center">
      ${hasVoice() ? `<button class="btn secondary" data-act="say">${ICON.sound} Play sound</button>` : ''}
      <button class="btn secondary" data-act="replay">Replay strokes</button>
    </div></div>`);
  const demo = strokeDemo(it.kana);
  body.querySelector('.demo-slot').appendChild(demo);
  body.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    if (b.dataset.act === 'say') say(it.kana);
    else demo.replay();
  });
  sheet(body);
  say(it.kana);
}
