# 004: evaluation

## Step 1, round 1 — PASS

Range: `c0c5510..HEAD` (5cca980)

Step 1 completes AC7 and advances AC5 and AC8. Only AC7 is graded as complete; the AC5 and AC8 parts in this step were checked as far as they go.

| Item | Result | Evidence |
|---|---|---|
| AC7 | pass | Playwright script (scratchpad `pw/check.mjs`) seeded old progress with no word settings, then opened Settings: `romaji=false peek=false sayIt=true quiet=false`, labels `Rōmaji, English peek, Say it, Quiet`. It flipped all four (one by keyboard Space), reloaded and read `romaji=true peek=true sayIt=false quiet=true`; `kana.progress.v1` settings then held `"romaji":true,"peek":true,"sayIt":false,"quiet":true`. Same result in light and dark. Words section comes after kana's list and before the credits (DOM order `settings-list \| settings-head \| words-settings \| credits`). Screenshot shots/light-settings-words.png. Tests: "word settings: old saved progress loads with the word defaults", "word settings: four English toggles that persist" |
| AC5 (advanced) | in progress | `verdict(item)` renders the picture plus one practice square with dashed guides per character, and `speakText` is the kana: shots/light-verdict3x-romaji-false.png, shots/dark-verdict-romaji-false.png. Test "word verdict: picture and kana in practice squares, rōmaji only when on". It cannot be seen in a lesson until step 2 |
| AC8 (advanced) | in progress | Rōmaji shows under the verdict kana only when the setting is on (`inu`, `okaasan`, `wanwan`): shots/light-verdict-romaji-true.png. Test "word rōmaji: combos, small tsu, long vowels, n'" covers every word in WORDS |
| R1 | pass | AC7 met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | Smoke kana sessions (lesson, review, drill) pass unchanged. The Learn and Settings counts now read only kana ids (src/courses/kana/course.js:72, src/courses/kana/settings.js:15); test "kana counts ignore word records". The kana Settings list is unchanged: shots/light-settings.png, shots/dark-settings.png. Credits are still at the foot and the smoke run's version check passes |
| R4 | pass | Settings text is English. With default settings the verdict text is `🐕いぬ👩おかあさん🐶ワンワン`, with no Latin letters; rōmaji appears only with Rōmaji on |
| R5 | pass | Verdict kana sit in `.word-sq` squares with `gridSvg` guides (shots/light-verdict3x-romaji-false.png). The new CSS (src/styles.css, `.settings-head`, `.word-verdict*`, `.word-romaji`) uses only `var(--muted)` for colour. Dark mode: shots/dark-settings-words-toggled.png, shots/dark-verdict-romaji-false.png |
| R6 | pass | `git diff --stat 1e763de -- src/core/` is empty; Words settings come in through the course's `settings` hook (src/courses/words/course.js) |
| R7 | pass | The new controls are labelled checkbox switches inside `<label>`. Keyboard: Tab onto the Rōmaji switch gives `:focus-visible` true with a solid outline (`:focus-visible` rule in src/styles.css:78), and Space toggles it. Reduced motion: the existing global rule covers the new elements, which add no animation |

Findings
None.

## Step 2, round 1 — FAIL

Range: `4fbe238..HEAD` (94a564f)

