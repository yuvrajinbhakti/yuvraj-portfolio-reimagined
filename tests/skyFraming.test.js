import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearance } from '../src/utils/skyFraming.js';

const RECT = { left: 100, right: 200, top: 100, bottom: 200 };

test('a point inside a rectangle has no clearance', () => {
  assert.equal(clearance(150, 150, [RECT]), 0);
});

test('clearance is the straight-line distance to the nearest edge or corner', () => {
  assert.equal(clearance(210, 150, [RECT]), 10);
  assert.equal(clearance(203, 204, [RECT]), 5);
});

test('the nearest of several rectangles wins', () => {
  const far = { left: 500, right: 600, top: 100, bottom: 200 };
  assert.equal(clearance(480, 150, [RECT, far]), 20);
});

test('nothing below the floor counts, and a rectangle crossing it ends at it', () => {
  assert.equal(clearance(150, 150, [RECT], 100), Infinity);
  assert.equal(clearance(150, 180, [RECT], 150), 30);
});

test('with no rectangles the point is clear of everything', () => {
  assert.equal(clearance(0, 0, []), Infinity);
});
