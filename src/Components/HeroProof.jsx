import { useEffect, useRef } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';

// When the row fades in, and so when its numbers start moving: with the end
// of the sentence above it, not before the name.
const ARRIVES = 1.5;

/*
 * The three numbers, on the first screen.
 *
 * They were 4,300px down the page: under the hero, under four project cards,
 * under four paragraphs of About. Most people who open a portfolio leave from
 * the first screen, and the first screen said a name, a title and a sentence —
 * all of which anyone can write.
 *
 * The wording is the service cards' own (see ServiceCards), so this is the
 * same claim made early, and the cards are where it is backed up. Plain lines
 * rather than three boxed statistics: the hero already has a headline, two
 * buttons and three pills, and a fourth kind of object would make it a
 * dashboard.
 */
// `count` is the one number in each figure that runs; `before` and `after`
// are the words around it.
const PROOF = [
  // B8 — report exports extended from 95 days to five years.
  { before: '95 days → ', count: { to: 5 }, after: ' years', rest: 'of export history' },
  // FY27 inventory §8 — 90 DAGs over five batches, verified DAG by DAG.
  { before: '', count: { to: 90 }, after: ' pipelines migrated,', rest: 'zero data gaps' },
  // The 91,000 it is 0.2% of is on the card; here it wrapped the line.
  // Downwards, because a smaller top percentile is the better one.
  { before: 'Top ', count: { from: 9.9, to: 0.2, decimals: 1 }, after: '%', rest: 'at Amazon ML Summer School' },
];

/*
 * A number that runs up to its value once, as the row arrives.
 *
 * Written straight to the node. Routing sixty values a second through React
 * state would re-render the hero for the length of the run, to change three
 * text nodes.
 *
 * The invisible twin holds the width. Without it "0" becoming "90" widens the
 * figure by a digit mid-run, the centred row re-centres around it, and the two
 * neighbours slide sideways — and the sky reads this row's box to decide where
 * the moon may sit.
 */
const settled = ({ to, decimals = 0 }) => to.toFixed(decimals);

const Count = ({ from = 0, to, decimals = 0 }) => {
  const node = useRef(null);
  const reduce = useReducedMotion();
  const final = settled({ to, decimals });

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
    const run = animate(from, to, {
      delay: ARRIVES,
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: show,
    });
    return () => run.stop();
  }, [reduce, from, to, decimals]);

  return (
    <span className="inline-grid tabular-nums">
      <span className="invisible col-start-1 row-start-1">{final}</span>
      <span ref={node} className="col-start-1 row-start-1 text-right">
        {final}
      </span>
    </span>
  );
};

Count.propTypes = {
  from: PropTypes.number,
  to: PropTypes.number.isRequired,
  decimals: PropTypes.number,
};

const figureText = ({ before, count, after }) => `${before}${settled(count)}${after}`;

const HeroProof = () => (
  <motion.ul
    // One box for the sky to keep its moon out of. See frameHero.
    data-sky-clear="text"
    // A row only where all three fit on it (about 940px of text). Wrapped,
    // the third sat alone on a second line behind a divider dividing nothing.
    className="flex flex-col xl:flex-row items-center justify-center gap-y-1.5 sm:px-4 text-sm md:text-base text-white/70 text-balance xl:whitespace-nowrap xl:divide-x xl:divide-white/20"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: ARRIVES, duration: 0.6 }}
  >
    {PROOF.map((item) => (
      <li key={item.rest} className="xl:px-5">
        {/* Read out once, as the finished figure. A screen reader landing on
            the running copy mid-count would announce whatever it caught. */}
        <strong className="font-semibold text-white">
          <span className="sr-only">{figureText(item)}</span>
          <span aria-hidden="true">
            {item.before}
            <Count {...item.count} />
            {item.after}
          </span>
        </strong>{' '}
        {item.rest}
      </li>
    ))}
  </motion.ul>
);

export default HeroProof;
