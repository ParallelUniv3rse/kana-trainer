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
