import { useEffect } from 'react';
import { subscribeSunDisc } from '../utils/sunDisc';
import { clearance } from '../utils/skyFraming';

/** How far the hole reaches, in disc radii: clear to here, feathered to there. */
const CLEAR = 1.1;
const FEATHER = 2.2;
/** Below this many radii there is not room to show the disc itself. */
const TIGHTEST = 1.15;
/** Scrim left standing between the edge of the hole and the nearest type, px. */
const GAP = 4;

/**
 * Opens a window in a scrim where the sun is behind it.
 *
 * The footer's scrim exists so its type can be read over a sunrise, and it was
 * also lying over the sun. A dark veil over a light source does not dim it, it
 * dirties it: the disc the canvas paints at rgb(255,214,149) came through as
 * rgb(112,93,70), and the last frame of a page that spends its whole length
 * getting to a sunrise ended on a khaki one.
 *
 * The scrim is needed under the words and nowhere else, so this cuts a soft
 * round hole in it around the disc — as a CSS mask, positioned from where the
 * canvas says the disc actually is (see sunDisc.js), every frame it is drawn.
 *
 * Two limits on the hole, both about the type the scrim is there for:
 *
 *  - Nothing below the waterline is uncovered. The lower half of the disc is
 *    behind the sea anyway, and on most screens the first line of the footer's
 *    closing sentence starts a few pixels under the horizon.
 *  - It only reaches as far as the nearest thing written in the footer. The
 *    text is measured, not assumed: where a column of links stands directly
 *    over the sun — a portrait tablet — there is no room, and the hole stays
 *    shut. A muddy sun behind legible links beats the reverse.
 *
 * @param {React.RefObject<HTMLElement>} scrimRef  the scrim; its parent is searched for text
 */

const useSunWindow = (scrimRef) => {
  useEffect(() => {
    const scrim = scrimRef.current;
    const footer = scrim?.parentElement;
    if (!scrim || !footer) return undefined;

    /** Everything inked in the footer, relative to the scrim's top-left. */
    let ink = null;
    const forget = () => { ink = null; };
    const observer = new ResizeObserver(forget);
    observer.observe(footer);

    const measure = (origin) => {
      const found = [];
      const add = (rect) => {
        if (!rect.width || !rect.height) return;
        found.push({
          left: rect.left - origin.left,
          top: rect.top - origin.top,
          right: rect.right - origin.left,
          bottom: rect.bottom - origin.top,
        });
      };
      const range = document.createRange();
      const walker = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.nodeValue.trim()) continue;
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) add(rect);
      }
      for (const icon of footer.querySelectorAll('svg')) add(icon.getBoundingClientRect());
      return found;
    };

    let open = false;
    const shut = () => {
      if (!open) return;
      scrim.removeAttribute('data-sun');
      open = false;
    };

    const unsubscribe = subscribeSunDisc((disc) => {
      if (!disc) return shut();

      const origin = scrim.getBoundingClientRect();
      const horizon = disc.horizon - origin.top;
      const reach = disc.r * FEATHER;
      // The sun is not behind this element at all.
      if (horizon <= 0 || disc.y - reach > origin.bottom) return shut();

      ink ??= measure(origin);

      const x = disc.x - origin.left;
      const y = disc.y - origin.top;
      // Only what is written above the waterline can be uncovered, so only
      // that limits the hole.
      const outer = Math.min(reach, clearance(x, Math.min(y, horizon), ink, horizon) - GAP);
      const room = Math.max(0, Math.min(1, (outer / disc.r - TIGHTEST) / 0.25));
      const opening = room * disc.alpha;
      if (opening < 0.01) return shut();

      const { style } = scrim;
      style.setProperty('--sun-x', `${x.toFixed(1)}px`);
      style.setProperty('--sun-y', `${y.toFixed(1)}px`);
      style.setProperty('--sun-inner', `${Math.min(disc.r * CLEAR, outer * 0.85).toFixed(1)}px`);
      style.setProperty('--sun-outer', `${outer.toFixed(1)}px`);
      style.setProperty('--sun-horizon', `${horizon.toFixed(1)}px`);
      style.setProperty('--sun-veil', (1 - opening).toFixed(3));
      if (!open) {
        scrim.setAttribute('data-sun', '');
        open = true;
      }
      return undefined;
    });

    return () => {
      unsubscribe();
      observer.disconnect();
      shut();
    };
  }, [scrimRef]);
};

export default useSunWindow;
