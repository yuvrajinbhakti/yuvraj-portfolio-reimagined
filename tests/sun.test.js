import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solarPosition, sunPosition, twilightBand, nextSunrise } from '../src/utils/sun.js';

const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} is not within ${tolerance} of ${expected}`);

const CHANDIGARH = { latitude: 30.7333, longitude: 76.7794 };

test('the sun is on the celestial equator at the March 2024 equinox', () => {
  near(solarPosition(new Date('2024-03-20T03:06:00Z')).dec, 0, 0.05, 'declination');
});

test('the sun is 23.44 degrees north at the June 2024 solstice', () => {
  near(solarPosition(new Date('2024-06-20T20:51:00Z')).dec, 23.44, 0.05, 'declination');
});

test('the sun is 23.44 degrees south at the December 2024 solstice', () => {
  near(solarPosition(new Date('2024-12-21T09:21:00Z')).dec, -23.44, 0.05, 'declination');
});

test('midsummer noon in Chandigarh puts the sun 82.7 degrees up, due south', () => {
  let highest = { altitude: -90 };
  for (let minute = 0; minute < 24 * 60; minute += 1) {
    const at = sunPosition(new Date(Date.UTC(2024, 5, 21, 0, minute)), CHANDIGARH);
    if (at.altitude > highest.altitude) highest = at;
  }
  near(highest.altitude, 90 - CHANDIGARH.latitude + 23.44, 0.1, 'noon altitude');
  near(highest.azimuth, 180, 2, 'noon azimuth');
});

test('twilight bands follow the conventional altitudes', () => {
  assert.equal(twilightBand(5).name, 'day');
  assert.equal(twilightBand(-3).name, 'civil');
  assert.equal(twilightBand(-9).name, 'nautical');
  assert.equal(twilightBand(-15).name, 'astronomical');
  assert.equal(twilightBand(-20).name, 'night');
});

test('the twilight position never rises as the sun sinks', () => {
  let previous = Infinity;
  for (let altitude = 2; altitude >= -20; altitude -= 0.5) {
    const { t } = twilightBand(altitude);
    assert.ok(t <= previous, `t rose at ${altitude}`);
    assert.ok(t >= 0 && t <= 1);
    previous = t;
  }
});

test('the next sunrise is a moment the sun is on the horizon and climbing', () => {
  const from = new Date('2024-03-19T18:30:00Z'); // midnight in India
  const sunrise = nextSunrise(from, CHANDIGARH);
  assert.ok(sunrise instanceof Date);
  near(sunPosition(sunrise, CHANDIGARH).altitude, 0, 0.05, 'altitude at sunrise');
  const minuteLater = new Date(sunrise.getTime() + 60000);
  assert.ok(sunPosition(minuteLater, CHANDIGARH).altitude > 0);
  // Almanacs give 06:28 IST for this date; they count the first sliver through
  // refraction, this counts the centre crossing a flat horizon a few minutes on.
  const istMinutes = ((sunrise.getTime() - from.getTime()) / 60000);
  assert.ok(istMinutes > 6 * 60 + 20 && istMinutes < 6 * 60 + 40, `sunrise ${istMinutes} minutes after midnight IST`);
});

test('there is no next sunrise in the polar night', () => {
  assert.equal(nextSunrise(new Date('2024-12-21T00:00:00Z'), { latitude: 80, longitude: 0 }), null);
});
