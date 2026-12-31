import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moonPhase } from '../src/utils/moon.js';

// Phase instants for 2024, as published in almanacs.
const NEW_MOON = new Date('2024-04-08T18:21:00Z'); // also a total solar eclipse
const FIRST_QUARTER = new Date('2024-04-15T19:13:00Z');
const FULL_MOON = new Date('2024-04-23T23:49:00Z');
const LAST_QUARTER = new Date('2024-05-01T11:27:00Z');

test('a new moon is dark', () => {
  assert.ok(moonPhase(NEW_MOON).illuminated < 0.01);
});

test('a full moon is fully lit', () => {
  assert.ok(moonPhase(FULL_MOON).illuminated > 0.99);
});

test('the quarters are half lit, filling before full and emptying after', () => {
  const first = moonPhase(FIRST_QUARTER);
  const last = moonPhase(LAST_QUARTER);
  assert.ok(Math.abs(first.illuminated - 0.5) < 0.03, `first quarter ${first.illuminated}`);
  assert.ok(Math.abs(last.illuminated - 0.5) < 0.03, `last quarter ${last.illuminated}`);
  assert.equal(first.waxing, true);
  assert.equal(last.waxing, false);
});

test('the lit fraction grows every day from new to full', () => {
  let previous = -1;
  for (let day = 1; day <= 14; day += 1) {
    const { illuminated, waxing } = moonPhase(new Date(NEW_MOON.getTime() + day * 86400000));
    assert.ok(illuminated > previous, `day ${day}`);
    assert.equal(waxing, true);
    previous = illuminated;
  }
});
