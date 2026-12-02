// The lesson runner: the queue, hearts, progress bar, footer, retries, keyboard
// and both finish screens. It draws each exercise by looking up `ex.type` in the
// exercise registry; an exercise sees only the `ctx` it is given (see makeCtx).
// Items are found, spoken and shown through their item kind (kinds.js).
import * as store from '../store.js';
import { strength, isLearned } from '../srs.js';
import { speak, stop as stopSpeaking } from '../speech.js';
import { h, ICON, reduced, vibrate, sheet } from './dom.js';
import { makeRegistry } from './registry.js';
import { kindOf, itemOf } from './kinds.js';
import * as router from './router.js';

export const exercises = makeRegistry();

const HEARTS = 5;
const MAX_REQUEUE = 6;

export const say = (text) => speak(text, { enabled: store.get().settings.sound });

let session = null;
let els = null;
let footAction = null;

/** Is a lesson on screen? */
export const active = () => !!session;

const shuffle = (a) => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Start a session.
 *   kind     'lesson', 'practice', 'mistakes' or 'drill'. Drills have no hearts
 *            and save nothing; lessons give more XP and mark `lessonId` done.
 *   queue    the exercises, each `{ type, item?, ... }`
 *   retry()  starts the same session again, from the out-of-hearts screen
 *   again(ids)  starts another drill over `ids` (drills only)
 */
export function run(s) {
  try { navigator.storage?.persist?.(); } catch (e) { /* ignore */ }
  session = { ...s, index: 0, hearts: HEARTS, results: new Map(), mistakes: 0, answered: 0, requeued: 0 };
  router.setFullScreen(renderLesson);
  router.render();
}

function endSession() {
  session = null;
  router.setFullScreen(null);
}

function mark(itemId, missed) {
  const prev = session.results.get(itemId);
  session.results.set(itemId, { missed: !!(prev?.missed || missed) });
}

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
  router.rootEl().appendChild(root);
  els = {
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
  els.bar.style.width = `${pct}%`;
  els.barWrap.setAttribute('aria-valuenow', Math.round(pct));
  if (els.hearts) els.hearts.textContent = session.hearts;
}

function confirmQuit() {
  const drill = session.kind === 'drill';
  const body = h(`<div><h2>Quit this ${drill ? 'drill' : 'lesson'}?</h2><p class="muted">${drill ? 'Drills aren’t saved, so you won’t lose anything.' : 'Your answers so far won’t count.'}</p>
    <div class="row"><button class="btn primary" data-a="stay">Keep going</button><button class="btn secondary" data-a="quit">Quit</button></div></div>`);
  const close = sheet(body);
  body.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'stay') close();
    if (a === 'quit') { close(); endSession(); router.render(); }
  });
}

