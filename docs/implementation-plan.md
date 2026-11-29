# Words track: implementation plan

How to build the tab described in `docs/curriculum.md`, in seven steps that each leave the app working and shippable. The first step reshapes the existing code so that exercises, picture kinds, path nodes and whole courses are plug-ins; every later step adds plug-ins and content without editing the lesson runner.

## Where the code is now

- `src/app.js` (about 900 lines) holds routing, the three screens, the lesson runner, all seven exercise renderers and the finish screens. Exercises call module-level functions (`answer`, `mark`, `setFoot`, `next`) and read the global `session`.
- `answer()` always shows the item's kana and rōmaji in the verdict, which the words track must not do.
- `src/lesson.js` builds queues from kana units and `ITEMS` only.
- `src/srs.js` is already independent of kana: it grades any record. `src/store.js` keeps records in `items` keyed by id, so word ids like `w:いぬ` can sit next to kana ids like `h:あ` with no change.
- `sw.js` lists every served file by hand.

## Architecture

Still plain ES modules with no build step and no dependencies. The change is that the parts likely to grow become small registries: a module describes itself in one object and is added to one list.

```text
src/
  app.js                  boot: registers courses, starts the router
  core/
    dom.js                h(), esc(), icons
    router.js             tabs and sheets
    runner.js             the lesson runner (queue, hearts, progress, footer, retries, finish)
    registry.js           makeRegistry(): register, get, list
  courses/
    index.js              list of courses
    kana/                 the existing kana course, moved here unchanged in behaviour
      course.js  lesson.js  chart.js  exercises/*.js
    words/
      course.js           path, ずかん, settings for the words tab
      lesson.js           builds word lessons and reviews
      unlock.js           book unlock rule, what counts as known
      exercises/*.js      one file per exercise type
      picture.js          renders a picture spec (emoji, scene, comparison, sequence, drawing)
      book.js             the picture-book reader
      zukan.js            the ずかん screen
  content/
    words/*.js            one file per meaning group (stage 0 is one file)
    books/*.js            one file per book
    drawings.js           SVG drawings referenced by name
    path.js               the order of lessons, books and reviews on the words path
  data/kana.js            generated, unchanged
tests.html                runs unit tests and content checks in the browser
scripts/check_files.py    fails if a served file is missing from FILES in sw.js
```

### The five extension points

**Courses.** A course is an object with an id, a tab label and icon, a `path()` that lists its nodes, and a `settings` section. The kana course and the words course are two entries in `courses/index.js`. A later module (a kanji course, a counters course, a listening course) is a third entry and gets its own tab or joins an existing one.

**Path nodes.** Each node on a path has a type: `lesson`, `review`, `book`, and later anything else. A node type defines how it is drawn on the path, when it unlocks and what starting it does. A book node opens the reader; a lesson node builds a queue and hands it to the runner.

**Exercises.** Every exercise type is one file that registers itself:

```js
export default {
  type: 'listen-pick',
  render(ex, ctx) { /* draw into ctx.stage, call ctx.answer(ok) */ },
};
```

`ctx` is the only thing an exercise sees: `stage`, `answer(ok, opts)`, `mark(itemId, missed)`, `setFoot()`, `next()`, `say(text)`, `settings`, and `item(id)` to look up any item. The runner never names an exercise type, so a new type is a new file plus one line in that course's exercise list. The existing kana exercises move into `courses/kana/exercises/` in step 1 with this shape.

**Item kinds.** The runner needs to show the right verdict and speak the right thing for any item. A kind is looked up from the id prefix (`h:`, `k:` for kana, `w:` for words) and provides `speakText(item)`, `verdict(item)` and `chip(item)` for the finish screen. Kana keep their rōmaji verdict; words show their picture and kana, with rōmaji only if the setting is on. Kanji (`j:`) get their own kind in step 6.

**Picture kinds.** A word's `pic` is a spec, rendered by `picture.js` from a registry of kinds: `emoji`, `scene` (placed and sized emoji with an optional highlight), `compare` (two sides, one highlighted), `seq` (A, then B, animated), `draw` (an SVG from `drawings.js`). If emoji fall short later, adding a kind or swapping a word's spec to `draw` changes nothing else.

### Content as data

Content files are plain JS modules that export arrays, so they load with no build step and can be edited on GitHub from a phone.

```js
// content/words/animals.js
export default {
  id: 'animals', stage: 1, title: 'どうぶつ', book: 'b-animals',
  words: [
    { kana: 'いぬ', pic: '🐕', roots: ['ワンワン'] },
    { kana: 'ひと', pic: { scene: [['🧍', { hi: true }], '🐕', '🐈', '🌳'] },
      maruBatsu: [['⭕', '🧍'], ['❌', '🐕', 'いぬ']] },
  ],
};
```

A word's id is `w:` plus its kana, so roots and books refer to words by the kana you read. Book text uses spaces between words, as Japanese children's books do, so the reader finds the words on a page by splitting on spaces and matching against the word list and a small table of inflected forms (いる, いた, いない).