Step 2 completes AC1, AC6, AC9, AC10 and AC11, and advances AC2, AC3, AC4 and AC5. The smoke run does not visit the Words tab yet (that comes in step 5), so the word screens were checked with a Playwright script (scratchpad `pw/check.mjs`). It uses a stand-in Japanese voice that records what it says, and it follows `ex.item` by wrapping the registered exercises' `render`.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | The Words tab opens on a Path / Zukan switch (`Path:true, Zukan:false`). The choice is kept in `ui.wordsView`: after a reload with Zukan chosen, Zukan stays selected. Sections appear in content order `stage0, people, body, animals, food`, and each one ends with a review node. On a fresh start, only the first node is current and every other node is locked. After finishing lesson 1 the nodes read `done, current, locked, locked`. With Unlock all on, the locked count is 0. Nodes use the kana `.node` practice square (computed background-image is the centre-guide gradient). Screenshots: shots/light-words-path.png, shots/dark-words-path.png, shots/dark-words-path-full.png, shots/light-words-path-after.png. Test "words path: stage 0 then the groups, lessons of 3–5 new words, each group ends with a review" |
| AC6 | pass | After each new word card the prompt reads `Say it` with the button `I said it`. The word is spoken when the step opens. Pressing the button speaks it again, disables the button and then moves on. Hearts stay at 5 (shots/light-words-sayit.png). With Quiet on, the prompt is `Mouth it`, nothing is spoken on the new word card or before the button (spoken count 0), and pressing the button speaks `いないいないばあ` (shots/light-words-sayit-quiet.png). With Say it off, the queue is `new-word,what-is-this,…,listen-pick…` with no say-it step. say-it.js never calls `ctx.answer` |
| AC9 | pass | Lesson `words:stage0:1` played with one wrong answer. Before: no progress. After: `xp 10`, `days {"2026-12-01":10}`, `streak {count:1}`, `done {"words:stage0:1":true}`, and the five `w:` records graded through `applySession`. Screenshot of the finish screen: shots/light-words-finish.png (its layout is the subject of finding 1). The due-word review graded `w:ママ, w:パパ, w:いぬ, w:ねこ` from box 2 to box 3 and left `h:あ` at 2 |
| AC10 | pass | A word lesson starts with 5 hearts. Answering wrong every time ends on the core `Out of hearts` screen, and `done` stays `{}`: shots/light-words-out-of-hearts.png |
| AC11 | pass | With due `w:` records and one due `h:あ` seeded, the Words path shows "4 words ready for review" and a Review now button above the path. The kana record is not counted. The review runs to `Review complete`: shots/light-words-review-due.png, shots/dark-words-review-due.png. Test "word review builder: a group review and due words" |
| AC2 (advanced) | in progress | The four exercise types so far are registered (test "word exercises registered"). Screenshots: shots/light-words-new-word.png, shots/light-words-sayit.png, shots/light-words-what-is-this.png, shots/light-words-listen-pick.png |
| AC3 (advanced) | in progress | `git diff 1e763de --stat -- src/core/` is empty |
| AC4 (advanced) | in progress | Prompts are `New word`, `Say it`, `What is this?` and `Which one do you hear?`, and the buttons are `Check`, `Continue`, `I said it` and `Play`. A text scan of every exercise stage, leaving out prompts and kbd, found Latin text only in the `Play` button. Verdict text holds no Latin beyond the praise or correction word |
| AC5 (advanced) | in progress | The right and wrong verdicts show the picture and the kana in `.word-sq` squares, one `gridSvg` per character (8 for いないいないばあ, 4 for ワンワン), and speak the word: shots/light-words-verdict-ok.png, shots/light-words-verdict-bad.png, shots/dark-words-verdict-bad.png |
| R1 | pass | AC1, AC6, AC9, AC10 and AC11 are met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests and smoke all PASS; `verify: ok` |
| R3 | pass | The smoke kana sessions pass unchanged. The store only gains `ui.wordsView`. After a word lesson, the kana Learn screen still reads "Already know some kana?", so word records do not count as kana |
| R4 | pass | See AC4. Group titles are kana, and the sheet and banner text is English |
| R5 | fail | Finding 1 |
| R6 | pass | Exercises, node types and services come in through the words course object (src/courses/words/course.js). `git diff 1e763de -- src/core/` is empty |
| R7 | pass | Node buttons have aria-labels (`Lesson: いないいないばあ ワンワン …`, `, locked`). The sound button has `aria-label="Play sound"`. The switch is a pair of text buttons. Tab onto the current node gives `:focus-visible` true with a solid outline, and Enter opens the lesson sheet. The new CSS adds no animation, and the global reduced-motion rule covers the stage transition |

Findings
1. The word lesson's finish screen breaks words apart. Under "Characters practised", each word sits in the core `.cells.mini` cell, which is sized for a single kana. The kana wrap two characters to a line (いな / いい / ない / ばあ, ニャ / ンニ / ャン), the cells grow to uneven heights, and the いないいないばあ picture is nearly invisible. Everywhere else, words are shown whole or in practice squares, so this screen does not match the rest of the design. Play any word lesson to the end to see it: shots/light-words-finish.png. Fixing this only needs a change on the words side (the word kind's `chip` or words CSS), not in core.

## Step 2, round 2 — PASS

Range: `4fbe238..HEAD` (bf8861c)

