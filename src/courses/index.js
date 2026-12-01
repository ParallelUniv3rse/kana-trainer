// Every course, in the order their tabs appear in the nav: Learn, Words,
// Characters (then Settings, which the router adds). The router lists each
// course's tabs in turn, so kana's Characters tab is listed as its own entry
// after the words course. That entry also carries the credits at the foot of
// Settings, so the Words settings sit between kana's settings and the credits.
import kana from './kana/course.js';
import words from './words/course.js';
import { creditsSection } from './kana/settings.js';

const [learn, ...kanaRest] = kana.tabs;

export default [
  { ...kana, tabs: [learn] },
  words,
  { id: 'kana-chart', tabs: kanaRest, settings: creditsSection },
];