/** The footer: its button's label, whether it can be pressed, what pressing does, and a verdict. */
function setFoot({ label = 'Check', enabled = false, action, verdict = null }) {
  const { foot, btn, verdict: v } = els;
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

document.addEventListener('click', (e) => {
  if (session && els && e.target === els.btn && !els.btn.disabled) footAction?.();
});
document.addEventListener('keydown', (e) => {
  if (!session || !els || document.querySelector('.sheet-back')) return;
  if (e.key === 'Enter' && !els.btn.disabled && !(e.target.tagName === 'INPUT' && els.btn.textContent === 'Check' && !e.target.value)) {
    e.preventDefault();
    footAction?.();
  }
  if (/^[1-4]$/.test(e.key) && e.target.tagName !== 'INPUT') {
    els.stage.querySelectorAll('.opt')[Number(e.key) - 1]?.click();
  }
});

function next() {
  stopSpeaking();
  session.index += 1;
  if (session.hearts <= 0) return finishSession(false);
  if (session.index >= session.queue.length) return finishSession(true);
  showExercise();
}

/**
 * Record an answer to `ex`, show the verdict, and queue a retry if it was wrong.
 *   costsHeart  a wrong answer costs a heart (default true; drills never do)
 *   correction  the headline of a wrong verdict, instead of "Not quite"
 *   heard       the item was already spoken, so don't speak it again
 *   verdict     `{ ok, html }` to show instead of the item kind's verdict
 *   slips       wrong tries inside the exercise, counted as mistakes
 */
function answer(ex, ok, { costsHeart = true, correction = '', heard = false, verdict = null, slips = 0 } = {}) {
  const it = ex.item;
  const kind = it && kindOf(it.id);
  session.answered += 1;
  session.mistakes += slips;
  if (it) mark(it.id, !ok);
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
  if (ok && !heard && kind) say(kind.speakText(it));
  if (!verdict) {
    const praise = ['Correct', 'Nice', 'Yes', 'Well done', 'Right'][Math.floor(Math.random() * 5)];
    verdict = ok
      ? { ok: true, html: `<b>${praise}</b><span>${kind.verdict(it)}</span>` }
      : { ok: false, html: `<b>${correction || 'Not quite'}</b><span>${kind.verdict(it)}</span>` };
  }
  setFoot({ label: 'Continue', enabled: true, action: next, verdict });
  els.btn.focus();
}

function retryOf(ex) {
  if (ex.options) return { ...ex, options: shuffle(ex.options) };
  return { ...ex };
}

/** All an exercise sees of the runner. */
function makeCtx(ex) {
  return {
    stage: els.stage,
    answer: (ok, opts) => answer(ex, ok, opts),
    mark,
    setFoot,
    next,
    say,
    settings: store.get().settings,
    item: itemOf,
  };
}

function showExercise() {
  const ex = session.queue[session.index];
  const stage = els.stage;
  stage.innerHTML = '';
  stage.className = `stage ex-${ex.type}`;
  updateChrome();
  setFoot({ enabled: false });
  const exercise = exercises.get(ex.type);
  if (!exercise) throw new Error(`runner: no exercise of type "${ex.type}"`);
  exercise.render(ex, makeCtx(ex));
  if (!reduced()) stage.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
}

/** One item's cell on a finish screen. */
function cell(id, cls) {
  const rec = store.get().items[id];
  return `<span class="cell ${cls}" style="--s:${strength(rec).toFixed(2)}">${kindOf(id).chip(itemOf(id))}</span>`;
}

function showScreen(screen) {
  const root = router.rootEl();
  root.innerHTML = '';
  root.appendChild(screen);
  screen.querySelector('button')?.focus();
}

/** Drills only show how it went. Nothing is saved: no reviews, XP or streak. */
function finishDrill() {
  const s = session;
  endSession();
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
      <div class="cells mini" lang="ja">${ids.map((id) => cell(id, `${isLearned(st.items[id]) ? 'learned' : ''} ${missed.includes(id) ? 'missed' : ''}`)).join('')}</div>
      ${missed.length ? '<p class="muted">Outlined in red: ones you got wrong at least once.</p>' : ''}
      <div class="finish-actions">
        <button class="btn primary wide" data-a="again" type="button">Drill again</button>
        ${missed.length ? `<button class="btn secondary wide" data-a="missed" type="button">Drill the ${missed.length} missed</button>` : ''}
        <button class="btn quiet wide" data-a="done" type="button">Done</button>
      </div>
    </main>`);
  screen.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'again') s.again(s.ids);
    else if (a === 'missed') s.again(missed);
    else if (a === 'done') router.render();
  });
  showScreen(screen);
}

function finishSession(completed) {
  if (session.kind === 'drill') return finishDrill();
  const s = session;
  const perfect = s.mistakes === 0;
  const xp = completed ? (s.kind === 'lesson' ? 10 : 5) + (perfect ? 5 : 0) : 0;
  const streakBefore = store.currentStreak();
  store.applySession({ results: s.results, lessonId: s.kind === 'lesson' ? s.lessonId : null, completed, xp });
  endSession();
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
        <div class="cells mini" lang="ja">${ids.map((id) => cell(id, 'learned')).join('')}</div>
        <button class="btn primary wide" type="button">Continue</button>
      </main>`)
    : h(`<main class="screen finish failed">
        <h1>Out of hearts</h1>
        <p class="muted">What you answered still counts toward your reviews. Give it another go.</p>
        <div class="row center"><button class="btn primary" data-a="retry">Try again</button><button class="btn secondary" data-a="back">Back to the path</button></div>
      </main>`);
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'retry') { s.retry(); return; }
    router.render();
  });
  showScreen(screen);
}
