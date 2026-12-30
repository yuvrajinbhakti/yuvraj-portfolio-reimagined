import { flushSync } from 'react-dom';
import { prefersReducedMotion } from './motion';

/*
 * A project card opening into its case study.
 *
 * Clicking a card used to fade the whole page out and a different one in, and
 * the reader had to find the project again at the top of it. The title, the
 * mark and the drawing are on both pages; with a view transition they travel
 * from where they were on the card to where they are on the page, so the page
 * is visibly the card, opened.
 *
 * The names below are the contract between the two ends. The case study wears
 * them permanently. A card puts them on only for the click that needs them —
 * there are four cards, and a view-transition-name has to be unique in the
 * document at the moment the picture is taken.
 *
 * Where the browser has no view transitions, or the visitor has asked for
 * less motion, none of this runs and the link is an ordinary link.
 */
export const MORPH = { title: 'cs-title', mark: 'cs-mark', art: 'cs-art' };

const ARRIVED = 'data-morph-arrived';

/** Spread onto the destination's root: the sign that it has rendered. */
export const arrival = { [ARRIVED]: '' };

let morphing = false;

/**
 * True from the click until the transition has finished. The route wrapper and
 * the case study read it to skip their own entrances: a page that is fading
 * itself in while the browser is also cross-fading to it arrives twice.
 */
export const isMorphing = () => morphing;

export const canMorph = () =>
  typeof document.startViewTransition === 'function' &&
  !prefersReducedMotion();

const until = (test, ms) =>
  new Promise((resolve) => {
    const deadline = performance.now() + ms;
    // A timer, not a frame callback: the browser is holding the last frame on
    // screen while this waits, and is under no obligation to run frames it is
    // not going to show.
    const tick = () =>
      test() || performance.now() > deadline ? resolve() : setTimeout(tick, 16);
    tick();
  });

/**
 * Navigate inside a view transition.
 *
 * @param {object} options
 * @param {() => void} options.go        Performs the navigation.
 * @param {Element} options.from         The card being opened; its
 *   `[data-morph]` descendants are the travelling parts.
 *
 * The destination says it is there by wearing `arrival`. Its route is a lazy
 * chunk behind an exit animation, so "the navigation was requested" and "the
 * page is in the document" are different moments, and the browser takes its
 * second picture when the callback below settles.
 */
export function morphTo({ go, from }) {
  const parts = [...from.querySelectorAll('[data-morph]')].filter(
    // Laid out, that is. The card renders parts that only one breakpoint shows.
    (part) => part.offsetParent !== null
  );
  for (const part of parts) part.style.viewTransitionName = MORPH[part.dataset.morph];

  morphing = true;
  const done = () => {
    morphing = false;
    for (const part of parts) part.style.viewTransitionName = '';
  };

  const transition = document.startViewTransition(async () => {
    flushSync(go);
    await until(() => document.querySelector(`[${ARRIVED}]`) !== null, 2500);
  });
  transition.finished.then(done, done);
}
