/**
 * Asked at the moment of use, not held in state: these are for handlers that
 * run once per click or keypress, where a hook would only add a re-render.
 */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The `behavior` for a scroll the page starts on the reader's behalf. */
export const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
