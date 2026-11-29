---
name: build
description: Run the generator-evaluator loop over the steps of a feature's plan.md, with fresh subagents. Use after planning, or to resume a half-built feature.
argument-hint: "[NNN]"
---

# Build: the generator-evaluator loop

Feature: $ARGUMENTS (default: the highest-numbered folder in specs/ with a plan.md and unchecked steps)

You coordinate. You do not write feature code or grade it yourself. State lives in the files, so this skill can resume at any point: find the first step in plan.md not marked `[x]`.

For each unchecked step N, in order (never two at once):

1. Note `base=$(git rev-parse HEAD)`.
2. Start a fresh `generator` subagent. Give it only: the feature folder, the step number, and, on a fix round, "fix the findings for step N, round R, in eval.md".
3. Start a fresh `evaluator` subagent. Give it only: the feature folder, the step number, the round, and the range `base..HEAD` (keep the same base across fix rounds). Do not pass on anything the generator said.
4. Read the verdict at the top of the evaluator's entry in eval.md.
   - **pass**: mark the step `[x]` in plan.md, commit plan.md and eval.md (`NNN step N: passed`), go on.
   - **fail**: commit eval.md, then start round R+1 with a new generator.
5. After 3 failed rounds on one step, stop and ask the user. Include the evaluator's findings and your view of why it keeps failing.

When every step is checked, invoke the `ship-feature` skill.

Notes
- Count rounds from eval.md, not from memory.
- If a subagent cannot be started, say so and stop. Do not grade your own work instead.
- If the spec turns out to be wrong, stop and ask. Do not quietly change acceptance criteria.
