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

## Step 3, round 1 — PASS

Range: `65080a9..HEAD` (c0bbc50)

In scope: AC6, AC7, AC8, AC9, AC10 (plan step 3 completes them). AC11 is only advanced (the smoke run does not read a book yet; step 4).

Evaluator scripts (not in the repo): `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/e3r1/run.mjs` (fresh progress, light and dark: locked path, pre-book lesson, Listen read, questions, grading, reread from the path and from a ずかん card, reading `kana.progress.v1` before and after) and `kb.mjs` there (keyboard and focus). Neither reported a console error, page error or failed request (`problems []`).

| Item | Result | Evidence |
|---|---|---|
| AC6 | pass | After the last page of いない いない ばあ in Listen mode the question view opens: shots/light-book-questions.png, shots/dark-book-questions.png ("What is this?", 1 / 2, four kana options). kb.mjs saw the other type too ("Which one do you hear", a `sound big` button). `buildBookQuestions` gives 2 for a 5-word book, 3 for 6 or more (sessions.js `askQuestions`); test "book flow: two or three picture questions from the book" checks both types with a voice and only what-is-this without |
| AC7 | pass | shots/light-words-path-books.png, shots/dark-words-path-books.png: the book node is a cover with a spine and a book icon, unlike the lesson squares, and the locked one shows "5 new". run.mjs on fresh progress: labels `Book: いない いない ばあ, 5 new words, locked` … `モグモグ, 9 new words, locked`. With ワンワン learned the node turns `book-node open`; tapping it shows the sheet "This book has 4 words you haven’t learned yet" (shots/light-book-first.png), "Learn 4 new words" runs a runner lesson to "Lesson complete", and its Continue opens the book's mode choice (`book opened after pre-book lesson true`, light and dark). Tests "a book opens with at most four unknown words", "a locked book node shows how many new words it has", "the pre-book lesson teaches the unknown words" pass |
| AC8 | pass | run.mjs, reading `kana.progress.v1`: `books` `{}` → `{"inaiinaibaa":{"count":1,"last":"2026-12-02"}}`, `xp` 15 → 25, reviews of the five words `[1,2,1,1,1]` → `[2,3,2,2,2]`, `done` gains `words:book:inaiinaibaa`. The question view has no hearts (`quiz hearts 0`). Finish screen: shots/dark-book-finish.png (+10 XP, 5 words read, streak). Test "old saved progress without books loads" passes (store.js `load` defaults `books` to `{}`) |
| AC9 | pass | Reread from the done path node: count 2, xp 40, reviews `[3,4,3,3,3]`. The ワンワン card lists its books under えほん, the read one as a button "Read again: いない いない ばあ" and the unread one dimmed (shots/light-zukan-card-books.png, shots/dark-zukan-card-books.png); the button opens the book, and reading it gives count 3, reviews `[4,5,4,4,4]`. Test "a word card lists its books; a finished one reads again" passes |
| AC10 | pass | `git diff 33cb90f -- src/core/ \| wc -l` → `0` |
| R1 | pass | AC6–AC10 met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke --shots <scratch>/e3r1/smoke`: files, version, generated, rules, tests, smoke all PASS, `verify: ok`. `node scripts/run_tests.mjs`: `77 tests passed`. VERSION kana-v16; no new served file (tests/ is not served) |
| R3 | pass | No kana file changed. store.js only adds a `books` default, its load default and `recordBook`; `applySession` is unchanged. The smoke run passed the kana lesson, review, drill, chart and offline steps |
| R4 | pass | New prompts and buttons are English (Learn 4 new words, What is this?, Check, Continue, Book finished, Read again). Words appear as pictures and kana only: the question options and the card's book list are kana (shots above); the card test asserts no Latin text in the card |
| R5 | pass | The tapped word's card keeps its kana in practice squares (shots/light-zukan-card-books.png). Every colour in the new CSS is a variable (styles.css:601-622: `--gold-bg`, `--gold`, `--ink`, `--ink-lip`, `--surface`, `--grid`, `--muted`). Dark mode is readable: shots/dark-words-path-books.png, shots/dark-book-questions.png, shots/dark-zukan-card-books.png, shots/dark-book-finish.png |
| R6 | pass | `src/core/` unchanged (AC10). The node type, reader, questions and grading are in src/courses/words/ |
| R7 | pass | The questions' close button has `aria-label="Close book"` (kb.mjs `close label Close book`); card book buttons have "Read again: …" labels. kb.mjs: a book node opens with Enter, the pre-book sheet focuses "Learn 4 new words" with a 3px solid outline, Tab reaches the options (`opt`, 3px outline), Enter picks, Check moves focus to Continue. No new animation was added, so reduced motion is unaffected |

Findings

None.

Notes, not findings:
- The question view's 1–4 keys listen on its own element, so they do nothing while focus is on the body (as it is when a question first shows). Tab and Enter work.
- Closing the questions grades nothing and leaves the book unread; reading it again starts from the mode choice.

## Step 4, round 1 — PASS

Range: `6d46257..HEAD` (4dab8db)

In scope: AC11, AC12 (plan step 4 completes them). The step changes only scripts/smoke.mjs, scripts/smoke_page.js and docs/harness.md; no served file.

Evaluator scratch (not in the repo): `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/e4r1/smoke/` (this run's smoke screenshots).

| Item | Result | Evidence |
|---|---|---|
| AC11 | pass | `scripts/verify.sh --smoke --shots <scratch>/e4r1/smoke`: smoke PASS. `readFirstBook` (scripts/smoke.mjs:196-239) runs in `run()` for light and dark after the word lesson: it opens the first book node, plays its pre-book lesson (book-first, book-lesson-* shots), picks Listen, clicks only "Start reading" and waits for the questions without pressing Next, checks that `window.__smoke.said()` holds every page line in order (a mismatch goes to `problems`, which fails the run), answers the questions with `play()` and expects "Book finished". Shots: shots/light-smoke-book-done.png, shots/dark-smoke-book-done.png (いない いない ばあ, +15 XP, 5 words read), plus light/dark book-path, book-modes, book-page, book-what-is-this, book-listen-pick in the scratch folder |
| AC12 | pass | verify `files` and `version` PASS (every served file in `FILES`; VERSION kana-v16, bumped across the feature from step 1's kana-v14; this step changes no served file, so no bump is due). `offline()` closes the server, sets the context offline, reloads, finds no uncached `FILES` entry, plays a word lesson and then `readFirstBook(page, 'light', 'offline-book')` to its end: shots/light-offline-book-done.png ("Book finished", "Read 2 times.") |
| R1 | pass | AC11 and AC12 met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests, smoke all PASS, `verify: ok` (3m33s) |
| R3 | pass | No app file changed (`git diff --stat 6d46257..HEAD -- src sw.js index.html icons` is empty). Every screenshot name from the step 3 smoke run is still produced, and all of them except the offline word-lesson ones are byte-identical to that run (`cmp` over `e3r1/smoke` vs `e4r1/smoke`); the offline word shots differ only because the learner has now read a book before going offline |
| R4 | n/a | No served file changed, so no visible text changed |
| R5 | n/a | No style, markup or view changed (see R3) |
| R6 | pass | `git diff 33cb90f -- src/core/ \| wc -l` → `0` |
| R7 | n/a | No controls, focus or motion changed |

Findings

None.

## Final, round 1 — PASS

Range: `33cb90f..HEAD` (4e29f02). The feature is stacked on feature/004-word-lessons, so `33cb90f` is the base for the diff and for AC10. Graded against the spec as amended on 2026-12-02 (book sound words). Every criterion was re-checked from scratch at HEAD.

Evaluator scratch (not in the repo): `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/efin/`. `modes.mjs` there seeds every book word as learned, then records what the stand-in voice from smoke_page.js says in each mode and taps a word and a sound word, in light and dark. Output `b/` comes from re-running `e3r1/run.mjs` and `e3r1/kb.mjs` (fresh progress: locked path, pre-book lesson, Listen read, questions, grading, reread from the path and from a card, keyboard). No run reported a console error, page error or failed request (`problems []`). Screenshots in shots/ were refreshed from these runs and from this verify run.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | Six files in `src/content/books/`: inaiinaibaa, buubuu, boku-no-tomodachi, karada, doubutsu, mogumogu. Path labels from the run: いない いない ばあ, ブーブー ガタンゴトン, ぼく の ともだち, かお と からだ, ワンワン いぬ, モグモグ. tests/books.test.js:15 test "books" (page count 4–10, a scene and one kana line per page) passes; `node scripts/run_tests.mjs` → `77 tests passed` |
| AC2 | pass | `INFLECTIONS` (いない, ばあ → いないいないばあ) and `SOUND_WORDS` (シャリシャリ モグモグ パクッ ズルズル ゴクゴク) in src/courses/words/books.js:13-19. Tests "book words: every word in every line resolves" (books.test.js:52), "book path: … at most four new words" (:69), and "book check: a fixture book that breaks the four-new-words rule is reported" (:93, expects `too-many: 5 new words at its place (at most 4): ママ パパ ばあば じいじ あかちゃん`) all pass |
| AC3 | pass | shots/light-book-page.png, shots/dark-book-page.png: the モグモグ page "2 / 8", the apple scene, the line りんご。 シャリシャリ。 as large running kana with a space between words, Back and Next. modes.mjs: `svg squares in page 0`. The tapped word's card shows りんご in three practice squares: shots/light-book-word.png |
| AC4 | pass | modes.mjs taps りんご: `tap word said ["りんご"]`, the ずかん card opens (`card svgs 4`), shots/light-book-word.png, shots/dark-book-word.png. Tapping シャリシャリ: `sound word said ["シャリシャリ"] card open 0` (light and dark) |
| AC5 | pass | shots/light-book-modes.png, shots/dark-book-modes.png: Listen, Read along, Read alone; Listen is `aria-checked="true"` by default. modes.mjs: Read alone `[]` after 1.5 s and after Next. Listen `["いない いない…","ばあ！ ワンワン！","いない いない…"]` with the page reaching 3 / 8 on its own. Read along `["いない いない…"]`, prompt "Say it", button "I said it", which turns to 2 / 8 (shots/light-book-along.png, shots/dark-book-along.png). With `quiet: true` the prompt is "Mouth it" (shots/light-book-along-quiet.png) |
| AC6 | pass | After the last page in Listen mode: shots/light-book-questions.png, shots/dark-book-questions.png ("What is this?", 1 / 2). kb.mjs saw the listen-and-pick type too ("Which one do you hear", `sound big` button) |
| AC7 | pass | shots/light-words-path-books.png, shots/dark-words-path-books.png: the book node is a cover with a spine and book icon, unlike the lesson squares; the locked one shows "5 new". run.mjs labels: `Book: いない いない ばあ, 5 new words, locked` … `Book: モグモグ, 9 new words, locked`. With ワンワン learned the node is `book-node open`; tapping shows "This book has 4 words you haven’t learned yet" (shots/light-book-first.png), the lesson runs to "Lesson complete", and Continue opens the book's mode choice (`book opened after pre-book lesson true`, light and dark) |
| AC8 | pass | run.mjs reads `kana.progress.v1`: `books {}` → `{"inaiinaibaa":{"count":1,"last":"2026-12-02"}}`, xp 15 → 25, reviews `[1,2,1,1,1]` → `[2,3,2,2,2]`, done gains `words:book:inaiinaibaa`; `quiz hearts 0`. shots/dark-book-finish.png |
| AC9 | pass | Reread from the done node: count 2, xp 40, reviews `[3,4,3,3,3]`. The ワンワン card lists `Read again: いない いない ばあ` and `ワンワン いぬ, not read yet` (shots/light-zukan-card-books.png, shots/dark-zukan-card-books.png); its button opens the book, and the read gives count 3, reviews `[4,5,4,4,4]` |
| AC10 | pass | `git diff 33cb90f..HEAD -- src/core/ \| wc -l` → `0` |
| AC11 | pass | `scripts/verify.sh --smoke --shots <scratch>/shots`: smoke PASS. `readFirstBook` (scripts/smoke.mjs:196) runs for light and dark (:173), compares `window.__smoke.said()` with every page line (:220-227) and answers the questions: shots/light-smoke-book-done.png, shots/dark-smoke-book-done.png |
| AC12 | pass | verify `files` and `version` PASS; sw.js adds the 3 reader files and 7 content files to `FILES`, `VERSION` kana-v13 → kana-v16. The offline step reads a book to its end: shots/light-offline-book-done.png ("Book finished", "Read 2 times.") |
| R1 | pass | AC1–AC12 met (rows above) |
| R2 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests, smoke all PASS, `verify: ok` |
| R3 | pass | `git diff --stat 33cb90f..HEAD -- src/core src/courses/kana src/app.js index.html` is empty. store.js only adds the `books` default, its load default and `recordBook`; `applySession` is unchanged. The smoke run passed the kana lesson, review, drill, chart and offline steps |
| R4 | pass | Prompts and buttons are English (Listen, Read along, Read alone, Start reading, Back, Next, Say it, Mouth it, I said it, What is this?, Check, Learn 4 new words, Book finished, Read again). Words appear as pictures and kana only: book pages, question options, the card's book list (shots above); test "a page is…" asserts kana only |
| R5 | pass | Book text is running text (exempt); a tapped word's card shows it in practice squares (shots/light-book-word.png, shots/light-zukan-card-books.png). No literal colour in the added CSS (`git diff 33cb90f..HEAD -- src/styles.css` added lines have no `#hex`, `rgb` or `hsl`). Dark mode is readable in every dark-* shot above |
| R6 | pass | `src/core/` unchanged (AC10); the reader, node type, questions and grading live in src/courses/words/, the books in src/content/ |
| R7 | pass | Close buttons `aria-label="Close book"`, sound "Play page" (book.js:75, 130), modes are a labelled `radiogroup`. kb.mjs: the pre-book sheet focuses "Learn 4 new words" with a 3px solid outline; Tab reaches the close button, sound button and options (3px outlines); after Check focus moves to Continue. Page-turn animation is only under `@media (prefers-reduced-motion: no-preference)` (styles.css:582) |

Findings

None.
