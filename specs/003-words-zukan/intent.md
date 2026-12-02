# 003: words content, pictures and the ずかん

## Intent

Step 2 of `docs/implementation-plan.md`: the words content for stage 0 and the first four stage 1 groups, the picture renderer, and the Words tab with the ずかん screen. The curriculum is `docs/curriculum.md`; its "Pictures" section sets the picture rules.

See `specs/002-core-plugins/intent.md` for the user's words and the interface answers that apply to all of 002–005.

## Interview

- Q: Meanings?
  A: Pictures only. A hidden English peek, off by default, as a last fallback.
- Q: Emoji or drawings?
  A: Emoji; switch to drawings where an emoji isn't available or is ambiguous.
- Q: Ambiguous pictures such as ともだち?
  A: Fix them with scenes, comparisons and まる・ばつ cards, as the curriculum now says.
