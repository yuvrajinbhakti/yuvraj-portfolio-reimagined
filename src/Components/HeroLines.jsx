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
 * The hero's three lines of type: the name, the job title, and what the job is.
 *
 * The name does not animate. It is the largest thing on the first screen, so
 * it is what a browser times the page by, and it is in the prerendered HTML so
 * that it can be painted before any script has arrived (see Hero). A name that
 * assembled itself letter by letter would be on screen a second later than one
 * that is simply there — and the letters were GSAP's SplitText, which needed
 * the script, the web font and a measuring pass before it could start.
 *
 * The other two lines still arrive, a word at a time, around it. That is CSS
 * now (.hero-in), for the same reason: it plays in a page with no script.
 *
 * All three are in the document from the first render, and overlap rather
 * than queue: the hero is centred, so a line mounted late would push the name
 * up and the buttons down while they were arriving, and the sky behind needs
 * to know where the type will end up before it draws (frameHero in
 * AnimatedBackground). The sentence that says what the job is has landed by
 * about 2.5 seconds.
 */
const HeroLines = () => (
  <div className="relative z-30 bg-transparent">
    <div className="mb-4 overflow-hidden px-2 sm:px-4 pb-4">
      <h1 data-sky-clear="text" className="bg-transparent text-4xl sm:text-5xl md:text-6xl font-bold text-white text-balance">
        I&apos;m Yuvraj Singh Nain
      </h1>
    </div>
    <div className="overflow-hidden bg-transparent px-2 sm:px-4">
      <div
        data-sky-clear="text"
        className="bg-transparent text-base sm:text-lg md:text-xl lg:text-2xl text-blue-300 mb-4 leading-relaxed"
      >
        <Words text="Frontend Engineer at Razorpay" at={800} step={90} duration={500} />
      </div>
    </div>
    <div className="mt-6 overflow-hidden bg-transparent px-2 sm:px-4">
      {/* The dashboards were only ever half of it. The same line, carried one
          clause further, is the whole job: the reporting UI and the Airflow
          and Spark work that fills it. Said here rather than in the subtitle
          above, which stays the literal job title. */}
      <div
        data-sky-clear="text"
        className="bg-transparent text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 leading-relaxed"
      >
        <Words
          text="I build the screens businesses use to understand their money — and the pipelines behind them."
          at={1200}
          step={45}
          duration={600}
        />
      </div>
    </div>
  </div>
);

export default HeroLines;
