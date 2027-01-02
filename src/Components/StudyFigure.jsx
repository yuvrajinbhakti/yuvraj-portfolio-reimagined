import { memo } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import useEvidenceRow from '../hooks/useEvidenceRow';
import BoltIcon from './BoltIcon';

/*
 * The picture beside a section of a case study.
 *
 * A section used to be a paragraph of two hundred words, fifteen of them in
 * a row, and the page was read by nobody. Each one now says its point in two
 * or three sentences and shows it: the two screens that end up different, the
 * share of pairs that failed, the bar that proves the test can fail.
 *
 * Every figure is drawn from numbers in its own section and no others, and
 * the edits in the first two were run through the published library to get
 * the text they show.
 *
 * Two sorts. One that needs a drawing of its own has a name and is drawn
 * here. One that is a plain shape (steps down a rail, two columns, a pair of
 * results, bars) is described beside its section in caseStudies.js, words and
 * all, and this file only knows how to draw the shape.
 *
 * Mostly HTML rather than SVG, so the words in them stay the size of words
 * on a phone instead of shrinking with the drawing.
 *
 * What is written here is the finished state. The state before, and the run
 * between the two when the figure comes on screen, is CSS (index.css, "Case
 * study figures"), keyed on data-live and behind the motion preference.
 */

const screen = 'study-screen rounded-md border border-white/10 bg-slate-950/50 px-2 py-1.5 sm:px-3';
const stepLabel = 'font-sans text-xs leading-snug text-white/60';

// How a thing came out, where a figure says so in colour: as type, and as a mark.
const TEXT_TONE = { good: 'text-emerald-300', warn: 'text-amber-300' };
const MARK_TONE = { good: 'bg-emerald-400', warn: 'bg-amber-400' };
const toneType = PropTypes.oneOf(['good', 'warn']);

/* ------------------------------------------------- two edits, as they land */

const COLLIDE = [
  {
    label: 'Both screens start the same',
    you: 'the cat sat',
    them: 'the cat sat',
  },
  {
    label: 'Each makes an edit, at the same moment',
    you: (
      <>
        the <ins className="rounded-sm bg-blue-400/20 text-blue-200 no-underline">big </ins>cat sat
      </>
    ),
    them: (
      <>
        the <del className="rounded-sm bg-amber-400/15 text-amber-200/80">cat </del>sat
      </>
    ),
  },
  {
    label: "Each applies the other's edit exactly as it was sent",
    you: 'the cat sat',
    them: 'the big sat',
    tone: 'border-amber-400/50',
    verdict: 'Two different documents. On your screen their delete removed your word.',
    verdictTone: 'text-amber-300',
  },
  {
    label: 'Shifted first: their delete moves from position 4 to 8',
    you: 'the big sat',
    them: 'the big sat',
    tone: 'border-emerald-400/50',
    verdict: 'The same document on both screens.',
    verdictTone: 'text-emerald-300',
  },
];

