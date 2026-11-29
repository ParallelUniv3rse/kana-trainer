// The words course: the Words tab (the ずかん) and the word item kind.
// Lessons and books come later.
import kind from './kind.js';
import { zukanScreen } from './zukan.js';

// A framed picture: the tab for the picture dictionary.
const ICON_WORDS = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true">'
  + '<rect x="3.5" y="4" width="17" height="16" rx="2.5" stroke="currentColor" stroke-width="2" fill="none"/>'
  + '<circle cx="9" cy="9.5" r="1.8" fill="currentColor"/>'
  + '<path d="M4.5 18l5-5 3.5 3.5 2.5-2.5 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/></svg>';

export default {
  id: 'words',
  tabs: [{ id: 'words', label: 'Words', icon: ICON_WORDS, screen: zukanScreen }],
  kinds: [kind],
};
