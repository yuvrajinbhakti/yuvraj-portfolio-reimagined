/**
 * Where the sun's disc is on screen, while it is on screen.
 *
 * The canvas draws a sunrise at the bottom of the page and the footer lays a
 * dark scrim over the bottom of the page so its type can be read. Those are the
 * same pixels. The scrim was tuned by hand to thin out where the sun "is", as a
 * percentage of the footer's height — but the sun is placed by an ephemeris and
 * a projection, the footer by a layout, and the two agree at one window size.
 * Everywhere else the disc composited through seventy per cent of warm black
 * and came out khaki.
 *
 * So the footer is told where the sun is instead of guessing. One value,
 * written by the canvas each frame the disc is drawn, read by whoever has
 * something lying over it.
 *
 * Same shape as skyClock.js, for the same reason: this changes at frame rate
 * and a context would re-render its subscribers at frame rate. A subscriber
 * here writes a few CSS variables and React never hears about it.
 */

/** @typedef {{ x: number, y: number, r: number, horizon: number, alpha: number }} SunDisc
 *  Viewport pixels. `horizon` is the y of the sea's edge under the sun — the
 *  disc is covered by water below it. `alpha` is how exposed the disc is, 0–1. */

/** @type {SunDisc | null} */
let disc = null;

const listeners = new Set();

// Exactly, not nearly. The disc's place follows from the scroll position, so a
// page at rest repeats it to the last bit — and a page that has scrolled even
// one pixel has moved the thing the subscriber is lined up against, whether or
// not the sun moved a visible amount with it.
const same = (a, b) =>
  a.x === b.x && a.y === b.y && a.r === b.r && a.horizon === b.horizon && a.alpha === b.alpha;

/**
 * Called by the canvas every frame. `null` when no disc was drawn — which is
 * nearly always, so two nulls in a row wake nobody. Nor does a disc that has
 * not moved: a reader sitting at the bottom of the page is sixty identical
 * frames a second, and a subscriber measures the page each time it is told.
 *
 * @param {SunDisc | null} next
 */
export function setSunDisc(next) {
  if (next === null ? disc === null : disc !== null && same(next, disc)) return;
  disc = next;
  for (const fn of listeners) fn(disc);
}

/** Subscribe. Fires immediately with the current value; returns an unsubscribe. */
export function subscribeSunDisc(fn) {
  listeners.add(fn);
  fn(disc);
  return () => listeners.delete(fn);
}