const Collide = () => (
  <div className="font-mono text-[12px] leading-6 sm:text-sm sm:leading-6">
    <div className="grid grid-cols-2 gap-x-3 font-sans text-sm font-semibold text-white">
      <p className="flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full bg-blue-400" />
        You add &ldquo;big&rdquo;
      </p>
      <p className="flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
        They delete &ldquo;cat&rdquo;
      </p>
    </div>
    {COLLIDE.map((step, i) => (
      <div key={step.label} className="study-step mt-3.5" style={{ '--i': i }}>
        <p className={stepLabel}>{step.label}</p>
        <div className="mt-1.5 grid grid-cols-2 gap-x-3 text-white/90">
          <p className={`${screen} ${step.tone ?? ''}`}>{step.you}</p>
          <p className={`${screen} ${step.tone ?? ''}`}>{step.them}</p>
        </div>
        {step.verdict && (
          <p className={`mt-1.5 font-sans text-xs font-semibold ${step.verdictTone}`}>{step.verdict}</p>
        )}
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------ the diamond */

const BLUE = '#60a5fa';
const AMBER = '#fbbf24';

const DIAMOND_NODES = [
  { id: 'start', x: 118, y: 12, w: 124, text: 'the cat sat', i: 0 },
  { id: 'you', x: 6, y: 110, w: 148, text: 'the big cat sat', i: 2 },
  { id: 'them', x: 232, y: 110, w: 96, text: 'the sat', i: 2 },
  { id: 'end', x: 118, y: 208, w: 124, text: 'the big sat', i: 4, end: true },
];

const DIAMOND_EDGES = [
  { d: 'M150 46 L98 106', color: BLUE, tip: 'tip-you', label: ['you add', '"big " at 4'], lx: 110, ly: 68, anchor: 'end', i: 1 },
  { d: 'M210 46 L268 106', color: AMBER, tip: 'tip-them', label: ['they delete', '4 at 4'], lx: 254, ly: 68, anchor: 'start', i: 1 },
  { d: 'M98 144 L150 204', color: AMBER, tip: 'tip-them', label: ['their delete,', 'now at 8'], lx: 110, ly: 178, anchor: 'end', i: 3 },
  { d: 'M268 144 L210 204', color: BLUE, tip: 'tip-you', label: ['your add,', 'still at 4'], lx: 254, ly: 178, anchor: 'start', i: 3 },
];

// Labels sit on two lines so the whole drawing fits a phone without scrolling.
const Diamond = () => (
  <svg
    viewBox="0 0 360 252"
    role="img"
    aria-label="Two edits from the same text, applied in either order, ending on the same text"
    className="mx-auto block w-full max-w-[460px]"
  >
    <defs>
      {[
        ['tip-you', BLUE],
        ['tip-them', AMBER],
      ].map(([id, color]) => (
        <marker key={id} id={id} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill={color} />
        </marker>
      ))}
    </defs>
    {DIAMOND_EDGES.map((edge) => (
      <g key={edge.d} className="study-step" style={{ '--i': edge.i }}>
        <path d={edge.d} fill="none" stroke={edge.color} strokeWidth="1.6" markerEnd={`url(#${edge.tip})`} />
        <text y={edge.ly} textAnchor={edge.anchor} fill={edge.color} className="text-[11px] font-medium">
          {edge.label.map((line, row) => (
            <tspan key={line} x={edge.lx} dy={row ? 13 : 0}>
              {line}
            </tspan>
          ))}
        </text>
      </g>
    ))}
    {DIAMOND_NODES.map((node) => (
      <g key={node.id} className="study-step" style={{ '--i': node.i }}>
        <rect
          x={node.x}
          y={node.y}
          width={node.w}
          height="34"
          rx="8"
          className={node.end ? 'fill-emerald-400/10 stroke-emerald-400/70' : 'fill-white/[0.05] stroke-white/25'}
          strokeWidth="1.2"
        />
        <text x={node.x + node.w / 2} y={node.y + 21.5} textAnchor="middle" className="fill-white font-mono text-[12px]">
          {node.text}
        </text>
      </g>
    ))}
  </svg>
);

/* ------------------------------------------------- one order for everyone */

const PEERS = [0, 1, 2, 3, 4, 5];

const Doc = ({ x, y, color }) => (
  <g>
    <rect x={x} y={y - 11} width="18" height="22" rx="3" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.2" />
    <path d={`M${x + 4} ${y - 4} h10 M${x + 4} ${y + 1} h10 M${x + 4} ${y + 6} h6`} stroke={color} strokeWidth="1.2" strokeLinecap="round" />
  </g>
);
Doc.propTypes = { x: PropTypes.number, y: PropTypes.number, color: PropTypes.string };

const Fan = ({ server }) => (
  <svg viewBox="0 0 200 84" aria-hidden="true" className="mt-3 block w-full max-w-[15rem]">
    {PEERS.map((peer) => (
      <g key={peer}>
        <path d={`M16 ${10 + peer * 12.8} L92 42`} stroke="rgb(255 255 255 / 0.22)" strokeWidth="1" />
        <circle cx="14" cy={10 + peer * 12.8} r="3.2" fill="rgb(255 255 255 / 0.75)" />
      </g>
    ))}
    {server ? (
      <>
        <rect x="78" y="30" width="46" height="24" rx="12" fill="#0b1224" stroke="rgb(255 255 255 / 0.45)" />
        <text x="101" y="46" textAnchor="middle" className="fill-white/85 text-[10px] font-medium">
          server
        </text>
        <path d="M124 42 L158 42" stroke="#34d399" strokeWidth="1.4" />
        <Doc x={162} y={42} color="#34d399" />
      </>
    ) : (
      <>
        <circle cx="92" cy="42" r="2.5" fill="rgb(255 255 255 / 0.5)" />
        <path d="M92 42 L158 22 M92 42 L158 62" stroke={AMBER} strokeWidth="1.4" fill="none" />
        <Doc x={162} y={22} color={AMBER} />
        <Doc x={162} y={62} color={AMBER} />
      </>
    )}
  </svg>
);
Fan.propTypes = { server: PropTypes.bool };

/* ------------------------------------------------------ results, side by side */

// A question each, and how it came out in one large word or number.
const Panels = ({ panels }) => (
  <div className="grid gap-3 sm:grid-cols-2">
    {panels.map((panel, i) => (
      <div key={panel.title} className="study-step rounded-lg border border-white/10 bg-slate-950/40 p-4" style={{ '--i': i }}>
        <p className="text-sm font-semibold text-white">{panel.title}</p>
        <p className="mt-0.5 text-xs text-white/60">{panel.line}</p>
        {panel.art}
        <p className={`mt-3 text-2xl font-bold leading-none ${TEXT_TONE[panel.tone]}`}>{panel.result}</p>
        <p className="mt-1.5 text-xs text-white/60">{panel.note}</p>
      </div>
    ))}
  </div>
);
Panels.propTypes = {
  panels: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      line: PropTypes.string.isRequired,
      result: PropTypes.string.isRequired,
      tone: toneType.isRequired,
      note: PropTypes.string.isRequired,
      // A drawing between the question and the answer.
      art: PropTypes.node,
    })
  ).isRequired,
};

const ORDER = [
  {
    title: 'No server',
    line: 'Three edits can arrive in six orders',
    art: <Fan />,
    result: '2 documents',
    tone: 'warn',
    note: 'in about 3.6% of random sets of three edits',
  },
  {
    title: 'One server',
    line: 'The server gives every edit one place in line',
    art: <Fan server />,
    result: '1 document',
    tone: 'good',
    note: '0 mismatches in 200,000 sets',
  },
];

const Order = () => <Panels panels={ORDER} />;

/* ------------------------------------------------ the share that diverged */

// Two hundred squares, a hundred pairs each. 37 and 200 share no factor, so
// this visits every square once and the first 32 of them are 16%: the failed
// pairs, scattered the way random failures are.
const CELLS = Array.from({ length: 200 }, (_, index) => index);
const failed = (index) => (index * 37 + 11) % 200 < 32;

const Grid = ({ after }) => (
  <div className="grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px]" aria-hidden="true">
    {CELLS.map((cell) => (
      <span
        key={cell}
        className={`study-cell aspect-square rounded-[2px] ${!after && failed(cell) ? 'study-cell--failed bg-amber-400' : 'bg-blue-400/70'}`}
        style={{ '--i': cell }}
      />
    ))}
  </div>
);
Grid.propTypes = { after: PropTypes.bool };

// What was run and how it came out, on one line above its grid or its bar.
const Tally = ({ title, figure, words, tone, className }) => (
  <p className={`flex items-baseline justify-between gap-3 text-sm ${className}`}>
    <span className="font-semibold text-white">{title}</span>
    <span className={tone}>
      <strong className="text-lg font-bold">{figure}</strong> {words}
    </span>
  </p>
);
Tally.propTypes = {
  title: PropTypes.string.isRequired,
  figure: PropTypes.string.isRequired,
  words: PropTypes.string.isRequired,
  tone: PropTypes.string.isRequired,
  className: PropTypes.string.isRequired,
};

const Pairs = () => (
  <div className="space-y-5">
    <div>
      <Tally className="mb-2" title="Before the fix" figure="16.2%" words="of 20,000 pairs diverged" tone="text-amber-300" />
      <Grid />
    </div>
    <div>
      <Tally className="mb-2" title="After" figure="0" words="of 920,000 checks diverged" tone="text-blue-200" />
      <Grid after />
    </div>
  </div>
);

const Diverged = () => (
  <div>
    <Tally className="mb-2" title="Two edits, both orders" figure="16.2%" words="came back different" tone="text-amber-300" />
    <Grid />
  </div>
);

/* --------------------------------------------- a test that is seen to fail */

// A count each out of the same total, as a bar.
const Bars = ({ of, rows }) => (
  <div className="space-y-4">
    {rows.map((row) => (
      <div key={row.title}>
        <Tally className="mb-1.5" title={row.title} figure={row.count.toLocaleString('en-US')} words={row.words} tone={TEXT_TONE[row.tone]} />
        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <div className={`study-bar h-full rounded-full ${MARK_TONE[row.tone]}`} style={{ width: `${(row.count / of) * 100}%` }} />
        </div>
      </div>
    ))}
  </div>
);
Bars.propTypes = {
  of: PropTypes.number.isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
      words: PropTypes.string.isRequired,
      tone: toneType.isRequired,
    })
  ).isRequired,
};

