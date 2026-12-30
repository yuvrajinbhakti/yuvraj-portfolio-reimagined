import { memo } from 'react';
import PropTypes from 'prop-types';
import CountUp from './CountUp';

/*
 * The figure beside a line of the experience record.
 *
 * Each one is drawn from the numbers in the sentence next to it and from
 * nothing else, so the drawing can be checked against the words: four or five
 * days and one, 95 days against five years to scale, ninety cells for ninety
 * DAGs. A claim that has a quantity gets its shape; one that has only a count
 * gets the count, large.
 *
 * What is written here is the finished state. The state before — and the run
 * from one to the other when the row comes on screen — is CSS, in index.css
 * under "Experience", keyed on the row's data-live and behind the motion
 * preference. So with reduced motion the figures are simply there, finished.
 *
 * The drawings take no props and are memoised: the row re-renders when it
 * goes live, which is the frame the transitions start in, and nothing in a
 * drawing changes then.
 */

const BLUE = '#60a5fa';
const WHITE = (alpha) => `rgb(255 255 255 / ${alpha})`;
const label = { fontSize: 10, fontWeight: 500, fill: WHITE(0.6) };
const strong = { fontSize: 10, fontWeight: 700, fill: '#fff' };

// Every drawing sits in a 144 × 56 box with this much room either side, for
// strokes and round caps.
const LEFT = 10;
const RIGHT = 134;
const WIDTH = RIGHT - LEFT;

// "Four or five days → one." The four that went fall away from the far end
// and the one that is left turns last. The fifth is the "or five": fainter
// than the rest, before and after.
const DAYS = [0, 1, 2, 3, 4];
const Days = memo(() =>
  DAYS.map((day) => (
    <rect
      key={day}
      className={`experience-figure__day ${day === 4 ? 'experience-figure__day--maybe' : ''}`}
      style={{ '--i': 4 - day }}
      x={LEFT + day * 26}
      y={18}
      width={20}
      height={20}
      rx={4}
      fill={day === 0 ? BLUE : 'transparent'}
      stroke={day === 0 ? 'transparent' : WHITE(day === 4 ? 0.14 : 0.28)}
      strokeDasharray="3 3"
    />
  ))
);
Days.displayName = 'Days';

// 95 days against five years, on one scale: the sliver is 95 of 1,826 days.
const HISTORY_BEFORE = 95 / (5 * 365.25);
const History = memo(() => (
  <>
    <text x={LEFT} y={12} {...label}>95 days</text>
    <rect x={LEFT} y={17} width={WIDTH * HISTORY_BEFORE} height={7} rx={2} fill={WHITE(0.5)} />
    <text x={LEFT} y={40} {...strong}>5 years</text>
    <rect className="experience-figure__grow" style={{ '--from': HISTORY_BEFORE }} x={LEFT} y={45} width={WIDTH} height={7} rx={2} fill={BLUE} />
  </>
));
History.displayName = 'History';

// One source, two sinks. The old lane carries the traffic until the new one,
// which has been running beside it in shadow, is drawn solid.
const TO_OLD = 'M16 28 C 50 28, 52 12, 86 12';
const TO_NEW = 'M16 28 C 50 28, 52 44, 86 44';
const Cutover = memo(() => (
  <>
    <path className="experience-figure__retire" d={TO_OLD} fill="none" stroke={WHITE(0.7)} strokeWidth={1.5} opacity={0.3} />
    <path d={TO_NEW} fill="none" stroke={WHITE(0.3)} strokeWidth={1.5} strokeDasharray="2 4" />
    <path className="experience-figure__draw" d={TO_NEW} pathLength={1} fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" strokeDasharray={1} />
    <circle cx={16} cy={28} r={4} fill="#fff" />
    <circle className="experience-figure__retire" cx={90} cy={12} r={3.5} fill="#fff" opacity={0.3} />
    <circle className="experience-figure__pop" cx={90} cy={44} r={4} fill={BLUE} />
    <text x={99} y={15.5} {...label}>Datasink</text>
    <text x={99} y={47.5} {...strong}>Prism</text>
  </>
));
Cutover.displayName = 'Cutover';

