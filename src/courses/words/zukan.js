// The Words tab: the ずかん, one section per group and one tile per word.
// A word with no record is a "?" tile; a met word shows its picture, shaded by
// strength() on the same scale as the kana chart, and opens its card (card.js).
// No rōmaji, no English.
import * as store from '../../store.js';
import { strength } from '../../srs.js';
import { h, esc } from '../../core/dom.js';
import { GROUPS, WORDS } from './content.js';
import { picture } from './picture.js';
import { openCard } from './card.js';

export function zukanScreen(env) {
  const items = store.get().items;
  const screen = h('<main class="screen zukan"><header class="top"><h1 class="jp" lang="ja">ずかん</h1></header></main>');
  for (const g of GROUPS) {
    const sec = h(`<section class="zukan-group" data-group="${esc(g.id)}">
      <h2 class="jp" lang="ja">${esc(g.title)}</h2><div class="zukan-tiles"></div></section>`);
    const tiles = sec.querySelector('.zukan-tiles');
    for (const id of g.ids) tiles.appendChild(tile(WORDS[id], items[id]));
    screen.appendChild(sec);
  }
  // Only met tiles are buttons; a "?" tile opens nothing.
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('button.zukan-tile.met');
    if (b) openCard(b.dataset.id, env);
  });
  return screen;
}

function tile(word, rec) {
  if (!rec) {
    // Not a button: a word not met yet has nothing to open.
    return h(`<span class="zukan-tile unmet" data-id="${esc(word.id)}" role="img" aria-label="?"><span class="zukan-q" aria-hidden="true">?</span></span>`);
  }
  const b = h(`<button class="zukan-tile met" type="button" data-id="${esc(word.id)}" style="--s:${strength(rec).toFixed(2)}" aria-label="${esc(word.kana)}"></button>`);
  b.appendChild(picture(word.pic, { size: 's' }));
  return b;
}
