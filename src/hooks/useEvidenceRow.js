import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

// Long enough that a pointer crossing the row on its way elsewhere does not
// count as asking.
const DWELL = 140;

// The longest run of a figure, from going live to the last thing settling. A
// figure is not started over while it is still playing.
const RUN = 1900;

/*
 * A row whose figure performs: once when enough of the row is on screen
 * (`amount` of it, most by default), and again when a mouse rests on it.
 *
 * `live` is what the figure reads. To play again it has to be seen not live
 * for one style flush, with its transitions off (data-rewind), or the browser
 * would animate the way back as well. That happens inside one frame, before
 * anything is painted.
 *
 * `replaying` is for the delays: the first run waits for the row to settle
 * into view, and a second one is an answer to the pointer and should not.
 */
const useEvidenceRow = ({ amount = 0.6 } = {}) => {
  const row = useRef(null);
  const seen = useInView(row, { once: true, amount });
  const reduce = useReducedMotion();
  const [rewinding, setRewinding] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const startedAt = useRef(Infinity);
  const dwell = useRef(0);

  const live = seen && !rewinding;

  useEffect(() => {
    if (live) startedAt.current = performance.now();
  }, [live]);

  useLayoutEffect(() => {
    if (!rewinding) return;
    void row.current.offsetWidth;
    setRewinding(false);
  }, [rewinding]);

  // On the first move inside the row, not on entering it: a page scrolled under
  // a still pointer enters every row it passes. Once per visit, so the timer's
  // id is kept until the pointer leaves.
  const onPointerMove = useCallback(
    (event) => {
      if (reduce || dwell.current || event.pointerType !== 'mouse') return;
      dwell.current = setTimeout(() => {
        if (performance.now() - startedAt.current < RUN) return;
        setReplaying(true);
        setRewinding(true);
      }, DWELL);
    },
    [reduce]
  );
  const onPointerLeave = useCallback(() => {
    clearTimeout(dwell.current);
    dwell.current = 0;
  }, []);
  useEffect(() => () => clearTimeout(dwell.current), []);

  return {
    live,
    replaying,
    rowProps: {
      ref: row,
      'data-live': live || undefined,
      'data-rewind': rewinding || undefined,
      'data-replay': replaying || undefined,
      onPointerMove,
      onPointerLeave,
    },
  };
};

export default useEvidenceRow;
