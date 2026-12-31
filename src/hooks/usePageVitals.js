import { useEffect, useState } from 'react';

const supports = (type) =>
  typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes || []).includes(type);

// Event timing reports hovers and moves too. Where the browser does not mark
// which entries were an interaction, these are the ones that were.
const PRESSES = ['click', 'keydown', 'keyup', 'pointerdown', 'pointerup'];
const isPress = (entry) => ('interactionId' in entry ? entry.interactionId > 0 : PRESSES.includes(entry.name));

// Whether the tab has been in the background since this module loaded, for
// the browsers that keep no record of it themselves. It loads with the app,
// which on a background tab is at once (see bootScript in vite.config.js).
let wasHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    wasHidden = true;
  });
}

// Kept across mounts. The browser's own buffer only holds presses of 104ms
// and over, so a page that had answered in 30 would go back to "nothing
// pressed yet" each time Home was left and returned to.
let slowest = 0;

/*
 * The first contentful paint, if it is one worth quoting as this page's.
 *
 * Not when the visit began on another route: that paint was a case study's.
 * And not when the tab was in the background before it. The clock runs from
 * the request, not from when the tab was looked at, and a page opened in a
 * background tab would report the half minute it sat there.
 */
const firstPaint = (entries) => {
  const paint = entries.find((entry) => entry.name === 'first-contentful-paint');
  if (!paint) return null;
  const [navigation] = performance.getEntriesByType('navigation');
  if (navigation && new URL(navigation.name).pathname !== '/') return undefined;
  const hidden = supports('visibility-state')
    ? performance.getEntriesByType('visibility-state').some((state) => state.name === 'hidden' && state.startTime < paint.startTime)
    : wasHidden;
  return hidden ? undefined : paint.startTime;
};

/*
 * Cumulative layout shift as it is defined: shifts are gathered into bursts
 * (under a second apart, five seconds at most) and the score is the worst
 * burst, not the sum of the visit. Summed, a long visit would be held to a
 * threshold that was set for one burst.
 */
const shiftScore = () => {
  let worst = 0;
  let burst = 0;
  let began = 0;
  let last = 0;
  return (entries) => {
    entries.forEach((entry) => {
      // A shift just after a press is the page doing what it was asked.
      if (entry.hadRecentInput) return;
      const sameBurst = burst > 0 && entry.startTime - last < 1000 && entry.startTime - began < 5000;
      if (!sameBurst) began = entry.startTime;
      burst = sameBurst ? burst + entry.value : entry.value;
      last = entry.startTime;
      worst = Math.max(worst, burst);
    });
    return worst;
  };
};

/*
 * How this page has behaved in this tab, from the browser's own record.
 *
 *   paint    milliseconds to first contentful paint
 *   shift    cumulative layout shift
 *   slowest  the longest the page took to answer a press, in milliseconds
 *
 * A browser that does not keep one of these leaves it undefined. One it does
 * keep is null until there is a reading: for `paint` that is a moment, for
 * `slowest` it is until something is pressed. So what will be shown is known
 * from the first render, and whoever draws it can hold its place.
 */
const usePageVitals = () => {
  const [vitals, setVitals] = useState(() => ({
    paint: supports('paint') ? null : undefined,
    shift: supports('layout-shift') ? 0 : undefined,
    slowest: supports('event') || supports('first-input') ? slowest || null : undefined,
  }));

  useEffect(() => {
    const observers = [];
    const watch = (type, read, options) => {
      if (!supports(type)) return;
      const observer = new PerformanceObserver((list) => read(list.getEntries()));
      observer.observe({ type, buffered: true, ...options });
      observers.push(observer);
    };
    const set = (key, value) => setVitals((now) => (now[key] === value ? now : { ...now, [key]: value }));

    watch('paint', (entries) => set('paint', firstPaint(entries)));

    const score = shiftScore();
    watch('layout-shift', (entries) => set('shift', score(entries)));

    const pressed = (entries) => {
      entries.filter(isPress).forEach((entry) => {
        slowest = Math.max(slowest, entry.duration);
      });
      if (slowest > 0) set('slowest', slowest);
    };
    // 16ms is the least the API will report; its default, 104, would leave a
    // page that answers in 30 looking as though it had never been pressed.
    watch('event', pressed, { durationThreshold: 16 });
    // The first press has no such floor, so one answered inside a frame still
    // counts as a press.
    watch('first-input', pressed);

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  return vitals;
};

export default usePageVitals;
