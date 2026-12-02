// The words course: the Words tab (a Path / Zukan switch over the words path
// and the ずかん), the word item kind, the word exercises, the path's node
// types, lesson services and the Words section of Settings.
import * as store from '../../store.js';
import { h } from '../../core/dom.js';
import kind from './kind.js';
import { zukanScreen } from './zukan.js';
import { pathView } from './path-screen.js';
import { nodeTypes } from './nodes.js';
import { settingsSection } from './settings.js';
import exercises from './exercises/index.js';
import { startWordLesson, startWordPractice, startBook, resumeBook } from './sessions.js';

// A framed picture: the tab for the picture dictionary.
const ICON_WORDS = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">'
  + '<rect x="3.5" y="4" width="17" height="16" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/>'
  + '<circle cx="9" cy="9.5" r="1.8" fill="currentColor"/>'
  + '<path d="M4.5 18l5-5 3.5 3.5 2.5-2.5 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>';

// The router's nav buttons carry only their visible label, and it has no field
// for an aria-label. Without touching src/core/, give the Words button one
// whenever a nav bar is drawn, on any tab: the router rebuilds the nav on every
// render, and a MutationObserver callback runs before the next paint.
const LABEL = 'Words';
function labelNav() {
  for (const b of document.querySelectorAll('nav.tabs [data-tab="words"]:not([aria-label])')) {
    b.setAttribute('aria-label', LABEL);
  }
}
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  new MutationObserver(labelNav).observe(document.documentElement, { childList: true, subtree: true });
  labelNav();
}

/** The Path / Zukan switch, saved as ui.wordsView (apart from kana's ui.script). */
export function viewSwitch(onChange) {
  const v = wordsView();
  const el = h(`<div class="seg words-view" role="tablist" aria-label="Words view">
    <button role="tab" data-v="path" aria-selected="${v === 'path'}">Path</button>
    <button role="tab" data-v="zukan" aria-selected="${v === 'zukan'}">Zukan</button>
  </div>`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]');
    if (!b) return;
    store.setUi('wordsView', b.dataset.v);
    onChange();
  });
  return el;
}

const wordsView = () => (store.get().ui.wordsView === 'zukan' ? 'zukan' : 'path');

function wordsScreen(env) {
  // A book waiting on its pre-book lesson opens once that lesson is complete.
  resumeBook();
  let screen;
  if (wordsView() === 'zukan') {
    screen = zukanScreen(env);
  } else {
    screen = h('<main class="screen words-learn"><header class="top"></header></main>');
    screen.appendChild(pathView(env));
  }
  screen.querySelector('header.top').prepend(viewSwitch(env.render));
  return screen;
}

export default {
  id: 'words',
  tabs: [{ id: 'words', label: 'Words', icon: ICON_WORDS, screen: wordsScreen }],
  nodeTypes,
  exercises,
  kinds: [kind],
  services: { startWordLesson, startWordPractice, startBook },
  settings: settingsSection,
};