// Ninety DAGs, one cell each. Fifteen by six so that no row or column reads
// as one of the five batches, whose sizes are not on this page.
const DAG_COLUMNS = 15;
const DAGS = Array.from({ length: 90 }, (_, index) => index);
const Dags = memo(() =>
  DAGS.map((dag) => (
    <rect
      key={dag}
      className="experience-figure__cell"
      style={{ '--i': dag }}
      x={13 + (dag % DAG_COLUMNS) * 8}
      y={5 + Math.floor(dag / DAG_COLUMNS) * 8}
      width={6}
      height={6}
      rx={1.5}
      fill={BLUE}
    />
  ))
);
Dags.displayName = 'Dags';

// 36% to 90%, then level: "sustained". Both heights are to scale on an axis
// of 0 to 100%; how far along the climb ends is not a date, only a shape.
const BASELINE = 50;
const rate = (percent) => BASELINE - percent * 0.44;
const PassRate = memo(() => (
  <>
    <line x1={LEFT} y1={BASELINE} x2={RIGHT} y2={BASELINE} stroke={WHITE(0.14)} />
    <path
      className="experience-figure__draw"
      d={`M${LEFT} ${rate(36)} L92 ${rate(90)} L${RIGHT} ${rate(90)}`}
      pathLength={1}
      fill="none"
      stroke={BLUE}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={1}
    />
    <circle cx={LEFT} cy={rate(36)} r={3} fill={WHITE(0.7)} />
    <circle className="experience-figure__pop" cx={RIGHT} cy={rate(90)} r={3.5} fill={BLUE} />
    <text x={LEFT} y={BASELINE - 3} {...label}>36%</text>
    <text x={RIGHT} y={27} textAnchor="end" {...strong}>90%+</text>
  </>
));
PassRate.displayName = 'PassRate';

const DRAWINGS = { days: Days, history: History, cutover: Cutover, dags: Dags, passRate: PassRate };

const ExperienceFigure = ({ figure, live }) => {
  const Drawing = DRAWINGS[figure.kind];

  return (
    // Hidden from a screen reader whole: everything in it is in, or follows
    // from, the sentence beside it, and the sentence is the one worth hearing.
    // A number alone is also dropped on a phone, where the figure would sit
    // above the sentence and say its first words twice.
    <div aria-hidden="true" className={`w-36 shrink-0 ${Drawing ? 'mb-3 sm:mb-0' : 'hidden sm:block'}`}>
      {Drawing ? (
        // The viewBox starts inside the drawings' left margin, so a
        // drawing's edge sits over its caption's.
        <svg viewBox="8 0 144 56" className="block w-full overflow-visible">
          <Drawing />
        </svg>
      ) : (
        <p className="text-3xl font-bold leading-none text-white">
          {figure.before}
          {typeof figure.value === 'number' ? <CountUp to={figure.value} play={live} /> : figure.value}
          {figure.after}
        </p>
      )}
      <p className="mt-1.5 text-xs text-white/55">{figure.caption}</p>
    </div>
  );
};

ExperienceFigure.propTypes = {
  figure: PropTypes.shape({
    // A drawing by name, or "count" for `value` set large.
    kind: PropTypes.oneOf([...Object.keys(DRAWINGS), 'count']).isRequired,
    caption: PropTypes.string.isRequired,
    // A number runs up to itself; a string ("1st") is printed as it is.
    value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    // Printed either side of the value, as in HeroProof.
    before: PropTypes.string,
    after: PropTypes.string,
  }).isRequired,
  // True once the row is on screen. The CSS reads the row; a count needs telling.
  live: PropTypes.bool.isRequired,
};

export default ExperienceFigure;
