import COURSES from './courses/index.js';
import { ITEMS } from './data/kana.js';
import * as store from './store.js';
import { strength, isLearned } from './srs.js';
import { speak, stop as stopSpeaking, hasVoice, onVoices } from './speech.js';
import { buildLesson, buildReview, buildDrill, practiceIds, checkRomaji, unitOfLesson, shuffle } from './courses/kana/lesson.js';
import { noteFor } from './courses/kana/ui.js';
import { traceBoard, strokeDemo, gridSvg } from './trace.js';
import { h, esc, ICON, reduced, vibrate, sheet } from './core/dom.js';
import * as router from './core/router.js';

const app = document.getElementById('app');
const HEARTS = 5;
const MAX_REQUEUE = 6;

const say = (text) => speak(text, { enabled: store.get().settings.sound });
const render = router.render;
let session = null;

// ---------- Lessons --------------------------------------------------------------
function startLesson(lessonId) {
  const st = store.get();
  const queue = buildLesson(lessonId, st.items, { voice: hasVoice() });
  const { unit, lesson } = unitOfLesson(lessonId);
  beginSession({ kind: 'lesson', lessonId, title: lesson.review ? `${unit.title} review` : unit.title, queue });
}

function startPractice(mistakesOnly) {
  const st = store.get();
  const ids = practiceIds(st.items, { mistakesOnly });
  if (!ids.length) return;
  const queue = buildReview(ids, st.items, { voice: hasVoice(), size: Math.max(8, Math.min(14, ids.length * 2)) });
  beginSession({ kind: mistakesOnly ? 'mistakes' : 'practice', title: mistakesOnly ? 'Mistakes' : 'Review', queue });
}

function startDrill(ids) {
  const st = store.get();
  const saved = st.ui.drill || {};
  const list = (ids || saved.ids || []).filter((id) => ITEMS[id]);
  if (!list.length) return;
  const queue = buildDrill(list, st.items, { voice: hasVoice(), size: saved.size || 20 });
  beginSession({ kind: 'drill', title: 'Drill', ids: list, queue });
}

function beginSession(s) {
  try { navigator.storage?.persist?.(); } catch (e) { /* ignore */ }
  session = { ...s, index: 0, hearts: HEARTS, results: new Map(), mistakes: 0, answered: 0, requeued: 0 };
  router.setFullScreen(renderLesson);
  render();
}

function endSession() {
  session = null;
  router.setFullScreen(null);
}

function mark(item, missed) {
  const prev = session.results.get(item.id);
  session.results.set(item.id, { missed: !!(prev?.missed || missed) });
}

let lessonEls = null;

function renderLesson() {
  const root = h(`<main class="screen lesson">
    <header class="lesson-top">
      <button class="icon-btn" data-act="quit" aria-label="Quit ${session.kind === 'drill' ? 'drill' : 'lesson'}">${ICON.close}</button>
      <div class="progress" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100"><span></span></div>
      ${session.kind === 'drill' ? '' : `<span class="hearts" aria-label="Hearts left">${ICON.heart}<b></b></span>`}
    </header>
    <section class="stage" aria-live="polite"></section>
    <footer class="foot"><div class="foot-inner"><div class="verdict" role="status"></div><button class="btn primary check" type="button" disabled>Check</button></div></footer>
  </main>`);
  app.appendChild(root);
  lessonEls = {
    root,
    stage: root.querySelector('.stage'),
    foot: root.querySelector('.foot'),
    verdict: root.querySelector('.verdict'),
    btn: root.querySelector('.check'),
    bar: root.querySelector('.progress span'),
    barWrap: root.querySelector('.progress'),
    hearts: root.querySelector('.hearts b'),
  };
  root.querySelector('[data-act="quit"]').onclick = confirmQuit;
  showExercise();
}

function updateChrome() {
  const total = session.answered + (session.queue.length - session.index);
  const pct = total ? (session.answered / total) * 100 : 0;
  lessonEls.bar.style.width = `${pct}%`;
  lessonEls.barWrap.setAttribute('aria-valuenow', Math.round(pct));
  if (lessonEls.hearts) lessonEls.hearts.textContent = session.hearts;
}

