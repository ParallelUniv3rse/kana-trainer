// Node types on the words path. A node type draws its node and says what
// tapping it does. Word lessons are `lesson` nodes (their words' pictures in a
// practice square); group reviews are `review` nodes.
import * as store from '../../store.js';
import { makeRegistry } from '../../core/registry.js';
import { h, esc, ICON, sheet } from '../../core/dom.js';
import { WORDS } from './content.js';
import { lessonById } from './path.js';
import { pic } from './ui.js';

export const nodeTypes = makeRegistry();

/** The path node: `face` is what sits in its square, `label` what a screen reader hears. */
function nodeLi({ lesson, state, current, done, x }, face, label) {
  return `<li style="--x:${x}">
        <button class="node word-node ${state}" data-id="${esc(lesson.id)}" ${state === 'locked' ? 'disabled' : ''} aria-label="${esc(label)}${done ? ', completed' : ''}${state === 'locked' ? ', locked' : ''}">
          ${current ? '<span class="here">Start</span>' : ''}
          ${face}
          ${state === 'locked' ? `<span class="lock">${ICON.lock}</span>` : ''}
        </button></li>`;
}

nodeTypes.register({
  type: 'lesson',
  draw(node) {
    const words = node.lesson.new.map((id) => WORDS[id]);
    const face = `<span class="node-pics n${Math.min(4, words.length)}" aria-hidden="true">${words.slice(0, 4).map((w) => pic(w, { size: 's', label: '' })).join('')}</span>`;
    return nodeLi(node, face, `Lesson: ${words.map((w) => w.kana).join(' ')}`);
  },
  start(lesson, env) { lessonSheet(lesson.id, env); },
});

nodeTypes.register({
  type: 'review',
  draw(node) {
    return nodeLi(node, ICON.review, `Review: ${node.group.title}`);
  },
  start(lesson, env) { lessonSheet(lesson.id, env); },
});

function lessonSheet(lessonId, { startWordLesson }) {
  const { group, lesson } = lessonById(lessonId);
  const done = store.get().done[lessonId];
  const review = lesson.type === 'review';
  const ids = review ? lesson.review : lesson.new;
  const body = h(`<div class="word-sheet">
    <h2><span class="jp" lang="ja">${esc(group.title)}</span> · ${review ? 'Review' : `Lesson ${lesson.index + 1}`}</h2>
    <p class="muted">${review ? 'The words of this group, mixed up.' : `${ids.length} new word${ids.length === 1 ? '' : 's'}, plus a few you already know.`}</p>
    <div class="chips word-sheet-pics" aria-hidden="true">${ids.slice(0, 12).map((id) => `<span class="chip word-chip">${pic(WORDS[id], { size: 's', label: '' })}</span>`).join('')}</div>
    <button class="btn primary wide" type="button" data-act="start">${done ? 'Practise again' : review ? 'Start review' : 'Start lesson'}</button>
  </div>`);
  const close = sheet(body);
  body.querySelector('[data-act="start"]').onclick = () => { close(); startWordLesson(lessonId); };
}
