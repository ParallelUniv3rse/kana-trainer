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