The path is listed in `content/path.js` as an ordered list of node ids, generated by default from the groups (lesson, lesson, book, review per group), with overrides where the order should differ. Reordering the course is editing that file.

### Checks

`tests.html` imports the modules and content and prints pass or fail for each check. It is served but not cached by the service worker. It covers:

- `srs.js` grading and intervals, and the kana lesson builders (so the refactor in step 1 can be compared with today's behaviour)
- every word has a picture, a group and a stage; every root exists
- no two words share a picture unless one is a root of the other (the rule from the curriculum)
- every `draw` name exists in `drawings.js`
- every word in a book exists, and no book has more than four words new at the point where it sits on the path
- every exercise type used by a lesson builder is registered

`scripts/check_files.py` checks `sw.js` against the served files, since forgetting a file there breaks offline use only on the phone, where it's hardest to notice.

### Progress and settings

Saved progress stays under `kana.progress.v1`, and existing progress keeps working. The store gains:

- `books`: per book, how many times it was read and when
- word settings: `romaji` (off), `peek` (off), `sayIt` (on), `quiet` (off)
- the words course's own path position next to the kana one

Word records use the same spaced repetition as kana. XP, the daily goal and the streak are shared between both tabs.

### Interface decisions

| Topic | Decision |
|---|---|
| Buttons | English in both tabs (Check, Continue, Quit), as in the kana tab today |
| Exercise prompts | Simple Japanese with an icon (どれ？, なあに？) in the Words tab |
| Settings | English |
| XP, daily goal, streak | Shared across both tabs |
| Hearts | Word lessons and reviews use hearts like kana lessons; books have none |

## Steps

Each step is one or more commits, ends with the app working, and is checked by `scripts/verify.sh --smoke` (see `docs/harness.md`).

Steps 2–7 are each shipped as one `specs/NNN` feature. The first of those features adds `tests.html`, reporting through `window.testResults` as `docs/harness.md` describes; `scripts/run_tests.mjs` already picks it up. Step 1 has not been built, and the later steps rely on its layout.

### 1. Split the app into core and plug-ins

No visible change. Move the helpers, router, runner and kana exercises out of `app.js` into the layout above, with the registries and the `ctx` contract. Add `tests.html` with the SRS and kana lesson tests (`scripts/check_files.py` already exists). Check that a kana lesson, review, drill, trace and match round still behave exactly as before.

### 2. Words data, pictures and the ずかん

- the content files for stage 0 and the first four stage 1 groups (people, body, animals, food), with the rest added in step 5
- `picture.js` with all five picture kinds; drawings start as labelled placeholders
- the Words tab with an empty path and the ずかん screen: tiles by group, "?" for words not met, a word card with picture, kana, voice, roots, branches and まる・ばつ examples
- the content checks in `tests.html`

### 3. Word lessons and exercises

- `courses/words/lesson.js`: lessons introduce 3–5 words, practise them, and mix in known ones, like kana lessons
- exercises: new word card with say it, listen and pick, これ なあに？, かるた, baby word to word, pairs, まる か ばつ か
- the word item kind and its verdicts, with no rōmaji or English by default
- word settings in Settings, including the English peek and Quiet
- lesson and review nodes on the words path

After this step the words track is usable: stage 0 and four groups as lessons.

### 4. The picture-book reader

- `book.js`: pages, tap a word to hear it and open its card, the three reading modes, picture questions at the end
- book nodes on the path, the four-new-words unlock rule, the pre-book mini lesson for those words
- rereading a book counts as review for its words
- the stage 0 books and one book per included group

This is the first build we discussed: stage 0 and four groups with books, the ずかん and the まる・ばつ cards.

### 5. The rest of stage 1

Content only: the remaining twelve groups, their books and the drawings marked in the curriculum. Also the two stage 1 exercises not yet built, しりとり and かぞえて. This step shows whether the architecture holds: it should add files under `content/` and `exercises/` and touch nothing in `core/`.

### 6. Stage 2: sentences and kanji

- exercises: sentence tiles, は・へ・を, なぞなぞ
- the repetition and riddle books for the twelve sentence frames
- kanji: a kanji item kind, the pictograph morph exercise, kanji recognition, optional tracing with the existing tracer. `build/build_data.py` learns to scan `src/content/` for kanji, add them to the font subset and generate their KanjiVG stroke data alongside `kana.js`.

### 7. Stage 3: stories

Content plus small additions: です/ます books, counters and かぞえて with counters, time words, seasonal books and folk tales.

## How to add things later

| To add | Do this |
|---|---|
| Words | Add entries to a file in `src/content/words/`, open `tests.html` |
| A book | Add a file in `src/content/books/`, list it in `content/path.js`, open `tests.html` |
| An exercise type | Add a file in `courses/<course>/exercises/`, add it to that course's exercise list, use it in the lesson builder |
| A picture kind | Add it to the registry in `picture.js` |
| A path node type | Register it in the course's node types |
| A module | Add a course in `courses/`, list it in `courses/index.js` |

Any new file under `src/` also goes into `FILES` in `sw.js`, and any change to a served file bumps `VERSION`. `scripts/verify.sh` catches both.
