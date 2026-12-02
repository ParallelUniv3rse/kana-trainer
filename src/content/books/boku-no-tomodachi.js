// Group 1 book (people): the family at home, then friends and teacher at school.
export default {
  id: 'boku-no-tomodachi',
  title: 'ぼく の ともだち',
  pages: [
    { scene: { scene: ['🧒', '🌅', '🏠'] }, text: 'おはよう！' },
    { scene: { scene: [['👩', { hi: true }], '🧒', '🏠'] }, text: 'おかあさん。 おはよう！' },
    { scene: { scene: [['👨', { hi: true }], '🧒', '🏠'] }, text: 'おとうさん。 おはよう！' },
    { scene: { scene: [['👧', { hi: true }], ['👦', { hi: true }], '🧒'] }, text: 'おねえちゃん。 おにいちゃん。 おはよう！' },
    { scene: { scene: ['👵', '👴', '👋', '🧒'] }, text: 'おばあちゃん。 おじいちゃん。 バイバイ！' },
    { scene: { scene: [['🧑‍🏫', { hi: true }], '🧒', '🏫'] }, text: 'せんせい。 おはよう！' },
    { scene: { scene: ['👦', '👧', '🧒', '⚽'] }, text: 'おとこのこ。 おんなのこ。' },
    { scene: { scene: ['🧒', '🧒', '🧒', '⚽', '🏫'] }, text: 'ぼく の ともだち！' },
  ],
};
