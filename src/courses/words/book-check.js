// Checks for the picture books. checkBooks(places, path, words, drawings)
// takes the book places (as src/content/path.js lists them), a path built from
// them (path.js buildPath), the word table and the drawings, and returns a list
// of problems as strings; an empty list means the books are fine.
// Pure: no DOM, no imports of the real content, so tests can feed it fixtures.
import { picProblems } from './check.js';
import { lineWords, resolveWord, bookNodeId } from './books.js';

export const MIN_PAGES = 4;
export const MAX_PAGES = 10;
/** At its place on the path, a book has at most this many untaught words. */
export const MAX_NEW = 4;

// Kana, the long vowel mark, spaces and the punctuation a line may carry.
const LINE = /^[ぁ-ゖァ-ヺー\s。、！？…「」・]+$/;

export function checkBooks(places, path, words, drawings = {}) {
  const problems = [];
  const nodes = path.flatMap((p) => p.lessons).filter((l) => l.type === 'book');
  const ids = new Set();

  for (const place of places) {
    const b = place.book || {};
    const name = b.id || '(book without id)';
    if (!b.id) problems.push(`${name}: missing book id`);
    else if (ids.has(b.id)) problems.push(`${b.id}: book listed twice`);
    ids.add(b.id);
    if (!b.title) problems.push(`${name}: missing title`);
    const pages = Array.isArray(b.pages) ? b.pages : [];
    if (pages.length < MIN_PAGES || pages.length > MAX_PAGES) {
      problems.push(`${name}: ${pages.length} pages (needs ${MIN_PAGES}–${MAX_PAGES})`);
    }
    pages.forEach((page, i) => {
      const where = `${name} page ${i + 1}`;
      if (page.scene === undefined || page.scene === null || page.scene === '') problems.push(`${where}: missing scene`);
      else problems.push(...picProblems(page.scene, `${where} scene`, drawings));
      if (typeof page.text !== 'string' || !page.text.trim()) { problems.push(`${where}: missing line`); return; }
      if (!LINE.test(page.text)) problems.push(`${where}: line is not one line of kana`);
      for (const t of lineWords(page.text)) {
        if (!resolveWord(t, words)) problems.push(`${where}: unknown word "${t}"`);
      }
    });
    if (b.id) {
      const node = nodes.find((n) => n.id === bookNodeId(b.id));
      if (!node) problems.push(`${b.id}: not on the path (group "${place.group}"${place.after !== undefined ? `, after "${place.after}"` : ''})`);
      else if (node.untaught.length > MAX_NEW) {
        const kana = node.untaught.map((id) => words[id]?.kana || id).join(' ');
        problems.push(`${b.id}: ${node.untaught.length} new words at its place (at most ${MAX_NEW}): ${kana}`);
      }
    }
  }
  return problems;
}
