// The kana course: the Learn tab (path, status bar, script switch, drill sheet),
// the Characters tab, its part of Settings, its exercises and its item kind.
import { ITEMS, UNITS } from '../../data/kana.js';
import * as store from '../../store.js';
import { isLearned } from '../../srs.js';
import { h, esc, ICON, sheet, isStandalone } from '../../core/dom.js';
import { practiceIds, dueCount, unitOfLesson } from './lesson.js';
import { nodeTypes, nodeTypeOf } from './nodes.js';
import { chartScreen } from './chart.js';
import { settingsSection } from './settings.js';
import { scriptSwitch } from './ui.js';
import exercises from './exercises/index.js';
import kind from './kind.js';
import { startLesson, startPractice, startDrill } from './sessions.js';

export default {
  id: 'kana',
  tabs: [
    { id: 'learn', label: 'Learn', icon: ICON.path, screen: learnScreen },
    { id: 'chart', label: 'Characters', icon: ICON.chart, screen: chartScreen },
  ],
  nodeTypes,
  exercises,
  kinds: [kind],
  services: { startLesson, startPractice, startDrill },
  settings: settingsSection,
};

function statusBar() {
  const st = store.get();
  const streak = store.currentStreak();
  const today = store.todayXp();
  const goal = st.settings.dailyGoal;
  const pct = Math.min(1, today / goal);
  return h(`<div class="status">
    <span class="stat streak ${streak ? 'on' : ''}" title="Day streak">${ICON.streak}<b>${streak}</b><span class="sr">day streak</span></span>
    <span class="stat goal" title="Today's goal">${ICON.xp}<b>${today}</b><span class="of">/ ${goal} XP</span>
      <span class="meter" aria-hidden="true"><span style="width:${pct * 100}%"></span></span></span>
  </div>`);
}

// ---------- Learn (the path) ---------------------------------------------------
function lessonsOf(script) {
  return UNITS.filter((u) => u.script === script).flatMap((u) => u.lessons);
}

function frontier(script) {
  const st = store.get();
  const ls = lessonsOf(script);
  const i = ls.findIndex((l) => !st.done[l.id]);
  return i < 0 ? ls.length : i;
}

