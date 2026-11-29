# 004: word lessons and exercises

Status: approved 2026-11-29 (the user asked in chat for the plan to be rewritten as specs and implemented in a subsession)

## Goal

Make the words track usable. The Words tab gets a path of lessons and reviews over the content from 003, and the words course gets its first seven exercise types, each a plug-in file. Lessons use the same runner, hearts, XP and spaced repetition as kana. Prompts and buttons are in English; the words themselves are shown only as pictures and kana, with rōmaji and an English peek available as settings that are off by default.

## Acceptance criteria

Each one is checkable by a script or visible in a screenshot.

1. The Words tab has a Path / Zukan switch. The path lists stage 0, then groups 1–4; each group has lessons introducing 3–5 new words and ends with a review. Nodes lock and unlock like the kana path, and use the practice-square node style — check: screenshots `light-words-path.png`, `dark-words-path.png`.
2. Seven exercise types, each one file in `src/courses/words/exercises/` registered in the words course's exercise list: new word card, listen and pick (hear a word, pick its picture from four), what is this (picture, pick the kana from four), karuta (hear a word, tap its card in a grid of six), baby word to word (match ワンワン to いぬ), pairs (tap-to-match pictures with kana), maru or batsu (a picture and a word: ⭕ or ❌) — check: tests.html test "word exercises registered"; one screenshot per type, light, `light-words-<type>.png`.
3. Adding these exercises does not edit `src/core/` — check: `git diff <base> -- src/core/` is empty.
4. Prompts and buttons are English ("Which one do you hear?", "What is this?", "Check", "Continue"). Options, cards and verdicts show pictures and kana only; with default settings no rōmaji or English gloss appears — check: screenshots from criterion 2; Playwright text scan of a lesson finds Latin letters only in prompts, buttons and aria-labels.
5. A verdict for a word shows its picture and its kana in practice squares and speaks it — check: screenshot `light-words-verdict-ok.png`, `light-words-verdict-bad.png`.
6. The new word card is followed by the say-it step: the word plays, the prompt is "Say it", an "I said it" button replays the word and continues. With Quiet on, the prompt is "Mouth it" and no sound plays before the button. Nothing is graded — check: screenshots `light-words-sayit.png`, `light-words-sayit-quiet.png`.
7. Settings has a Words section with Rōmaji (off), English peek (off), Say it (on) and Quiet (off), and the toggles persist across a reload — check: Playwright script; screenshot `light-settings-words.png`.
8. With Rōmaji on, rōmaji appears under the kana on cards and verdicts. With English peek on, the new word card and the ずかん card get a "Peek" button that shows the word's `en` gloss. With Say it off, the say-it step is skipped — check: Playwright script toggling each; screenshots `light-words-romaji.png`, `light-words-peek.png`.
9. Finishing a word lesson grades `w:` records with the existing spaced repetition, marks the node done, and adds XP to the same total, daily goal and streak as kana — check: Playwright script reads `kana.progress.v1` before and after; screenshot of the finish screen.
10. Word lessons and reviews have 5 hearts and the same out-of-hearts screen as kana — check: Playwright script answering wrong until hearts run out; screenshot.
11. When word reviews are due, the Words path shows a review button above the path, as the kana Learn screen does — check: Playwright script seeding due `w:` records; screenshot.
12. The smoke run also plays one word lesson to its finish screen, in light and dark, with one wrong answer: `scripts/smoke_page.js` answers every word exercise type, and the kana part of the smoke run is unchanged — check: `scripts/verify.sh --smoke`.
13. Every new file is in `FILES`, `VERSION` is bumped, and a word lesson works after an offline reload — check: `scripts/verify.sh --smoke`.

## Out of scope

- Books and book nodes (005)
- しりとり, かぞえて and the stage 2 exercises (later features)
- Grading speech

## Plug-in types affected

Adds seven exercise types, the words course's lesson and review node types, and verdict rendering for the word item kind. No change to `src/core/`.

## Content files changed

None, unless a lesson split needs an order override in `src/content/path.js` (new file).

## Assumptions

- The switch labels are "Path" and "Zukan".
- A word lesson is built like a kana lesson: each new word gets a new word card, the say-it step and two exercises, then a few known words are mixed in and the lesson ends with a pairs round.
- The baby word to word exercise only uses pairs where both words are known or being introduced.
