import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shiftScore } from '../src/utils/layoutShift.js';

const shift = (startTime, value, hadRecentInput = false) => ({ startTime, value, hadRecentInput });
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('a page that never shifts scores zero', () => {
  assert.equal(shiftScore()([]), 0);
});

test('shifts under a second apart add up as one burst', () => {
  near(shiftScore()([shift(100, 0.02), shift(600, 0.03), shift(1500, 0.01)]), 0.06);
});

test('the score is the worst burst, not the sum of the visit', () => {
  const score = shiftScore();
  near(score([shift(100, 0.05), shift(400, 0.04)]), 0.09);
  near(score([shift(9000, 0.02)]), 0.09);
  near(score([shift(30000, 0.08), shift(30500, 0.07)]), 0.15);
});

test('a burst is cut off five seconds after it began', () => {
  const entries = [0, 900, 1800, 2700, 3600, 4500, 5400, 6300].map((at) => shift(at, 0.01));
  near(shiftScore()(entries), 0.06);
});

test('a shift that follows a press is not counted', () => {
  near(shiftScore()([shift(100, 0.02), shift(300, 0.4, true), shift(500, 0.01)]), 0.03);
});

test('the score carries across batches of entries', () => {
  const score = shiftScore();
  score([shift(100, 0.02)]);
  near(score([shift(700, 0.02)]), 0.04);
});
