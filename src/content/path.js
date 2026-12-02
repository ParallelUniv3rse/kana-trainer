// Where the picture books sit on the words path. Each entry places one book in
// a group: after the lesson that introduces the word `after` (its kana), or,
// with no `after`, after the group's last lesson and before its review.
// At its place a book may have at most four words that earlier lessons have
// not taught (tests.html checks it).
import inaiinaibaa from './books/inaiinaibaa.js';
import buubuu from './books/buubuu.js';
import bokuNoTomodachi from './books/boku-no-tomodachi.js';
import karada from './books/karada.js';
import doubutsu from './books/doubutsu.js';
import mogumogu from './books/mogumogu.js';

export const BOOK_PLACES = [
  { book: inaiinaibaa, group: 'stage0', after: 'ママ' },
  { book: buubuu, group: 'stage0' },
  { book: bokuNoTomodachi, group: 'people' },
  { book: karada, group: 'body' },
  { book: doubutsu, group: 'animals' },
  { book: mogumogu, group: 'food' },
];