function confirmQuit() {
  const drill = session.kind === 'drill';
  const body = h(`<div><h2>Quit this ${drill ? 'drill' : 'lesson'}?</h2><p class="muted">${drill ? 'Drills aren’t saved, so you won’t lose anything.' : 'Your answers so far won’t count.'}</p>
    <div class="row"><button class="btn primary" data-a="stay">Keep going</button><button class="btn secondary" data-a="quit">Quit</button></div></div>`);
  const close = sheet(body);
  body.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'stay') close();
    if (a === 'quit') { close(); endSession(); render(); }
  });
}

/** Footer handling shared by all exercises. */
let footAction = null;
function setFoot({ label = 'Check', enabled = false, action, verdict = null }) {
  const { foot, btn, verdict: v } = lessonEls;
  foot.classList.remove('ok', 'bad');
  v.innerHTML = '';
  if (verdict) {
    foot.classList.add(verdict.ok ? 'ok' : 'bad');
    v.innerHTML = verdict.html;
  }
  btn.textContent = label;
  btn.disabled = !enabled;
  footAction = action;
}
function enableFoot(on = true) { lessonEls.btn.disabled = !on; }

document.addEventListener('click', (e) => {
  if (session && lessonEls && e.target === lessonEls.btn && !lessonEls.btn.disabled) footAction?.();
});
document.addEventListener('keydown', (e) => {
  if (!session || !lessonEls || document.querySelector('.sheet-back')) return;
  if (e.key === 'Enter' && !lessonEls.btn.disabled && !(e.target.tagName === 'INPUT' && lessonEls.btn.textContent === 'Check' && !e.target.value)) {
    e.preventDefault();
    footAction?.();
  }
  if (/^[1-4]$/.test(e.key) && e.target.tagName !== 'INPUT') {
    lessonEls.stage.querySelectorAll('.opt')[Number(e.key) - 1]?.click();
  }
});

function next() {
  stopSpeaking();
  session.index += 1;
  if (session.hearts <= 0) return finishSession(false);
  if (session.index >= session.queue.length) return finishSession(true);
  showExercise();
}

/** Record an answer, show the verdict, and queue a retry if it was wrong. */
function answer(ex, ok, { costsHeart = true, correction = '', heard = false } = {}) {
  session.answered += 1;
  mark(ex.item, !ok);
  if (!ok) {
    session.mistakes += 1;
    // Drills have no hearts: they're for practising freely.
    if (costsHeart && session.kind !== 'drill') session.hearts = Math.max(0, session.hearts - 1);
    if (session.requeued < MAX_REQUEUE) {
      session.requeued += 1;
      session.queue.push(retryOf(ex));
    }
    vibrate(60);
  }
  updateChrome();
  // `heard`: picking the answer already played it, so don't play it twice.
  if (ok && !heard) say(ex.item.kana);
  const praise = ['Correct', 'Nice', 'Yes', 'Well done', 'Right'][Math.floor(Math.random() * 5)];
  setFoot({
    label: 'Continue',
    enabled: true,
    action: next,
    verdict: ok
      ? { ok: true, html: `<b>${praise}</b><span><span class="jp" lang="ja">${ex.item.kana}</span> is ${ex.item.romaji}</span>` }
      : { ok: false, html: `<b>${correction || 'Not quite'}</b><span><span class="jp" lang="ja">${ex.item.kana}</span> is ${ex.item.romaji}</span>` },
  });
  lessonEls.btn.focus();
}

function retryOf(ex) {
  if (ex.options) return { ...ex, options: shuffle(ex.options) };
  return { ...ex };
}

function showExercise() {
  const ex = session.queue[session.index];
  const stage = lessonEls.stage;
  stage.innerHTML = '';
  stage.className = `stage ex-${ex.type}`;
  updateChrome();
  setFoot({ enabled: false });
  ({ intro, 'pick-reading': pickReading, 'pick-char': pickChar, listen, type: typeIt, trace, match }[ex.type])(ex, stage);
  if (!reduced()) stage.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
}