const CONTROL = [
  { title: 'ot-core', count: 0, words: 'wrong', tone: 'good' },
  { title: 'A transform that does nothing', count: 46990, words: 'wrong', tone: 'warn' },
];

const Control = ({ study }) => (
  <div>
    <Bars of={100000} rows={CONTROL} />
    <p className="mt-3 text-xs text-white/60">Out of the same 100,000 random pairs, same seed.</p>
    {study.proof && (
      <Link to={study.proof.to} className="btn-secondary mt-4 min-h-[44px] px-4 py-2 text-sm">
        <BoltIcon className="h-4 w-4" />
        Run it in your browser
      </Link>
    )}
  </div>
);
Control.propTypes = { study: PropTypes.object.isRequired };

/* ------------------------------------------------ which test found what */

const LAYERS = [
  { where: 'The transform itself', how: 'Random pairs of edits, run in both orders', bugs: 3 },
  { where: 'The visualiser page', how: 'Starting a run in a hidden tab', bugs: 1 },
  { where: 'Server fan-out and reconnects', how: 'A playground with a network you can break', bugs: 2 },
  { where: 'Client and server on a real socket', how: 'Six tests over an actual WebSocket', bugs: 3 },
  { where: 'Handling of malformed operations', how: 'Hostile, hand-built input', bugs: 2 },
];

