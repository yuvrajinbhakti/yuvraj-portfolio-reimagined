import GlassCard from './GlassCard';
import ProofFigure from './ProofFigure';
import usePageVitals from '../hooks/usePageVitals';

// `good` is what web.dev calls good, so a number has something to be read
// against. `waiting` stands in for it while there is no number yet.
const FIGURES = [
  {
    key: 'paint',
    print: (ms) => (ms / 1000).toFixed(2),
    unit: ' s',
    caption: 'until first contentful paint',
    good: 'good is under 1.8 s',
  },
  {
    key: 'shift',
    print: (score) => score.toFixed(2),
    caption: 'cumulative layout shift',
    good: 'good is under 0.1',
  },
  {
    key: 'slowest',
    print: (ms) => String(Math.round(ms)),
    unit: ' ms',
    caption: 'slowest answer to a click or a key',
    good: 'good is under 200 ms',
    // Scrolling is not a press, so someone can read to here without one.
    waiting: 'nothing pressed yet',
  },
];

/*
 * The last work sample: the page itself, measured where it is being read.
 *
 * Everything above this is a claim about work done somewhere else, and a
 * reader has to take the numbers on trust. This one they do not. It is the
 * visitor's own browser's record of this visit (see usePageVitals), on their
 * device and their connection, and it will say so when the page was slow for
 * them. A badge with a lab score on it would be a number from my machine;
 * this is the one from theirs.
 *
 * Set as the hero's proof is (ProofFigure), so the page ends on the same
 * kind of object it opened with. No count-up: these are readings, and one
 * that ran up from zero would be showing numbers that were never measured.
 *
 * Nothing is drawn in a browser that keeps none of this, or for a reading it
 * does not keep, so the row is one, two or three figures wide.
 */
const PageVitals = () => {
  const vitals = usePageVitals();
  const shown = FIGURES.filter(({ key }) => vitals[key] !== undefined);

  if (shown.length === 0) return null;

  return (
    <section aria-label="How this page performed in your browser" className="page-column pt-6 pb-6">
      <GlassCard tiltEffect={false} className="lit-panel p-5 sm:p-7 md:p-8">
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-12">
          <div>
            <p className="text-lg md:text-xl text-white/80 text-pretty">
              One more piece of work: <span className="font-semibold text-white">the page you are on</span>, as your
              browser measured it.
            </p>
            <p className="mt-2 text-sm text-white/65 text-pretty">
              Read from the Performance API in this tab. Open DevTools and it will tell you the same.
            </p>
          </div>
          <ul className="grid auto-cols-fr grid-flow-col">
            {shown.map(({ key, print, unit = '', caption, good, waiting }) => {
              const pending = vitals[key] === null;
              const reading = pending ? '' : print(vitals[key]);
              return (
                <ProofFigure
                  key={key}
                  unit={pending ? undefined : unit}
                  spoken={pending ? '' : `${reading}${unit}`}
                  caption={
                    <>
                      {caption}
                      <span className="mt-0.5 block text-white/70">{(pending && waiting) || good}</span>
                    </>
                  }
                >
                  {pending ? <span className="text-white/40">–</span> : reading}
                </ProofFigure>
              );
            })}
          </ul>
        </div>
      </GlassCard>
    </section>
  );
};

export default PageVitals;
