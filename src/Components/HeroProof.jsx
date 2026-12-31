import PropTypes from 'prop-types';
import CountUp from './CountUp';
import { arrives, secondsUntil } from '../utils/heroClock';

// When the row fades in, and so when its numbers start moving, in
// milliseconds after the hero is painted: with the end of the sentence above
// it, not before the name.
const ARRIVES = 1500;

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
  { count: { to: 90 }, after: ' pipelines migrated,', rest: 'zero data gaps' },
  // The 91,000 it is 0.2% of is on the card; here it wrapped the line.
  // Downwards, because a smaller top percentile is the better one.
  { before: 'Top ', count: { from: 9.9, to: 0.2, decimals: 1 }, after: '%', rest: 'at Amazon ML Summer School' },
];

/*
 * `elapsed` is how long a prerendered hero had been on screen when this one
 * took over (see Hero). Short of ARRIVES, the row is still to come and the
 * numbers wait out what is left. Past it, the row is already being read with
 * its real figures in it, and sending them back to zero to count up again
 * would be a number changing under someone's eyes — so they stay.
 */
const HeroProof = ({ elapsed = 0 }) => {
  const alreadyShown = elapsed >= ARRIVES;

  return (
    <ul
      // One box for the sky to keep its moon out of. See frameHero.
      data-sky-clear="text"
      // A row only where all three fit on it (about 940px of text). Wrapped,
      // the third sat alone on a second line behind a divider dividing nothing.
      className="hero-in flex flex-col xl:flex-row items-center justify-center gap-y-1.5 sm:px-4 text-sm md:text-base text-white/70 text-balance xl:whitespace-nowrap xl:divide-x xl:divide-white/20"
      // A fade only: this is a row of facts, and it does not travel.
      style={{ ...arrives(ARRIVES, 600), '--rise': '0px' }}
    >
      {PROOF.map((item) => (
        <li key={item.rest} className="xl:px-5">
          <strong className="font-semibold text-white">
            {item.before}
            <CountUp
              {...item.count}
              from={alreadyShown ? item.count.to : item.count.from}
              delay={secondsUntil(ARRIVES, elapsed)}
            />
            {item.after}
          </strong>{' '}
          {item.rest}
        </li>
      ))}
    </ul>
  );
};

HeroProof.propTypes = {
  // Milliseconds the prerendered hero was on screen before this one.
  elapsed: PropTypes.number,
};

export default HeroProof;
