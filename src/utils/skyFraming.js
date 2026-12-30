/**
 * Keeping a disc in the sky out from behind things on the page.
 *
 * The sky is computed and the page is laid out, and neither knows about the
 * other. Most nights that is fine. Around first quarter the moon at sunset
 * stands due south and half way up — which, in a view that faces south, is the
 * middle of the frame, which is where the hero's headline is. A real moon in
 * the wrong place reads as a rendering fault, and it is the first screen.
 *
 * Nothing here moves the moon; it is where it is. What can move is the camera,
 * which is a choice the page was already making — "face south" was picked, not
 * observed. So this finds the smallest turn of the view that puts the disc in
 * clear sky, and says so when no turn does.
 *
 * Pure geometry, no canvas and no DOM, so the answers can be checked against
 * the ephemeris for every night of a month without opening a browser.
 */

/** @typedef {{ left: number, top: number, right: number, bottom: number }} Rect */

/**
 * Distance from a point to the nearest of some rectangles. Zero inside one.
 *
 * `floor` cuts the rectangles off at a horizontal line: anything below it is
 * not there, and a rectangle crossing it ends at it.
 *
 * @param {number} x
 * @param {number} y
 * @param {Rect[]} rects
 * @param {number} [floor]
 */
export function clearance(x, y, rects, floor = Infinity) {
  let nearest = Infinity;
  for (const rect of rects) {
    if (rect.top >= floor) continue;
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - Math.min(rect.bottom, floor));
    const distance = Math.hypot(dx, dy);
    if (distance < nearest) nearest = distance;
  }
  return nearest;
}

/**
 * The smallest turn of the camera that leaves a disc clear of every rect.
 *
 * `project(pan)` is where the disc's centre lands with the view turned `pan`
 * degrees from its resting direction, or null when it is behind the camera.
 *
 * A turn has to leave the *whole* disc in frame — trading a moon behind the
 * headline for half a moon at the edge is not an improvement. The resting view
 * is held to a lower bar, because a moon that is merely low or off to one side
 * on its own account needs no help.
 *
 * `current` is the turn already in effect, if one has been chosen. It is kept
 * for as long as it still works, at just over half the margin, so that
 * re-measuring a layout that moved by a few pixels — a font arriving, a
 * window dragged a little wider — cannot swing the sky round to a marginally
 * better answer. Zero counts: a view that was left alone stays left alone on
 * the same terms.
 *
 * @param {object} options
 * @param {(pan: number) => { x: number, y: number } | null} options.project
 * @param {number} options.radius  disc radius, px
 * @param {Rect[]} options.rects   what must stay uncovered, viewport px
 * @param {number} options.width
 * @param {number} options.height
 * @param {number} [options.margin]  clear sky to leave around the disc, px
 * @param {number} [options.maxPan]  degrees; past this the view is no longer the one the page describes
 * @param {number | null} [options.current]
 * @returns {{ pan: number, clear: boolean }}
 */
export function solvePan({ project, radius, rects, width, height, margin = 20, maxPan = 60, current = null }) {
  const fits = (pan, gap, whole) => {
    const spot = project(pan);
    // Behind the camera: not in the picture, so not in the way.
    if (!spot) return !whole;
    const inset = whole ? radius : -radius;
    const inFrame = spot.x > inset && spot.x < width - inset && spot.y > inset && spot.y < height - inset;
    if (!inFrame) return !whole;
    return clearance(spot.x, spot.y, rects) >= radius + gap;
  };

  if (current !== null && fits(current, margin * 0.6, current !== 0)) return { pan: current, clear: true };
  if (fits(0, margin, false)) return { pan: 0, clear: true };

  for (let pan = 1; pan <= maxPan; pan++) {
    const east = fits(-pan, margin, true);
    const west = fits(pan, margin, true);
    if (!east && !west) continue;
    if (east && west) {
      // Both work at the same size of turn: take the side with more room.
      const e = project(-pan);
      const w = project(pan);
      return { pan: clearance(e.x, e.y, rects) >= clearance(w.x, w.y, rects) ? -pan : pan, clear: true };
    }
    return { pan: east ? -pan : pan, clear: true };
  }

  return { pan: 0, clear: false };
}
