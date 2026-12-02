// Node types on the words path. A node type draws its node and says what
// tapping it does. Word lessons are `lesson` nodes (their words' pictures in a
// practice square); group reviews are `review` nodes; picture books are
// `book` nodes: a cover with a spine, the book's first scene and an open-book
// icon. A locked book shows how many words in it you don't know yet.
import * as store from '../../store.js';
import { makeRegistry } from '../../core/registry.js';
import { h, esc, ICON, sheet } from '../../core/dom.js';
import { WORDS } from './content.js';
import { lessonById } from './path.js';
import { bookById } from './books.js';
import { startBook } from './sessions.js';
import { pic } from './ui.js';
import { picture } from './picture.js';

export const nodeTypes = makeRegistry();

/** The path node: `face` is what sits in its square, `label` what a screen reader hears. */
function nodeLi({ lesson, state, current, done, x }, face, label, cls = 'word-node') {
  return `<li style="--x:${x}">
        <button class="node ${cls} ${state}" data-id="${esc(lesson.id)}" ${state === 'locked' ? 'disabled' : ''} aria-label="${esc(label)}${done ? ', completed' : ''}${state === 'locked' ? ', locked' : ''}">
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

// A small open book, under the cover scene of a book node.
const ICON_BOOK = '<svg viewBox="0 0 24 24" class="ic book-ic" aria-hidden="true">'
  + '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
  + '<path d="M12 6.5v13" stroke="currentColor" stroke-width="2"/></svg>';

nodeTypes.register({
  type: 'book',
  // node.unknown: how many of the book's words you don't know yet.
  draw(node) {
    const book = bookById(node.lesson.book);
    const n = node.unknown || 0;
    const badge = node.state === 'locked' && n ? `<span class="book-new" aria-hidden="true">${n} new</span>` : '';
    const face = `<span class="book-face" aria-hidden="true">${picture(book.pages[0].scene, { size: 's' }).outerHTML}${ICON_BOOK}</span>${badge}`;
    const label = `Book: ${book.title}${node.state === 'locked' && n ? `, ${n} new word${n === 1 ? '' : 's'}` : ''}`;
    return nodeLi(node, face, label, 'book-node');
  },
  start(node) { startBook(node.book); },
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
