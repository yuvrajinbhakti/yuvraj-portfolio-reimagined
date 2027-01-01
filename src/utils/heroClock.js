/*
 * The hero's entrance runs on a clock that starts before React does.
 *
 * On a first visit the hero is already in the HTML (see src/heroShell.jsx and
 * the prerender plugin in vite.config.js), and its entrance starts the moment
 * the browser paints it. The script that loads the app records when that was,
 * in the page's own time, as window.__heroPaintedAt. When React then renders
 * the same hero over the top, these are how it finds out how far along the
 * entrance already is, so that nothing starts twice.
 *
 * Arriving any other way — a link back from a case study, the dev server —
 * there is no prerendered hero, the clock reads zero, and the entrance plays
 * from the start.
 */

const paintedAt = () => (typeof window === 'undefined' ? undefined : window.__heroPaintedAt);

/** True while a prerendered hero is on screen and has not been taken over yet. */
export const adoptingShell = () => paintedAt() !== undefined;

/** Milliseconds since the prerendered hero was painted; 0 when there was none. */
export const shellElapsed = () => (adoptingShell() ? performance.now() - paintedAt() : 0);

/**
 * A ref for the hero's section: sets --hero-elapsed (see .hero-in) so that
 * what React has just rendered carries on from where the prerendered copy
 * was, instead of arriving again.
 *
 * Set at the frame the new nodes are first drawn in, not during render. That
 * frame is when their clock starts, and on a slow phone it can be a fifth of
 * a second after the render: long enough for a part that was mid-fade to step
 * back.
 */
export const keepTime = (hero) => {
  if (!hero) return;
  const root = document.documentElement;
  if (!adoptingShell()) {
    // A font that landed after the first hero had been taken over left its
    // wait on the root, past forgetShell. This hero did none of that waiting.
    root.style.removeProperty('--ink-wait');
    return;
  }
  // How long the name waited for its font (--ink-wait, set on the root by the
  // script in index.html) belongs to this visit's hero and no later one, so
  // it moves here, on to the hero itself, and forgetShell clears the root.
  const inkWait = root.style.getPropertyValue('--ink-wait');
  if (inkWait) hero.style.setProperty('--ink-wait', inkWait);
  const at = paintedAt();
  // The clock rather than the frame's own timestamp, which is when the frame
  // was asked for: with the main thread this busy that is well before now.
  const set = () => hero.style.setProperty('--hero-elapsed', `${Math.round(performance.now() - at)}ms`);
  // Once now, for a tab that is not being drawn and has no next frame.
  set();
  requestAnimationFrame(set);
};

/** Once React's hero is in the document. Later visits to the page start fresh. */
export const forgetShell = () => {
  delete window.__heroPaintedAt;
  document.documentElement.style.removeProperty('--ink-wait');
};

/**
 * The style for something that arrives with the hero: `at` milliseconds after
 * the hero is painted, over `duration`. Goes with the hero-in class, or
 * hero-ink for a letter of the name.
 */
export const arrives = (at, duration) => ({ '--at': `${at}ms`, '--dur': `${duration}ms` });

/**
 * Seconds left until `at` milliseconds on the hero's clock, given how much of
 * it has `elapsed`: the delay for anything a motion library starts, which
 * counts in seconds and from now.
 */
export const secondsUntil = (at, elapsed) => Math.max(0, at - elapsed) / 1000;
