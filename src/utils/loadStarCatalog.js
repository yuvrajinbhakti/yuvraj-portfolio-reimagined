/*
 * The star catalogue, fetched after the first frame instead of with it.
 *
 * It is 5,044 stars as integers, which is 49 kB compressed: close to a third of
 * the entry bundle, all of which had to download and parse before the page
 * could paint anything. The first frame can do without it. The sky, the sun
 * and the moon are computed, not looked up, so the page opens on those and the
 * stars come up over the following half second, which at dusk is what stars
 * do. The line of text that names one fades in two and a half seconds later.
 *
 * So it is its own chunk, requested once the page has painted something. Both
 * of its readers ask through here, and whichever asks first starts the one
 * request.
 */

let catalog = null;
let pending = null;

/*
 * Resolves when the browser reports the first contentful paint, which is after
 * the frame has reached the screen, not when the script that drew it returned.
 * A frame callback is not late enough: the request went out while that first
 * frame was still being rasterised, and competed with it.
 *
 * The timer is for a browser that supports the entry type and never reports
 * it. Without one the stars would never arrive there.
 */
const FIRST_PAINT_DEADLINE = 3000;

const firstContentfulPaint = () =>
  new Promise((resolve) => {
    if (!globalThis.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
      requestAnimationFrame(() => setTimeout(resolve, 0));
      return;
    }
    const deadline = setTimeout(done, FIRST_PAINT_DEADLINE);
    const observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName('first-contentful-paint').length > 0) done();
    });
    function done() {
      clearTimeout(deadline);
      observer.disconnect();
      resolve();
    }
    observer.observe({ type: 'paint', buffered: true });
  });

/** The catalogue if it has arrived, otherwise null. */
export const starCatalog = () => catalog;

/**
 * Resolves with the catalogue, or with null if the chunk could not be fetched.
 * A sky with no stars in it is still a sky, so a failed request is a state the
 * callers draw rather than an error they handle, and the next caller to ask
 * tries again.
 */
export const loadStarCatalog = () => {
  pending ??= firstContentfulPaint()
    .then(() => import('../constants/starCatalog'))
    .then(
      (loaded) => (catalog = loaded),
      () => (pending = null),
    );
  return pending;
};
