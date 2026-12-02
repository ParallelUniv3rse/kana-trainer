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
