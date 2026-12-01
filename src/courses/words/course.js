// The words course: the Words tab (the ずかん), the word item kind and the
// Words section of Settings. Lessons and books come later.
import kind from './kind.js';
import { zukanScreen } from './zukan.js';
import { settingsSection } from './settings.js';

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

export default {
  id: 'words',
  tabs: [{ id: 'words', label: 'Words', icon: ICON_WORDS, screen: zukanScreen }],
  kinds: [kind],
  settings: settingsSection,
};
