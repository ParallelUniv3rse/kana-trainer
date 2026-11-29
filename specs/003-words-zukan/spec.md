# 003: words content, pictures and the ずかん

Status: approved 2026-11-29 (the user asked in chat for the plan to be rewritten as specs and implemented in a subsession)

## Goal

Add the words course with its first content and its picture encyclopedia. The content is stage 0 and stage 1 groups 1–4 (people, body, animals, food) from `docs/curriculum.md`, as plain JS data files. Pictures are drawn by one renderer with five kinds. A Words tab shows the ずかん: every word of those groups as a tile, filled in as it is learned, with a card per word. Lessons and books come in 004 and 005; until then the Words tab shows only the ずかん.

## Acceptance criteria

Each one is checkable by a script or visible in a screenshot.

1. `src/content/words/` has `stage0.js`, `people.js`, `body.js`, `animals.js` and `food.js`, holding every word in those sections of `docs/curriculum.md` with its picture as the curriculum gives it, its roots, and まる・ばつ examples where the curriculum lists the word as having a card. Each word also has a one-word English gloss `en`, used only by the peek in 004 — check: tests.html test "curriculum counts" (stage 0: 44, people 13, body 12, animals 22, food 22).
2. tests.html content checks pass: every word has a picture, group and stage; every root exists; no two words share a picture unless one is a root of the other; every drawing name exists; every まる・ばつ example uses only words in the content — check: `node scripts/run_tests.mjs`.
3. The checks catch mistakes: a test feeds the checker a fixture with a picture clash and a missing root and expects both to be reported — check: tests.html test "content checker reports problems".
4. `src/courses/words/picture.js` renders the five picture kinds (`emoji`, `scene` with highlight, `compare`, `seq`, `draw`) from a registry, and adding a kind does not touch the other kinds or `src/core/` — check: tests.html test "picture kinds" renders one spec of each kind into the DOM; screenshot `light-zukan-card-scene.png`, `light-zukan-card-compare.png`.
5. Drawings that don't exist yet render as a neutral placeholder (dashed square with a pencil icon), never as English text — check: screenshot `light-zukan-card-drawing.png`.
6. The nav shows Learn, Words, Characters, Settings, in that order; Words has its own icon and an aria-label — check: screenshot `light-zukan.png`.
7. The ずかん shows one section per included group, headed by the group's Japanese title, with one tile per word. Words not yet met show a "?" tile; met words show their picture, shaded by strength on the same scale as the kana chart — check: Playwright script seeding a few `w:` records; screenshots `light-zukan.png`, `dark-zukan.png`.
8. Tapping a met tile opens its card: the picture, the kana with each character in a practice square with dashed guides, a play button that speaks the word, the word it grows from and the words that grow from it as tappable chips, and the まる・ばつ examples if it has them. A "?" tile does nothing when tapped — check: screenshots `light-zukan-card-scene.png`, `dark-zukan-card-scene.png`; Playwright click on a "?" tile opens nothing.
9. No rōmaji and no English gloss appear anywhere in the Words tab — check: Playwright script reads the Words tab's text and finds no Latin letters other than in buttons and aria-labels; screenshots.
10. The kana track is unchanged and the core is untouched except for registering the new course — check: `scripts/verify.sh --smoke` passes with the smoke scripts unmodified; `git diff <base> -- src/core/` shows at most the course registration.
11. Every new file is in `FILES`, `VERSION` is bumped, and the ずかん works after an offline reload — check: `scripts/verify.sh --smoke`; Playwright offline reload of the Words tab.

## Out of scope

- Lessons, exercises, word settings (004)
- Books (005)
- Stage 1 groups 5–16 (a later feature)
- Real drawings: placeholders only

## Plug-in types affected

Adds the words course, the word item kind (`w:` ids, used by the ずかん shading) and the picture-kind registry. `src/core/` changes only to register the course.

## Content files changed

`src/content/words/stage0.js`, `people.js`, `body.js`, `animals.js`, `food.js`; `src/content/drawings.js` (placeholders).

## Assumptions

- A word's id is `w:` plus its kana. Words written the same in stage 0 and stage 1 (パン, おちゃ, おふろ, おいしい, いたい) are one word, listed in stage 0.
- Group titles are the Japanese ones from the curriculum (かぞく と ひと, からだ, どうぶつ, たべもの と のみもの); stage 0's section is titled はじめての ことば.
- The Words tab label is "Words", in English like the other tab labels.
