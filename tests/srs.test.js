// SRS grading and intervals (src/srs.js).
import { test, eq, ok } from './harness.js';
import { INTERVALS, MAX_BOX, newRecord, grade, isLearned, isDue, strength } from '../src/srs.js';

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
const NOW = 1_700_000_000_000;

test('srs intervals', () => {
  eq(INTERVALS, [0, 10 * MIN, 60 * MIN, 8 * 60 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY], 'INTERVALS');
  eq(MAX_BOX, 9, 'MAX_BOX');
  for (let i = 1; i < INTERVALS.length; i++) ok(INTERVALS[i] > INTERVALS[i - 1], `interval ${i} grows`);
});

test('srs grade: a correct first answer learns the item', () => {
  const r = grade(newRecord(), true, NOW);
  eq(r, { box: 1, due: NOW + 10 * MIN, lapses: 0, reviews: 1, last: NOW }, 'record');
  ok(isLearned(r), 'learned');
  ok(!isDue(r, NOW), 'not due yet');
  ok(isDue(r, NOW + 10 * MIN), 'due after its interval');
});

test('srs grade: correct answers climb one box each, up to the top box', () => {
  let r = newRecord();
  let t = NOW;
  for (let box = 1; box <= MAX_BOX + 2; box++) {
    r = grade(r, true, t);
    eq(r.box, Math.min(box, MAX_BOX), `box after ${box} correct`);
    eq(r.due, t + INTERVALS[r.box], 'due');
    t = r.due;
  }
  eq(strength(r), 1, 'strength at the top');
});

test('srs grade: a miss drops two boxes, not below 1, and counts a lapse', () => {
  const r = grade({ box: 5, due: NOW, lapses: 0, reviews: 4, last: 0 }, false, NOW);
  eq([r.box, r.lapses, r.reviews, r.due], [3, 1, 5, NOW + INTERVALS[3]], 'box, lapses, reviews, due');
  const low = grade({ box: 2, due: NOW, lapses: 1, reviews: 2, last: 0 }, false, NOW);
  eq(low.box, 1, 'box from 2');
  eq(grade(newRecord(), false, NOW).box, 1, 'box from 0');
});

test('srs grade: reviewing early from box 2 or more does not climb', () => {
  const r = grade({ box: 4, due: NOW + DAY, lapses: 0, reviews: 3, last: 0 }, true, NOW);
  eq(r.box, 4, 'box');
  eq(r.due, NOW + INTERVALS[4], 'due');
  const one = grade({ box: 1, due: NOW + DAY, lapses: 0, reviews: 1, last: 0 }, true, NOW);
  eq(one.box, 2, 'box 1 still climbs early');
});

test('srs strength and learned', () => {
  eq(strength(undefined), 0, 'no record');
  eq(strength(newRecord()), 0, 'box 0');
  eq(strength({ box: 3 }), 3 / 9, 'box 3');
  ok(!isLearned(undefined) && !isLearned(newRecord()) && isLearned({ box: 1 }), 'isLearned');
});
