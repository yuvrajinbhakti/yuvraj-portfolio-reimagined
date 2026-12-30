import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { scrollBehavior } from '../utils/motion';

/*
 * The four things the prose says, in the order it says them.
 *
 * `label` and `note` name a paragraph, they do not summarise it: each is a
 * phrase or a figure the paragraph itself contains.
 *
 * `body` is Yuvraj's own copy, used as written. Every claim in it traces to
 * the Impact Inventory: ~15,000 merchants is D1 (measured), the self-serve
 * onboarding D2/C1, timezone handling B9, the E2E work B10, and the pipelines
 * clause is FY27 §2 and §8 — the Datasink → Prism cutover and the 90-DAG
 * Airflow 3 migration. No figure here appears anywhere else on the page; the
 * cards below it carry their own and the experience block is the record they
 * link to.
 */
const PARTS = [
  {
    label: 'At Razorpay',
    note: 'Since July 2024',
    body: (
      <>
        I&apos;m a frontend engineer at Razorpay, working on reporting and data
        products. I joined as an intern in July 2024 and went full-time a year
        later. Since then I&apos;ve been the sole frontend engineer across parts of
        the data platform, shipping everything from self-serve onboarding and
        reporting workflows to timezone edge cases, E2E infrastructure, and —
        for most of this year — the change-data-capture and Airflow pipelines
        underneath all of it.
      </>
    ),
  },
  {
    label: 'Behind the UI',
    note: '~15,000 merchants',
    body: (
      <>
        Earlier, I built the frontend for an embedded analytics product now live
        for{' '}
        <strong className="text-white font-semibold">~15,000 merchants</strong>.
        These days I spend as much time understanding what happens behind the UI
        as I do building the UI itself — migrations, APIs, distributed systems,
        failures, and all the unglamorous machinery that makes a data product
        actually work.
      </>
    ),
  },
  {
    label: 'Outside work',
    note: 'An editor, a package, this site',
    body: (
      <>
        Outside work, I build things mostly because I&apos;m curious. I built a
        real-time collaborative editor, discovered that my merge logic was wrong,
        tore it apart, and eventually extracted the corrected operational-transform
        core into an npm package. I also built this site — including the page
        about{' '}
        {/* A router Link, not the absolute localhost URL from the draft: that
            would have shipped a dead link to anyone not running the dev
            server. */}
        <Link
          to="/work/the-sky"
          className="text-white underline decoration-white/25 underline-offset-4 hover:decoration-blue-400 transition-colors"
        >
          the sky
        </Link>
        , which is, fortunately, real.
      </>
    ),
  },
  {
    label: 'Why',
    note: 'Build, break, write it down',
    // The point of the other three, so it is set as one: see where it renders.
    closing: true,
    body: (
      <>
        I like building things, breaking them, figuring out why they broke, and
        writing about what I learned.
      </>
    ),
  },
];

// How far down the window the reading line sits, as a fraction of its height.
// A little above the middle, which is where eyes rest on a page that scrolls.
const READING_LINE = 0.42;
// How far past the line the rail puts a paragraph's first line. On the line
// exactly, a rounding error leaves it in the gap above and lights nothing new.
const PAST_THE_LINE = 24;

/*
 * Which part is being read, and a way to send the reader to one.
 *
 * "Being read" means crossing the reading line. The observer's root is
 * squeezed to that one line, so it reports exactly the crossings and nothing
 * in between — no scroll listener, no measuring. In the gap between two
 * paragraphs nothing intersects and the last answer stands.
 *
 * The parts are the children of whatever `column` is attached to.
 */
const useReadingPart = () => {
  const column = useRef(null);
  const [reading, setReading] = useState(0);

  useEffect(() => {
    const parts = [...column.current.children];
    const observer = new IntersectionObserver(
      (entries) => {
        const crossing = entries.find((entry) => entry.isIntersecting);
        if (crossing) setReading(parts.indexOf(crossing.target));
      },
      { rootMargin: `-${READING_LINE * 100}% 0px -${(1 - READING_LINE) * 100}% 0px` }
    );
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, []);

  // Onto the reading line, not the middle of the window: centred, a paragraph
  // can land with the line still inside the one above it, and the rail would
  // answer a click by lighting the wrong entry.
  const read = (index) => {
    const { top } = column.current.children[index].getBoundingClientRect();
    window.scrollTo({
      top: top + window.scrollY - window.innerHeight * READING_LINE + PAST_THE_LINE,
      behavior: scrollBehavior(),
    });
  };

  return { column, reading, read };
};

/*
 * A read-along, not a wall.
 *
 * The words alone were four paragraphs in one grey, a screen and a half of it,
 * with nothing to say how long it went on or what was in it. Here the
 * paragraph being read is lit and the rest step back, and on a wide screen a
 * rail beside the text names the four parts and follows along — so the section
 * can be taken in at a glance, entered anywhere, and read at the reader's pace
 * with the page keeping their place.
 *
 * Its own component so that the place being kept is its state alone: held in
 * About, every paragraph crossed would re-render the cards and the timeline
 * below it.
 */
const AboutReadAlong = () => {
  const { column, reading, read } = useReadingPart();

  return (
    <div className="w-full max-w-5xl mx-auto mb-14 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <nav aria-label="About, part by part" className="hidden lg:block">
        <ol className="sticky top-28 border-l border-white/10">
          {PARTS.map((part, index) => (
            <li key={part.label}>
              <button
                type="button"
                onClick={() => read(index)}
                aria-current={reading === index ? 'true' : undefined}
                className={`group -ml-px block w-full border-l-2 py-2.5 pl-4 text-left transition-colors duration-300 ${
                  reading === index ? 'border-blue-400' : 'border-transparent hover:border-white/30'
                }`}
              >
                <span
                  className={`block text-base font-semibold transition-colors duration-300 ${
                    reading === index ? 'text-white' : 'text-white/60 group-hover:text-white'
                  }`}
                >
                  {part.label}
                </span>
                <span className="block text-sm text-white/55">{part.note}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div
        ref={column}
        className="max-w-2xl mx-auto lg:mx-0 space-y-7 text-[17px] md:text-lg leading-relaxed"
      >
        {PARTS.map((part, index) => {
          const lit = reading === index;
          // The closing line is larger and off a rule, where the eye lands
          // when the reading is done, and it never steps back as far as the
          // paragraphs do: a conclusion greyed out looks disabled. The dim
          // paragraphs are still 5:1 on the night sky behind them.
          return part.closing ? (
            <div
              key={part.label}
              className={`transition-colors duration-500 ${lit ? 'text-white' : 'text-white/75'}`}
            >
              <p className="border-l-2 border-blue-400/60 pl-5 text-xl md:text-2xl font-medium leading-snug">
                {part.body}
              </p>
            </div>
          ) : (
            <div
              key={part.label}
              className={`transition-colors duration-500 ${lit ? 'text-white/90' : 'text-white/55'}`}
            >
              {/* The rail's label, where there is no rail beside the text. */}
              <p className="lg:hidden mb-1.5 text-sm font-semibold text-blue-300">{part.label}</p>
              <p>{part.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AboutReadAlong;