const Layers = () => (
  <ul>
    {LAYERS.map((layer, i) => (
      <li
        key={layer.where}
        className="study-step grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 border-t border-white/10 py-3 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_auto]"
        style={{ '--i': i }}
      >
        <p className="text-sm font-semibold text-white">{layer.where}</p>
        <p className="col-start-1 text-xs text-white/60 sm:col-start-2 sm:text-sm">{layer.how}</p>
        <p className="col-start-2 row-span-2 row-start-1 flex items-center gap-2 sm:col-start-3 sm:row-span-1" aria-label={`${layer.bugs} bugs`}>
          <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: layer.bugs }, (_, bug) => (
              <span key={bug} className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            ))}
          </span>
          <strong className="w-4 text-right text-lg font-bold leading-none text-white" aria-hidden="true">
            {layer.bugs}
          </strong>
        </p>
      </li>
    ))}
  </ul>
);

/* ------------------------------------------------------------ the limit */

const Limit = () => (
  <div className="font-mono text-[13px] leading-6 sm:text-base sm:leading-7">
    <div className="study-step" style={{ '--i': 0 }}>
      <p className={stepLabel}>They delete six characters. You type X inside them, at the same moment.</p>
      <p className={`${screen} mt-1.5 text-white/90`}>
        hel
        <span className="rounded-sm bg-amber-400/15 text-amber-200/80 line-through">
          lo <span className="rounded-sm bg-blue-400/25 px-0.5 text-blue-200">X</span>wor
        </span>
        ld
      </p>
    </div>
    <div className="study-step mt-3.5" style={{ '--i': 1 }}>
      <p className={stepLabel}>Both screens end with</p>
      <p className={`${screen} mt-1.5 text-white/90`}>helld</p>
      <p className="mt-1.5 font-sans text-xs font-semibold text-amber-300">The X is gone, on both.</p>
    </div>
  </div>
);

