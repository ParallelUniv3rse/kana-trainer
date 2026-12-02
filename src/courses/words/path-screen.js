// The words path (the Words tab's "Path" view): a review button when words are
// due, then one section per group with its lesson and review nodes. Nodes
// lock and unlock like the kana path, and the current one is scrolled into view.
import * as store from '../../store.js';
import { h, esc } from '../../core/dom.js';
import { PATH, pathLessons, lessonById, frontier } from './path.js';
import { nodeTypes } from './nodes.js';
import { dueWordCount } from './lesson.js';

const OFFSETS = [0, 1, 1.6, 1, 0, -1, -1.6, -1];

/** How many lessons and reviews come before a book node on the path. */
function lessonsBefore(node, ls) {
  const all = PATH.flatMap((p) => p.lessons);
  return all.slice(0, all.indexOf(node)).filter((l) => ls.includes(l)).length;
}

export function pathView(env) {
  const st = store.get();
  const box = h('<div class="words-path"></div>');

  const due = dueWordCount(st.items);
  if (due) {
    const p = h(`<section class="practice">
      <div><h2>${due} word${due === 1 ? '' : 's'} ready for review</h2>
      <p>Reviewing on time is what makes them stick.</p></div>
      <div class="row"><button class="btn primary" data-act="word-review">Review now</button></div></section>`);
    p.querySelector('[data-act="word-review"]').onclick = () => env.startWordPractice();
    box.appendChild(p);
  }

  const ls = pathLessons();
  const front = frontier(st.done);
  const path = h('<div class="path"></div>');
  let n = 0;
  for (const { group, lessons } of PATH) {
    const sec = h(`<section class="unit" data-group="${esc(group.id)}"><header class="unit-head"><h2 class="jp" lang="ja">${esc(group.title)}</h2></header><ol class="nodes"></ol></section>`);
    const ol = sec.querySelector('ol');
    for (const lesson of lessons) {
      if (!nodeTypes.get(lesson.type)) continue;
      // A book isn't on the frontier: it opens once the lessons before it are done.
      const book = lesson.type === 'book';
      const idx = book ? lessonsBefore(lesson, ls) : ls.indexOf(lesson);
      const done = !!st.done[lesson.id];
      const open = st.settings.unlockAll || idx <= front;
      const current = !book && idx === front;
      const state = current ? 'current' : done ? 'done' : open ? 'open' : 'locked';
      const x = OFFSETS[n++ % OFFSETS.length];
      ol.appendChild(h(nodeTypes.get(lesson.type).draw({ lesson, group, state, current, done, x })));
    }
    path.appendChild(sec);
  }
  if (front >= ls.length) path.appendChild(h('<p class="finished">You’ve finished every word lesson. Reviews keep them fresh.</p>'));
  path.addEventListener('click', (e) => {
    const b = e.target.closest('button.node');
    if (!b || b.disabled) return;
    const { lesson } = lessonById(b.dataset.id);
    nodeTypes.get(lesson.type).start(lesson, env);
  });
  box.appendChild(path);

  requestAnimationFrame(() => {
    const cur = box.querySelector('.node.current');
    if (cur && front > 0) cur.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  return box;
}
