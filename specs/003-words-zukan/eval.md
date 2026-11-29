# 003: evaluation

## Step 1, round 1 — FAIL

Range: `87a3bd8..63e84c0`

In scope: AC1, AC2, AC3 (plan step 1). The step changes no screen and no lesson flow, so `scripts/verify.sh` was run without `--smoke`.

Evaluator scratch: `/tmp/claude-0/-home-user-kana-trainer/5a3abd94-117a-5c49-b7c5-0fa8d2679883/scratchpad/mut/` (an export of HEAD, not the repo). Mutations were made only there.

| Item | Result | Evidence |
|---|---|---|
| AC1 | fail | Files, counts and pictures match `docs/curriculum.md`: `node scripts/run_tests.mjs` reports `30 tests passed`, including "curriculum counts" (tests/words-content.test.js:11, entries 44/13/12/22/22, titles as in the spec). Each picture was compared by hand against the curriculum tables (stage0.js, people.js, body.js, animals.js, food.js), and roots and まる・ばつ cards match: every people word and ありがとう have cards (test "every まる・ばつ example…", line 52). But some `en` glosses are two words joined by a hyphen instead of one English word. See finding 1 |
| AC2 | pass | `node scripts/run_tests.mjs`: `30 tests passed`, including "content: no problems at all", "every word has a picture, group and stage", "every root exists", "no two words share a picture…", "every drawing name exists", "every まる・ばつ example uses only words in the content". Mutation on the scratch copy (ねこ set to 🐕, いぬ's root set to ワンワソ): the run fails with `picture clash: いぬ and ねこ` and `いぬ: unknown root "ワンワソ"` |
| AC3 | pass | Test "content checker reports problems" (tests/words-content.test.js:76) feeds a fixture with a picture clash (いぬ/ねこ) and a missing root (ワンワン), plus an unknown drawing, a bad まる・ばつ word, a missing picture, a bad ref and a missing stage, and checks each is reported. It also checks that a clash between root-linked words (いぬ/こいぬ) is not reported. It passes in the run above |
| R1 | fail | AC1 not met, see finding 1 |
| R2 | pass | `scripts/verify.sh`: files, version, generated, rules and tests PASS; `verify: ok` |
| R3 | pass | `git diff --stat 87a3bd8..HEAD` touches no kana file, no `src/core/` file and no app screen. It only adds new modules, the `FILES` entries in sw.js:36-43 and one test import (tests.html:26). The kana tests in the same run still pass |
| R4 | n/a | No Words tab yet. Nothing in this step renders, so the `en` glosses are not shown anywhere |
| R5 | n/a | No markup, style or rendering changed |
| R6 | pass | The new content files and drawings.js do not edit `src/core/`: `git diff 87a3bd8..HEAD -- src/core/` is empty |
| R7 | n/a | No controls, focus or motion added |

Findings

1. AC1 requires "a one-word English gloss `en`" for each word. Three stage 0 glosses are two English words joined by a hyphen: `ごちそうさま` → `'done-eating'` (src/content/words/stage0.js:58), `あーん` → `'open-wide'` (stage0.js:36), `あーあ` → `'oh-no'` (stage0.js:62). The checker misses them because it only rejects whitespace (src/courses/words/check.js:84, `/\s/.test(w.en)`). To see them: `git grep -n "en: '[^']*-" src/content/words/`. Hyphenated single words that are glosses in their own right (`clickety-clack`, `nee-naw`, `bye-bye`, `tidy-up`) are not counted here.

## Step 1, round 2 — PASS

Range: `87a3bd8..d2127a4`

In scope: AC1, AC2, AC3 (plan step 1). The step changes no screen and no lesson flow, so `scripts/verify.sh` was run without `--smoke`. Since round 1, the only changes are three `en` glosses in stage0.js and one new test.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | Round 1 finding fixed: `あーん` → `'aah'` (src/content/words/stage0.js:36), `ごちそうさま` → `'finished'` (stage0.js:58), `あーあ` → `'oops'` (stage0.js:62). `git grep -n "en: '[^']*-" src/content/words/` now lists only `clickety-clack`, `nee-naw`, `tidy-up` and `bye-bye`, which are single English words. Every `kana:` line in the five files carries an `en: '…'` (grep for `kana:` lines without `en: '` returns nothing). New test "content: en glosses are one English word" (tests/words-content.test.js:56) passes. "curriculum counts" passes (44/13/12/22/22; food.js has 20 defined words and 2 refs). Pictures, roots and まる・ばつ cards are unchanged since round 1, where they were checked against `docs/curriculum.md` |
| AC2 | pass | `node scripts/run_tests.mjs`: `31 tests passed`, including the content checks named in round 1. check.js is unchanged since round 1, when a mutation showed it catches a clash and an unknown root |
| AC3 | pass | Test "content checker reports problems" (tests/words-content.test.js) passes in the run above, unchanged since round 1 |
| R1 | pass | AC1, AC2, AC3 met, see above |
| R2 | pass | `scripts/verify.sh`: files, version, generated, rules, tests PASS; `verify: ok` |
| R3 | pass | `git diff --stat 87a3bd8..HEAD` touches no kana file and no app screen; kana tests pass in the same run |
| R4 | n/a | No Words tab yet; nothing in this step renders, so the glosses are shown nowhere |
| R5 | n/a | No markup, style or rendering changed |
| R6 | pass | `git diff 87a3bd8..HEAD -- src/core/` is empty |
| R7 | n/a | No controls, focus or motion added |

Findings

None.

## Step 2, round 1 — PASS

Range: `85fc07d..ac7b894`

In scope: the plan entry now says "advances 4, 5" and completes no criterion. In this range the builder changed the entry from "completes 5; advances 4" and moved AC5 to step 4. The change matches the spec: AC5's check is the card screenshot `light-zukan-card-drawing.png`, and no card exists before step 4. AC4 and AC5 were still checked as far as this step reaches. The step adds a module and CSS that no screen uses yet, so `scripts/verify.sh` was run without `--smoke`. The pictures were captured with a scratch Playwright script (outside the repo) that loads `picture.js` on a same-origin page with `src/styles.css`, in light and dark, with and without reduced motion.

| Item | Result | Evidence |
|---|---|---|
| AC4 (advanced) | progress ok | `src/courses/words/picture.js` builds `pictureKinds` with `makeRegistry` from `src/core/registry.js` and registers five kinds, one object each (emoji, scene, compare, seq, draw). Test "picture kinds" (tests/picture.test.js:8) checks the registry order, renders one spec of each kind into the DOM and checks the scene highlight, the compare side, the seq steps and arrow, and the placeholder. "picture: every word picture has a kind…" covers every word and まる・ばつ picture. All tests pass. The card screenshots are due in step 4 |
| AC5 (advanced) | progress ok | The `draw` kind returns an SVG dashed square with a pencil for placeholder, missing or unknown drawings (picture.js:24-28, 70-73). Test "picture: unknown drawings and specs render as the placeholder" checks this and that no text is rendered. Visible in `specs/003-words-zukan/shots/step2-light-pictures.png` (bottom row). The card screenshot is due in step 4 |
| R1 | pass | No criterion completes in this step. The advanced parts of AC4 and AC5 have evidence, see above |
| R2 | pass | `scripts/verify.sh`: files, version, generated, rules, tests PASS; `verify: ok`. `node scripts/run_tests.mjs`: `34 tests passed` |
| R3 | pass | `git diff --stat 85fc07d..HEAD` touches only picture.js, its test, one test import, one `FILES` entry and new `.pic*` rules appended to styles.css. No kana file or screen changes. Kana tests pass in the same run |
| R4 | pass | No Words tab yet. The rendered pictures carry no Latin text: tests check `!/[A-Za-z]/` on every kind and on every word's picture, and aria-label is the kana or empty (picture.js:86) |
| R5 | pass | The new rules use only `var(--muted)`, `var(--gold)` and `var(--gold-bg)` (styles.css .pic* block). Computed pic colour: light rgb(107,117,148), dark rgb(141,152,185). Readable in both: `shots/step2-light-pictures.png`, `shots/step2-dark-pictures-reduced-motion.png`. Practice squares do not apply yet: these are pictures, not study characters |
| R6 | pass | `git diff 85fc07d..HEAD -- src/core/` is empty. Each kind is one `register()` call in picture.js |
| R7 | pass | Reduced motion: with `reducedMotion: 'reduce'` the computed `.pic-step` animation is `none` and the second step has opacity 1 straight away. With `no-preference` it is `pic-step` and starts at opacity 0 (the animation is inside `@media (prefers-reduced-motion: no-preference)`, styles.css). The emoji spans are `aria-hidden` inside a `role="img"` wrapper. No buttons or focusable controls are added |

Findings

None.

## Step 3, round 1 — FAIL

Range: `b6bbcea..HEAD`

In scope: completes AC6, AC7, AC9 (for the grid), AC10; advances AC8, AC11 (plan step 3). The step adds a screen, so `scripts/verify.sh --smoke --shots <tmp>` was run. The smoke run does not visit the Words tab, so a scratch Playwright script (outside the repo, using `scripts/browser.mjs`) seeded `kana.progress.v1` with `w:` records at boxes 0–9 for いぬ, ねこ, わんわん, おかあさん, おとこのこ, いないいないばあ, あたま, パン, め (plus one `h:あ`). It then opened Words at 390×844 in light and dark, read the DOM, clicked a "?" tile, tabbed through with the keyboard, and reloaded offline.

| Item | Result | Evidence |
|---|---|---|
| AC6 | fail | Order and icon are right: nav buttons read `learn/Learn, words/Words, chart/Characters, settings/Settings`, and Words has its own framed-picture SVG (src/courses/words/course.js:7-10). `shots/step3-light-zukan.png`. But the Words button has no aria-label: `getAttribute('aria-label')` is `null` on every nav button. See finding 1 |
| AC7 | pass | Sections in order with Japanese titles and tile counts: `stage0 はじめての ことば 44`, `people かぞく と ひと 13`, `body からだ 12`, `animals どうぶつ 22`, `food たべもの と のみもの 22` (113 tiles). Unmet words are `?` tiles; seeded words show their picture, with `--s` equal to `strength()` (いぬ 1.00, おとこのこ 0.78, パン 0.67, め 0.00). The shading rule is the same as the kana chart's (styles.css:428-431 vs 370-373). パン shows as met in both stage 0 and food (ref). `shots/step3-light-zukan.png`, `shots/step3-dark-zukan.png`, `shots/step3-light-zukan-full.png` (the full-page capture also shows the fixed nav mid-page; that is a capture artifact) |
| AC9 (grid) | pass | The Words `main` text, with button text removed and also as full `innerText`, matches no `[A-Za-z]`. No aria-label inside `main` contains Latin letters (they are kana or `?`). Same result in light and dark |
| AC10 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests, smoke PASS; `verify: ok`. `git diff b6bbcea..HEAD --stat -- src/core/ scripts/` is empty. Registration happens in src/courses/index.js |
| AC8 (advanced) | progress ok | Clicking a `?` tile changes nothing (body HTML length 18707 before and after, no sheet or dialog); unmet tiles are `<span role="img" aria-label="?">`, not buttons. The cards are due in step 4 |
| AC11 (advanced) | progress ok | `kind.js`, `zukan.js`, `course.js` are in `FILES` (sw.js); `VERSION` is `kana-v7` vs main `kana-v6` (version check PASS). An offline reload of the Words tab after the service worker installed renders all 113 tiles with no errors: `shots/step3-light-zukan-offline.png` |
| R1 | fail | AC6 not met, see finding 1 |
| R2 | pass | `scripts/verify.sh --smoke` ends `verify: ok` |
| R3 | pass | The kana course keeps its Learn tab, services, settings, kinds and exercises. Characters moves to a tab-only entry (src/courses/index.js). Smoke passes with `scripts/` unmodified, covering lessons, review, drill, chart, settings and offline |
| R4 | pass | See AC9: no Latin text in the Words tab. The only English is the tab label "Words" in the nav. Tile aria-labels are kana |
| R5 | pass | New CSS uses only `var(--line)`, `var(--surface)`, `var(--paper)`, `var(--muted)`, `var(--ink)`, `var(--on-ink)` (styles.css ずかん block); there are no literal colours. Dark mode shades inverted and readable: `shots/step3-dark-zukan.png`. Tiles show pictures only; no study kana is shown on this screen yet, so practice squares are not needed here (they are due on the cards in step 4) |
| R6 | pass | The new course, kind and screen live in `src/courses/words/`; `git diff b6bbcea..HEAD -- src/core/` is empty |
| R7 | pass (for what the step adds) | Met tiles are `<button>`s with kana aria-labels; Tab moves through met tiles and skips `?` spans, with a 3px gold `:focus-visible` outline (light rgb(201,138,12), dark rgb(244,191,69)): `shots/step3-dark-zukan-keyfocus.png`. The seq animation in tiles uses the step 2 rules, which are already gated on reduced motion. The Words tab label: see finding 1 |

Findings

1. AC6 says Words "has its own icon and an aria-label", and the plan entry repeats "with a Words icon and an aria-label". The Words nav button has no `aria-label` attribute. Its accessible name comes only from the visible text "Words", and the icon is `aria-hidden`. The button is built by `navBar()` in src/core/router.js:50-52, which outputs only `data-tab` and `aria-current`, and the tab object in src/courses/words/course.js:14 has no field the router would use for it. To see it: open the app, then `document.querySelector('nav.tabs [data-tab="words"]').getAttribute('aria-label')` returns `null`. The step needs either a way to add the attribute within AC10's limits on `src/core/`, or a spec change agreed with the user.

## Step 3, round 2 — PASS

Range: `b6bbcea..HEAD`

In scope: completes AC6, AC7, AC9 (for the grid), AC10; advances AC8, AC11 (plan step 3). The step adds a screen, so `scripts/verify.sh --smoke --shots <tmp>` was run. Since round 1 the code change is in src/courses/words/course.js: a MutationObserver sets `aria-label="Words"` on `nav.tabs [data-tab="words"]` whenever the nav is drawn. There is also a new test, tests/words-course.test.js. A scratch Playwright script (outside the repo, using `scripts/browser.mjs`) seeded `w:` records for ワンワン, ママ, いぬ, パン, あたま and おとこのこ at 390×844 in light and dark. It read every nav button's `aria-label` after load and after visiting each tab in turn (words, chart, settings, learn, words), read the Words text, clicked a "?" tile, and reloaded offline.

| Item | Result | Evidence |
|---|---|---|
| AC6 | pass | Round 1 finding fixed. Nav buttons read `learn:Learn`, `words:Words`, `chart:Characters`, `settings:Settings`, in that order. The Words button's `aria-label` is `Words` on first load and after every tab switch, in light and dark, and after an offline reload. The other buttons are untouched (`null`). Words has its own framed-picture icon. Test "words course: the Words nav button gets an aria-label" passes (`node scripts/run_tests.mjs`: `35 tests passed`). `shots/step3r2-light-zukan.png` |
| AC7 | pass | 113 tiles across the five sections, unchanged since round 1. 7 met tiles (6 seeded words; パン appears in stage 0 and in food), shaded by strength. The rest are dashed "?" tiles. `shots/step3r2-light-zukan.png`, `shots/step3r2-dark-zukan.png` |
| AC9 (grid) | pass | Words `main`: `latin: 0` in `innerText`, `0` outside buttons, `0` aria-labels with Latin letters, in light and dark |
| AC10 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests, smoke PASS; `verify: ok`. `git diff --stat b6bbcea..HEAD -- src/core/ scripts/` is empty |
| AC8 (advanced) | progress ok | Clicking a "?" tile opens no sheet or dialog, and the page HTML length is the same before and after, in light and dark |
| AC11 (advanced) | progress ok | New files are in `FILES`; `VERSION` is `kana-v7` vs `kana-v6` on origin/main. After an offline reload the Words tab renders all 113 tiles, with the nav label present |
| R1 | pass | All in-scope criteria met, see above |
| R2 | pass | `scripts/verify.sh --smoke` ends `verify: ok` |
| R3 | pass | No kana file changed since round 1. Smoke passes with `scripts/` unmodified. No page errors on any tab in the scratch run |
| R4 | pass | See AC9. The only English is the nav label "Words" and its aria-label |
| R5 | pass | The ずかん CSS is unchanged since round 1 and uses only CSS variables. Dark mode is readable: `shots/step3r2-dark-zukan.png` |
| R6 | pass | `git diff b6bbcea..HEAD -- src/core/` is empty; the aria-label fix lives in src/courses/words/course.js |
| R7 | pass | The Words icon button now has an aria-label (AC6). Met tiles are buttons with kana labels and a visible focus ring, unchanged since round 1 (`shots/step3-dark-zukan-keyfocus.png`). Motion still follows the reduced-motion rules |

Findings

None.

## Step 4, round 1 — PASS

Range: `f744841..HEAD`

In scope: completes AC4, AC5, AC8, AC9, AC11 (plan step 4). The step changes a screen, so `scripts/verify.sh --smoke --shots <tmp>` was run. The smoke run does not open a word card, so two scratch Playwright scripts (outside the repo, using `scripts/browser.mjs`) seeded `w:` records at 390×844 in light and dark. The first seeded おかあさん, ママ, おとこのこ, あたま, わたし, いぬ and ワンワン. The second seeded おねえちゃん, ピヨピヨ, とり, おとこのこ, わたし and ありがとう, and replaced `speechSynthesis` with a stub that has a fake Japanese voice and records what is spoken. The scripts opened cards by mouse and keyboard, followed chips, read the card text and aria-labels, clicked "?" tiles and chips, and reloaded offline. A third script compared keyboard focus in a card with the kana chart's sheet.

| Item | Result | Evidence |
|---|---|---|
| AC4 | pass | Test "picture kinds" passes (`node scripts/run_tests.mjs`: `37 tests passed`). Scene with highlight on a card: おねえちゃん renders `pic pic-scene pic-l`, and 👧 is `pic-e pic-hi` on `--gold-bg` (`shots/light-zukan-card-scene.png`, `shots/dark-zukan-card-scene.png`). Compare: おとこのこ renders `pic pic-compare pic-l` with 👦 highlighted and 👧 dimmed (`shots/light-zukan-card-compare.png`). This range does not touch picture.js or `src/core/` (`git diff --stat f744841..HEAD -- src/core/ scripts/` is empty) |
| AC5 | pass | The わたし card (`{ draw: 'me-girl' }`) shows a dashed square with a pencil. `.word-pic .pic` is `pic pic-draw pic-l`, and its `textContent` is `""`. The まる・ばつ rows for わたし and ぼく show the same placeholder. `shots/light-zukan-card-drawing.png`, `shots/dark-zukan-card-drawing.png` |
| AC8 | pass | A met tile opens a `.sheet` with the picture, one `.word-sq` per character (5 for おかあさん, 6 for おねえちゃん), and 2 dashed guides each (`stroke-dasharray: 2.5px, 2.5px`, from `gridSvg`). Play button `aria-label="Play sound"`. With the stub voice, the word is spoken on open (`['おねえちゃん']`) and again on play (`['おねえちゃん','おねえちゃん']`). Family chips: おかあさん shows ママ → おかあさん; clicking ママ opens the ママ card, which shows → おかあさん. ピヨピヨ shows → とり (button) and "?" (unmet ひよこ, a span; clicking it leaves the ピヨピヨ card open, unchanged): `shots/dark-zukan-card-family.png`. まる・ばつ: 3 rows each for おかあさん, おねえちゃん, おとこのこ, わたし and ありがとう, with ⭕/❌, a picture and kana. Clicking a "?" tile opens no sheet, and body HTML length is the same, in light and dark. Also test "word card: picture, play, family and まる・ばつ, no Latin text" |
| AC9 | pass | Card `innerText` matches no `[A-Za-z]` for every card opened (おかあさん, ママ, おとこのこ, わたし, あたま, おねえちゃん, ピヨピヨ, ありがとう), in light and dark. The only Latin is in aria-labels: `Play sound`, `Grows from`, `Grows into`. The grid is unchanged since step 3 round 2 |
| AC11 | pass | `./src/courses/words/card.js` is in `FILES` (sw.js:41). `VERSION` check passes (`kana-v7` vs origin/main). With the network off, after the service worker took control, reloading, opening Words and the おかあさん card renders 5 squares with no errors: `shots/light-zukan-card-offline.png`. Smoke offline check PASS |
| R1 | pass | All in-scope criteria met, see above |
| R2 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests, smoke PASS; `verify: ok` |
| R3 | pass | The diff touches only card.js, zukan.js, new styles.css rules, one `FILES` entry, one test import and a new test. No kana file and no `src/core/` file changed. Smoke passes with `scripts/` unmodified |
| R4 | pass | See AC9. Prompts are pictures and kana. The play button and chip groups have English aria-labels |
| R5 | pass | Kana on the card are in practice squares with `gridSvg` guides. The new CSS has no literal colours (no hex, rgb or hsl in the styles.css diff); it uses `--grid`, `--surface`, `--ink`, `--muted`, `--paper`, `--on-ink`, `--line`, `--ok`. Computed dark values: square border rgb(53,64,106), background rgb(24,32,61), kana rgb(227,232,245). Readable in both modes: `shots/light-zukan-card-scene.png`, `shots/dark-zukan-card-scene.png` |
| R6 | pass | No new exercise, picture kind or content file. `git diff f744841..HEAD -- src/core/` is empty |
| R7 | pass | Play button has an aria-label. Met chips are buttons with kana aria-labels, and unmet chips are `role="img" aria-label="?"`. Keyboard: Enter on a focused tile opens the card with focus on the play button. Tab moves to the chip, which has a gold `:focus-visible` outline (light rgb(201,138,12), dark rgb(244,191,69)): `shots/light-zukan-card-keyfocus.png`. Enter on a chip opens that word's card, and Escape closes it. The card adds no animation; seq pictures use the step 2 rules, which respect reduced motion. Focus is not trapped: Tab past the last control goes to the page behind. The kana chart's sheet does the same, because both use `sheet()` from src/core/dom.js, which this range does not change |

Findings

None.

## Final, round 1 — PASS

Range: `5c258ca..26c83e8` (stacked on feature/002-core-plugins; `5c258ca` is `<base>` for AC10)

I re-checked every criterion from scratch. `scripts/verify.sh --smoke --shots <tmp>` was run. The smoke run does not visit the Words tab, so a scratch Playwright script (outside the repo, using `scripts/browser.mjs`) seeded 15 `w:` records (boxes 1–9) at 390×844. It ran light with motion and dark with reduced motion. It read the nav, the ずかん and each card's text and aria-labels, clicked a "?" tile, opened cards by mouse and keyboard, followed a chip, and reloaded offline. A second script stubbed `speechSynthesis` and `SpeechSynthesisUtterance` to record what is spoken. A third took 3× crops of the practice squares.

| Item | Result | Evidence |
|---|---|---|
| AC1 | pass | `node scripts/run_tests.mjs`: `37 tests passed`, including "curriculum counts" (entries 44/13/12/22/22, titles). I compared the five files with docs/curriculum.md "Stage 0" and stage 1 groups 1–4 row by row: kana, pictures (emoji, `seq` for "then"/"into", `compare` with `hi`, `scene` with highlight, `draw` for *(drawing)*), and roots all match. Every word has a one-word `en`. まる・ばつ cards are on all 13 people words and on ありがとう (test "content: every まる・ばつ example uses only words in the content") |
| AC2 | pass | Content tests pass: "content: no problems at all", "every word has a picture, group and stage", "every root exists", "no two words share a picture unless one is a root of the other", "every drawing name exists", "every まる・ばつ example uses only words in the content" |
| AC3 | pass | Test "content checker reports problems" passes. Its fixture has a picture clash (ねこ/いぬ 🐕) and a missing root (ワンワン), and it asserts both are reported (tests/words-content.test.js) |
| AC4 | pass | Test "picture kinds" passes. Registered kinds are `emoji, scene, compare, seq, draw`, each one `pictureKinds.register` call in src/courses/words/picture.js, using `makeRegistry` from core without changing it. Scene with highlight: `shots/light-zukan-card-scene.png`, `shots/dark-zukan-card-scene.png` (おねえちゃん, 👧 highlighted, the others dimmed). Compare: `shots/light-zukan-card-compare.png` (おとこのこ, 👦 highlighted) |
| AC5 | pass | わたし card: `.word-pic .pic` is `pic pic-draw pic-l` and its `textContent` is `""`. It shows a dashed square with a pencil, in light and dark: `shots/light-zukan-card-drawing.png`, `shots/dark-zukan-card-drawing.png`. Test "picture: unknown drawings and specs render as the placeholder" passes |
| AC6 | pass | The nav reads `learn|Learn`, `words|Words|aria-label=Words`, `chart|Characters`, `settings|Settings`, in light and dark, and each button has an SVG icon. Words has its own framed-picture icon: `shots/light-zukan.png` |
| AC7 | pass | Five sections titled はじめての ことば, かぞく と ひと, からだ, どうぶつ, たべもの と のみもの, with 44/13/12/22/22 tiles. Every unmet tile is a dashed "?". Met tiles show their picture, with `--s` set from `strength()` (1.00 … 0.11) and the same `color-mix` formula as the kana chart (styles.css chart and ずかん rules). Computed backgrounds run darker with strength in light and lighter in dark. `shots/light-zukan.png`, `shots/dark-zukan.png`, `shots/final-dark-zukan-full.png` (the nav overlap partway down is a full-page capture artefact of the fixed nav) |
| AC8 | pass | A met tile opens a `.sheet` with the picture and one `.word-sq` per character (6 for おねえちゃん, 5 for おかあさん, 3 for わたし). Each square has 2 `.guide` lines, `stroke-dasharray: 2.5px, 2.5px`, from `gridSvg`, visible in `shots/final-light-squares-3x.png` and `shots/final-dark-squares-3x.png`. Play button `aria-label="Play sound"`. With the speech stub, `["おかあさん"]` was spoken on open and `["おかあさん","おかあさん"]` after play. Family: the おかあさん card shows a ママ chip → おかあさん (`shots/final-light-zukan-card-family-mb.png`). The ピヨピヨ card shows → とり (a button) and "?" for the unmet ひよこ; clicking とり opened the とり card (`shots/final-dark-zukan-card-family.png`). まる・ばつ: 3 rows each on the おねえちゃん, おとこのこ, わたし, ありがとう and おかあさん cards. Clicking a "?" tile opens no sheet, and body HTML length stays 20407, in light and dark |
| AC9 | pass | Words `main`: `innerText` has no `[A-Za-z]`. There are 0 text nodes with Latin outside buttons and 0 aria-labels with Latin, in light and dark. Every opened card's `innerText` has no Latin. The only Latin aria-labels are `Play sound`, `Grows from` and `Grows into` |
| AC10 | pass | `scripts/verify.sh --smoke`: files, version, generated, rules, tests and smoke all PASS, ending `verify: ok`. `git diff 5c258ca..HEAD -- src/core/ scripts/` is empty (0 lines). Registration is in src/courses/index.js |
| AC11 | pass | All 13 new `src/` files are in `FILES` (sw.js:36-48), and the files check passes. `VERSION` is `kana-v7` vs `kana-v6` on origin/main, and the version check passes. The base `5c258ca` is already `kana-v7`, so this feature shares feature 002's bump; the harness measures the bump against main (docs/harness.md). Offline reload with the server closed: the Words tab renders all 113 tiles, and the おかあさん card renders 5 squares: `shots/final-light-zukan-offline.png`. Smoke offline check PASS |
| R1 | pass | All 11 criteria met, see above |
| R2 | pass | `scripts/verify.sh --smoke` ends `verify: ok` |
| R3 | pass | No kana course file changed. src/courses/index.js splits kana into its Learn tab (with all its kinds, services and settings) and a tab-only Characters entry. Smoke passes with `scripts/` unmodified (lesson, review, drill, trace, match, chart, settings, offline, in light and dark) |
| R4 | pass | See AC9. Words appear only as pictures and kana. The English is the nav label and aria-labels. There are no word settings in this feature (004) |
| R5 | pass | The study kana on cards are in practice squares with `gridSvg` guides (AC8). Chip and まる・ばつ labels are plain kana, like kana-track chips (src/courses/kana/nodes.js:52). The added CSS and JS contain no hex, rgb or hsl literals (a grep of `+` lines in the src diff returned nothing); colours use `--ink`, `--surface`, `--paper`, `--muted`, `--line`, `--grid`, `--on-ink`, `--ok`, `--gold`, `--gold-bg`, which have dark values (styles.css:43-44). Readable in dark: `shots/dark-zukan.png`, `shots/dark-zukan-card-scene.png`, `shots/dark-zukan-card-drawing.png` |
| R6 | pass | Content files are in src/content/; picture kinds, the word kind and screens are in src/courses/words/. `src/core/` is unchanged |
| R7 | pass | The Words nav button has `aria-label="Words"`, and play has `Play sound`. Met tiles and chips are buttons with kana labels. Tab reaches a met tile, which shows a 3px solid outline (`shots/final-light-zukan-keyfocus.png`). Enter opens its card, Tab moves to the chip, and Escape closes. Reduced motion: `.pic-seq .pic-step` `animation-name` is `pic-step` in light and `none` in dark (reduce) |

Findings

None.