Since round 1, the word kind's `chip` (src/courses/words/kind.js:26) wraps the picture and kana in `.word-cell`, and new words-side CSS (src/styles.css, `.cells.mini:has(.word-cell)`, `.word-cell*`) widens the finish-screen cell. `VERSION` is now kana-v10. Every in-scope criterion was checked again with the same Playwright script as round 1 (scratchpad `pw/check.mjs`), and a second script (`pw/fin.mjs`) played lessons from three groups to the finish screen at 390 and 320 px wide.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | Switch `Path:true, Zukan:false`. Zukan stays selected after a reload. Sections `stage0, people, body, animals, food`, each ending in a review node. On a fresh start only the first node is current. After lesson 1 the first nodes are `done, current, locked, locked`. With Unlock all, 0 nodes are locked. Nodes have the centre-guide background (light `rgb(221,227,238)`, dark `rgb(40,50,87)`): shots/light-words-path.png, shots/dark-words-path.png |
| AC6 | pass | The prompt is `Say it` with the button `I said it`. The word is spoken when the step opens and again on the button, and the button then disables. With Quiet on, the prompt is `Mouth it`, nothing is spoken before the button (0 spoken), and the button speaks `いないいないばあ`. With Say it off, the queue has no say-it step. Screenshots: shots/light-words-sayit.png, shots/light-words-sayit-quiet.png |
| AC9 | pass | After lesson `words:stage0:1`, played with one wrong answer: `xp 10`, `days {"2026-12-01":10}`, `streak {count:1}`, `done {"words:stage0:1":true}`, and five `w:` records in box 1. The review graded `w:ママ/パパ/いぬ/ねこ` from box 2 to box 3 and left `h:あ` at 2. Finish screen: shots/light-words-finish.png |
| AC10 | pass | The lesson starts with 5 hearts. Answering wrong every time ends on `Out of hearts`, and `done` stays `{}`: shots/light-words-out-of-hearts.png |
| AC11 | pass | With due records seeded, the path shows "4 words ready for review", and the kana record `h:あ` is not counted. The review runs to `Review complete`: shots/light-words-review-due.png, shots/dark-words-review-due.png |
| AC2 (advanced) | in progress | Four types are registered (test "word exercises registered"). The run met `new-word, say-it, what-is-this, listen-pick` |
| AC3 (advanced) | in progress | `git diff --stat 1e763de -- src/core/` is empty |
| AC4 (advanced) | in progress | Leaving out prompts and kbd, the only Latin text in the stages is the `Play` button. Verdict text has no Latin beyond the praise or correction word |
| AC5 (advanced) | in progress | Verdicts show 8 squares for いないいないばあ and 4 for ワンワン, and speak the word: shots/light-words-verdict-ok.png, shots/light-words-verdict-bad.png |
| R1 | pass | AC1, AC6, AC9, AC10 and AC11 are met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests and smoke all PASS; `verify: ok` |
| R3 | pass | The smoke kana sessions pass. The new CSS applies only through `:has(.word-cell)`. The kana finish screen still shows single-kana cells: shots/light-lesson-done.png. After a word lesson the kana Learn screen still reads "Already know some kana?" |
| R4 | pass | See AC4 |
| R5 | pass | Round 1 finding 1 is fixed. On the finish screen every word sits whole on one line in an even 88 px cell with its picture, in lessons from stage 0 (いないいないばあ, ガタンゴトン), animals and food. The script reports `lines=1 overflow=false h=88` for every cell, with no horizontal page scroll at 320 px. Screenshots: shots/light-words-finish.png, shots/dark-words-finish.png, shots/light-words-finish-320-stage0b.png, shots/dark-words-finish-320-animals.png. The new CSS sets no colour values; the pictures use `color: inherit` |
| R6 | pass | The fix is words-side only (kind.js `chip`, styles.css). Core is untouched |
| R7 | pass | Tab onto the current node gives `:focus-visible` true with a solid outline, and Enter opens the sheet. The node and sound buttons are labelled. The new cell CSS turns off the picture step animation (`animation: none`) and adds no new motion |

Findings
None.

## Step 3, round 1 — FAIL

Range: `d5eff44..HEAD` (c7e8ca4)