function soundButton(text, big = false) {
  if (!hasVoice()) return null;
  const b = h(`<button class="sound ${big ? 'big' : ''}" type="button" aria-label="Play sound">${ICON.sound}</button>`);
  b.onclick = () => say(text);
  return b;
}

function intro(ex, stage) {
  const it = ex.item;
  mark(it, false);
  stage.appendChild(h('<h1 class="prompt">New character</h1>'));
  const card = h(`<div class="intro-card"><div class="demo-slot"></div>
    <div class="intro-text"><p class="romaji">${it.romaji}</p>${noteFor(it) ? `<p class="note">${esc(noteFor(it))}</p>` : ''}</div></div>`);
  const demo = strokeDemo(it.kana);
  card.querySelector('.demo-slot').appendChild(demo);
  const row = h('<div class="row center"></div>');
  const sb = soundButton(it.kana);
  if (sb) { sb.classList.add('btn', 'secondary'); sb.insertAdjacentHTML('beforeend', ' Play'); row.appendChild(sb); }
  const rb = h('<button class="btn secondary" type="button">Replay strokes</button>');
  rb.onclick = () => demo.replay();
  row.appendChild(rb);
  card.querySelector('.intro-text').appendChild(row);
  stage.appendChild(card);
  say(it.kana);
  setFoot({ label: 'Continue', enabled: true, action: next });
}

function choiceGrid(options, render, onPick) {
  const grid = h(`<div class="opts" role="radiogroup"></div>`);
  options.forEach((o, i) => {
    const b = h(`<button class="opt" role="radio" aria-checked="false" data-v="${esc(o)}"><kbd>${i + 1}</kbd>${render(o)}</button>`);
    b.onclick = () => {
      if (grid.dataset.locked) return;
      grid.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-checked', 'false'));
      b.setAttribute('aria-checked', 'true');
      onPick(o);
    };
    grid.appendChild(b);
  });
  return grid;
}

function lockAndReveal(grid, chosen, correct) {
  grid.dataset.locked = '1';
  grid.querySelectorAll('.opt').forEach((b) => {
    if (b.dataset.v === correct) b.classList.add('right');
    else if (b.dataset.v === chosen) b.classList.add('wrong');
  });
}

function bigKana(kana) {
  const box = h(`<div class="big-kana"><span class="jp" lang="ja">${kana}</span></div>`);
  box.prepend(gridSvg());
  if ([...kana].length > 1) box.classList.add('two');
  return box;
}

function pickReading(ex, stage) {
  const it = ex.item;
  stage.appendChild(h('<h1 class="prompt">What sound is this?</h1>'));
  stage.appendChild(bigKana(it.kana));
  let chosen = null;
  const grid = choiceGrid(ex.options.map((id) => ITEMS[id].romaji), (r) => `<span>${r}</span>`, (r) => { chosen = r; enableFoot(); });
  stage.appendChild(grid);
  setFoot({ action: () => { lockAndReveal(grid, chosen, it.romaji); answer(ex, chosen === it.romaji); } });
}

function pickChar(ex, stage) {
  const it = ex.item;
  stage.appendChild(h(`<h1 class="prompt">Which one is “${it.romaji}”?</h1>`));
  let chosen = null;
  const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja">${ITEMS[id].kana}</span>`, (id) => { chosen = id; say(ITEMS[id].kana); enableFoot(); });
  grid.classList.add('kana-opts');
  stage.appendChild(grid);
  setFoot({ action: () => { lockAndReveal(grid, chosen, it.id); answer(ex, chosen === it.id, { heard: true }); } });
}

function listen(ex, stage) {
  const it = ex.item;
  stage.appendChild(h('<h1 class="prompt">Which one do you hear?</h1>'));
  const sb = soundButton(it.kana, true);
  stage.appendChild(sb);
  let chosen = null;
  const grid = choiceGrid(ex.options, (id) => `<span class="jp" lang="ja">${ITEMS[id].kana}</span>`, (id) => { chosen = id; enableFoot(); });
  grid.classList.add('kana-opts');
  stage.appendChild(grid);
  setTimeout(() => say(it.kana), 250);
  setFoot({ action: () => { lockAndReveal(grid, chosen, it.id); answer(ex, chosen === it.id); } });
}

