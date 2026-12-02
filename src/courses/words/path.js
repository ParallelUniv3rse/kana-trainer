// The words path: stage 0, then the stage 1 groups, in content order. Each
// group is split into lessons of 3–5 new words and ends with a review node.
// A word listed in an earlier group (a ref) is not new again; it joins the
// group's review. Lesson ids start with `words:` so they never meet kana's in
// the store's `done` map.
// Picture books (src/content/path.js) sit between the lessons as `book` nodes.
// They don't gate the path: the frontier only counts lessons and reviews.
import { GROUPS, WORDS, wordId } from './content.js';
import { BOOK_PLACES } from '../../content/path.js';
import { bookWordIds, bookNodeId } from './books.js';

/** Split n words into lessons of 3–5, as evenly as possible, bigger ones first. */
export function lessonSizes(n) {
  if (n <= 5) return n ? [n] : [];
  const count = Math.ceil(n / 5);
  const base = Math.floor(n / count);
  const extra = n % count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}

/**
 * The path for a list of groups (as content.js builds them) and book places
 * (as src/content/path.js lists them):
 * [{ group, lessons: [{ id, type: 'lesson', group, index, new: [ids] } ...,
 *   { id, type: 'book', group, book, words: [ids], untaught: [ids] } ...,
 *   { id, type: 'review', group, review: [ids] }] }]
 * A book's `words` are its content words; `untaught` those that no lesson
 * before it on the path introduces. A place whose group or `after` word isn't
 * on the path is left out (checkBooks reports it).
 */
export function buildPath(groups, words, places = []) {
  const seen = new Set();
  const path = groups.map((g) => {
    const fresh = g.ids.filter((id) => words[id] && !seen.has(id));
    fresh.forEach((id) => seen.add(id));
    const lessons = [];
    let at = 0;
    lessonSizes(fresh.length).forEach((size, i) => {
      lessons.push({ id: `words:${g.id}:${i + 1}`, type: 'lesson', group: g.id, index: i, new: fresh.slice(at, at + size) });
      at += size;
    });
    const lessonCount = lessons.length;
    const mine = places.filter((p) => p.group === g.id && p.book?.id);
    // Insert from the back, so earlier inserts don't move later anchors.
    const spots = mine.map((p) => {
      if (p.after === undefined) return { p, i: lessonCount };
      const k = lessons.findIndex((l) => l.new.includes(wordId(p.after)));
      return { p, i: k < 0 ? -1 : k + 1 };
    }).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
    for (let j = spots.length - 1; j >= 0; j--) {
      const { p, i } = spots[j];
      lessons.splice(i, 0, { id: bookNodeId(p.book.id), type: 'book', group: g.id, book: p.book.id, words: bookWordIds(p.book, words), untaught: [] });
    }
    if (g.ids.length) lessons.push({ id: `words:${g.id}:review`, type: 'review', group: g.id, review: [...g.ids] });
    return { group: g, lessons };
  });
  const taught = new Set();
  for (const node of path.flatMap((p) => p.lessons)) {
    if (node.type === 'lesson') node.new.forEach((id) => taught.add(id));
    if (node.type === 'book') node.untaught = node.words.filter((id) => !taught.has(id));
  }
  return path;
}

export const PATH = buildPath(GROUPS, WORDS, BOOK_PLACES);

/** Every lesson and review node, in path order (books left out: they don't gate the path). */
export const pathLessons = () => PATH.flatMap((p) => p.lessons).filter((l) => l.type !== 'book');

/** Every book node, in path order. */
export const pathBooks = () => PATH.flatMap((p) => p.lessons).filter((l) => l.type === 'book');

/** { group, lesson } for a lesson id, or null. */
export function lessonById(id) {
  for (const p of PATH) {
    const lesson = p.lessons.find((l) => l.id === id);
    if (lesson) return { group: p.group, lesson };
  }
  return null;
}

/** Index of the first lesson not done (the path's current node). */
export function frontier(done) {
  const ls = pathLessons();
  const i = ls.findIndex((l) => !done[l.id]);
  return i < 0 ? ls.length : i;
}
