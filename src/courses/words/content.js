// The words course's content: the group files in src/content/words/ merged
// into one word list keyed by id (w: plus the kana).
//
// A picture spec (pic) is one of:
//   '🍎'                                   one emoji
//   { scene: ['🧒', ['🧍', { hi: true }]] } emoji arranged, optionally highlighted
//   { compare: ['🏢', '🏠'], hi: 0 }        two sides, one highlighted
//   { seq: ['🙈', '😄'] }                   A, then B
//   { draw: 'name' }                        a drawing from src/content/drawings.js
// A group entry { ref: 'パン' } lists a word defined in another group.
import stage0 from '../../content/words/stage0.js';
import people from '../../content/words/people.js';
import body from '../../content/words/body.js';
import animals from '../../content/words/animals.js';
import food from '../../content/words/food.js';

/** The group files in ずかん order. */
export const GROUP_FILES = [stage0, people, body, animals, food];

export const wordId = (kana) => `w:${kana}`;

/**
 * Merge group files into { groups, words }.
 * words: id -> { id, kana, pic, roots, en, maruBatsu, group, stage }, one per
 * defined word (a ref adds no word). groups: [{ id, stage, title, ids }], where
 * ids lists every entry of the group in order, refs included.
 * Refs to unknown words are left out of ids; check.js reports them.
 */
export function buildContent(groupFiles) {
  const words = {};
  for (const g of groupFiles) {
    for (const w of g.words || []) {
      if (w.ref !== undefined || !w.kana) continue;
      const id = wordId(w.kana);
      if (words[id]) continue;
      words[id] = {
        id,
        kana: w.kana,
        pic: w.pic,
        roots: w.roots || [],
        en: w.en,
        maruBatsu: w.maruBatsu || null,
        group: g.id,
        stage: g.stage,
      };
    }
  }
  const groups = groupFiles.map((g) => ({
    id: g.id,
    stage: g.stage,
    title: g.title,
    ids: (g.words || [])
      .map((w) => wordId(w.ref !== undefined ? w.ref : w.kana))
      .filter((id) => words[id]),
  }));
  return { groups, words };
}

const content = buildContent(GROUP_FILES);

export const GROUPS = content.groups;
export const WORDS = content.words;

/** The word for an id, or undefined. */
export const wordOf = (id) => WORDS[id];

/** Ids of the words that list this word as a root. */
export const growsInto = (id) => {
  const kana = WORDS[id]?.kana;
  return Object.values(WORDS).filter((w) => w.roots.includes(kana)).map((w) => w.id);
};
