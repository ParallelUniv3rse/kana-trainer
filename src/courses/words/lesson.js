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
 * Wrong options for a word (three by default): words met or being learned
 * first, then words of the same group, then any word. Never the word's family
 * (ワンワン for いぬ) or an id in `exclude`, and every option has its own
 * picture and its own kana.
 */
export function distractors(id, pool, n = 3, { exclude = [] } = {}) {
  const word = WORDS[id];
  const fam = family(id);
  const skip = new Set(exclude);
  const pics = new Set([canonical(word.pic)]);
  const kanas = new Set([word.kana]);
  const chosen = [];
  const add = (c) => {
    if (chosen.length >= n || c === id || fam.has(c) || skip.has(c) || !WORDS[c]) return;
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

const choice = (type, id, pool, n = 3) => ({ type, item: WORDS[id], options: shuffle([id, ...distractors(id, pool, n)]) });

/**
 * The baby word a word grows from, when both are known or being learned
 * (`allowed`): ワンワン for いぬ. Null when there is none.
 */
export function babyOf(id, allowed) {
  const roots = WORDS[id].roots.map((k) => `w:${k}`).filter((r) => WORDS[r] && WORDS[r].stage === 0 && allowed.has(r));
  return roots.length ? pick(roots) : null;
}

/**
 * Baby word to word: the baby word, and four grown-up words to pick from. The
 * wrong ones never grow from the same baby word (ピヨピヨ: とり and ひよこ)
 * and are never baby words themselves.
 */
function babyWord(id, baby, pool) {
  const exclude = [...growsInto(baby), ...ORDER.filter((c) => WORDS[c].stage === 0)];
  return { type: 'baby-word', item: WORDS[id], baby, options: shuffle([id, ...distractors(id, pool, 3, { exclude })]) };
}

/**
 * Maru or batsu: a picture with the word under it; is that the word? From the
 * word's own まる・ばつ examples when it has them, otherwise its own picture
 * (⭕) or another word's (❌).
 */
function maruBatsu(id, pool) {
  const w = WORDS[id];
  if (w.maruBatsu?.length) {
    const [mark, pic] = pick(w.maruBatsu);
    return { type: 'maru-batsu', item: w, pic, mark };
  }
  const other = Math.random() < 0.5 ? distractors(id, pool, 1)[0] : null;
  return other
    ? { type: 'maru-batsu', item: w, pic: WORDS[other].pic, mark: '❌' }
    : { type: 'maru-batsu', item: w, pic: w.pic, mark: '⭕' };
}

/**
 * One exercise of `type` for word `id`. `pool` is the words met or being
 * learned, `allowed` the same as a Set (baby-word needs its baby word in it).
 */
function exercise(type, id, pool, allowed) {
  if (type === 'karuta') return choice('karuta', id, pool, 5);
  if (type === 'maru-batsu') return maruBatsu(id, pool);
  if (type === 'baby-word') {
    const baby = babyOf(id, allowed);
    if (baby) return babyWord(id, baby, pool);
    type = 'what-is-this';
  }
  return choice(type, id, pool);
}

/** An exercise type for a word you've met, by how well you know it. */
function reviewType(id, rec, { voice, allowed }) {
  if (allowed && babyOf(id, allowed) && Math.random() < 0.3) return 'baby-word';
  const weak = strength(rec) < 0.3;
  if (!voice) return pick(weak ? ['what-is-this', 'what-is-this', 'maru-batsu'] : ['what-is-this', 'maru-batsu']);
  return weak
    ? pick(['what-is-this', 'listen-pick', 'maru-batsu'])
    : pick(['listen-pick', 'what-is-this', 'karuta', 'maru-batsu']);
}

/**
 * A new word's second exercise: baby word to word when its baby word is known
 * or in this lesson, otherwise a listening one (with a voice) or maru or batsu.
 */
function secondType(id, { voice, allowed }) {
  if (babyOf(id, allowed)) return 'baby-word';
  return pick(voice ? ['listen-pick', 'karuta', 'maru-batsu'] : ['what-is-this', 'maru-batsu']);
}

/**
 * The pairs round that ends a lesson: the new words, topped up with known
 * words to four, at most five; each with its own picture and kana.
 */
export function pairsOf(fresh, known, learned) {
  const pics = new Set();
  const kanas = new Set();
  const items = [];
  const add = (id) => {
    if (items.length >= 5 || items.includes(id)) return;
    const w = WORDS[id];
    const p = canonical(w.pic);
    if (pics.has(p) || kanas.has(w.kana)) return;
    pics.add(p); kanas.add(w.kana);
    items.push(id);
  };
  fresh.forEach(add);
  for (const id of [...known, ...shuffle(learned)]) { if (items.length >= 4) break; add(id); }
  return items;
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
 * Say it is off) and what is this; then a second exercise per new word mixed
 * with a few known words; then a pairs round.
 *   records  the store's items
 *   voice    a Japanese voice is available (listen-pick and karuta need one)
 *   sayIt    the Say it setting
 */
export function buildWordLesson(lessonId, records, { voice, sayIt = true }) {
  const { lesson } = lessonById(lessonId);
  if (lesson.type === 'review') return buildWordReview(lesson.review, records, { voice });
  return buildNewWordsLesson(lesson.new, records, { voice, sayIt });
}

/**
 * A lesson over the new words `fresh` (a path lesson's words, or a book's
 * words you don't know yet before it opens), built as buildWordLesson says.
 */
export function buildNewWordsLesson(fresh, records, { voice, sayIt = true }) {
  const learned = learnedWords(records);
  const pool = [...new Set([...learned, ...fresh])];
  const allowed = new Set(pool);
  const known = reviewCandidates(records, learned, fresh, 3);

  const head = [];
  for (const id of fresh) {
    head.push({ type: 'new-word', item: WORDS[id] });
    if (sayIt) head.push({ type: 'say-it', item: WORDS[id] });
    head.push(choice('what-is-this', id, pool));
  }
  const body = fresh.map((id) => exercise(secondType(id, { voice, allowed }), id, pool, allowed));
  for (const id of known) body.push(exercise(reviewType(id, records[id], { voice, allowed }), id, pool, allowed));
  const pairs = pairsOf(fresh, known, learned);
  const tail = pairs.length >= 3 ? [{ type: 'pairs', items: pairs.map((id) => WORDS[id]) }] : [];
  return [...head, ...shuffle(body), ...tail];
}

/** A review over a set of words (a group's review node, or words that are due). */
export function buildWordReview(ids, records, { voice, size = 12 }) {
  const words = ids.filter(isWord);
  const pool = [...new Set([...learnedWords(records), ...words])];
  const allowed = new Set(learnedWords(records));
  // Weakest first when there are more words than exercises.
  const order = words.length > size
    ? words.map((id) => ({ id, s: strength(records[id]) + Math.random() * 0.3 })).sort((a, b) => a.s - b.s).map((x) => x.id)
    : words;
  const chosen = shuffle(order.slice(0, size));
  const out = [];
  for (let i = 0; out.length < size && chosen.length; i++) {
    const id = chosen[i % chosen.length];
    out.push(exercise(reviewType(id, records[id], { voice, allowed }), id, pool, allowed));
  }
  return out;
}

/**
 * The picture questions after a book: `n` (2 or 3) of its words, each a
 * listen-and-pick (with a voice) or a what-is-this, alternating; the wrong
 * options come from words you've met and the book's own words.
 */
export function buildBookQuestions(ids, records, { voice, n = 3 }) {
  const words = ids.filter(isWord);
  const pool = [...new Set([...learnedWords(records), ...words])];
  const first = voice && Math.random() < 0.5 ? 0 : 1;
  return shuffle(words).slice(0, n).map((id, i) => {
    const type = voice && (i + first) % 2 === 0 ? 'listen-pick' : 'what-is-this';
    return choice(type, id, pool);
  });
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
