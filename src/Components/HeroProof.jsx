import PropTypes from 'prop-types';
import CountUp from './CountUp';
import ProofFigure from './ProofFigure';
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
 * The claims are the service cards' own (see ServiceCards), so this is the
 * same claim made early, and the cards are where it is backed up.
 *
 * Each is a figure over its caption (ProofFigure), the way a role's evidence
 * and a result are set further down. As one grey sentence between rules the
 * three were the quietest thing on the screen. Still no boxes. The hero
 * already has a headline, two buttons and three pills, and a fourth kind of
 * object would make it a dashboard.
 */
// `count` is the number that runs, with `before` and `sign` printed against
// it; `lead` and `unit` are the small words either side. See ProofFigure.
//
// One of each kind of work, since the role is both: an interface, the
// pipelines behind it, and where he started from.
const PROOF = [
  { before: '~', count: { to: 15 }, sign: 'k', caption: 'merchants use the analytics UI I built' },
  { count: { to: 90 }, caption: 'pipelines migrated, zero data gaps' },
  // The 91,000 it is 0.2% of is under Education; here it wrapped the caption.
  // Downwards, because a smaller top percentile is the better one.
  { lead: 'Top ', count: { from: 9.9, to: 0.2, decimals: 1 }, sign: '%', caption: 'of applicants to Amazon ML Summer School' },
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
      // Three across at every width: a phone has room for a figure and three
      // short lines under it, and stacked they were a paragraph again.
      className="hero-in mx-auto grid max-w-3xl grid-cols-3"
      // A fade only: this is a row of facts, and it does not travel.
      style={{ ...arrives(ARRIVES, 600), '--rise': '0px' }}
    >
      {PROOF.map((item) => (
        <ProofFigure
          key={item.caption}
          lead={item.lead}
          unit={item.unit}
          caption={item.caption}
          spoken={`${item.lead ?? ''}${item.before ?? ''}${item.count.to.toFixed(item.count.decimals)}${item.sign ?? ''}${item.unit ?? ''}`}
        >
          {item.before}
          <CountUp
            {...item.count}
            from={alreadyShown ? item.count.to : item.count.from}
            delay={secondsUntil(ARRIVES, elapsed)}
          />
          {item.sign}
        </ProofFigure>
      ))}
    </ul>
  );
};

HeroProof.propTypes = {
  // Milliseconds the prerendered hero was on screen before this one.
  elapsed: PropTypes.number,
};

export default HeroProof;
