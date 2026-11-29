# Words track: curriculum

The plan for a new tab that teaches Japanese words and sentences the way Japanese children meet them: sound words and daily routines first, then the names of things, then repeated sentence frames, then stories. Picture books are the core; drills exist to prepare for and follow up on each book. This document is the reference for building the tab and for writing its content.

## Decisions

| Topic | Decision |
|---|---|
| Core activity | Picture books. Lessons and spaced repetition sit between books and practise the words a book uses. |
| Meanings | Pictures only. A hidden "peek" setting, off by default, can show a one-word English gloss. |
| Pictures | Emoji, alone or arranged into scenes and comparisons. Where no emoji fits, a simple SVG drawing, marked *(drawing)* in the lists below. No two unrelated words share a picture (see Pictures). |
| Explainers | まる・ばつ cards: ⭕ examples and ❌ non-examples, built only from words already known. No English. |
| Rōmaji | Hidden by default, as in the kana track. |
| Kana | Not gated. Words start from day one with kana always shown under the picture; reading grows alongside the kana track. |
| Register | Casual speech (〜だよ, 〜た) in stages 0–2, as in real picture books. です/ます from stage 3. |
| Kanji | Grade-1 kanji, taught for reading first (the course of study says "read, and gradually write"). Tracing is optional. |
| Speaking | A "say it" step: hear the word, say it, hear it again. No grading. A Quiet setting turns it into "mouth it" or skips it. |
| Pitch accent | Left out for now. |

## Why it is built this way

**Toddlers start with sound, routines and people, not only names of things.** The largest Japanese early-vocabulary study (1,451 children, 2,688 words) gives the first 30 words as: いないいないばあ, まんま, ワンワン, ママ, はい, あっ, パパ, バイバイ, あーあ, (Anpanman), ねんね, ブーブー, ニャンニャン, いや, あーん, ワンワン (the character), ないない, ばあば, くっく, どうぞ, パン, だっこ, しー, ありがとう, ちゅ, うん, じいじ, おちゃ, あっち, ふーふー. The first appears around 14 months and the thirtieth around 21 months. Only about a third are names of things; the rest are social words, exclamations and baby words for routines.

**Baby words lead to adult words.** How often mothers used baby-form words at 14 months predicted how many adult words the child knew at 33 months. So ワンワン is taught first and いぬ grows from it, and the app records that link.

**Japanese picture books follow the child's age.** Sound and peekaboo books (0–1), "things" books with one object per page (1–2), repetition books where one word changes in a fixed sentence (2–3), then stories, including folk tales and cumulative tales (3–4 and up). The four stages copy that order.

**Kindergarten aims at enjoying words, not drilling letters.** The 2017 kindergarten guidelines ask that children meet "the sound and rhythm of words" through picture books and word games, and that interest in letters comes from using them to communicate.

**Grades 1–2 group words by meaning.** The 2017 course of study for grades 1–2 says to "increase the number of words for familiar things, and notice that words form groups by meaning". The stage 1 groups below are those groups, and the ずかん view shows them. The same grades cover は・へ・を, katakana words, the difference between polite and plain speech, folk tales read aloud, traditional word games (しりとり, かるた, riddles, counting songs), acting stories out, and reading picture encyclopedias.

**Pictures work for concrete words and poorly for abstract ones.** Studies of vocabulary glosses find picture-only glosses weak for recalling meaning. So concrete words get a picture, verbs and adjectives get two-part scenes (🍙 then 😋 for たべる), and abstract words (also, again, because) get no picture and are learned from the books they appear in.

**Saying a word aloud helps memory.** The production effect: words read aloud are remembered better than words read silently, and mouthing helps somewhat less.

**There is an external target.** Level 0 Japanese graded readers use about 350 words, mostly です/ます, with controlled kanji. Finishing stage 3 should make those readable. Graded readers also give a rule for difficulty: five or more unknown words on a page is too hard.

## Pictures

Every picture points to one word. Two words share a picture only when one grows from the other (ワンワン and いぬ, テクテク and あるく), and then they are shown side by side, because the link is what's being taught. The build checks this rule so new words can't bring a clash back.

