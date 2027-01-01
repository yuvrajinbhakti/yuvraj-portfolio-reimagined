import { useState, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * The one claim on this site a visitor can check themselves.
 *
 * Everything else here is assertion. "Built a collaborative editor" is a
 * sentence; so is "operational transformation"; so is every number in every
 * case study. A reader can believe them or not, and has no way to tell which
 * they should do — which is the ordinary condition of reading a portfolio, and
 * the reason most of them are skimmed rather than read.
 *
 * This runs the correctness proof for ot-core in the reader's own browser, on
 * their own machine, against a seed they can change. Ten thousand pairs of
 * concurrent edits, each applied in both orders, each pair checked for landing
 * on the same string. It is not a recording and it is not a claim about a test
 * suite that ran somewhere else once.
 *
 * The "break it" control matters as much as the pass. A test that cannot fail
 * proves nothing, and a green counter with no red counterpart is exactly what
 * a fabricated one would look like. ot-core ships an identity transform for
 * this — a transform that returns operations untouched — and swapping it in
 * diverges roughly half the pairs. Being able to watch it go red is what makes
 * the green mean anything.
 *
 * The library is imported on click, not on mount: nobody who does not press
 * the button pays a byte for it.
 */

const PAIRS = 10_000;

// The one collision everybody can follow, shown until there is a result.
const SIMPLEST = {
  doc: 'cat',
  a: { type: 'insert', content: 's', position: 3 },
  b: { type: 'delete', length: 1, position: 0 },
  left: 'ats',
  right: 'ats',
};

const Example = ({ example }) => {
  const { doc, a, b, left, right } = example;
  const op = (o) =>
    o.type === 'insert'
      ? `insert ${JSON.stringify(o.content)} at ${o.position}`
      : `delete ${o.length} at ${o.position}`;

  return (
    <div className="font-mono text-sm leading-relaxed">
      <div className="text-white/60">both of you start from</div>
      <div className="text-white/90 break-all">{JSON.stringify(doc)}</div>
      <div className="mt-3 text-white/60">the two edits, made at the same moment</div>
      <div className="text-blue-300">you · {op(a)}</div>
      <div className="text-amber-300">them · {op(b)}</div>
      {left === right ? (
        <>
          <div className="mt-3 text-white/60">either order has to give</div>
          <div className="text-emerald-300">{JSON.stringify(left)}</div>
        </>
      ) : (
        <>
          <div className="mt-3 text-white/60">and where each of you ended up</div>
          <div className="text-rose-300 break-all">yours · {JSON.stringify(left)}</div>
          <div className="text-rose-300 break-all">theirs · {JSON.stringify(right)}</div>
        </>
      )}
    </div>
  );
};

const opShape = PropTypes.shape({
  type: PropTypes.string,
  position: PropTypes.number,
  content: PropTypes.string,
  length: PropTypes.number,
});

Example.propTypes = {
  example: PropTypes.shape({
    doc: PropTypes.string,
    a: opShape,
    b: opShape,
    left: PropTypes.string,
    right: PropTypes.string,
  }).isRequired,
};

const ConvergenceProof = () => {
  const reduce = useReducedMotion();
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [seed, setSeed] = useState(42);
  const fuzz = useRef(null);

  // One dynamic import, cached. The module is a few kilobytes and it is the
  // real published package — the same code the demo and the library's own test
  // run against, not a copy written to look convincing in a portfolio.
  const load = useCallback(async () => {
    if (!fuzz.current) fuzz.current = await import('ot-core/fuzz');
    return fuzz.current;
  }, []);

  const run = useCallback(
    async (broken) => {
      setRunning(true);
      try {
        const { checkConvergence, identityTransform } = await load();
        // A frame, so the button's pressed state paints before the main thread
        // is taken. The work itself is tens of milliseconds; the point of
        // yielding is honesty about which part is slow, not the speed.
        await new Promise((r) => requestAnimationFrame(() => r()));
        const out = checkConvergence({
          pairs: PAIRS,
          seed,
          ...(broken ? { transform: identityTransform } : {}),
        });
        setResult({ ...out, broken, seed });
      } catch (err) {
        setResult({ error: err?.message || 'could not load ot-core' });
      } finally {
        setRunning(false);
      }
    },
    [load, seed]
  );

  const ran = result && !result.error;
  const diverged = ran && result.divergences > 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <div>
        <h3 className="text-2xl md:text-3xl font-bold text-white">Convergence, in your browser</h3>
        <p className="mt-3 text-base md:text-lg text-white/75 text-pretty">
          The demo at the top of this page merges edits as they come. This checks the promise under it:{' '}
          {PAIRS.toLocaleString()} random pairs of edits made at the same moment, each pair applied in both orders, and
          both orders landing on the same text. That is called{' '}
          <span className="font-semibold text-white">convergence</span>, and it is the whole job.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => run(false)}
            disabled={running}
            className="btn-primary min-h-[44px] px-5 py-2.5 text-sm sm:text-base"
          >
            {running ? 'Running…' : `Run ${PAIRS.toLocaleString()} edits`}
          </button>
          <button
            type="button"
            onClick={() => run(true)}
            disabled={running}
            className="btn-secondary min-h-[44px] px-5 py-2.5 text-sm sm:text-base"
          >
            Now break it
          </button>
          <label className="flex items-center gap-2 text-sm text-white/65">
            seed
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value) || 0)}
              className="w-24 min-h-[44px] px-3 py-1 rounded-lg bg-black/40 border border-white/20 text-white/90 font-mono text-base focus:outline-none focus:border-blue-400/60"
              aria-label="Random seed"
            />
          </label>
        </div>

        <p className="mt-5 text-sm text-white/65 text-pretty">
          This is the published{' '}
          <a
            href="https://www.npmjs.com/package/ot-core"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-blue-400"
          >
            ot-core
          </a>{' '}
          package, fetched when you press the button. Another seed makes another {PAIRS.toLocaleString()}.
        </p>
      </div>

      {/* One collision to look at until there is a result, and then the result
          where that was. aria-live, because the result is the whole point and
          should be told to somebody who pressed the button and cannot see it
          land. A floor on the height, so that the answer arriving moves
          nothing below it. */}
      <div
        aria-live="polite"
        className={`flex min-h-[17rem] flex-col justify-center rounded-xl border bg-slate-950/60 p-5 sm:p-6 transition-colors duration-300 ${
          diverged ? 'border-rose-400/40' : ran ? 'border-emerald-400/40' : 'border-white/10'
        }`}
      >
        {!result && <Example example={SIMPLEST} />}

        {result?.error && <p className="text-base text-rose-300">{result.error}</p>}

        {ran && (
          <motion.div
            key={`${result.seed} ${result.broken}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className={`text-5xl md:text-6xl font-bold tabular-nums ${diverged ? 'text-rose-300' : 'text-emerald-300'}`}>
              {result.divergences.toLocaleString()}
            </p>
            <p className="mt-1 text-base text-white/85">
              of {result.pairs.toLocaleString()} pairs ended on different text
            </p>
            <p className="mt-1 font-mono text-sm text-white/65">
              {result.ms}ms · seed {result.seed}
            </p>
            {!diverged && !result.broken && (
              <p className="mt-4 text-sm text-white/70 text-pretty">
                Now break it. A check that cannot fail is not worth passing.
              </p>
            )}
            {diverged && (
              <>
                <p className="mt-4 text-sm text-white/70 text-pretty">
                  {result.broken
                    ? 'That run left both edits as they were, which is what you get without operational transformation. One of the pairs it lost:'
                    : 'A real divergence. This should not happen; the seed above reproduces it exactly.'}
                </p>
                {result.examples?.[0] && (
                  <div className="mt-4 border-t border-white/10 pt-4">
                    <Example example={result.examples[0]} />
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ConvergenceProof;
