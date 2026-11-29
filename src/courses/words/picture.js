// Word pictures. A picture spec (see src/content/words/) is one of five kinds,
// each one entry in `pictureKinds`:
//   '🐕'                                   emoji
//   { scene: ['👨', ['👧', { hi: true }]] } arranged emoji, items optionally highlighted
//   { compare: ['👦', '👧'], hi: 0 }        two sides, one highlighted
//   { seq: ['🧸', '📦'] }                   A then B (animated unless reduced motion)
//   { draw: 'head' }                        a named SVG from src/content/drawings.js
// A kind is { type, match(spec), render(spec) -> HTML string }. Adding one is one
// more register() call here; no other kind and nothing in src/core/ changes.
// The pictures carry no English text: the wrapper is role="img" with the kana
// as its label when one is given, and an empty label otherwise.

import { makeRegistry } from '../../core/registry.js';
import { esc, h } from '../../core/dom.js';
import drawings from '../../content/drawings.js';

export const pictureKinds = makeRegistry();

const emoji = (e, cls = '') => `<span class="pic-e${cls}" aria-hidden="true">${esc(e)}</span>`;

const sceneItem = (it) => (Array.isArray(it) ? { e: it[0], hi: !!it[1]?.hi } : { e: it, hi: false });

// Dashed square with a pencil: a drawing that isn't made yet.
const PLACEHOLDER = '<svg class="pic-placeholder" viewBox="0 0 48 48" aria-hidden="true">'
  + '<rect x="3" y="3" width="42" height="42" rx="6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>'
  + '<path d="M15 33l2-6 13-13 4 4-13 13-6 2Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>'
  + '<path d="M27 17l4 4M17 27l4 4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  + '</svg>';

const arrow = (i) => `<svg class="pic-arrow" style="--i:${i}" viewBox="0 0 24 24" aria-hidden="true">`
  + '<path d="M5 12h12M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

pictureKinds.register({
  type: 'emoji',
  match: (spec) => typeof spec === 'string',
  render: (spec) => emoji(spec),
});

pictureKinds.register({
  type: 'scene',
  match: (spec) => Array.isArray(spec?.scene),
  render: (spec) => {
    const items = spec.scene.map(sceneItem);
    const anyHi = items.some((it) => it.hi);
    return items.map((it) => emoji(it.e, it.hi ? ' pic-hi' : anyHi ? ' pic-dim' : '')).join('');
  },
});

pictureKinds.register({
  type: 'compare',
  match: (spec) => Array.isArray(spec?.compare),
  render: (spec) => spec.compare
    .map((e, i) => `<span class="pic-side${i === spec.hi ? ' pic-hi' : ' pic-dim'}">${emoji(e)}</span>`)
    .join(''),
});

pictureKinds.register({
  type: 'seq',
  match: (spec) => Array.isArray(spec?.seq),
  render: (spec) => spec.seq
    .map((e, i) => `${i ? arrow(i) : ''}<span class="pic-step" style="--i:${i}">${emoji(e)}</span>`)
    .join(''),
});

pictureKinds.register({
  type: 'draw',
  match: (spec) => typeof spec?.draw === 'string',
  render: (spec) => {
    const d = drawings[spec.draw];
    return d && !d.placeholder && d.svg ? d.svg : PLACEHOLDER;
  },
});

/** The kind entry for a spec, or undefined. */
export const kindOf = (spec) => pictureKinds.list().find((k) => k.match(spec));

/**
 * A picture element for a spec. `label` (kana) becomes the aria-label; `size`
 * is 'l' (cards), 'm' (default) or 's' (chips, tiles). An unknown spec renders
 * as the placeholder, never as text.
 */
export function picture(spec, { label = '', size = 'm' } = {}) {
  const kind = kindOf(spec);
  const type = kind ? kind.type : 'draw';
  const inner = kind ? kind.render(spec) : PLACEHOLDER;
  return h(`<span class="pic pic-${type} pic-${size}" role="img" aria-label="${esc(label)}">${inner}</span>`);
}
