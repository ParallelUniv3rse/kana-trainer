// Picture books (src/content/books/, placed by src/content/path.js), the book
// word tables (src/courses/words/books.js) and the book checks (book-check.js).
import { test, eq, ok } from './harness.js';
import { BOOK_PLACES } from '../src/content/path.js';
import { BOOKS, bookById, lineParts, lineWords, resolveWord, bookWordIds, SOUND_WORDS, INFLECTIONS } from '../src/courses/words/books.js';
import { checkBooks, MAX_NEW } from '../src/courses/words/book-check.js';
import { PATH, pathBooks, pathLessons, buildPath, frontier } from '../src/courses/words/path.js';
import { GROUPS, WORDS } from '../src/courses/words/content.js';
import { kindOf } from '../src/courses/words/picture.js';
import drawings from '../src/content/drawings.js';

const problems = checkBooks(BOOK_PLACES, PATH, WORDS, drawings);
const show = (list) => list.slice(0, 5).join('; ');

test('books', () => {
  eq(BOOKS.map((b) => b.title), ['いない いない ばあ', 'ブーブー ガタンゴトン', 'ぼく の ともだち', 'かお と からだ', 'ワンワン いぬ', 'モグモグ'], 'six books');
  eq(BOOK_PLACES.map((p) => p.group), ['stage0', 'stage0', 'people', 'body', 'animals', 'food'], 'two for stage 0, one per group 1–4');
  for (const b of BOOKS) {
    ok(b.pages.length >= 4 && b.pages.length <= 10, `${b.id}: ${b.pages.length} pages`);
    b.pages.forEach((p, i) => {
      ok(p.scene && kindOf(p.scene), `${b.id} page ${i + 1}: a scene picture.js draws`);
      ok(typeof p.text === 'string' && p.text.trim() && !p.text.includes('\n'), `${b.id} page ${i + 1}: one line`);
    });
  }
  eq(bookById('mogumogu').title, 'モグモグ', 'bookById');
});

test('books: no problems at all', () => {
  eq(problems, [], 'problems');
});

test('books: the curriculum samples, word for word', () => {
  eq(bookById('inaiinaibaa').pages.map((p) => p.text), [
    'いない いない…', 'ばあ！ ワンワン！', 'いない いない…', 'ばあ！ ニャンニャン！',
    'いない いない…', 'ばあ！ モーモー！', 'いない いない…', 'ばあ！ ママ！',
  ], 'いない いない ばあ');
  eq(bookById('mogumogu').pages.map((p) => p.text), [
    'いただきます！', 'りんご。シャリシャリ。', 'バナナ。モグモグ。', 'おにぎり。パクッ。',
    'ラーメン。ふーふー。ズルズル。', 'おちゃ。ゴクゴク。', 'おいしい！', 'ごちそうさま！',
  ], 'モグモグ');
});

test('book lines: words split from spaces and punctuation, which stay in the line', () => {
  const line = 'りんご。シャリシャリ。';
  eq(lineWords(line), ['りんご', 'シャリシャリ'], 'words');
  eq(lineParts(line).map((p) => p.text).join(''), line, 'parts join back');
  eq(lineWords('いない いない…'), ['いない', 'いない'], 'trailing … dropped');
  eq(lineWords('ばあ！ ワンワン！'), ['ばあ', 'ワンワン'], '！ dropped');
  eq(lineParts('ばあ！ ママ！').map((p) => p.word), [true, false, true, false], 'word flags');
});

test('book words: every word in every line resolves', () => {
  const bad = problems.filter((p) => /unknown word|not one line/.test(p));
  ok(!bad.length, show(bad));
  for (const b of BOOKS) {
    for (const p of b.pages) for (const t of lineWords(p.text)) ok(resolveWord(t, WORDS), `${b.id}: ${t}`);
  }
  eq(resolveWord('ばあ', WORDS), { kind: 'word', id: 'w:いないいないばあ' }, 'ばあ through the inflection table');
  eq(resolveWord('いない', WORDS), { kind: 'word', id: 'w:いないいないばあ' }, 'いない through the inflection table');
  eq(resolveWord('モグモグ', WORDS), { kind: 'sound' }, 'sound word');
  eq(resolveWord('りんご', WORDS), { kind: 'word', id: 'w:りんご' }, 'content word');
  eq(resolveWord('なに', WORDS), null, 'unknown');
  ok(SOUND_WORDS.every((s) => !WORDS[`w:${s}`]), 'sound words are not content words');
  ok(Object.values(INFLECTIONS).every((k) => WORDS[`w:${k}`]), 'inflections map to content words');
  eq(bookWordIds(bookById('inaiinaibaa'), WORDS), ['w:いないいないばあ', 'w:ワンワン', 'w:ニャンニャン', 'w:モーモー', 'w:ママ'], 'content words of いない いない ばあ, once each');
  ok(!bookWordIds(bookById('mogumogu'), WORDS).some((id) => SOUND_WORDS.includes(id.slice(2))), 'sound words are not book words');
});