function learnScreen(env) {
  const st = store.get();
  const script = st.ui.script;
  const screen = h('<main class="screen learn"></main>');
  const top = h('<header class="top"></header>');
  top.appendChild(scriptSwitch(env.render));
  top.appendChild(statusBar());
  screen.appendChild(top);

  if (!isStandalone() && !st.ui.installHintDismissed) {
    const hint = h(`<aside class="install">
      <p><b>To use this on a plane</b>, add it to your home screen while you're online. On Android: Chrome menu, then Add to home screen. On iPhone: Share, then Add to Home Screen.</p>
      <button class="link" type="button">Dismiss</button></aside>`);
    hint.querySelector('button').onclick = () => { store.setUi('installHintDismissed', true); hint.remove(); };
    screen.appendChild(hint);
  }

  const due = dueCount(st.items);
  const learnedAny = Object.keys(ITEMS).some((id) => isLearned(st.items[id]));
  const mistakes = practiceIds(st.items, { mistakesOnly: true }).length;
  const p = learnedAny
    ? h(`<section class="practice">
    <div><h2>${due ? `${due} character${due === 1 ? '' : 's'} ready for review` : 'Nothing due right now'}</h2>
    <p>${due ? 'Reviewing on time is what makes them stick.' : 'You can still practise your weakest characters.'}</p></div>
    <div class="row">
      <button class="btn ${due ? 'primary' : 'secondary'}" data-act="practice">${due ? 'Review now' : 'Practise'}</button>
      ${mistakes ? '<button class="btn secondary" data-act="mistakes">Practise mistakes</button>' : ''}
      <button class="btn secondary" data-act="drill">Free drill</button>
    </div></section>`)
    : h(`<section class="practice">
    <div><h2>Already know some kana?</h2>
    <p>Drill any characters you like, without following the lessons.</p></div>
    <div class="row"><button class="btn secondary" data-act="drill">Free drill</button></div></section>`);
  p.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    if (b.dataset.act === 'drill') drillSheet(env);
    else env.startPractice(b.dataset.act === 'mistakes');
  });
  screen.appendChild(p);

  const ls = lessonsOf(script);
  const front = frontier(script);
  const path = h('<div class="path"></div>');
  let n = 0;
  const offsets = [0, 1, 1.6, 1, 0, -1, -1.6, -1];
  for (const unit of UNITS.filter((u) => u.script === script)) {
    const unitKana = [...new Set(unit.lessons.flatMap((l) => l.new))].map((id) => ITEMS[id].kana);
    const all = [...unitKana.join('')];
    const preview = all.length > 8 ? all.slice(0, 6).join('') + '…' : all.join('');
    const sec = h(`<section class="unit"><header class="unit-head"><h2>${esc(unit.title)}</h2><span class="jp unit-kana" lang="ja">${preview}</span></header><ol class="nodes"></ol></section>`);
    const ol = sec.querySelector('ol');
    for (const lesson of unit.lessons) {
      const idx = ls.indexOf(lesson);
      const done = !!st.done[lesson.id];
      const open = st.settings.unlockAll || idx <= front;
      const current = idx === front;
      const state = current ? 'current' : done ? 'done' : open ? 'open' : 'locked';
      const x = offsets[n++ % offsets.length];
      ol.appendChild(h(nodeTypes.get(nodeTypeOf(lesson)).draw({ lesson, unit, state, current, done, x })));
    }
    path.appendChild(sec);
  }
  if (front >= ls.length) path.appendChild(h(`<p class="finished">You've finished every ${script} lesson. Reviews keep them fresh.</p>`));
  path.addEventListener('click', (e) => {
    const b = e.target.closest('button.node');
    if (!b || b.disabled) return;
    const { lesson } = unitOfLesson(b.dataset.id);
    nodeTypes.get(nodeTypeOf(lesson)).start(lesson, env);
  });
  screen.appendChild(path);

  // Bring the current lesson into view.
  requestAnimationFrame(() => {
    const cur = screen.querySelector('.node.current');
    if (cur && front > 0) cur.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  return screen;
}

// ---------- Free drill ------------------------------------------------------------
const DRILL_SIZES = [10, 20, 30];
const unitIds = (u) => [...new Set(u.lessons.flatMap((l) => l.new))];

function drillSheet({ startDrill }) {
  const st = store.get();
  const saved = st.ui.drill || {};
  const ofScript = (s) => Object.keys(ITEMS).filter((id) => ITEMS[id].script === s);
  let script = st.ui.script;
  const sel = new Set((saved.ids || []).filter((id) => ITEMS[id]));
  if (!sel.size) ofScript(script).filter((id) => isLearned(st.items[id])).forEach((id) => sel.add(id));
  let size = DRILL_SIZES.includes(saved.size) ? saved.size : 20;

  const body = h(`<div class="drill">
    <h2>Free drill</h2>
    <p class="muted">Practise any characters you like. Tap a row's name to pick the whole row; dashed ones you haven't learned yet. Drills don't change your reviews, XP or streak.</p>
    <div class="seg drill-script" role="tablist" aria-label="Script">
      <button role="tab" data-s="hiragana"><span class="jp">ひ</span> Hiragana</button>
      <button role="tab" data-s="katakana"><span class="jp">カ</span> Katakana</button>
    </div>
    <div class="drill-quick"><button class="link" data-q="learned">Select learned</button><button class="link" data-q="all">Select all</button><button class="link" data-q="none">Clear</button></div>
    <div class="drill-units"></div>
    <div class="drill-foot">
      <div class="drill-len"><b>Length</b><div class="seg small">${DRILL_SIZES.map((n) => `<button data-size="${n}">${n}</button>`).join('')}</div></div>
      <button class="btn primary wide" data-act="start" type="button"></button>
    </div>
  </div>`);
  const units = body.querySelector('.drill-units');

  const drawUnits = () => {
    units.innerHTML = UNITS.filter((u) => u.script === script).map((u) => `<section class="drill-unit">
      <button class="drill-unit-head" data-unit="${u.id}"><span>${esc(u.title)}</span><small></small></button>
      <div class="chips">${unitIds(u).map((id) => `<button class="chip jp ${isLearned(st.items[id]) ? '' : 'new'}" data-id="${id}" lang="ja" aria-label="${ITEMS[id].kana}, ${ITEMS[id].romaji}">${ITEMS[id].kana}</button>`).join('')}</div>
    </section>`).join('');
    refresh();
  };
  const refresh = () => {
    body.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-selected', b.dataset.s === script));
    body.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.size) === size));
    units.querySelectorAll('[data-id]').forEach((b) => b.setAttribute('aria-pressed', sel.has(b.dataset.id)));
    units.querySelectorAll('[data-unit]').forEach((b) => {
      const ids = unitIds(UNITS.find((u) => u.id === b.dataset.unit));
      const on = ids.filter((id) => sel.has(id)).length;
      b.setAttribute('aria-pressed', on === ids.length);
      b.querySelector('small').textContent = on ? `${on} of ${ids.length}` : '';
    });
    const n = sel.size;
    const start = body.querySelector('[data-act="start"]');
    start.disabled = !n;
    start.textContent = n ? `Drill ${n} character${n === 1 ? '' : 's'}` : 'Pick some characters';
  };

  const close = sheet(body);
  body.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.s) { script = d.s; drawUnits(); return; }
    if (d.q) {
      ofScript(script).forEach((id) => sel.delete(id));
      if (d.q !== 'none') ofScript(script).filter((id) => d.q === 'all' || isLearned(st.items[id])).forEach((id) => sel.add(id));
    } else if (d.unit) {
      const ids = unitIds(UNITS.find((u) => u.id === d.unit));
      const full = ids.every((id) => sel.has(id));
      ids.forEach((id) => (full ? sel.delete(id) : sel.add(id)));
    } else if (d.id) {
      if (!sel.delete(d.id)) sel.add(d.id);
    } else if (d.size) {
      size = Number(d.size);
    } else if (d.act === 'start') {
      store.setUi('drill', { ids: [...sel], size });
      close();
      startDrill();
      return;
    }
    refresh();
  });
  drawUnits();
}
