// Small DOM helpers and the icon set, shared by the core and every course.

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** One element from an HTML string. */
export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const vibrate = (ms) => { try { navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export const ICON = {
  streak: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 2c.5 3.5 4.5 5.5 4.5 10.5A4.5 4.5 0 0 1 12 17a4.5 4.5 0 0 1-4.5-4.5c0-2 1-3.2 2-4.2.2 1.4.9 2.3 1.8 2.7C11 8.5 11.3 5 12 2Z" fill="currentColor"/><path d="M6 15.5A6 6 0 0 0 18 15.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  xp: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M13 2 5 13.5h5.5L10 22l9-12h-6Z" fill="currentColor"/></svg>',
  heart: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 21s-8-5.2-8-11.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.8 12 21 12 21Z" fill="currentColor"/></svg>',
  close: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  sound: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2" fill="currentColor"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" stroke="currentColor" stroke-width="2.2" fill="none"/></svg>',
  review: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 12a7 7 0 0 1 12-4.9M19 12a7 7 0 0 1-12 4.9" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M17.5 3.5v4h-4M6.5 20.5v-4h4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  path: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="4" y="3" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" fill="none"/><rect x="13" y="14" width="7" height="7" rx="1.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M7.5 10v3.5a2 2 0 0 0 2 2H13" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
  chart: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
  gear: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};

/** A bottom sheet over the current screen. Returns a function that closes it. */
export function sheet(content, { onClose } = {}) {
  const back = h('<div class="sheet-back"><div class="sheet" role="dialog" aria-modal="true"></div></div>');
  const box = back.firstElementChild;
  box.appendChild(content);
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); onClose?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(back);
  box.querySelector('button')?.focus();
  return close;
}