/* ------------------------------------------------------------ downloads */

const DAYS = [
  { count: 148, label: '1.0.0 published', published: true },
  { count: 637, label: '4 more releases', published: true },
  { count: 26, label: 'no release' },
  { count: 24, label: 'no release' },
  { count: 11, label: 'no release' },
];
const PEAK = 637;

const Downloads = () => (
  <div>
    <div className="flex h-44 items-end gap-2 sm:gap-4" aria-hidden="true">
      {DAYS.map((day, i) => (
        <div key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end">
          <p className={`mb-1 text-center text-sm font-bold ${day.published ? 'text-blue-200' : 'text-white/80'}`}>{day.count}</p>
          <div
            className={`study-column min-h-[2px] rounded-t ${day.published ? 'bg-blue-400' : 'bg-white/45'}`}
            style={{ height: `${(day.count / PEAK) * 78}%`, '--i': i }}
          />
        </div>
      ))}
    </div>
    <div className="mt-2 flex gap-2 border-t border-white/15 pt-2 sm:gap-4">
      {DAYS.map((day, i) => (
        <p key={i} className="min-w-0 flex-1 text-center text-[11px] leading-tight text-white/60 sm:text-xs">
          {day.label}
        </p>
      ))}
    </div>
    <p className="sr-only">
      Downloads per day: 148 and 637 on the two days with a release, then 26, 24 and 11 on three days without one.
    </p>
  </div>
);

/* ------------------------------------------------- the moments of a night */

// In the order they come. Between the two ends the number is how far the sun
// is under the horizon.
const NIGHT = ['sunset', '6\u00b0', '12\u00b0', '18\u00b0', 'deepest', '18\u00b0', '12\u00b0', '6\u00b0', 'sunrise'];

// The strip is inset by half a tick's share, so that it starts over the first
// mark and ends over the last.
const Night = () => (
  <div>
    <div className="mx-[5.55%] h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
      <div className="study-bar h-full rounded-full bg-[linear-gradient(to_right,#f59e0b,#1d4ed8_16%,#1e3a8a_30%,#020617_50%,#1e3a8a_70%,#1d4ed8_84%,#f59e0b)]" />
    </div>
    <ol className="mt-1.5 flex">
      {NIGHT.map((moment, i) => (
        <li key={i} className="study-step flex min-w-0 flex-1 flex-col items-center" style={{ '--i': i * 0.5 }}>
          <span className="h-2 w-px bg-white/40" aria-hidden="true" />
          <span className="mt-1 whitespace-nowrap text-[10px] text-white/80 sm:text-xs">{moment}</span>
        </li>
      ))}
    </ol>
  </div>
);

/* ------------------------------------------- one thing leading to the next */

