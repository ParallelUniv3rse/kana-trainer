// Stage 1, group 1: people (docs/curriculum.md). Every word has a まる・ばつ card.
export default {
  id: 'people',
  stage: 1,
  title: 'かぞく と ひと',
  words: [
    {
      kana: 'おかあさん', pic: '👩', roots: ['ママ'], en: 'mother',
      maruBatsu: [
        ['⭕', { scene: [['👩', { hi: true }], '🧒'] }],
        ['❌', '👵', 'おばあちゃん'],
        ['❌', '👨', 'おとうさん'],
      ],
    },
    {
      kana: 'おとうさん', pic: '👨', roots: ['パパ'], en: 'father',
      maruBatsu: [
        ['⭕', { scene: [['👨', { hi: true }], '🧒'] }],
        ['❌', '👴', 'おじいちゃん'],
        ['❌', '👩', 'おかあさん'],
      ],
    },
    {
      kana: 'おばあちゃん', pic: '👵', roots: ['ばあば'], en: 'grandmother',
      maruBatsu: [
        ['⭕', { scene: [['👵', { hi: true }], '🧒'] }],
        ['❌', '👩', 'おかあさん'],
        ['❌', '👴', 'おじいちゃん'],
      ],
    },
    {
      kana: 'おじいちゃん', pic: '👴', roots: ['じいじ'], en: 'grandfather',
      maruBatsu: [
        ['⭕', { scene: [['👴', { hi: true }], '🧒'] }],
        ['❌', '👨', 'おとうさん'],
        ['❌', '👵', 'おばあちゃん'],
      ],
    },
    {
      kana: 'おねえちゃん', pic: { scene: ['👨', '👩', ['👧', { hi: true }], '👶'] }, roots: [], en: 'sister',
      maruBatsu: [
        ['⭕', { scene: [['👧', { hi: true }], '👶'] }],
        ['❌', '👩', 'おかあさん'],
        ['❌', { scene: [['👦', { hi: true }], '👶'] }, 'おにいちゃん'],
      ],
    },
    {
      kana: 'おにいちゃん', pic: { scene: ['👨', '👩', ['👦', { hi: true }], '👶'] }, roots: [], en: 'brother',
      maruBatsu: [
        ['⭕', { scene: [['👦', { hi: true }], '👶'] }],
        ['❌', '👨', 'おとうさん'],
        ['❌', { scene: ['🧒', '🧒', '⚽'] }, 'ともだち'],
      ],
    },
    {
      kana: 'わたし', pic: { draw: 'me-girl' }, roots: [], en: 'me',
      maruBatsu: [
        ['⭕', { draw: 'me-girl' }],
        ['❌', { draw: 'me-boy' }, 'ぼく'],
        ['❌', '👉', 'あっち'],
      ],
    },
    {
      kana: 'ぼく', pic: { draw: 'me-boy' }, roots: [], en: 'I',
      maruBatsu: [
        ['⭕', { draw: 'me-boy' }],
        ['❌', { draw: 'me-girl' }, 'わたし'],
        ['❌', '👉', 'あっち'],
      ],
    },
    {
      kana: 'ともだち', pic: { scene: ['🧒', '🧒', '⚽', '🏫'] }, roots: [], en: 'friend',
      maruBatsu: [
        ['⭕', { scene: ['🧒', '🧒', '⚽'] }],
        ['❌', { scene: ['👩', '👶'] }, 'おかあさん'],
        ['❌', { scene: ['👦', '👶', '🏠'] }, 'おにいちゃん'],
      ],
    },
    {
      kana: 'せんせい', pic: { scene: ['🧑‍🏫', '🧒', '🧒', '🧒'] }, roots: [], en: 'teacher',
      maruBatsu: [
        ['⭕', { scene: [['🧑‍🏫', { hi: true }], '🧒', '🧒'] }],
        ['❌', { scene: ['👩', '🧒', '🏠'] }, 'おかあさん'],
        ['❌', { scene: ['🧒', '🧒', '⚽'] }, 'ともだち'],
      ],
    },
    {
      kana: 'ひと', pic: { scene: [['🧍', { hi: true }], '🐕', '🐈', '🌳'] }, roots: [], en: 'person',
      maruBatsu: [
        ['⭕', { scene: ['👨', '👩', '🧒'] }],
        ['❌', '🐕', 'いぬ'],
        ['❌', '🐈', 'ねこ'],
      ],
    },
    {
      kana: 'おとこのこ', pic: { compare: ['👦', '👧'], hi: 0 }, roots: [], en: 'boy',
      maruBatsu: [
        ['⭕', '👦'],
        ['❌', '👧', 'おんなのこ'],
        ['❌', '👨', 'おとうさん'],
      ],
    },
    {
      kana: 'おんなのこ', pic: { compare: ['👦', '👧'], hi: 1 }, roots: [], en: 'girl',
      maruBatsu: [
        ['⭕', '👧'],
        ['❌', '👦', 'おとこのこ'],
        ['❌', '👩', 'おかあさん'],
      ],
    },
  ],
};