The step adds karuta, baby word to word, pairs and maru or batsu (`src/courses/words/exercises/`), and the lesson builder now uses them, with a pairs round at the end of each lesson. `VERSION` is now kana-v11. A Playwright script (scratchpad `ev/ev.mjs`, fake Japanese voice that records speech, stage 0 seeded as known) built lessons over 400 seeds, took one exercise of each new type (and maru or batsu ⭕, ❌ and from content examples), ran each through the real runner, and answered it right or wrong. It ran in light and dark at 390 px.

| Item | Result | Evidence |
|---|---|---|
| AC2 | pass | The test "word exercises registered" passes in `scripts/verify.sh` and lists `new-word, say-it, listen-pick, what-is-this, karuta, baby-word, pairs, maru-batsu`. The test "uses all seven types across the path" passes. Karuta has 6 cards and plays the word before the tap: shots/light-words-karuta-s3.png. Baby word to word shows ニャンニャン, answer ねこ: shots/light-words-baby-word-s3.png. Pairs: shots/light-words-pairs-s3.png. Maru or batsu shows ブーン with another word's picture (😋), answer ❌: shots/light-words-maru-batsu-batsu.png. The builder's own shots light-words-{karuta,baby-word,pairs,maru-batsu}.png are there as well |
| AC3 | pass | `git diff 1e763de -- src/core/ \| wc -l` prints `0` |
| AC4 | pass | Prompts: `Tap the card you hear`, `What does this grow into?`, `Tap the matching pairs`, `Is this right?`; buttons `Check` and `Continue`. A text scan of `.lesson`, leaving out `h1.prompt`, the Check button and the verdict headline, found no Latin text in any of the 4 new types, before or after the verdict, light and dark (`latin-outside-prompts: []` for all 14 screens). ⭕ and ❌ get `Right` and `Wrong` only as aria-labels |
| AC5 | fail | Karuta, baby word and maru or batsu verdicts pass: they show the picture and the kana in practice squares and speak the word (`spoken=["ねこ"]` after a wrong baby word, `["ブーン"]` after maru or batsu): shots/dark-words-karuta-verdict-bad.png, shots/dark-words-baby-word-verdict.png, shots/dark-words-maru-batsu-content-verdict.png. The pairs verdict does not: finding 1 |
| R1 | fail | AC5 fails |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | The smoke kana sessions pass. The new CSS uses only new class names (`.karuta`, `.pairs`, `.mb-*`, `.bw-*`, `.baby-word`); a grep shows no kana code uses them. The kana files are not in the diff |
| R4 | pass | See AC4 |
| R5 | fail | Finding 1. Everything else is consistent: the new CSS sets no colour values, and dark mode is readable on every new screen (shots/dark-words-karuta-verdict-bad.png, shots/dark-words-baby-word-verdict.png, shots/dark-words-pairs-verdict-s3.png) |
| R6 | pass | The four exercises are new files plus one line each in `src/courses/words/exercises/index.js`; `src/core/` is unchanged (AC3) |
| R7 | pass | The ⭕ and ❌ buttons' accessible names are `1 Right` and `2 Wrong` (Playwright aria snapshot). Pairs and karuta buttons show kana or labelled pictures. Tab reaches the first option with `:focus-visible` true and a solid outline: shots/dark-words-maru-batsu-focus.png. The new CSS turns off the picture step animation in small grids and adds no motion; the global reduced-motion rule still applies |

Findings
1. The pairs verdict shows each word's kana as plain small text, not in practice squares. It is built in the exercise (src/courses/words/exercises/pairs.js:41, `<small class="jp">`) instead of using the word kind's verdict, so none of its 3–5 words gets the squares that AC5 and the plan ("Verdicts use the word kind (picture and kana in practice squares, spoken)") ask for. The DOM check finds 0 `.word-kana` in the verdict. To see it, finish any pairs round, the last exercise of every word lesson: shots/dark-words-pairs-verdict-s3.png, shots/light-words-pairs-verdict-s3.png.

## Step 3, round 2 — PASS

Range: `d5eff44..HEAD` (fa93733)

