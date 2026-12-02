// Tabs and the nav bar. Courses supply the tabs; Settings is always last and
// gathers each course's settings section. A full-screen view (a lesson) can
// take over the screen, hiding the tabs, until it is cleared.
import { h, ICON } from './dom.js';
import { makeRegistry } from './registry.js';

const courses = makeRegistry('id');
let root = null;
let env = null;
let tab = null;
let fullScreen = null;

export const addCourse = (course) => courses.register(course);
export const currentTab = () => tab;
/** The element every screen is drawn into. */
export const rootEl = () => root;

/** Show `draw` instead of the tabs on every render, or go back to the tabs with null. */
export function setFullScreen(draw) { fullScreen = draw; }

/**
 * `env` is handed to every screen and node: the `services` given here (say),
 * each course's own `services` (the kana course's startLesson, startPractice,
 * startDrill) and render.
 */
export function start(el, services) {
  root = el;
  env = Object.assign({}, services, ...courses.list().map((c) => c.services), { render });
  tab = tabs()[0].id;
  render();
  return env;
}

const SETTINGS = { id: 'settings', label: 'Settings', icon: ICON.gear, screen: settingsScreen };

function tabs() {
  return [...courses.list().flatMap((c) => c.tabs || []), SETTINGS];
}

export function render() {
  window.scrollTo(0, 0);
  root.innerHTML = '';
  if (fullScreen) return fullScreen();
  const t = tabs().find((x) => x.id === tab) || tabs()[0];
  root.appendChild(t.screen(env));
  root.appendChild(navBar());
}

function navBar() {
  const nav = h(`<nav class="tabs" aria-label="Sections">${tabs()
    .map(({ id, label, icon }) => `<button data-tab="${id}" ${tab === id ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`)
    .join('')}</nav>`);
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) { tab = b.dataset.tab; render(); }
  });
  return nav;
}

function settingsScreen() {
  const screen = h('<main class="screen settings"><header class="top"><h1>Settings</h1></header></main>');
  for (const c of courses.list()) {
    for (const el of c.settings?.(env) || []) screen.appendChild(el);
  }
  return screen;
}
