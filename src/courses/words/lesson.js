// Builds the queue of exercises for a word lesson, a group review or a review
// of due words. Pure apart from Math.random, so tests can seed it.
import { strength, isLearned, isDue } from '../../srs.js';
import { WORDS, growsInto } from './content.js';
import { canonical } from './check.js';
import { lessonById } from './path.js';

const ORDER = Object.keys(WORDS);

export const shuffle = (a) => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const isWord = (id) => id.startsWith('w:') && !!WORDS[id];

/** Learned word ids, in content order. */
export const learnedWords = (records) => ORDER.filter((id) => isLearned(records[id]));

/** The word's family: the words it grows from and the words that grow from it. */
function family(id) {
  const w = WORDS[id];
  const roots = w.roots.map((k) => `w:${k}`);
  return new Set([...roots, ...growsInto(id)]);
}

/**
 * Three wrong options for a word: words met or being learned first, then
 * words of the same group, then any word. Never the word's family (ワンワン
 * for いぬ), and every option has its own picture and its own kana.
 */
export function distractors(id, pool, n = 3) {
  const word = WORDS[id];
  const fam = family(id);
  const pics = new Set([canonical(word.pic)]);
  const kanas = new Set([word.kana]);
  const chosen = [];
  const add = (c) => {
    if (chosen.length >= n || c === id || fam.has(c) || !WORDS[c]) return;
    const w = WORDS[c];
    const p = canonical(w.pic);
    if (pics.has(p) || kanas.has(w.kana)) return;
    pics.add(p); kanas.add(w.kana);
    chosen.push(c);
  };
  shuffle(pool).forEach(add);
  shuffle(ORDER.filter((c) => WORDS[c].group === word.group)).forEach(add);
  shuffle(ORDER).forEach(add);
  return chosen;
}

const choice = (type, id, pool) => ({ type, item: WORDS[id], options: shuffle([id, ...distractors(id, pool)]) });

/** An exercise for a word you've met, by how well you know it. */
function reviewType(rec, { voice }) {
  if (!voice) return 'what-is-this';
  return strength(rec) < 0.3 ? pick(['what-is-this', 'listen-pick']) : pick(['listen-pick', 'what-is-this', 'what-is-this']);
}

/** Weakest or most overdue learned words first. */
function reviewCandidates(records, ids, exclude, n) {
  const now = Date.now();
  return ids
    .filter((id) => !exclude.includes(id) && isLearned(records[id]))
    .map((id) => {
      const r = records[id];
      const overdue = isDue(r, now) ? 1 + (now - r.due) / (24 * 3600e3) : 0;
      return { id, score: overdue * 2 + (1 - strength(r)) + Math.random() * 0.5 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.id);
}

/**
 * A word lesson: for each new word a new word card, the say-it step (unless
 * Say it is off) and one exercise; then a second exercise per new word mixed
 * with a few known words.
 *   records  the store's items
 *   voice    a Japanese voice is available (listen-pick needs one)
 *   sayIt    the Say it setting
 */
export function buildWordLesson(lessonId, records, { voice, sayIt = true }) {
  const { lesson } = lessonById(lessonId);
  if (lesson.type === 'review') return buildWordReview(lesson.review, records, { voice });
  const fresh = lesson.new;
  const learned = learnedWords(records);
  const pool = [...new Set([...learned, ...fresh])];
  const known = reviewCandidates(records, learned, fresh, 3);

  const head = [];
  for (const id of fresh) {
    head.push({ type: 'new-word', item: WORDS[id] });
    if (sayIt) head.push({ type: 'say-it', item: WORDS[id] });
    head.push(choice('what-is-this', id, pool));
  }
  const body = fresh.map((id) => choice(voice ? 'listen-pick' : 'what-is-this', id, pool));
  for (const id of known) body.push(choice(reviewType(records[id], { voice }), id, pool));
  return [...head, ...shuffle(body)];
}

/** A review over a set of words (a group's review node, or words that are due). */
export function buildWordReview(ids, records, { voice, size = 12 }) {
  const words = ids.filter(isWord);
  const pool = [...new Set([...learnedWords(records), ...words])];
  // Weakest first when there are more words than exercises.
  const order = words.length > size
    ? words.map((id) => ({ id, s: strength(records[id]) + Math.random() * 0.3 })).sort((a, b) => a.s - b.s).map((x) => x.id)
    : words;
  const chosen = shuffle(order.slice(0, size));
  const out = [];
  for (let i = 0; out.length < size && chosen.length; i++) {
    const id = chosen[i % chosen.length];
    out.push(choice(reviewType(records[id], { voice }), id, pool));
  }
  return out;
}

/** Word ids due for review, oldest first, at most n. */
export function dueWords(records, n = 8) {
  const now = Date.now();
  return learnedWords(records).filter((id) => isDue(records[id], now)).sort((a, b) => records[a].due - records[b].due).slice(0, n);
}

export const dueWordCount = (records) => {
  const now = Date.now();
  return ORDER.filter((id) => isDue(records[id], now)).length;
};
