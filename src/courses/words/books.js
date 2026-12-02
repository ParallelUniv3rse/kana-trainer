// Picture books: the book files (placed by src/content/path.js), and how a
// book line splits into words and each word resolves to the content.
// A token in a line is one of:
//   a content word   its kana is a word in src/content/words/ (or an inflected
//                    or split form of one, through INFLECTIONS)
//   a sound word     read in a book but not taught: spoken when tapped, no
//                    ずかん card, never counted as a new word
//   a particle       the same as a sound word for the reader and the checks
import { BOOK_PLACES } from '../../content/path.js';
import { wordId } from './content.js';

/** Inflected or split forms -> the content word's kana. Keep it small. */
export const INFLECTIONS = {
  いない: 'いないいないばあ',
  ばあ: 'いないいないばあ',
};

/** Book sound words: read, spoken, never taught. */
export const SOUND_WORDS = ['シャリシャリ', 'モグモグ', 'パクッ', 'ズルズル', 'ゴクゴク'];

/** Particles a book may use. Keep it small. */
export const PARTICLES = ['の'];

// Punctuation stays in the line but is not part of a word.
const PUNCT = '。、！？…「」・';
const SPLIT = new RegExp(`([\\s${PUNCT}]+)`);

/**
 * A line as parts in order: { text, word: true } for each word and
 * { text, word: false } for the spaces and punctuation between them.
 * Joining every part's text gives the line back.
 */
export function lineParts(line) {
  return String(line).split(SPLIT).filter((t) => t !== '')
    .map((text) => ({ text, word: !new RegExp(`^[\\s${PUNCT}]+$`).test(text) }));
}

/** The words of a line, in order (repeats kept). */
export const lineWords = (line) => lineParts(line).filter((p) => p.word).map((p) => p.text);

/**
 * What a token in a book line is: { kind: 'word', id }, { kind: 'sound' },
 * { kind: 'particle' }, or null when it is none of them.
 */
export function resolveWord(token, words) {
  const kana = INFLECTIONS[token] || token;
  if (words[wordId(kana)]) return { kind: 'word', id: wordId(kana) };
  if (SOUND_WORDS.includes(token)) return { kind: 'sound' };
  if (PARTICLES.includes(token)) return { kind: 'particle' };
  return null;
}

/** Ids of the content words in a book, each once, in reading order. */
export function bookWordIds(book, words) {
  const ids = [];
  for (const page of book.pages || []) {
    for (const t of lineWords(page.text || '')) {
      const r = resolveWord(t, words);
      if (r?.kind === 'word' && !ids.includes(r.id)) ids.push(r.id);
    }
  }
  return ids;
}

/** Book node id on the words path. */
export const bookNodeId = (bookId) => `words:book:${bookId}`;

export const BOOKS = BOOK_PLACES.map((p) => p.book);

/** The book with this id, or undefined. */
export const bookById = (id) => BOOKS.find((b) => b.id === id);