test('book path: each book after its lessons, before its group review, at most four new words', () => {
  const bad = problems.filter((p) => /new words|not on the path/.test(p));
  ok(!bad.length, show(bad));
  const books = pathBooks();
  eq(books.map((n) => n.book), BOOKS.map((b) => b.id), 'every book on the path, in order');
  for (const { group, lessons } of PATH) {
    eq(lessons[lessons.length - 1].type, 'review', `${group.id} still ends with its review`);
    const mine = lessons.filter((l) => l.type === 'book');
    for (const n of mine) {
      ok(n.untaught.length <= MAX_NEW, `${n.book}: ${n.untaught.length} new`);
      eq(n.group, group.id, `${n.book} group`);
    }
  }
  const stage0 = PATH[0].lessons;
  const i = stage0.findIndex((l) => l.book === 'inaiinaibaa');
  ok(stage0[i - 1].new.includes('w:ママ'), 'いない いない ばあ right after the lesson with ママ');
  for (const g of ['people', 'body', 'animals', 'food']) {
    const ls = PATH.find((p) => p.group.id === g).lessons;
    eq(ls[ls.length - 2].type, 'book', `${g}: book just before the review`);
  }
  ok(pathLessons().every((l) => l.type !== 'book'), 'books do not gate the path');
  eq(frontier({}), 0, 'frontier unchanged');
});

test('book check: a fixture book that breaks the four-new-words rule is reported', () => {
  const groups = GROUPS.filter((g) => g.id === 'stage0');
  const fixture = {
    id: 'too-many', title: 'テスト',
    pages: [
      { scene: '🐶', text: 'ワンワン！' },
      { scene: '👩', text: 'ママ。 パパ。' },
      { scene: '👵', text: 'ばあば。 じいじ。' },
      { scene: '👶', text: 'あかちゃん。 モグモグ。' },
    ],
  };
  // After the first lesson (いないいないばあ … ピヨピヨ): ママ パパ ばあば じいじ あかちゃん are untaught.
  const places = [{ book: fixture, group: 'stage0', after: 'ワンワン' }];
  const found = checkBooks(places, buildPath(groups, WORDS, places), WORDS, drawings);
  eq(found, ['too-many: 5 new words at its place (at most 4): ママ パパ ばあば じいじ あかちゃん'], 'reported');
  // The same book after the third lesson (ママ … じいじ) has one new word: fine.
  const later = [{ book: fixture, group: 'stage0', after: 'ママ' }];
  eq(checkBooks(later, buildPath(groups, WORDS, later), WORDS, drawings), [], 'fine later on');
});

test('book check: format problems are reported', () => {
  const groups = GROUPS.filter((g) => g.id === 'stage0');
  const bad = {
    id: 'bad', title: 'テスト',
    pages: [
      { scene: '', text: 'ワンワン！' },
      { scene: { draw: 'nope' }, text: 'なに？' },
      { scene: '🐶', text: 'dog' },
    ],
  };
  const places = [{ book: bad, group: 'stage0', after: 'ないよ' }];
  const found = checkBooks(places, buildPath(groups, WORDS, places), WORDS, drawings);
  eq(found, [
    'bad: 3 pages (needs 4–10)',
    'bad page 1: missing scene',
    'bad page 2 scene: unknown drawing "nope"',
    'bad page 2: unknown word "なに"',
    'bad page 3: line is not one line of kana',
    'bad page 3: unknown word "dog"',
    'bad: not on the path (group "stage0", after "ないよ")',
  ], 'problems');
});
