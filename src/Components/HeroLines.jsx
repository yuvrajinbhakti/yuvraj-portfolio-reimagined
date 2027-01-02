import { Fragment } from 'react';
import PropTypes from 'prop-types';
import { arrives } from '../utils/heroClock';

/*
 * A line that arrives a word at a time.
 *
 * Each word is its own inline-block (a transform does nothing to a plain
 * inline box) with the space between them left as real text, so the line
 * wraps exactly where the unsplit sentence would.
 *
 * A screen reader gets the sentence whole, once, and the words are hidden
 * from it: some of them stop on every inline-block, which made a sentence
 * sixteen swipes long.
 */
const Words = ({ text, at, step, duration }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">
      {text.split(' ').map((word, index) => (
        // Keyed by place: the same word can occur twice in a line.
        <Fragment key={index}>
          {index > 0 && ' '}
          <span className="hero-in inline-block" style={arrives(at + index * step, duration)}>
            {word}
          </span>
        </Fragment>
      ))}
    </span>
  </>
);

Words.propTypes = {
  text: PropTypes.string.isRequired,
  // Milliseconds after the hero is painted that the first word starts.
  at: PropTypes.number.isRequired,
  // Milliseconds between one word starting and the next.
  step: PropTypes.number.isRequired,
  duration: PropTypes.number.isRequired,
};

/*
 * The name, written by hand.
 *
 * Every letter is its own inline-block and is uncovered from the left by a
 * slanted edge (hero-ink, in index.css). The letters start one after another
 * at the pace of a pen, and each edge is timed so that together they are one
 * edge crossing the line: the word appears the way it would under a nib, not
 * a letter at a time.
 *
 * ADVANCE is how far across, in ems, each kind of character carries the pen,
 * measured on this name set in Allura. Near enough is enough: an error of a
 * few hundredths is a pen that speeds up for one letter.
 */
const ADVANCE = { capital: 0.62, small: 0.36, mark: 0.2 };
const advance = (character) => {
  if (/[A-Z]/.test(character)) return ADVANCE.capital;
  return /[a-z]/.test(character) ? ADVANCE.small : ADVANCE.mark;
};
// How long the pen takes to cross an em.
const MS_PER_EM = 150;
// Between words: the space, and the pen leaving the page.
const WORD_GAP = 0.75;
// How much further than a letter's own width its edge travels, in ems. The
// keyframes start it 0.8em before the letter and carry it 1.5em past.
const OVERTRAVEL = 2.3;

const strokes = (text, at) => {
  let pen = 0;
  return text.split(' ').map((word) => {
    const letters = [...word].map((character) => {
      const width = advance(character);
      const letter = {
        character,
        style: arrives(Math.round(at + pen * MS_PER_EM), Math.round((width + OVERTRAVEL) * MS_PER_EM)),
      };
      pen += width;
      return letter;
    });
    pen += WORD_GAP;
    return letters;
  });
};

const Written = ({ text, at }) => (
  // Hidden from a screen reader, which is given the name by the heading's
  // label: read from these it would be spelled out.
  <span aria-hidden="true">
    {strokes(text, at).map((letters, index) => (
      // Keyed by place, as in Words.
      <Fragment key={index}>
        {index > 0 && ' '}
        <span className="whitespace-nowrap">
          {letters.map((letter, place) => (
            <span key={place} className="hero-ink inline-block" style={letter.style}>
              {letter.character}
            </span>
          ))}
        </span>
      </Fragment>
    ))}
  </span>
);

Written.propTypes = {
  text: PropTypes.string.isRequired,
  // Milliseconds after the hero is painted that the pen touches down.
  at: PropTypes.number.isRequired,
};

const NAME = 'I\u2019m Yuvraj Singh Nain';

/*
 * The hero's three lines of type: the name, the job title, and what the job is.
 *
 * The name is written out, in a hand, in about a second and a half. It used to
 * be set in the page's own type and simply be there, because it was the
 * largest thing on the first screen and so what a browser timed the page by.
 * Written, it is no longer that: what the browser times now is whatever is
 * largest of the things that are there from the first frame. It is still in
 * the prerendered HTML, and the writing is CSS, so it starts with the first
 * paint and needs no script (see Hero).
 *
 * The other two lines arrive a word at a time once the name is most of the
 * way written. That is CSS too (.hero-in), for the same reason.
 *
 * All three are in the document from the first render, and overlap rather
 * than queue: the hero is centred top to bottom, so a line mounted late would
 * push the name up and the buttons down while they were arriving, and the sky
 * behind needs to know where the type will end up before it draws (frameHero
 * in AnimatedBackground). The sentence that says what the job is has landed
 * by about 2.8 seconds.
 */
const HeroLines = () => (
  <div>
    {/* The size follows the window on a phone: at 4.5rem "Singh Nain" is 303px
        wide, and the narrowest phones have 288.

        Beside the demo it follows the window's height, down to 5.25rem,
        so that the hero ends where the first screen does (see Hero).
        50vh - 293px is the window less what a short hero holds besides
        the name (92px above it, 318 of words and buttons under it, 176
        below), halved because the name is two lines. */}
    <h1
      data-sky-clear="text"
      aria-label={NAME}
      className="hero-name text-[clamp(3.5rem,19vw,4.5rem)] leading-none sm:text-[5.75rem] lg:text-[clamp(5.25rem,calc(50vh_-_293px),5.75rem)] xl:text-[clamp(5.25rem,calc(50vh_-_293px),6.75rem)] text-white text-balance"
    >
      <Written text={NAME} at={150} />
    </h1>
    <div data-sky-clear="text" className="mt-4 text-lg md:text-xl font-medium text-blue-300">
      <Words text="Frontend Engineer at Razorpay" at={1100} step={90} duration={500} />
    </div>
    {/* The dashboards were only ever half of it. The same line, carried one
        clause further, is the whole job: the reporting UI and the Airflow
        and Spark work that fills it. Said here rather than in the subtitle
        above, which stays the literal job title. */}
    <div data-sky-clear="text" className="mt-3 max-w-[34rem] text-base md:text-xl text-gray-300 text-pretty">
      <Words
        text="I build the screens businesses use to understand their money, and the pipelines behind them."
        at={1450}
        step={45}
        duration={600}
      />
    </div>
  </div>
);

export default HeroLines;
