# 002: split the app into core and plug-ins

## Intent

"Make a plan of implementation in stages. Think about making the architecture of it extensible. As I learn I might want to add new exercise types, make some adjustments or add new modules."

"Rewrite the plan according to the new instructions, and then start a subsession to implement it."

This is step 1 of `docs/implementation-plan.md`: reshape the existing app so the words track can be added as plug-ins, with no visible change.

## Interview

- Q: Buttons in the Words tab: English or Japanese?
  A: English.
- Q: Exercise prompts in the Words tab (どれ？, なあに？)?
  A: "I don't know what they say so perhaps in english."
- Q: XP, daily goal and streak?
  A: Shared across both tabs.
- Q: Hearts?
  A: Word lessons and reviews have hearts; books have none.
