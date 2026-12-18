import test from 'node:test';
import assert from 'node:assert/strict';
import { percentage, targetScore, gpa, aggregate, infusion } from '../src/utils/calculators.js';

test('marks reject missing, impossible and zero denominators', () => {
  assert.equal(percentage(72, 90), 80);
  assert.equal(percentage(0, 90), 0);
  for (const [a, b] of [['', 90], [12, 0], [91, 90], [-1, 90], ['Infinity', 90]]) assert.throws(() => percentage(a, b));
});
test('target marks distinguish feasible, already achieved and impossible', () => {
  assert.equal(targetScore(28, 40, 60, 70).needed, 42);
  assert.equal(targetScore(10, 40, 60, 90).possible, false);
  assert.equal(targetScore(40, 40, 60, 30).needed, 0);
  assert.throws(() => targetScore(41, 40, 60, 70));
});
test('GPA is credit weighted and accepts fractional credits', () => {
  assert.equal(gpa([{ credits: 3, points: 4 }, { credits: 1, points: 2 }]).value, 3.5);
  assert.equal(gpa([{ credits: 1.5, points: 3 }]).credits, 1.5);
  assert.throws(() => gpa([{ credits: 0, points: 3 }]));
  assert.throws(() => gpa([{ credits: 3, points: 5 }]));
});
test('aggregate requires explicit weights summing to 100', () => {
  assert.equal(aggregate([{ obtained: 90, total: 100, weight: 50 }, { obtained: 80, total: 100, weight: 50 }]).value, 85);
  assert.throws(() => aggregate([{ obtained: 90, total: 100, weight: 10 }]));
});
test('infusion unit conversion and whole-drop rounding', () => {
  assert.deepEqual(infusion(500, 4, 'hours', 20), infusion(500, 240, 'minutes', 20));
  assert.equal(infusion(500, 4, 'hours', 20).hourly, 125);
  assert.equal(infusion(500, 4, 'hours', 20).roundedDrip, 42);
  assert.throws(() => infusion(500, 0, 'hours', 20));
  assert.throws(() => infusion('', 4, 'hours', 20));
});
