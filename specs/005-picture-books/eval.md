# 005: evaluation

## Step 1, round 1 — PASS

Range: `a2563f1..8b13b5a`

In scope: AC1, AC2 (plan step 1 completes them). AC7 is only advanced: book nodes are in `buildPath` but not drawn yet, so it is not graded here.

Evaluator scratch: `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/` (not in the repo). `dump.mjs` there prints the words path with book nodes and each book's untaught words.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | Six files in `src/content/books/`: inaiinaibaa (いない いない ばあ), buubuu (stage 0 vehicle sound book), boku-no-tomodachi (people), karada (body), doubutsu (animals), mogumogu (food). Pages 8, 7, 8, 8, 7, 8. tests/books.test.js test "books" checks titles, groups `stage0, stage0, people, body, animals, food`, 4–10 pages, and a scene `kindOf` accepts plus one line per page. Test "books: the curriculum samples, word for word" matches docs/curriculum.md:530-557 line for line (checked by hand too). `node scripts/run_tests.mjs`: `63 tests passed` |
| AC2 | pass | `checkBooks` (src/courses/words/book-check.js) resolves every token through `resolveWord` (books.js: content words, `INFLECTIONS` いない/ばあ → いないいないばあ, `SOUND_WORDS` シャリシャリ モグモグ パクッ ズルズル ゴクゴク, particle の). Test "book words: every word in every line resolves" passes. Test "book check: a fixture book that breaks the four-new-words rule is reported" expects exactly `too-many: 5 new words at its place (at most 4): ママ パパ ばあば じいじ あかちゃん` and passes. dump.mjs: every real book has 0 untaught words at its place; the only non-content tokens are の (particle) and the five eating sounds |
| R1 | pass | AC1 and AC2 met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke --shots <scratch>/smoke`: files, version, generated, rules, tests, smoke all PASS, `verify: ok`. VERSION kana-v14; the 9 new files are in `FILES` (sw.js:47-48, 68-74) |
| R3 | pass | No kana-track file changed (`git diff --stat a2563f1..HEAD -- src/core/ src/kana* src/app.js src/store.js src/styles.css` is empty; nothing under src/courses/kana). Smoke run passed the kana lesson, review, drill, chart and offline steps |
| R4 | pass | No new visible text. Book nodes are skipped on the path until a node type draws them (path-screen.js:34-35); the path looks as before: shots/light-words-path.png, shots/dark-words-path.png. Book text is kana only (the `LINE` check in book-check.js:15 rejects anything else) |
| R5 | n/a | No style, markup or study-view change; the words path is unchanged in light and dark (shots above) |
| R6 | pass | `git diff 33cb90f -- src/core/` is empty (0 lines). New content sits in src/content/books/ and src/content/path.js; wiring is in src/courses/words/ |
| R7 | n/a | No controls, focus targets or motion added |

Findings

None.

Note, not a finding: all six books have zero untaught words at their places, so the pre-book lesson in AC7 will only ever run for words the learner has not yet learned through SRS, not for words the path has not taught. That fits the spec ("still has unknown words") and is for step 3 to show.

## Step 2, round 1 — PASS

Range: `6b3c419..7742c24`

In scope: AC3, AC4, AC5 (plan step 2 completes them). AC7 is only advanced: book nodes are now drawn on the path, but the locked count, the pre-book lesson and the screenshot are step 3's.

Evaluator scripts (not in the repo): `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/e2r1/run.mjs` (all three modes with the smoke_page.js stand-in voice, light and dark) and `kb.mjs` there (keyboard, focus, reduced motion). Neither reported a console error, page error or failed request.

| Item | Result | Evidence |
|---|---|---|
| AC3 | pass | shots/light-book-page.png, shots/dark-book-page.png: the モグモグ page 2 has the scene from `picture()`, the line りんご。シャリシャリ。 as large running kana, the page count "2 / 8", and Back and Next. run.mjs: `squares on page 0` (the page has no practice squares). The tapped word's card shows the word in squares: shots/light-book-word.png. tests/book-reader.test.js "a page is a scene, running kana as word buttons, a count, Back and Next" passes |
| AC4 | pass | run.mjs taps りんご: it logs `tap word said ["りんご"]` and the ずかん card opens (shots/light-book-word.png, shots/dark-book-word.png). Tapping シャリシャリ logs `sound word said ["シャリシャリ"]` with `sheet 0`, so it is spoken and no card opens. Test "a content word speaks and opens its card; a sound word only speaks" passes |
| AC5 | pass | Mode choice before page 1, with Listen selected by default: shots/light-book-modes.png, shots/dark-book-modes.png. run.mjs, recording what the stand-in voice says: Read alone `[]` after 1.5 s. Listen `["いない いない…","ばあ！ ワンワン！","いない いない…"]` and the page reaches 3 / 8 by itself. Read along `["いない いない…"]`, then the "Say it" prompt and an "I said it" button (shots/light-book-along.png, shots/dark-book-along.png). With `quiet: true` the prompt is "Mouth it" (shots/light-book-along-quiet.png). kb.mjs: "I said it" turns to 2 / 8 |
| R1 | pass | AC3, AC4 and AC5 met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke --shots <scratch>/s2`: files, version, generated, rules, tests and smoke all PASS, `verify: ok`. `node scripts/run_tests.mjs`: `69 tests passed`. VERSION is kana-v15, and book.js is in `FILES` (sw.js:49) |
| R3 | pass | No kana-track file changed. styles.css only adds rules at the end of the file, under `.book-*` and `.node.book-node`. The smoke run passed the kana lesson, review, drill, chart and offline steps |
| R4 | pass | Buttons and prompts are in English (Listen, Read along, Read alone, Start reading, Back, Next, Finish, Say it, Mouth it, I said it). Book text is kana only: test "a page is…" asserts `kana only`, and the screenshots show no rōmaji or gloss |
| R5 | pass | The book text is running text, which the rubric exempts. The tapped word's card puts it in practice squares (shots/light-book-word.png). Every colour in the new CSS is a variable (`--grid`, `--line`, `--surface`, `--muted`, `--ink`, `--gold-bg`, `--ink-lip`; styles.css:546-587), and dark mode is readable (the dark-* shots above) |
| R6 | pass | `git diff 33cb90f -- src/core/` is 0 lines. The reader and the node type are in src/courses/words/; book.js only imports core/router.js and core/dom.js |
| R7 | pass | The close button has `aria-label="Close book"`, and the sound button has "Play page" (book.js:69, 121). The modes are a `radiogroup` with `aria-checked`. kb.mjs: a book opens from its node with Enter, ArrowRight turns the page, and a word button takes focus and shows the global 3px gold outline (shots/light-book-focus.png). With `reducedMotion: 'reduce'` the page's `animationName` is `none`, and without it is `book-in-next` (styles.css:582-585) |

Findings

None.

Notes, not findings:
- `draw()` calls `focus()` on "Start reading" before `openBook` attaches the reader, so a keyboard user opens a book with focus on the body. One Tab reaches the close button and everything after it.
- Closing a word card also leaves focus on the body. That comes from the sheet in `core/dom.js`, which this step does not change.