function typeIt(ex, stage) {
  const it = ex.item;
  stage.appendChild(h('<h1 class="prompt">Type it in rōmaji</h1>'));
  stage.appendChild(bigKana(it.kana));
  const input = h('<input class="romaji-input" type="text" inputmode="latin" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Reading in rōmaji" placeholder="e.g. ka">');
  input.addEventListener('input', () => enableFoot(input.value.trim().length > 0));
  stage.appendChild(input);
  setTimeout(() => input.focus(), 50);
  setFoot({
    action: () => {
      input.readOnly = true;
      const ok = checkRomaji(it, input.value);
      input.classList.add(ok ? 'right' : 'wrong');
      answer(ex, ok, { correction: ok ? '' : `You typed “${esc(input.value.trim())}”` });
    },
  });
}

function trace(ex, stage) {
  const it = ex.item;
  stage.appendChild(h(`<h1 class="prompt">Trace <span class="jp" lang="ja">${it.kana}</span> in stroke order</h1>`));
  stage.appendChild(h('<p class="muted sub">Start at the dot. After two misses, the stroke is shown.</p>'));
  const board = traceBoard(it.kana, {
    onDone: ({ misses }) => {
      // Tracing is for learning, so it never costs a heart. Lots of misses still
      // counts as a weak answer for scheduling.
      session.answered += 1;
      mark(it, misses > 3);
      updateChrome();
      say(it.kana);
      setFoot({
        label: 'Continue', enabled: true, action: next,
        verdict: { ok: true, html: `<b>${misses === 0 ? 'Perfect strokes' : 'Done'}</b><span>${misses === 0 ? 'Every stroke right first time.' : `${misses} stroke${misses === 1 ? '' : 's'} redrawn.`}</span>` },
      });
      lessonEls.btn.focus();
    },
    onMiss: () => vibrate(30),
  });
  const wrap = h('<div class="trace-wrap"></div>');
  wrap.appendChild(board);
  stage.appendChild(wrap);
  requestAnimationFrame(() => board.ready());
  const row = h('<div class="row center"><button class="btn secondary" data-a="hint">Show next stroke</button><button class="btn quiet" data-a="skip">Can’t draw now</button></div>');
  row.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'hint') board.showNext();
    if (a === 'skip') next();
  });
  stage.appendChild(row);
}

function match(ex, stage) {
  stage.appendChild(h('<h1 class="prompt">Tap the matching pairs</h1>'));
  const left = shuffle(ex.items);
  const right = shuffle(ex.items);
  const grid = h('<div class="match"><div class="col l"></div><div class="col r"></div></div>');
  left.forEach((it) => grid.querySelector('.l').appendChild(h(`<button class="opt m" data-id="${it.id}"><span class="jp" lang="ja">${it.kana}</span></button>`)));
  right.forEach((it) => grid.querySelector('.r').appendChild(h(`<button class="opt m" data-id="${it.id}"><span>${it.romaji}</span></button>`)));
  stage.appendChild(grid);
  let sel = null;
  let left_ = ex.items.length;
  const missed = new Set();
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('button.m');
    if (!b || b.disabled) return;
    const side = b.closest('.col').classList.contains('l') ? 'l' : 'r';
    if (side === 'l') say(ITEMS[b.dataset.id].kana);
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
      if (--left_ === 0) {
        session.answered += 1;
        ex.items.forEach((it) => mark(it, missed.has(it.id)));
        updateChrome();
        setFoot({ label: 'Continue', enabled: true, action: next, verdict: { ok: true, html: `<b>${missed.size ? 'All paired' : 'All paired, no slips'}</b><span></span>` } });
        lessonEls.btn.focus();
      }
    } else {
      missed.add(a.dataset.id); missed.add(b.dataset.id);
      session.mistakes += 1;
      vibrate(40);
      [a, b].forEach((x) => { x.classList.add('nope'); setTimeout(() => x.classList.remove('nope'), 400); });
    }
  });
  setFoot({ enabled: false });
}

