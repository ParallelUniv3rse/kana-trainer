// Content checks for the words course. check(groups, drawings) takes the raw
// group files (as in src/content/words/) and the drawings table and returns a
// list of problems as strings; an empty list means the content is fine.
// Pure: no DOM, no imports of the real content, so tests can feed it fixtures.

const KINDS = ['scene', 'compare', 'seq', 'draw'];
const MARKS = ['⭕', '❌'];

// Variation selectors (U+FE0F, U+FE0E) don't change which picture it is.
const bare = (s) => String(s).replace(/[︎️]/g, '');

const sceneItem = (it) => (Array.isArray(it)
  ? { e: bare(it[0]), hi: !!(it[1] && it[1].hi) }
  : { e: bare(it), hi: false });

/** A canonical string for a picture spec, so equal pictures compare equal. */
export function canonical(pic) {
  if (typeof pic === 'string') return `emoji:${bare(pic)}`;
  if (!pic || typeof pic !== 'object') return '';
  if (pic.scene) {
    const items = pic.scene.map(sceneItem);
    // A one-emoji scene with no highlight is the same picture as the emoji.
    if (items.length === 1 && !items[0].hi) return `emoji:${items[0].e}`;
    return `scene:${JSON.stringify(items)}`;
  }
  if (pic.compare) return `compare:${JSON.stringify([pic.compare.map(bare), pic.hi ?? null])}`;
  if (pic.seq) return `seq:${JSON.stringify(pic.seq.map(bare))}`;
  if (pic.draw) return `draw:${pic.draw}`;
  return JSON.stringify(pic);
}

/** Problems with one picture spec (shape, drawing names), as strings. */
export function picProblems(pic, where, drawings) {
  if (typeof pic === 'string') return pic.trim() ? [] : [`${where}: empty picture`];
  if (!pic || typeof pic !== 'object') return [`${where}: missing picture`];
  const kinds = KINDS.filter((k) => pic[k] !== undefined);
  if (kinds.length !== 1) return [`${where}: picture has ${kinds.length ? kinds.join(' and ') : 'no known kind'}`];
  const kind = kinds[0];
  if (kind === 'draw') {
    return Object.prototype.hasOwnProperty.call(drawings, pic.draw) ? [] : [`${where}: unknown drawing "${pic.draw}"`];
  }
  const list = pic[kind];
  if (!Array.isArray(list) || !list.length) return [`${where}: empty ${kind}`];
  if (kind === 'compare') {
    if (list.length !== 2) return [`${where}: compare needs two sides`];
    if (pic.hi !== 0 && pic.hi !== 1) return [`${where}: compare needs hi 0 or 1`];
  }
  if (kind === 'seq' && list.length < 2) return [`${where}: seq needs two steps`];
  return [];
}

export function check(groups, drawings = {}) {
  const problems = [];
  const defined = new Map(); // kana -> { word, group }

  for (const g of groups) {
    const gname = g.id || '(group without id)';
    if (!g.id) problems.push(`${gname}: missing group id`);
    if (typeof g.stage !== 'number') problems.push(`${gname}: missing stage`);
    if (!g.title) problems.push(`${gname}: missing title`);
    for (const w of g.words || []) {
      if (w.ref !== undefined) continue;
      if (!w.kana) { problems.push(`${gname}: a word without kana`); continue; }
      if (defined.has(w.kana)) { problems.push(`${w.kana}: defined twice (${defined.get(w.kana).group.id}, ${gname})`); continue; }
      defined.set(w.kana, { word: w, group: g });
    }
  }

  // Refs point at words defined elsewhere.
  for (const g of groups) {
    for (const w of g.words || []) {
      if (w.ref !== undefined && !defined.has(w.ref)) problems.push(`${g.id}: ref to unknown word "${w.ref}"`);
    }
  }

  const known = (kana) => defined.has(kana);
  const isRoot = (a, b) => (a.roots || []).includes(b.kana) || (b.roots || []).includes(a.kana);
  const byPic = new Map(); // canonical -> [word]

  for (const [kana, { word: w }] of defined) {
    if (w.pic === undefined || w.pic === null || w.pic === '') problems.push(`${kana}: missing picture`);
    else problems.push(...picProblems(w.pic, kana, drawings));
    if (typeof w.en !== 'string' || !w.en || /\s/.test(w.en)) problems.push(`${kana}: needs a one-word en gloss`);
    for (const r of w.roots || []) {
      if (!known(r)) problems.push(`${kana}: unknown root "${r}"`);
    }
    if (w.maruBatsu) {
      w.maruBatsu.forEach((ex, i) => {
        const where = `${kana}: まる・ばつ example ${i + 1}`;
        if (!Array.isArray(ex) || !MARKS.includes(ex[0])) { problems.push(`${where}: needs ⭕ or ❌`); return; }
        problems.push(...picProblems(ex[1], where, drawings));
        if (ex[2] !== undefined && !known(ex[2])) problems.push(`${where}: unknown word "${ex[2]}"`);
      });
    }
    if (w.pic) {
      const key = canonical(w.pic);
      if (!byPic.has(key)) byPic.set(key, []);
      byPic.get(key).push(w);
    }
  }

  for (const same of byPic.values()) {
    for (let i = 0; i < same.length; i++) {
      for (let j = i + 1; j < same.length; j++) {
        if (!isRoot(same[i], same[j])) problems.push(`picture clash: ${same[i].kana} and ${same[j].kana}`);
      }
    }
  }

  return problems;
}
