import { useEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';

/*
 * A number that runs to its value each time it is told to play.
 *
 * Written straight to the node. Routing sixty values a second through React
 * state would re-render the parent for the length of the run, to change one
 * text node.
 *
 * The invisible twin holds the width. Without it "0" becoming "90" widens the
 * figure by a digit mid-run and whatever is centred around it slides sideways
 * — in the hero that is a row the sky reads the box of, to decide where the
 * moon may sit.
 *
 * A screen reader gets the finished number and nothing else: landing on the
 * running copy mid-count, it would announce whatever it caught.
 */
const CountUp = ({ from = 0, to, decimals = 0, delay = 0, play = true }) => {
  const node = useRef(null);
  const reduce = useReducedMotion();
  const final = to.toFixed(decimals);

  useEffect(() => {
    if (reduce) return undefined;
    // Only when the digits change. The run reports every frame — through its
    // delay and along the flat end of its easing too — and "5" has six values.
    let shown;
    const show = (value) => {
      const text = value.toFixed(decimals);
      if (text === shown) return;
      shown = text;
      node.current.textContent = text;
    };
    show(from);
    if (!play) return undefined;
    const run = animate(from, to, { delay, duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: show });
    return () => run.stop();
  }, [reduce, from, to, decimals, delay, play]);

  return (
    <>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="inline-grid tabular-nums">
        <span className="invisible col-start-1 row-start-1">{final}</span>
        <span ref={node} className="col-start-1 row-start-1 text-right">
          {final}
        </span>
      </span>
    </>
  );
};

CountUp.propTypes = {
  from: PropTypes.number,
  to: PropTypes.number.isRequired,
  decimals: PropTypes.number,
  // Seconds before the run starts, for a figure that arrives with something.
  delay: PropTypes.number,
  // False holds it at `from` until whatever it belongs to is on screen.
  play: PropTypes.bool,
};

export default CountUp;