Since round 1, the pairs verdict builds each word with the word kind's `verdict(item)` (src/courses/words/exercises/pairs.js:44), and new words-side CSS (src/styles.css:524-531, `.pairs-done .word-verdict*`) shrinks the squares so 3–5 words fit the footer. `VERSION` is now kana-v12. Nothing else in `src/` changed since round 1 (`git diff c7e8ca4..HEAD --stat -- src` lists only pairs.js and styles.css), so the round 1 checks of karuta, baby word to word and maru or batsu still stand. A Playwright script (scratchpad `ev2r/pairs.mjs`, fake Japanese voice that records speech, stage 0 seeded as known) built the pairs round of the first two lessons of every group, plus a worst case of the five longest words. It played each with one slip through the real runner, in light and dark, at 390 and 320 px.

| Item | Result | Evidence |
|---|---|---|
| AC2 | pass | Test "word exercises registered" passes (`scripts/verify.sh`: 52 tests passed) and lists all seven types plus say-it. One light screenshot per type: shots/light-words-{new-word,sayit,listen-pick,what-is-this,karuta,baby-word,pairs,maru-batsu}.png |
| AC3 | pass | `git diff 1e763de -- src/core/ \| wc -l` prints `0` |
| AC4 | pass | For all 44 pairs verdicts (11 rounds × light/dark × 390/320 px), a text scan of `.lesson`, leaving out the prompt, the Continue button and the verdict headline, found no Latin text (`latin: []`). The other three new types are unchanged since round 1, where they passed |
| AC5 | pass | Round 1 finding 1 is fixed. In every pairs verdict, each word has a `.word-verdict` with its picture and one `.word-sq` with a `gridSvg` per character (for example 8 for いないいないばあ, 6 for ニャンニャン), all on one row. None overflows the footer, there is no horizontal scroll, and Continue stays on screen. Squares are 28 px, or 24 px for いないいないばあ at 320 px. Each word is spoken when paired, so the verdict passes `heard` (6 utterances for 5 words with one slip). Screenshots: shots/light-words-pairs-verdict-s3r2.png, shots/dark-words-pairs-verdict-s3r2.png, shots/dark-words-pairs-verdict-320-longest.png, with dashed guides visible at 3x in shots/light-words-pairs-verdict-3x.png and shots/dark-words-pairs-verdict-3x.png. Karuta, baby word to word and maru or batsu verdicts: see round 1 |
| R1 | pass | AC2, AC3, AC4 and AC5 are met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | The smoke kana sessions pass. The CSS changes are all scoped under `.pairs-done`, which only pairs.js renders. No kana files are in the diff |
| R4 | pass | See AC4 |
| R5 | pass | The pairs verdict now uses practice squares with dashed guides (3x screenshots above). The new CSS sets no colour values, and the verdict is readable in dark mode (shots/dark-words-pairs-verdict-3x.png) |
| R6 | pass | The fix stays words-side (pairs.js imports the words kind; styles.css). `src/core/` is unchanged |
| R7 | pass | No new controls. The verdict kana keep `role="img"` with the kana as `aria-label`. The `.pairs-done` picture-step animation is turned off (styles.css:531), and the global reduced-motion rule still applies |

Findings
None.

## Step 4, round 1 — PASS

Range: `2a5352a..HEAD` (ce470a9)

Step 4 completes AC8. New helpers in `src/courses/words/card.js` (`romajiHtml`, `wordKana`, `peekButton`) put rōmaji under the kana on the new word card, the say-it step, baby word to word, maru or batsu, the ずかん card and verdicts. They also add a Peek button to the new word card and the ずかん card. `VERSION` is now kana-v13. A Playwright script (scratchpad `ev4r1/s4.mjs`, fake Japanese voice, 390 px, light and dark) started the first word lesson from the Words path with default settings. It then turned Rōmaji and English peek on through the Settings switches, reloaded, and played the lesson again. Next it marked every word as met and opened ずかん cards with ー, っ and ニャ, then turned both settings off again. Last, it turned Say it off, reloaded and started the lesson again. A second script (`ev4r1/focus.mjs`) checked the Peek button by keyboard.

