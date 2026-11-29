// Node types on the kana path. A node type draws its node and says what
// tapping it does. Kana lessons are `lesson` nodes; unit reviews are `review` nodes.
import { ITEMS } from '../../data/kana.js';
import * as store from '../../store.js';
import { makeRegistry } from '../../core/registry.js';
import { h, esc, ICON, sheet } from '../../core/dom.js';
import { unitOfLesson } from './lesson.js';

export const nodeTypes = makeRegistry();

/** The node type of one lesson in the kana data. */
export const nodeTypeOf = (lesson) => (lesson.review ? 'review' : 'lesson');

/** The path node: `face` is what sits in its square, `label` what a screen reader hears. */
function nodeLi({ lesson, state, current, done, x }, face, label) {
  return `<li style="--x:${x}">
        <button class="node ${state}" data-id="${lesson.id}" ${state === 'locked' ? 'disabled' : ''} aria-label="${esc(label)}${done ? ', completed' : ''}${state === 'locked' ? ', locked' : ''}">
          ${current ? '<span class="here">Start</span>' : ''}
          ${face}
          ${state === 'locked' ? `<span class="lock">${ICON.lock}</span>` : ''}
        </button></li>`;
}

nodeTypes.register({
  type: 'lesson',
  draw(node) {
    const parts = node.lesson.new.map((id) => ITEMS[id].kana);
    const combo = parts.some((k) => [...k].length > 1);
    const kana = combo ? parts.join('<br>') : parts.join('');
    const size = combo ? 'c' : parts.length <= 2 ? 'l' : parts.length === 3 ? 'm' : 's';
    return nodeLi(node, `<span class="jp k-${size}" lang="ja">${kana}</span>`, `Lesson: ${parts.join(' ')}`);
  },
  start(lesson, env) { lessonSheet(lesson.id, env); },
});

nodeTypes.register({
  type: 'review',
  draw(node) {
    return nodeLi(node, `${ICON.review}`, `${node.unit.title} review`);
  },
  start(lesson, env) { lessonSheet(lesson.id, env); },
});

function lessonSheet(lessonId, { startLesson }) {
  const { unit, lesson, index } = unitOfLesson(lessonId);
  const done = store.get().done[lessonId];
  const ids = lesson.review || lesson.new;
  const title = lesson.review ? `${unit.title}: review` : `${unit.title}: lesson ${index + 1}`;
  const body = h(`<div>
    <h2>${esc(title)}</h2>
    <p class="muted">${lesson.review ? 'Every character in this unit, with harder exercises.' : `${ids.length} new character${ids.length === 1 ? '' : 's'}, plus a few you already know.`}</p>
    <div class="chips" lang="ja">${ids.map((id) => `<span class="chip jp">${ITEMS[id].kana}</span>`).join('')}</div>
    <button class="btn primary wide" type="button">${done ? 'Practise again' : 'Start lesson'}</button>
  </div>`);
  const close = sheet(body);
  body.querySelector('.btn').onclick = () => { close(); startLesson(lessonId); };
}
