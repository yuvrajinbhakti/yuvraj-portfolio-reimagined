import { memo } from 'react';
import PropTypes from 'prop-types';
import FigureCount from './FigureCount';
import { figureShape } from '../utils/figureShape';

/*
 * The figure beside a line of the experience record.
 *
 * Each one is drawn from the numbers in the sentence next to it and from
 * nothing else, so the drawing can be checked against the words: four or five
 * days and one, 95 days against five years to scale, ninety cells for ninety
 * DAGs. A claim that has a quantity gets its shape; one that has only a count
 * gets the count, large, with a mark beside it for each thing counted.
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
const label = { fontSize: 10, fontWeight: 500, fill: WHITE(0.75) };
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
    <text x={99} y={15.5} {...label}>old sink</text>
    <text x={99} y={47.5} {...strong}>new sink</text>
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

/*
 * Marks: what sits beside a count, in an 84 × 40 box of its own.
 *
 * A bare "4" or "~15k" left its row with nothing in it to look at, beside
 * rows that each had a drawing. These are the same number again as shapes,
 * one per unit, lit in the time the number takes to run up.
 */

// ~15,000 merchants: a square per thousand.
const THOUSANDS = Array.from({ length: 15 }, (_, index) => index);
const Thousands = memo(() =>
  THOUSANDS.map((k) => (
    <rect
      key={k}
      className="experience-figure__lit"
      style={{ '--i': k * 0.5 }}
      x={2 + (k % 5) * 13}
      y={1 + Math.floor(k / 5) * 13}
      width={10}
      height={10}
      rx={2.5}
      fill={BLUE}
    />
  ))
);
Thousands.displayName = 'Thousands';

// Weeks → 24 hours. "Weeks" is drawn as two, the fewest the word can mean:
// fourteen days, thirteen of which go, and the first is what is left.
const FORTNIGHT = Array.from({ length: 14 }, (_, index) => index);
const Turnaround = memo(() =>
  FORTNIGHT.map((day) => (
    <rect
      key={day}
      className="experience-figure__day"
      style={{ '--i': (13 - day) * 0.5 }}
      x={2 + (day % 7) * 11.5}
      y={8 + Math.floor(day / 7) * 14}
      width={8.5}
      height={8.5}
      rx={2}
      fill={day === 0 ? BLUE : 'transparent'}
      stroke={day === 0 ? 'transparent' : WHITE(0.42)}
      strokeDasharray="2 2"
    />
  ))
);
Turnaround.displayName = 'Turnaround';

// The first reading where there had been none: a line nobody could measure,
// and then a point on it.
const FirstSignal = memo(() => (
  <>
    <path d="M2 28 H48" fill="none" stroke={WHITE(0.3)} strokeWidth={1.5} strokeDasharray="2 4" />
    <path
      className="experience-figure__draw"
      d="M48 28 C58 28, 56 12, 66 12"
      pathLength={1}
      fill="none"
      stroke={BLUE}
      strokeWidth={2}
      strokeLinecap="round"
      strokeDasharray={1}
    />
    <circle className="experience-figure__pop" cx={66} cy={12} r={9} fill={BLUE} opacity={0.2} />
    <circle className="experience-figure__pop" cx={66} cy={12} r={4} fill={BLUE} />
  </>
));
FirstSignal.displayName = 'FirstSignal';

// Four engineers.
const PEOPLE = [0, 1, 2, 3];
const People = memo(() =>
  PEOPLE.map((person) => {
    const cx = 10 + person * 21;
    return (
      <g key={person} className="experience-figure__lit" style={{ '--i': person * 2 }} fill={BLUE}>
        <circle cx={cx} cy={10} r={5} />
        <path d={`M${cx - 8.5} 34 v-6 a8.5 8.5 0 0 1 17 0 v6 z`} />
      </g>
    );
  })
);
People.displayName = 'People';

// Eight languages and tools: the sentence names them, this counts them.
const KEYS = Array.from({ length: 8 }, (_, index) => index);
const Keys = memo(() =>
  KEYS.map((k) => (
    <rect
      key={k}
      className="experience-figure__lit"
      style={{ '--i': k }}
      x={2 + (k % 4) * 20.5}
      y={5 + Math.floor(k / 4) * 16}
      width={16.5}
      height={12}
      rx={3.5}
      fill={BLUE}
    />
  ))
);
Keys.displayName = 'Keys';

const MARKS = { thousands: Thousands, turnaround: Turnaround, firstSignal: FirstSignal, people: People, keys: Keys };

const ExperienceFigure = ({ figure, live }) => {
  const Drawing = DRAWINGS[figure.kind];
  const Marks = MARKS[figure.marks];

  return (
    // Hidden from a screen reader whole: everything in it is in, or follows
    // from, the sentence beside it, and the sentence is the one worth hearing.
    // A number alone is also dropped on a phone, where the figure would sit
    // above the sentence and say its first words twice.
    <div aria-hidden="true" className={`evidence-row__figure w-52 shrink-0 ${Drawing ? 'mb-3 sm:mb-0' : 'hidden sm:block'}`}>
      {Drawing ? (
        // The viewBox starts inside the drawings' left margin, so a
        // drawing's edge sits over its caption's.
        <svg viewBox="8 0 144 56" className="block w-full overflow-visible">
          <Drawing />
        </svg>
      ) : (
        // The number keeps a column of its own, so the marks start at the
        // same place in every row whether it reads "4" or "~15k".
        <div className="flex items-center gap-4">
          <FigureCount figure={figure} live={live} className="min-w-[4.5rem] shrink-0" />
          {Marks && (
            <svg viewBox="0 0 84 40" className="block w-28 shrink-0 overflow-visible">
              <Marks />
            </svg>
          )}
        </div>
      )}
      <p className="mt-1.5 text-xs text-white/55">{figure.caption}</p>
    </div>
  );
};

ExperienceFigure.propTypes = {
  figure: PropTypes.shape({
    // A drawing by name, or "count" for `value` set large.
    kind: PropTypes.oneOf([...Object.keys(DRAWINGS), 'count']).isRequired,
    // For a count: the shapes drawn beside it.
    marks: PropTypes.oneOf(Object.keys(MARKS)),
    caption: PropTypes.string.isRequired,
    ...figureShape,
  }).isRequired,
  // True once the row is on screen. The CSS reads the row; a count needs telling.
  live: PropTypes.bool.isRequired,
};

export default ExperienceFigure;