| Kind | Used for | Example |
|---|---|---|
| Object | concrete things | りんご: 🍎 |
| Scene | roles, relationships, greetings, positions | ともだち: 🧒 🧒 ⚽ in front of 🏫 |
| Comparison | describing words, shown as a pair with one side highlighted | たかい: 🏢 next to 🏠, the tall one highlighted |
| Cause and result | feelings and some verbs | うれしい: 🎁 then 😆 |
| Drawing | anything no emoji can show | あたま |

### まる・ばつ cards

Some words can't be pinned down by one picture, because a picture shows people or things but not how they relate. For these, the word card has a まる・ばつ explainer, using the ⭕ and ❌ that Japanese children see on every test and quiz show. It shows examples and non-examples, using only pictures and words already known:

| ともだち | |
|---|---|
| ⭕ | 🧒 🧒 ⚽ two children playing at school |
| ❌ | 👩 👶 (that's おかあさん) |
| ❌ | 👦 👶 at home (that's おにいちゃん) |

Words with a まる・ばつ card in stages 0–1: ともだち, せんせい, おにいちゃん, おねえちゃん, おとこのこ, おんなのこ, ひと, わたし, ぼく, ありがとう, ごめんなさい, これ, それ, あれ, ここ, そこ, あそこ, and every describing-word pair. Relationship words are also introduced in a book whose story makes the relationship clear (ぼく の ともだち, in the people group). The English peek remains the last fallback.

## Stages

| Stage | Modelled on | Words | Grammar | Books |
|---|---|---|---|---|
| 0. First words | ages 1–2 | about 45: sound words, baby words, people, social words | none, single words | sound and peekaboo books |
| 1. My world | ages 2–4, kindergarten | about 240 in 16 meaning groups | none taught; books use fixed phrases like これ なあに？ | one "things" book per group |
| 2. First sentences | kindergarten to grade 1, term 1 | about 60 new | が・は・を・へ・に・の・も・と, いる/ある, adjective + noun, 〜て requests, plain past 〜た | repetition books, riddle books |
| 3. Little stories | grades 1–2 | to 350+ | です/ます, counters, time words | folk tales and seasonal stories |

## Stage 0: first words

The list follows the first-30 study, minus character names, plus the sound words for animals and vehicles that the Japanese toddler checklist adds. "Grows into" is the stage 1 word that links back to it.

### Sounds

| Word | Picture | Grows into |
|---|---|---|
| いないいないばあ | 🙈 then 😄 | いない, いる (stage 2) |
| ワンワン | 🐶 | いぬ |
| ニャンニャン | 🐱 | ねこ |
| モーモー | 🐮 | うし |
| ピヨピヨ | 🐤 | ひよこ, とり |
| チューチュー | 🐭 | ねずみ |
| パオーン | 🐘 | ぞう |
| ブーブー | 🚗 | くるま |
| ガタンゴトン | 🚃 | でんしゃ |
| ブーン | ✈️ | ひこうき |
| ピーポー | 🚑 | きゅうきゅうしゃ |

### People

| Word | Picture | Grows into |
|---|---|---|
| ママ | 👩 | おかあさん |
| パパ | 👨 | おとうさん |
| ばあば | 👵 | おばあちゃん |
| じいじ | 👴 | おじいちゃん |
| あかちゃん | 👶 | |

### Routines (baby words)

| Word | Picture | Grows into |
|---|---|---|
| まんま | 🍚 | ごはん, たべる |
| ねんね | 😴 | ねる |
| だっこ | 🤱 | |
| くっく | 👟 | くつ |
| おてて | ✋ | て |
| あんよ | 🦶 | あし |
| ないない | 🧸 into 📦 | ない (stage 2) |
| あーん | 😮 🥄 | |
| ふーふー | 🌬️ 🍜 | あつい |
| おふろ | 🛁 | |
| パン | 🍞 | |
| おちゃ | 🍵 | |

### Social words and exclamations

| Word | Picture | Grows into |
|---|---|---|
| はい | 🙋 | |
| うん | 🙂 nodding *(drawing)* | |
| いや | 🙅 | |
| どうぞ | 🤲 🍪 | |
| ありがとう | 🎁 handed over, then 🙇 | |
| バイバイ | 👋 | さようなら |
| おはよう | 👩 👋 🧒 at 🌅 | |
| おやすみ | 🌙 😴 | |
| いただきます | 🙏 🍚 | |
| ごちそうさま | 🙏 🍽️ | |
| おいしい | 😋 | |
| いたい | 🤕 | |
| あっ | ❗ | |
| あーあ | 😩 | |
| あっち | 👉 | あそこ |
| こっち | 👈 | ここ |

## Stage 1: my world

Sixteen meaning groups, each with its own "things" book. "Grows from" names the stage 0 word it links back to, where there is one. Words in katakana are the ones Japanese writes in katakana.

### 1. People (かぞく と ひと)

Most of this group is scenes, and every word in it has a まる・ばつ card. The group's book is ぼく の ともだち: a boy introduces his family at home, then his friends and teacher at school.

| Word | Picture | Grows from |
|---|---|---|
| おかあさん | 👩 | ママ |
| おとうさん | 👨 | パパ |
| おばあちゃん | 👵 | ばあば |
| おじいちゃん | 👴 | じいじ |
| おねえちゃん | 👨 👩 👧 👶 family, 👧 highlighted | |
| おにいちゃん | 👨 👩 👦 👶 family, 👦 highlighted | |
| わたし | 👧 pointing at herself *(drawing)* | |
| ぼく | 👦 pointing at himself *(drawing)* | |
| ともだち | 🧒 🧒 ⚽ in front of 🏫 | |
| せんせい | 🧑‍🏫 in front of 🧒 🧒 🧒 | |
| ひと | 🧍 among 🐕 🐈 🌳, 🧍 highlighted | |
| おとこのこ | 👦 next to 👧, 👦 highlighted | |
| おんなのこ | 👦 next to 👧, 👧 highlighted | |

### 2. Body (からだ)

| Word | Picture | Grows from |
|---|---|---|
| かお | 🙂 | |
| あたま | *(drawing)* | |
| め | 👁️ | |
| みみ | 👂 | |
| はな | 👃 | |
| くち | 👄 | |
| は | 🦷 | |
| て | ✋ | おてて |
| ゆび | ☝️ | |
| あし | 🦶 | あんよ |
| おなか | *(drawing)* | |
| かみ | 💇 | |

### 3. Animals (どうぶつ)

| Word | Picture | Grows from |
|---|---|---|
| いぬ | 🐕 | ワンワン |
| ねこ | 🐈 | ニャンニャン |
| うし | 🐄 | モーモー |
| とり | 🐦 | ピヨピヨ |
| ひよこ | 🐤 | ピヨピヨ |
| ねずみ | 🐭 | チューチュー |
| ぞう | 🐘 | パオーン |
| ぶた | 🐖 | |
| うま | 🐴 | |
| さる | 🐒 | |
| くま | 🐻 | |
| うさぎ | 🐰 | |
| かえる | 🐸 | |
| さかな | 🐟 | |
| かめ | 🐢 | |
| へび | 🐍 | |
| ライオン | 🦁 | |
| パンダ | 🐼 | |
| きりん | 🦒 | |
| むし | 🐛 | |
| ちょうちょ | 🦋 | |
| あり | 🐜 | |

### 4. Food and drink (たべもの と のみもの)

| Word | Picture | Grows from |
|---|---|---|
| ごはん | 🍚 | まんま |
| パン | 🍞 | (stage 0) |
| おにぎり | 🍙 | |
| たまご | 🥚 | |
| にく | 🍖 | |
| ラーメン | 🍜 | |
| みず | 🚰 | |
| おちゃ | 🍵 | (stage 0) |
| ぎゅうにゅう | 🥛 | |
| ジュース | 🧃 | |
| りんご | 🍎 | |
| バナナ | 🍌 | |
| みかん | 🍊 | |
| いちご | 🍓 | |
| ぶどう | 🍇 | |
| もも | 🍑 | |
| すいか | 🍉 | |
| トマト | 🍅 | |
| にんじん | 🥕 | |
| ケーキ | 🍰 | |
| アイス | 🍦 | |
| おかし | 🍬 | |

### 5. Things at home (いえ の もの)

| Word | Picture | Grows from |
|---|---|---|
| いえ | 🏠 | |
| ドア | 🚪 | |
| まど | 🪟 | |
| いす | 🪑 | |
| ベッド | 🛏️ | ねんね |
| おふろ | 🛁 | (stage 0) |
| トイレ | 🚽 | |
| テレビ | 📺 | |
| でんわ | 📞 | |
| ほん | 📖 | |
| えほん | 📚 | |
| かぎ | 🔑 | |
| かさ | ☂️ | |
| はさみ | ✂️ | |
| えんぴつ | ✏️ | |
| かばん | 🎒 | |
| おもちゃ | 🧸 | |
| ボール | ⚽ | |
| スプーン | 🥄 | |
| はし | 🥢 | |
| おさら | 🍽️ | |
| コップ | 🥤 | |
| とけい | ⏰ | |

### 6. Clothes (ふく)

| Word | Picture | Grows from |
|---|---|---|
| ふく | 👕 | |
| くつ | 👟 | くっく |
| くつした | 🧦 | くつ |
| ズボン | 👖 | |
| ワンピース | 👗 | |
| ぼうし | 🧢 | |
| てぶくろ | 🧤 | て |
| めがね | 👓 | め |

### 7. Vehicles (のりもの)

| Word | Picture | Grows from |
|---|---|---|
| くるま | 🚗 | ブーブー |
| でんしゃ | 🚃 | ガタンゴトン |
| ひこうき | ✈️ | ブーン |
| きゅうきゅうしゃ | 🚑 | ピーポー |
| バス | 🚌 | |
| タクシー | 🚕 | |
| トラック | 🚚 | |
| しんかんせん | 🚄 | でんしゃ |
| ふね | 🚢 | |
| じてんしゃ | 🚲 | |

### 8. Outside and nature (そと と しぜん)

| Word | Picture | Grows from |
|---|---|---|
| そら | 🌤️ | |
| おひさま | ☀️ | |
| つき | 🌙 | おやすみ |
| ほし | ⭐ | |
| くも | ☁️ | |
| あめ | ☔ | |
| ゆき | ❄️ | |
| かぜ | 🌬️ | |
| やま | ⛰️ | |
| かわ | 🏞️ | |
| うみ | 🌊 | |
| き | 🌳 | |
| はな | 🌷 | |
| くさ | 🌿 | |
| いし | 🪨 | |
| ひ | 🔥 | |
| みち | 🛣️ | |

はな (nose) and はな (flower) are both taught; the picture tells them apart.

### 9. Sounds of the world (おと と ようす)

Sound and mimetic words, which Japanese mothers use far more with children than with adults, especially for actions. Each links forward to the verb or adjective it describes.

| Word | Picture | Grows into |
|---|---|---|
| モグモグ | 😋 🍙 | たべる |
| ゴクゴク | 🥛 emptying, animated | のむ |
| テクテク | 🚶 | あるく |
| ピョン | 🐸 jumping | とぶ |
| ゴシゴシ | 🧼 | あらう |
| ザーザー | 🌧️ | あめ |
| ゴロゴロ | ⛈️ | |
| ピカピカ | ✨ | きれい |
| キラキラ | 🌟 | ほし |
| ニコニコ | 😊 | わらう |
| エーンエーン | 😭 | なく |
| パチパチ | 👏 | |
| トントン | 🚪 knocking *(drawing)* | |
| ドキドキ | 💓 | |

### 10. Colours (いろ)

| Word | Picture |
|---|---|
| あか | 🔴 |
| あお | 🔵 |
| きいろ | 🟡 |
| みどり | 🟢 |
| しろ | ⚪ |
| くろ | ⚫ |
| ちゃいろ | 🟤 |
| オレンジ | 🟠 |
| ピンク | pink circle *(drawing)* |

### 11. Numbers (かず)

いち, に, さん, よん, ご, ろく, なな, はち, きゅう, じゅう. Pictures are rows of the same emoji (🍎, 🍎🍎, 🍎🍎🍎…), so counting is the exercise. ひとつ, ふたつ… and counters come in stage 3.

### 12. Where (どこ)

| Word | Picture | Grows from |
|---|---|---|
| これ | 👇 near | |
| それ | 👉 middle *(drawing)* | |
| あれ | 👉 far *(drawing)* | |
| ここ | 📍 | こっち |
| そこ | *(drawing)* | |
| あそこ | *(drawing)* | あっち |
| うえ | 🐱 on 📦 | |
| した | 🐱 under 🪑 | |
| なか | 🐱 in 📦 | |
| そと | 🐱 outside 🏠 | |
| まえ | *(drawing)* | |
| うしろ | *(drawing)* | |

Most of this group needs scenes: one animal moved around one object. *(drawing)* marks scenes that need a drawn arrow or layout beyond emoji placement.

### 13. Actions (うごき)

| Word | Picture | Grows from |
|---|---|---|
| たべる | 🍙 then 😋 | まんま, モグモグ |
| のむ | 🥛 then 😌 | ゴクゴク |
| ねる | 🛏️ 😴 | ねんね |
| おきる | 😴 then 🌅 🙆 | おはよう |
| あるく | 🚶 | テクテク |
| はしる | 🏃 | |
| とぶ | 🐸 jumping, 🐦 flying | ピョン |
| あそぶ | 🤸 | |
| みる | 👀 | |
| きく | 👂 🎵 | |
| いう | 🗣️ | |
| うたう | 🎤 | |
| なく | 😭 | エーンエーン |
| わらう | 😄 | ニコニコ |
| すわる | 🧍 then 🪑 🧑 sitting down *(drawing)* | |
| たつ | 🪑 🧑 then 🧍 standing up *(drawing)* | |
| あらう | 🧼 🙌 | ゴシゴシ |
| かく | ✏️ 📝 | |
| よむ | 📖 👀 | |
| いく | 🚶 ➡️ 🏠 | バイバイ |
| くる | 🏠 ⬅️ 🚶 | |
| あける | 🚪 opening *(drawing)* | |
| しめる | 🚪 closing *(drawing)* | |
| つくる | 🍳 | |

### 14. Describing words (ようす)

Taught in pairs where a pair exists; the contrast does the work a picture can't do alone. Each pair is one comparison picture, with the word's side highlighted, so an adjective never borrows the picture of an animal or vehicle that is a word in its own right.

| Word | Picture | Pair |
|---|---|---|
| おおきい | 🐘 next to 🐭, 🐘 highlighted | ちいさい |
| ちいさい | 🐘 next to 🐭, 🐭 highlighted | おおきい |
| ながい | long and short ribbon, long highlighted *(drawing)* | みじかい |
| みじかい | long and short ribbon, short highlighted *(drawing)* | ながい |
| たかい | 🏢 next to 🏠, 🏢 highlighted | ひくい |
| ひくい | 🏢 next to 🏠, 🏠 highlighted | たかい |
| はやい | 🐌 and 🚄 racing, 🚄 highlighted | おそい |
| おそい | 🐌 and 🚄 racing, 🐌 highlighted | はやい |
| あつい | 🔥 🥵 | つめたい, さむい |
| つめたい | 🧊 | あつい |
| さむい | 🥶 | あつい |
| あまい | 🍯 🍬 🍰 together | からい |
| からい | 🌶️ then 🔥 👄 | あまい |
| おいしい | 😋 | (stage 0) |
| きれい | ✨ 🌷 | |
| かわいい | 🐰 🥰 | |
| こわい | 👻 | |
| いたい | 🤕 | (stage 0) |

### 15. Feelings (きもち)

| Word | Picture |
|---|---|
| うれしい | 🎁 then 😆 |
| たのしい | 🎈 😄 |
| かなしい | 😢 |
| おこる | 😠 |
| ねむい | 🥱 |
| すき | 😍 |
| きらい | 😖 |

### 16. Greetings and times (あいさつ と じかん)

| Word | Picture | Grows from |
|---|---|---|
| こんにちは | 🧑 👋 🧒 in daylight | |
| こんばんは | 🧑 👋 🧒 under 🌙 | |
| さようなら | 👋 | バイバイ |
| ごめんなさい | 🍵 spilled, then 🙇 | |
| いってきます | 🚪 🚶 ➡️ | |
| いってらっしゃい | 👋 at 🚪 | |
| ただいま | 🚶 ⬅️ 🏠 | |
| おかえり | 🤗 | |
| おめでとう | 🎉 | |
| あさ | 🌅 | おはよう |
| ひる | 🏙️ | |
| よる | 🌃 | おやすみ |
| はる | 🌸 | |
| なつ | 🌻 | |
| あき | 🍁 | |
| ふゆ | ⛄ | |

Question words (なに, だれ, どこ) are not taught as cards. They arrive through the books, starting with これ なあに？ in every "things" book.

## Stage 2: first sentences

Grammar comes from repetition books: the same frame on every page with one word swapped. Each frame gets a short explanation in Japanese only, as a picture-and-example card, never as a rule in English.

| Order | Frame | Example | Book type |
|---|---|---|---|
| 1 | 〇〇 だ / 〇〇 だよ | りんご だよ。 | things book, extended |
| 2 | 〇〇 が いる / ある | ねこ が いる。 | peekaboo: いない いない…いた！ |
| 3 | 〇〇 も | いぬ も いる。 | cumulative pages |
| 4 | 〇〇 の 〇〇 | ママ の くつ。 | whose is it? |
| 5 | adjective + noun | おおきい いぬ。 | contrast pairs |
| 6 | 〇〇 は 〇〇 | ぞう は おおきい。 | riddle book |
| 7 | 〇〇 と 〇〇 | いぬ と ねこ。 | |
| 8 | 〇〇 を verb | りんご を たべる。 | what does it eat? |
| 9 | 〇〇 に / へ いく | うみ へ いく。 | going places |
| 10 | 〜ない | いない, たべない | |
| 11 | 〜て (request), ちょうだい | みて！ ちょうだい！ | |
| 12 | 〜た (plain past) | たべた。いた！ | prepares for stage 3 |

Other stage 2 units:

- **は・へ・を spelling.** A grade-1 topic: they are read "wa, e, o" but written with the old kana. Drill: pick the right kana in a known sentence.
- **Katakana words.** Notice that katakana is used for sound words and for foreign words, using words already known (バナナ, ワンワン, パン).
- **Long vowels and small っ in writing**, using known words (おかあさん, ねっこ), cross-linked to the kana track's combined-sound units.
- **First kanji, about 33**, each grown from a stage 1 word so the kanji attaches to something known:

| Batch | Kanji | Grows from |
|---|---|---|
| Numbers | 一 二 三 四 五 六 七 八 九 十 | numbers group |
| Nature | 山 川 木 日 月 火 水 雨 花 | やま, かわ, き, おひさま, つき, ひ, みず, あめ, はな |
| Body and people | 人 口 目 耳 手 足 | ひと, くち, め, みみ, て, あし |
| Size and place | 大 小 上 下 中 | おおきい, ちいさい, うえ, した, なか |
| Animals | 犬 | いぬ |
| Earth and gold | 土 金 | for the days of the week in stage 3 |

Pictographs (山, 川, 木, 日, 月, 目, 口, 人) are introduced with a morph animation from the emoji to the character (⛰️ into 山).

## Stage 3: little stories

- **です/ます.** Introduced through stories, since the course of study for grades 1–2 asks children to get used to texts written in polite style. Plain forms stay in dialogue.
- **The remaining grade-1 kanji (about 47):** 右 円 王 音 貝 学 気 休 玉 空 見 校 左 子 糸 字 車 出 女 森 正 生 青 夕 石 赤 千 先 早 草 村 男 竹 虫 町 天 田 入 年 白 百 文 本 名 立 力 林.
- **Counters,** as in grade-1 maths: 〜つ (ひとつ…とお), 〜ひき, 〜ほん, 〜まい, 〜にん.
- **Time:** きのう, きょう, あした, and the days of the week, which use 月火水木金土日 from stage 2.
- **Seasonal books** following grade 1–2 Life studies: a school tour (がっこう たんけん), growing a morning glory (あさがお), finding spring (はる みつけ), finding autumn (あき みつけ), insects.
- **Folk tales,** as in the course of study's "listen to folk tales and myths read aloud": おおきなかぶ, ももたろう, おむすびころりん, retold within known words.
- **Target:** 350+ words, enough to start Level 0 graded readers outside the app.

## Picture books

### Format

A book is 4–10 pages. A page has:

- a scene: one or more emoji placed and sized on the page (scale carries meaning: a small 👟 is a baby's shoe), or an SVG drawing where *(drawing)* is marked
- one line of text in kana, with kanji only once they are taught
- the line spoken by the device voice
- tappable words: tapping speaks the word and shows its ずかん card

Modes:

1. **Listen:** pages turn with the voice.
2. **Read along:** after each line, a pause to say it (the "say it" step; Quiet mode mouths it or skips).
3. **Read alone:** no voice until a word is tapped.
4. **After the book:** two or three picture questions about the story.

### Unlocking

A book opens when it has at most four words you don't know yet, following the graded-reader rule of five unknown words per page being too hard. Before the book, a short lesson teaches those words. After it, the book's words join spaced repetition. Every book can be reread at any time, and rereading counts as review.

### Sample 1, stage 0: いない いない ばあ

| Page | Scene | Text |
|---|---|---|
| 1 | 🙈 | いない いない… |
| 2 | 🐶 | ばあ！ ワンワン！ |
| 3 | 🙈 | いない いない… |
| 4 | 🐱 | ばあ！ ニャンニャン！ |
| 5 | 🙈 | いない いない… |
| 6 | 🐮 | ばあ！ モーモー！ |
| 7 | 🙈 | いない いない… |
| 8 | 👩 | ばあ！ ママ！ |

### Sample 2, stage 1: モグモグ

A "things" book for the food group. Each page pairs a food with its eating sound, so stage 0 sound words carry the new nouns.

| Page | Scene | Text |
|---|---|---|
| 1 | 🙏 🍽️ | いただきます！ |
| 2 | 🍎 | りんご。シャリシャリ。 |
| 3 | 🍌 | バナナ。モグモグ。 |
| 4 | 🍙 | おにぎり。パクッ。 |
| 5 | 🍜 🌬️ | ラーメン。ふーふー。ズルズル。 |
| 6 | 🍵 | おちゃ。ゴクゴク。 |
| 7 | 😋 | おいしい！ |
| 8 | 🙏 🍽️ | ごちそうさま！ |

### Sample 3, stage 2: だれ の くつ？

A repetition book for 〇〇 の 〇〇. The ending reuses ないない from stage 0.

| Page | Scene | Text |
|---|---|---|
| 1 | 👠 | あ、くつ だ。だれ の くつ かな？ |
| 2 | 👩 👠 | ママ の くつ！ |
| 3 | 👞 | あ、くつ だ。だれ の くつ かな？ |
| 4 | 👨 👞 | パパ の くつ！ |
| 5 | small 👟 | ちいさい くつ。だれ の くつ かな？ |
| 6 | 👶 small 👟 | あかちゃん の くつ！ |
| 7 | 🐕 | ワンワン の くつ は？ |
| 8 | 🐕 🤷 | ない ない！ |
| 9 | 👩 👨 👶 🐕 | みんな で いってきます！ |

### Sample 4, stage 3: おおきな かぶ (opening)

A cumulative folk tale in です/ます. Each page adds one more helper, so the pattern repeats with one new word.

| Page | Scene | Text |
|---|---|---|
| 1 | 👴 🌱 | おじいさん が かぶ を うえました。 |
| 2 | 🌱 grows into a huge turnip *(drawing)* | かぶ は おおきく なりました。とても おおきく なりました。 |
| 3 | 👴 pulling the turnip *(drawing)* | おじいさん が ひっぱります。「うんとこしょ、どっこいしょ。」 |
| 4 | the turnip stays put *(drawing)* | でも、かぶ は ぬけません。 |
| 5 | 👴 👵 | おじいさん は おばあさん を よびました。 |
| 6 | 👵 pulling 👴 pulling the turnip *(drawing)* | 「うんとこしょ、どっこいしょ。」 でも、かぶ は ぬけません。 |

It continues with a grandchild, a dog, a cat and a mouse, and ends with ぬけた！

## Exercises

| Exercise | Stage | How it works |
|---|---|---|
| New word card | all | Picture, voice, kana; then "say it". Shows the root it grows from (ワンワン next to いぬ). |
| Listen and pick | all | Hear a word, tap its picture from four. |
| かるた | all | Hear a word, tap its card from a grid of six, against a gentle timer. |
| これ なあに？ | all | Picture shown, pick the word from four (kana). |
| Say it | all | Hear, say, hear again. Self-checked; Quiet mode mouths it or skips. |
| Baby word to word | 1 | Match ワンワン to いぬ, ブーブー to くるま. |
| Pairs | 1 | Tap-to-match pictures with words, reusing the kana track's matching exercise. |
| しりとり | 1+ | A chain of pictures: pick the next one whose word starts with the last kana. Also practises reading. |
| かぞえて | 1, 3 | Count emoji and pick the number; counters in stage 3. |
| なぞなぞ | 2+ | A riddle in simple Japanese ("はな が ながい。だれ？"), pick the picture (🐘). |
| Sentence tiles | 2+ | Hear a sentence, put its word tiles in order. |
| は・へ・を | 2 | Pick the right kana in a known sentence. |
| Kanji | 2+ | Pictograph morph, then pick the kanji for a picture or word. Tracing optional, using the existing tracer. |
| まる か ばつ か | 1+ | A picture and a word: is it ⭕ or ❌? Uses the same examples as the まる・ばつ cards. |
| Story questions | 1+ | After a book: picture questions about what happened. |

## ずかん (picture encyclopedia)

The tab's second screen, and its version of the kana chart. It is a sticker book arranged by meaning groups: one page per stage 1 group, and later pages for stage 2–3 words.

- Known words appear as their emoji, shaded by how well you know them (same scale as the kana chart).
- Words not yet met show as a blank "?" tile in their place, so each group shows how full it is.
- Tapping a word shows its picture, kana, kanji once learned, voice, the word it grew from, the words that grew from it, and the books it appears in.

## Settings

| Setting | Default |
|---|---|
| Rōmaji | off |
| English peek | off |
| Say it | on |
| Quiet (mouth it instead of saying it) | off |

## Implementation notes

- Words, groups, books and links live in a new data module, alongside `src/data/kana.js`. Whether it is generated by a `build/` script or written by hand is decided at build time.
- Each word records its id, kana, picture (emoji string, scene, comparison or drawing id), group, stage, roots and, where it has one, its まる・ばつ examples.
- The data build fails if two words share a picture without one being a root of the other. Books reference word ids, so the unlock rule and the ずかん links come from the same data.
- Emoji come from the system font and need no subsetting. Stick to Unicode 13 or earlier so older phones render them. Kanji introduced in stages 2–3 must be added to the font subset text in `build/build_data.py`, and their stroke files fetched from KanjiVG.
- Spaced repetition reuses `src/srs.js`; word items get their own id prefix so they don't collide with kana ids.
- New served files go into `FILES` in `sw.js`, with a `VERSION` bump.

## Sources

- Cao et al., [Analyzing Vocabulary Commonality Index Using Large-scaled Database of Child Language Development](https://aclanthology.org/L18-1642.pdf), LREC 2018 (first-30 words table)
- Ogura, [early vocabulary composition in Japanese children](https://www.jstage.jst.go.jp/article/gengo/132/0/132_29/_article/-char/en), Gengo Kenkyū
- Ogura, Masuda and Hamabe, [vocabulary in Japanese mothers' infant-directed speech and children's language development](https://www.jstage.jst.go.jp/article/jjdp/30/3/30_153/_pdf/-char/en)
- [Japanese version of the MacArthur-Bates CDI](https://ir.lib.shimane-u.ac.jp/1033/files/4101), Shimane University
- [Mimetic words in Japanese child-directed speech](https://ken.ieice.org/ken/paper/20100528QaYd/eng/), IEICE 2010
- MEXT, [幼稚園教育要領 (2017)](https://www.mext.go.jp/content/1384661_3_2.pdf), domain 言葉
- MEXT, [小学校学習指導要領 (2017)](https://www.mext.go.jp/content/1413522_001.pdf), 国語, grades 1 and 2
- [Grade-1 kanji with readings and examples](https://ja.wikibooks.org/wiki/小学校国語/漢字/1学年), Wikibooks
- Picture books by age: [HugKum](https://hugkum.sho.jp/40795), [All About](https://allabout.co.jp/gm/gl/11154/2/)
- Grade 1–2 Life studies plans: [Ōita](https://www.pref.oita.jp/uploaded/attachment/2077430.pdf), [Yokohama](https://www.edu.city.yokohama.jp/sch/kenkyu/es-kenkyu/shiryo/2020/sidoukeikakurei/PDF/seikatsu2pdf.pdf), [MEXT](https://www.mext.go.jp/content/20250707-mxt_youji-000043289_12.pdf)
- Picture versus translation glosses: [summary](https://www.cambridge.org/core/product/803573B43C05063E08F1EB0C5F556C72), [Yoshii 2006](https://doaj.org/article/e17e31d55d314d9db0a7004e55c5b8a7)
- Production effect: [MacLeod et al. 2010](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/jep10.pdf), [review](https://journals.sagepub.com/doi/10.1177/0963721417691356)
- Japanese graded readers, Level 0: [University of Washington guide](https://guides.lib.uw.edu/research/tadoku/level0), [UBC guide](https://guides.library.ubc.ca/japanese/tadoku/readerlevel)