// Down a rail, as the line at the page's edge runs: a mark a step, and the
// colour of a mark says how that step came out.
const Chain = ({ steps }) => (
  <ol>
    {steps.map((step, i) => (
      <li key={step.title} className="study-step relative flex gap-3 pb-4 last:pb-0" style={{ '--i': i }}>
        {i < steps.length - 1 && <span className="absolute -bottom-1.5 left-[4.5px] top-[1.125rem] w-px bg-white/15" aria-hidden="true" />}
        <span className={`mt-[5px] h-2.5 w-2.5 shrink-0 rounded-full ${MARK_TONE[step.tone] ?? 'bg-blue-400'}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{step.title}</p>
          {step.text && <p className="mt-0.5 text-sm leading-relaxed text-white/65">{step.text}</p>}
        </div>
      </li>
    ))}
  </ol>
);
Chain.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string.isRequired,
      text: PropTypes.string,
      tone: toneType,
    })
  ).isRequired,
};

/* --------------------------------------------------- two things, row by row */

// What was said and what was there, a model and the real value, a check before
// and after. With three headings the first column names the row. A cell is
// its words, or its words and how it came out; `tones` colours a whole column.
const Sides = ({ heads, rows, tones = [] }) => {
  const rowHeads = heads.length === 3;
  return (
    <table className={`w-full border-collapse text-left ${rowHeads ? '' : 'table-fixed'}`}>
      <thead>
        <tr>
          {heads.map((head) => (
            <th key={head} scope="col" className="pb-2 pr-4 text-xs font-medium text-white/60 last:pr-0">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="study-step border-t border-white/10 align-top" style={{ '--i': i }}>
            {row.map((cell, column) => {
              const { text, tone = tones[column] } = typeof cell === 'string' ? { text: cell } : cell;
              return rowHeads && column === 0 ? (
                <th key={column} scope="row" className="py-2.5 pr-4 text-sm font-semibold text-white">
                  {text}
                </th>
              ) : (
                <td key={column} className={`py-2.5 pr-4 text-sm last:pr-0 ${TEXT_TONE[tone] ?? 'text-white/80'}`}>
                  {text}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
Sides.propTypes = {
  heads: PropTypes.arrayOf(PropTypes.string).isRequired,
  rows: PropTypes.arrayOf(
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.shape({ text: PropTypes.string.isRequired, tone: toneType })]))
  ).isRequired,
  tones: PropTypes.arrayOf(toneType),
};

/* ------------------------------------------------------------------ api */

// Memoised: nothing a drawing is given changes, and the page around it
// re-renders at every section the reader scrolls past and each time a row
// goes live.
const FIGURES = {
  collide: { Draw: memo(Collide), caption: 'Run through the published library: these are the texts it produces.' },
  diamond: { Draw: memo(Diamond), caption: 'Whichever edit a screen applies first, it ends on the same text.' },
  order: { Draw: memo(Order), caption: 'Six screens, each receiving the same three edits in a different order.' },
  pairs: { Draw: memo(Pairs), caption: 'Top: a square per hundred pairs; amber ended in two different documents.' },
  diverged: { Draw: memo(Diverged), caption: "20,000 random pairs, a square per hundred. Every amber one is two people losing each other's work." },
  control: { Draw: memo(Control), caption: 'A test is only worth trusting once it has been seen to fail.' },
  layers: { Draw: memo(Layers), caption: 'Eleven in all. Each kind of test found what the one before it could not.' },
  limit: { Draw: memo(Limit), caption: 'Documented in the README rather than hidden in the code.' },
  downloads: { Draw: memo(Downloads), caption: 'Downloads per day. Traffic that only moves when I publish is not demand.' },
  night: {
    Draw: memo(Night),
    caption:
      'Sunset, then civil, nautical and astronomical dusk as the sun passes six, twelve and eighteen degrees below the horizon, the deepest point, and the three dawns in reverse order to sunrise. The order is real; the spacing here is even.',
  },
};

// The plain shapes, by the `kind` a section gives.
const KINDS = {
  chain: memo(Chain),
  sides: memo(Sides),
  panels: memo(Panels),
  bars: memo(Bars),
};

const StudyFigure = ({ figure, study }) => {
  const { rowProps } = useEvidenceRow();
  const named = typeof figure === 'string';
  const { Draw, caption } = named ? FIGURES[figure] ?? {} : { Draw: KINDS[figure.kind], caption: figure.caption };
  if (!Draw) return null;

  return (
    <figure {...rowProps} className="study-figure mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
      {named ? <Draw study={study} /> : <Draw {...figure} />}
      <figcaption className="mt-4 text-xs leading-relaxed text-white/60">{caption}</figcaption>
    </figure>
  );
};

StudyFigure.propTypes = {
  // The name of a drawing here, or a plain shape described with its words.
  figure: PropTypes.oneOfType([
    PropTypes.oneOf(Object.keys(FIGURES)),
    PropTypes.shape({
      kind: PropTypes.oneOf(Object.keys(KINDS)).isRequired,
      caption: PropTypes.string.isRequired,
    }),
  ]).isRequired,
  study: PropTypes.object.isRequired,
};

export default StudyFigure;