| Item | Result | Evidence |
|---|---|---|
| AC8 | pass | Rōmaji on: the new word card, the say-it step and the verdict show `inaiinaibaa` under the kana squares (`romaji:["inaiinaibaa"]` on each), in light and dark: shots/light-words-romaji-peeked-s4.png, shots/light-words-romaji-sayit-s4.png, shots/dark-words-romaji-verdict-s4.png. ずかん cards show `moomoo` (ー), `dakko` (っ) and `nyannyan` (ニャ): shots/light-words-zukan-romaji-peek-s4.png, shots/dark-words-zukan-peeked-s4.png. `toRomaji` over all of WORDS gives ASCII only (`NONASCII []`). English peek on: the new word card and the ずかん card have a "Peek" button. Pressing it shows the `en` gloss (`peekaboo`, `moo`, `cuddle`, `meow`), and the gloss is not in the page before that (`en:null`): shots/dark-words-romaji-peek-s4.png, shots/light-words-romaji-peeked-s4.png. Both settings are still on after a reload (`{"romaji":true,"peek":true,"sayIt":true}`). Off (default): no `.word-romaji`, no `.peek` and no gloss text on the new word card, the verdict or the ずかん card (`ZUKAN off {"r":0,"p":0,"gloss":[]}`), and the only Latin text on the new word card is `Play`: shots/light-words-default-newword-s4.png, shots/dark-words-default-verdict-s4.png. Say it off: the lesson goes `new-word` → `What is this?` with no say-it step, in light and dark: shots/light-words-sayit-off-s4.png. Tests "rōmaji and peek off: …", "rōmaji on: …", "peek on: …" pass in `scripts/verify.sh` |
| R1 | pass | AC8 met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | No kana or core files are in the diff (`git diff --stat 2a5352a..HEAD -- src/courses/kana src/core` is empty). The new classes `.word-read`, `.word-peek`, `.peek` and `.word-en` are used only under `src/courses/words` (grep). The smoke kana sessions pass |
| R4 | pass | With default settings no rōmaji and no gloss show anywhere checked (AC8 row). Rōmaji and the gloss appear only with their settings on. The button reads "Peek" and the settings are English |
| R5 | pass | The kana stay in practice squares with dashed guides, and the rōmaji sits under them. The new CSS (src/styles.css:538-544) uses only `var(--ink)` and `var(--line)`. Rōmaji, Peek and the revealed gloss are readable in dark mode: shots/dark-words-romaji-peek-s4.png, shots/dark-words-romaji-verdict-s4.png, shots/dark-words-zukan-peeked-s4.png |
| R6 | pass | `git diff 1e763de -- src/core/ \| wc -l` prints `0`. All changes are on the words side |
| R7 | pass | Tab reaches Peek after the close and Play buttons, with `:focus-visible` true and a solid outline: shots/light-words-peek-focus-s4.png. Space shows the gloss, and the next Tab goes to Continue. The step adds no animation or transition |

Findings
None.

## Step 5, round 1 — PASS

Range: `bd79d37..HEAD` (8641cb1)

Step 5 completes AC12 and AC13. The diff touches only `scripts/smoke.mjs`, `scripts/smoke_page.js` and `docs/harness.md`; no served file changed. I ran `scripts/verify.sh --smoke` and compared its kana screenshots with a smoke run of `bd79d37` (a `git archive` copy in scratchpad `ev5/base`). The smoke run only plays the first word lesson, which has no baby word to word exercise. So a Playwright script (scratchpad `ev5/solve.mjs`) loaded `smoke_page.js`, seeded stage 0 as known, and built every word lesson on the path. It ran four exercises of each answerable type through the real runner and called `__smoke.solve` once for a right answer and once for a miss, in light and dark.

| Item | Result | Evidence |
|---|---|---|
| AC12 | pass | `scripts/verify.sh --smoke` ends `PASS smoke`, `verify: ok`. In light and dark, the run opens the Words tab, plays the first word lesson to "Lesson complete" (`expectHeading`, scripts/smoke.mjs) and gets one wrong verdict: shots/light-words-done-s5.png (92% accuracy), shots/dark-words-done-s5.png, shots/dark-words-verdict-bad-s5.png. The smoke run saved word screenshots for new-word, say-it, listen-pick, what-is-this, karuta, maru-batsu and pairs. `ev5/solve.mjs` covers all seven types. what-is-this, karuta, listen-pick, maru-batsu and baby-word each got 8 of 8 verdicts as intended (`ok` for a right answer, `bad` for a miss) in light and dark, with no throws, page errors or console errors. Pairs always answers right, as its comment says, and got `ok`. Baby word to word solved with a miss: shots/light-words-baby-word-smoke-s5.png. Kana part unchanged: the 45 kana screenshots from the head run and the `bd79d37` run have the same names and are byte-identical (`cmp` found no difference). The base run reports the same kana types (`intro, pick-reading, trace, type, pick-char, listen, match`) |
| AC13 | pass | `files` and `version` checks PASS. `VERSION` is `kana-v13` in sw.js and `kana-v6` on origin/main. After the offline reload, the smoke run plays the next word lesson to "Lesson complete": shots/light-offline-words-done-s5.png. The run's offline check found every `FILES` entry cached |
| R1 | pass | AC12 and AC13 met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests, smoke all PASS; `verify: ok` |
| R3 | pass | The kana screenshots of the head and base smoke runs are byte-identical (AC12 row). No file under `src/` is in the diff |
| R4 | n/a | No app file changed (the diff is scripts and docs only). The words screens are therefore unchanged since step 4, which passed R4 |
| R5 | n/a | No app file or style changed. The smoke dark run's word screenshots still show practice squares and readable dark colours: shots/dark-words-verdict-bad-s5.png |
| R6 | pass | `git diff 1e763de -- src/core/ \| wc -l` prints `0` |
| R7 | n/a | No UI, control or animation changed. The diff is test scripts and docs |