/** Drills only show how it went. Nothing is saved: no reviews, XP or streak. */
function finishDrill() {
  const s = session;
  endSession();
  app.innerHTML = '';
  const st = store.get();
  const ids = [...s.results.keys()];
  const missed = ids.filter((id) => s.results.get(id).missed);
  const total = s.answered || 1;
  const acc = Math.round(((total - Math.min(total, s.mistakes)) / total) * 100);
  const screen = h(`<main class="screen finish">
      <h1>Drill complete</h1>
      <div class="tally">
        <div><b>${s.answered}</b><span>answered</span></div>
        <div><b>${acc}%</b><span>accuracy</span></div>
        <div><b>${missed.length}</b><span>missed</span></div>
      </div>
      <h2>Characters drilled</h2>
      <div class="cells mini" lang="ja">${ids.map((id) => `<span class="cell ${isLearned(st.items[id]) ? 'learned' : ''} ${missed.includes(id) ? 'missed' : ''}" style="--s:${strength(st.items[id]).toFixed(2)}"><span class="jp">${ITEMS[id].kana}</span><small>${ITEMS[id].romaji}</small></span>`).join('')}</div>
      ${missed.length ? '<p class="muted">Outlined in red: ones you got wrong at least once.</p>' : ''}
      <div class="finish-actions">
        <button class="btn primary wide" data-a="again" type="button">Drill again</button>
        ${missed.length ? `<button class="btn secondary wide" data-a="missed" type="button">Drill the ${missed.length} missed</button>` : ''}
        <button class="btn quiet wide" data-a="done" type="button">Done</button>
      </div>
    </main>`);
  app.appendChild(screen);
  screen.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'again') startDrill(s.ids);
    else if (a === 'missed') startDrill(missed);
    else if (a === 'done') render();
  });
  screen.querySelector('button')?.focus();
}

function finishSession(completed) {
  if (session.kind === 'drill') return finishDrill();
  const s = session;
  const perfect = s.mistakes === 0;
  const xp = completed ? (s.kind === 'lesson' ? 10 : 5) + (perfect ? 5 : 0) : 0;
  const streakBefore = store.currentStreak();
  store.applySession({ results: s.results, lessonId: s.kind === 'lesson' ? s.lessonId : null, completed, xp });
  endSession();
  app.innerHTML = '';
  const st = store.get();
  const ids = [...s.results.keys()];
  const total = s.answered || 1;
  const acc = Math.round(((total - Math.min(total, s.mistakes)) / total) * 100);
  const streak = store.currentStreak();
  const screen = completed
    ? h(`<main class="screen finish">
        <h1>${s.kind === 'lesson' ? 'Lesson complete' : 'Review complete'}</h1>
        <div class="tally">
          <div><b>+${xp}</b><span>XP</span></div>
          <div><b>${acc}%</b><span>accuracy</span></div>
          <div class="${streak > streakBefore ? 'up' : ''}"><b>${streak}</b><span>day streak</span></div>
        </div>
        <h2>Characters practised</h2>
        <div class="cells mini" lang="ja">${ids.map((id) => `<span class="cell learned" style="--s:${strength(st.items[id]).toFixed(2)}"><span class="jp">${ITEMS[id].kana}</span><small>${ITEMS[id].romaji}</small></span>`).join('')}</div>
        <button class="btn primary wide" type="button">Continue</button>
      </main>`)
    : h(`<main class="screen finish failed">
        <h1>Out of hearts</h1>
        <p class="muted">What you answered still counts toward your reviews. Give it another go.</p>
        <div class="row center"><button class="btn primary" data-a="retry">Try again</button><button class="btn secondary" data-a="back">Back to the path</button></div>
      </main>`);
  app.appendChild(screen);
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'retry') {
      if (s.kind === 'lesson') startLesson(s.lessonId); else startPractice(s.kind === 'mistakes');
      return;
    }
    render();
  });
  screen.querySelector('button')?.focus();
}

// ---------- boot ------------------------------------------------------------------
COURSES.forEach(router.addCourse);
router.start(app, { say, startLesson, startPractice, startDrill });
onVoices(() => { if (!session && router.currentTab() === 'settings') render(); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
