# 005: picture books

Status: approved 2026-11-29 (the user asked in chat for the plan to be rewritten as specs and implemented in a subsession)

## Goal

Add picture books, following "Picture books" in `docs/curriculum.md`. A book is a short sequence of pages, each with a scene, one line of kana and the device voice. Books sit on the words path between lessons, unlock when they have at most four words you don't know yet, and count as review when reread. This feature adds the reader, the book node type and six books: two for stage 0 and one for each of groups 1–4.

## Acceptance criteria

Each one is checkable by a script or visible in a screenshot.

1. Books are content files in `src/content/books/`, one per book: いない いない ばあ (curriculum sample 1), a second stage 0 sound book, ぼく の ともだち (people), a body book, an animals book, and モグモグ (food, curriculum sample 2). Each has 4–10 pages, and every page has a scene and one line of kana — check: tests.html test "books".
2. tests.html checks every word in every book line against the content (with a small table of inflected forms, and a small table of book sound words such as シャリシャリ and モグモグ that are read but not taught), and checks that at its place on the path no book has more than four words that its earlier nodes have not taught — check: `node scripts/run_tests.mjs`; a test with a fixture book that breaks the rule expects it to be reported.
3. The reader shows one page at a time: the scene drawn by `picture.js`, the line as large running kana with spaces between words, Back and Next buttons, and a page count. Book text is running text, not practice squares, because it is read rather than studied; a tapped word's card shows the squares — check: screenshots `light-book-page.png`, `dark-book-page.png`.
4. Tapping a word in the line speaks it and opens its ずかん card (a book sound word is only spoken: it has no card) — check: Playwright script taps a word and sees the card; screenshot `light-book-word.png`.
5. Three modes, chosen when the book opens: Listen (each line is spoken and pages turn when the voice ends), Read along (each line is spoken, then a "Say it" pause with an "I said it" button; Quiet turns it into "Mouth it"), and Read alone (no voice until a word is tapped) — check: Playwright script with the stand-in voice from smoke_page.js records what is spoken in each mode; screenshot `light-book-modes.png`.
6. After the last page come two or three picture questions about the book, using the listen-and-pick or what-is-this exercises — check: screenshot `light-book-questions.png`.
7. Book nodes appear on the words path with a book style distinct from lessons. A locked book shows how many new words it has. Opening an unlocked book that still has unknown words first runs a short lesson for those words, then opens the book — check: screenshot `light-words-path-books.png`; Playwright script.
8. Books have no hearts. Finishing a book grades its words as reviews, records the read in `books` in saved progress (count and last date), and gives XP to the shared total — check: Playwright script reads `kana.progress.v1` before and after.
9. Any finished book can be reread from the path or from its words' ずかん cards, and rereading counts as review again — check: Playwright script; screenshot of a ずかん card listing its books.
10. Adding the reader and the book node type does not edit `src/core/` — check: `git diff <base> -- src/core/` is empty.
11. The smoke run reads one book in Listen mode to its end and answers its questions, light and dark — check: `scripts/verify.sh --smoke`.
12. Every new file is in `FILES`, `VERSION` is bumped, and a book works after an offline reload — check: `scripts/verify.sh --smoke`.

## Out of scope

- Books for groups 5–16 and later stages
- Drawn illustrations (scenes use emoji and the placeholders from 003)
- Grading speech

## Plug-in types affected

Adds the book path-node type and the reader. Reuses the picture kinds and two exercise types from 003 and 004. No change to `src/core/`.

## Content files changed

`src/content/books/*.js` (six new files) and `src/content/path.js` (book positions).

## Assumptions

- Amended 2026-12-02 with the user's approval: the curriculum's sample books use words that are not in the word content (いない and ばあ, which exist only inside いないいないばあ, and the eating sounds シャリシャリ, モグモグ, パクッ, ズルズル, ゴクゴク). Inflected or split forms map to a content word through the inflection table (いない and ばあ map to いないいないばあ). Eating and other sound effects go in a table of book sound words: they are spoken when tapped, have no ずかん card, and do not count toward the four-new-words rule.

- The four books the curriculum doesn't write out (the second stage 0 book, ぼく の ともだち, the body book, the animals book) are written in this feature in the curriculum's style, within the four-new-words rule.
- "Read along" replaces the old "after each line" pause wording; it uses the same Say it and Quiet settings as lessons.
- Listen is the default mode.