Findings
None.

## Final, round 1 — PASS

Range: `1e763de..HEAD` (b666994). The feature is stacked on 003, so `1e763de` is the base for the diff and for AC3.

I ran `scripts/verify.sh --smoke --shots <scratchpad>/shots`. A Playwright script (scratchpad `check.mjs`, 390×844, `scripts/smoke_page.js` for the stand-in voice and answers, plus a wrapper that records every `speak`) covered the rest. It plays the first word lesson with default settings, with Quiet on, with Rōmaji, English peek and Say it off, and plays until the hearts run out. It toggles the four Word settings and reloads. It seeds due `w:` records in light and dark and walks the path until every exercise type has appeared. Its Latin scan checks every text node in `.lesson`, before and after each verdict. Text inside `h1.prompt`, the footer button, the verdict headline (`.verdict > b`, e.g. "Right", "Not quite") or a non-option button (Play, Peek, Quit) is allowed. Anything else with a Latin letter fails the scan. A second script (`a11y.mjs`) took ARIA snapshots of each exercise type. For R3, I ran the smoke run of a `git archive` of `1e763de` and compared its screenshots with this run's.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | The Path / Zukan switch sits above the path: shots/light-words-path.png, shots/dark-words-path.png. The path is stage0 (5 5 5 5 5 5 5 5 4 R), then people (5 4 4 R), body (4 4 4 R), animals (5 5 4 4 4 R) and food (5 5 5 5 R), from `PATH` in src/courses/words/path.js. Each node is a practice square with dashed guides. After the first lesson the script found `done 1, current words:stage0:2, locked 27`. Done, current and locked states: shots/light-words-review-due.png, shots/dark-words-review-due.png |
| AC2 | pass | src/courses/words/exercises/ has one file per type, and exercises/index.js registers all seven, plus say-it. Test "word exercises registered" (tests/words-lessons.test.js:57) passes in `verify.sh`. The script reached all seven types in play (`new-word, what-is-this, karuta, listen-pick, maru-batsu, pairs, baby-word`). Screenshots: shots/light-words-new-word.png, light-words-listen-pick.png, light-words-what-is-this.png (wrong verdict), light-words-karuta.png (grid of six), light-words-baby-word.png (ママ → four words), light-words-pairs.png, light-words-maru-batsu.png |
| AC3 | pass | `git diff 1e763de..HEAD -- src/core/ \| wc -l` prints `0` |
| AC4 | pass | Prompts are "New word", "Say it", "What is this?", "Which one do you hear?", "Tap the card you hear", "What does this grow into?", "Tap the matching pairs" and "Is this right?". Buttons are "Check", "Continue", "I said it" and "Play". The Latin scan found nothing outside the allowed places across the default first lesson, a due-word review and 12 path lessons (`PASS C4 … Latin scan clean` ×3). Screenshots from AC2 |
| AC5 | pass | The right verdict shows the picture and ワンワン in practice squares: shots/light-words-verdict-ok.png. The wrong verdict shows the picture and いないいないばあ in squares: shots/light-words-verdict-bad.png, shots/dark-words-verdict-bad.png. Speech: the runner says a right answer (src/core/runner.js:168), and `answerWord` (src/courses/words/ui.js) says a wrong one |
| AC6 | pass | Say-it follows each new-word in the queue (`new-word,say-it,what-is-this,…`). The prompt is "Say it", and the recorder heard the word before the button was pressed (`いないいないばあ`). The button is "I said it": shots/light-words-sayit.png. With Quiet on, the new word card spoke 0 times and say-it shows "Mouth it" with 0 sounds. "I said it" plays the word once and moves on with 5 hearts left: shots/light-words-sayit-quiet.png |
| AC7 | pass | The Words section has Rōmaji, English peek, Say it and Quiet, with defaults `romaji=false, peek=false, sayIt=true, quiet=false`. After toggling all four and reloading, they read `romaji=true, peek=true, sayIt=false, quiet=true`: shots/light-settings-words.png, shots/dark-settings-words.png |
| AC8 | pass | With Rōmaji on, `inaiinaibaa` shows under the kana on the new word card (shots/light-words-romaji.png) and in the verdict (shots/light-words-romaji-verdict.png). With English peek on, Peek on the new word card reveals `peekaboo` (shots/light-words-peek.png), and the ずかん card has Peek too (shots/light-words-peek-zukan.png). With Say it off, the lesson had no say-it step (`new-word,what-is-this,new-word,…`) |
| AC9 | pass | `kana.progress.v1` before the lesson has no `w:` records. After it, five records are at box 1, `done` is `{"words:stage0:1":true}`, xp went 0→15, `days {"2026-12-01":15}` and streak is `{"count":1}`. Finish screen: shots/light-words-done.png, shots/dark-words-done.png |
| AC10 | pass | A word lesson and a word review each start with 5 hearts. Answering wrong gives "Out of hearts" (the runner's screen) and leaves the node not done: shots/light-words-out-of-hearts.png |
| AC11 | pass | With four seeded due `w:` records, "4 words ready for review / Review now" shows above the path in light and dark. The review plays to "Review complete": shots/light-words-review-due.png, shots/dark-words-review-due.png |
| AC12 | pass | `verify.sh --smoke` gives PASS smoke. In light and dark the smoke run plays the first word lesson with one wrong answer to "Lesson complete" (92% accuracy, shots/light-words-done.png). smoke_page.js answers all seven types: my script used `__smoke.solve` on baby-word with no throw and got a verdict. Kana part unchanged: the 43 kana screenshots match the `1e763de` run byte for byte |
| AC13 | pass | The `files` and `version` checks pass. sw.js `FILES` lists all 17 new files, and `VERSION` is `kana-v13` (was kana-v7). After the offline reload the smoke run plays a word lesson to its finish screen: shots/light-offline-words-done.png |
| R1 | pass | AC1–AC13 met, see above |
| R2 | pass | `scripts/verify.sh --smoke --shots …`: files, version, generated, rules, tests and smoke all PASS; `verify: ok` |
| R3 | pass | The `1e763de` and HEAD smoke runs have 45 screenshots each. 43 are byte-identical. The other two, light-settings and dark-settings, differ only by the Words section added under kana's settings. Kana code changes are limited to counts that skip `w:` records (`R3 kana settings count ignores w:` → "0 of 208 characters learned" after a word lesson) and the credits moving to their own section |
| R4 | pass | AC4 scan and AC8: with default settings no rōmaji and no gloss appear in the lesson. Rōmaji and English show only with their settings on. All prompts, buttons and settings are English |
| R5 | pass | Kana for study sit in `kanaSquares` (gridSvg) on cards, say-it, maru-batsu, baby-word and every verdict. Path nodes use the practice-square node. The added CSS uses only variables: no hex or rgb in the styles.css diff. Dark mode: shots/dark-words-path.png, dark-words-verdict-bad.png, dark-words-pairs.png, dark-words-baby-word.png, dark-words-review-due.png |
| R6 | pass | `git diff 1e763de..HEAD -- src/core/` is empty |
| R7 | pass | ARIA snapshots: "Play sound" and "Quit lesson" buttons. Options are named by their kana, or "Right"/"Wrong" for ⭕/❌. Path nodes are named "Lesson: …, locked". The path node shows a focus ring (`solid rgb(201, 138, 12)`): shots/light-words-path-focus.png. With reduced motion, 0 animations ran during a word lesson, and the dark smoke run uses reduced motion |

Findings
None.
