import { test } from 'node:test';
import assert from 'node:assert/strict';
import { julianDate, greenwichSiderealTime, localSiderealTime, horizontal } from '../src/utils/sky.js';

const near = (actual, expected, tolerance, label) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} is not within ${tolerance} of ${expected}`);

const J2000 = new Date('2000-01-01T12:00:00Z');

test('J2000.0 is Julian date 2451545.0', () => {
  assert.equal(julianDate(J2000), 2451545.0);
});

test('Greenwich sidereal time at J2000.0 is 280.46 degrees', () => {
  near(greenwichSiderealTime(J2000), 280.46061837, 1e-6, 'GMST');
});

test('the sky gains about four minutes on the clock each day', () => {
  const nextDay = new Date(J2000.getTime() + 86400000);
  near(greenwichSiderealTime(nextDay) - greenwichSiderealTime(J2000), 0.98564736629, 1e-6, 'daily drift');
});

test('local sidereal time is offset by longitude and stays within a turn', () => {
  near(localSiderealTime(J2000, 76.78), (280.46061837 + 76.78) % 360, 1e-6, 'east');
  const west = localSiderealTime(J2000, -300);
  assert.ok(west >= 0 && west < 360);
});

test('a star whose declination is the latitude passes through the zenith', () => {
  const { altitude } = horizontal(100, 30.73, 30.73, 100);
  near(altitude, 90, 1e-4, 'altitude');
});

test('the pole star sits as high as the observer is far north', () => {
  for (const lst of [0, 90, 215]) {
    near(horizontal(37.95, 90, 30.73, lst).altitude, 30.73, 1e-6, `altitude at lst ${lst}`);
  }
});

test('a star on the celestial equator rises due east and sets due west', () => {
  const rising = horizontal(90, 0, 30.73, 0);
  const setting = horizontal(270, 0, 30.73, 0);
  near(rising.altitude, 0, 1e-6, 'rising altitude');
  near(rising.azimuth, 90, 1e-6, 'rising azimuth');
  near(setting.azimuth, 270, 1e-6, 'setting azimuth');
});
