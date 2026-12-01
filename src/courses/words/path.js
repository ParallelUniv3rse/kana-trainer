// The words path: stage 0, then the stage 1 groups, in content order. Each
// group is split into lessons of 3–5 new words and ends with a review node.
// A word listed in an earlier group (a ref) is not new again; it joins the
// group's review. Lesson ids start with `words:` so they never meet kana's in
// the store's `done` map.
import { GROUPS, WORDS } from './content.js';

/** Split n words into lessons of 3–5, as evenly as possible, bigger ones first. */
export function lessonSizes(n) {
  if (n <= 5) return n ? [n] : [];
  const count = Math.ceil(n / 5);
  const base = Math.floor(n / count);
  const extra = n % count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}

/**
 * The path for a list of groups (as content.js builds them):
 * [{ group, lessons: [{ id, type: 'lesson', group, index, new: [ids] } ...,
 *   { id, type: 'review', group, review: [ids] }] }]
 */
export function buildPath(groups, words) {
  const seen = new Set();
  return groups.map((g) => {
    const fresh = g.ids.filter((id) => words[id] && !seen.has(id));
    fresh.forEach((id) => seen.add(id));
    const lessons = [];
    let at = 0;
    lessonSizes(fresh.length).forEach((size, i) => {
      lessons.push({ id: `words:${g.id}:${i + 1}`, type: 'lesson', group: g.id, index: i, new: fresh.slice(at, at + size) });
      at += size;
    });
    if (g.ids.length) lessons.push({ id: `words:${g.id}:review`, type: 'review', group: g.id, review: [...g.ids] });
    return { group: g, lessons };
  });
}

export const PATH = buildPath(GROUPS, WORDS);

/** Every lesson and review node, in path order. */
export const pathLessons = () => PATH.flatMap((p) => p.lessons);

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
