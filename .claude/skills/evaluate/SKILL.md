---
name: evaluate
description: The evaluator's rubric and procedure for grading one plan step or a whole feature against spec.md. Used by the evaluator subagent after each step and before shipping.
argument-hint: "<feature folder> <step N | final> [round] [range]"
---

# Evaluate

Request: $ARGUMENTS

Grade in a fresh context. If you wrote the code under review, start an `evaluator` subagent and give it this request instead.

## Read

- spec.md, and for a step, that step's entry in plan.md
- the diff: `git diff <range> -- . ':(exclude)specs/*/progress.md'`, where the range is the one given for a step, and `$(git merge-base origin/main HEAD)..HEAD` for `final`. No commit messages
- the script output and screenshots you produce below

Read a whole file only when a finding needs it. Do not read progress.md.

## Run

1. `scripts/verify.sh --smoke --shots <temporary folder>` for `final`, and for any step that changes a screen or the lesson flow. Otherwise `scripts/verify.sh`. Scripts decide what they can: never overrule a failing script.
2. Look at the screenshots you need, in light and dark. Copy into `specs/NNN-slug/shots/` only the ones you cite as evidence.
3. If a criterion needs a screen the smoke run does not visit, capture it yourself (a short Playwright script using scripts/browser.mjs, written to a temporary folder, not the repo) and save the image in shots/.

## Rubric

Any failed item fails the whole evaluation.

| # | Item |
|---|---|
| R1 | Every acceptance criterion in scope is met, with evidence. A step is in scope only for the criteria its plan entry says it completes; `final` covers all of them |
| R2 | `scripts/verify.sh` passes (with `--smoke` where step 1 calls for it) |
| R3 | Kana-track behaviour is unchanged, unless the spec says otherwise |
| R4 | Words tab: words appear only as pictures and kana; no rōmaji or English gloss unless the matching setting is on. Prompts, buttons and settings are in English |
| R5 | Design is consistent: characters and words shown for study sit in practice squares with dashed guides (`gridSvg`; running book text is exempt), colours come from the CSS variables, dark mode works |
| R6 | Extension rule: a new exercise, picture kind or content file does not edit core/, unless the spec says it should |
| R7 | Basic accessibility: icon buttons have labels, keyboard focus works and shows, reduced motion is respected |

Mark an item `n/a` only when the diff cannot affect it, and say why.

## Evidence

Every pass needs evidence a reader can check: command output, a screenshot path, a test name, or a file and line. "Looks right" is not evidence. If you cannot get evidence, the item fails.

Examples of judging:
- "Settings shows the version": a diff that adds the row is not enough; a screenshot of Settings showing it is.
- A new colour written as `#3a4` in styles.css fails R5 even if it looks good.
- A criterion that works in light mode and is unreadable in dark mode fails.

## Write

Append to eval.md in the template's format, newest last: heading, verdict, a row for each criterion and each rubric item, then findings. A finding says what is wrong, where, and how to see it. It does not prescribe the whole fix. Only report problems that break a criterion or the rubric; no style preferences.

For `final`, also re-check every criterion from scratch, whatever earlier entries say.

Do not commit or change code. Reply with the verdict and, on a fail, the findings in brief.
