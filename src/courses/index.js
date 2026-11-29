// Every course, in the order their tabs appear in the nav: Learn, Words,
// Characters (then Settings, which the router adds). The router lists each
// course's tabs in turn, so kana's Characters tab is listed as its own entry
// after the words course; it has no plug-ins of its own.
import kana from './kana/course.js';
import words from './words/course.js';

const [learn, ...kanaRest] = kana.tabs;

export default [
  { ...kana, tabs: [learn] },
  words,
  { id: 'kana-chart', tabs: kanaRest },
];
