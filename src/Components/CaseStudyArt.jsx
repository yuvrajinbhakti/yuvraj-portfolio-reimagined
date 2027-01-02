import { memo, useRef } from 'react';
import PropTypes from 'prop-types';
import { useInView } from 'framer-motion';
import { MORPH } from '../utils/morph';

/**
 * A mark and a diagram for each case study.
 *
 * Inline SVG rather than image files, for the same reason the rest of this site
 * avoids them: no request, no asset to keep in step with the writing, correct at
 * every size, and it inherits the page's colours instead of carrying its own
 * background into a dark layout.
 *
 * The marks are isometric — a 30-degree skew, a lit face, a shaded face, one
 * soft shadow — which is the drawn version of the rendered-3D look rather than
 * an actual render. Saying so matters: they are hand-authored geometry, and if
 * you look closely that is what you will find.
 *
 * The diagrams are the part worth having. Each one is drawn from something real
 * in the project it belongs to — the client's actual state machine, the actual
 * order of a rebase, the actual Bézier loop out of WaveClipper.dart — so they
 * carry information rather than filling space above the prose.
 *
 * They also run. A drawing of a state machine that never changes state asks
 * the reader to animate it in their head; each one now plays its own sequence
 * on a loop while it is on screen (see Signal and Pulse below).
 */

/* ------------------------------------------------------------------ marks */

const Iso = ({ children, title }) => (
  <svg viewBox="0 0 120 120" role="img" aria-label={title} className="w-full h-full">
    <defs>
      <linearGradient id="lit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="100%" stopColor="#3b82f6" />
      </linearGradient>
      <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#1d4ed8" />
        <stop offset="100%" stopColor="#1e3a8a" />
      </linearGradient>
      <linearGradient id="warm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fcd34d" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <linearGradient id="warmSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="green" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6ee7b7" />
        <stop offset="100%" stopColor="#10b981" />
      </linearGradient>
      <linearGradient id="greenSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#047857" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%">
        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.30" />
        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="56" fill="url(#glow)" />
    {children}
    {/* The ground shadow. One ellipse is enough to sit a shape on a surface. */}
    <ellipse cx="60" cy="104" rx="30" ry="5" fill="#000" opacity="0.35" />
  </svg>
);
Iso.propTypes = { children: PropTypes.node, title: PropTypes.string };

/** Two documents merging into one — concurrent edits reaching one answer. */
const OtCoreMark = () => (
  <Iso title="Two documents converging into one">
    <g>
      <path d="M30 46 L60 30 L90 46 L60 62 Z" fill="url(#lit)" />
      <path d="M30 46 L60 62 L60 78 L30 62 Z" fill="url(#side)" />
      <path d="M90 46 L60 62 L60 78 L90 62 Z" fill="#1e40af" />
    </g>
    <g opacity="0.55">
      <path d="M30 66 L60 50 L90 66 L60 82 Z" fill="url(#lit)" />
      <path d="M30 66 L60 82 L60 96 L30 80 Z" fill="url(#side)" />
      <path d="M90 66 L60 82 L60 96 L90 80 Z" fill="#1e40af" />
    </g>
    <circle cx="60" cy="46" r="5" fill="#e0f2fe" />
  </Iso>
);

/** A server slab with two clients above it. */
const EditorMark = () => (
  <Iso title="Two clients above one server">
    <g>
      <path d="M26 74 L60 56 L94 74 L60 92 Z" fill="url(#lit)" />
      <path d="M26 74 L60 92 L60 100 L26 82 Z" fill="url(#side)" />
      <path d="M94 74 L60 92 L60 100 L94 82 Z" fill="#1e40af" />
    </g>
    <g>
      <path d="M22 44 L40 34 L58 44 L40 54 Z" fill="#bfdbfe" />
      <path d="M22 44 L40 54 L40 62 L22 52 Z" fill="#2563eb" />
      <path d="M58 44 L40 54 L40 62 L58 52 Z" fill="#1d4ed8" />
    </g>
    <g>
      <path d="M62 44 L80 34 L98 44 L80 54 Z" fill="#bfdbfe" />
      <path d="M62 44 L80 54 L80 62 L62 52 Z" fill="#2563eb" />
      <path d="M98 44 L80 54 L80 62 L98 52 Z" fill="#1d4ed8" />
    </g>
    <path d="M40 62 L60 72 M80 62 L60 72" stroke="#93c5fd" strokeWidth="1.5" opacity="0.7" />
  </Iso>
);

/** A sealed slab with a keyhole — encrypted, and it expires. */
const FileMark = () => (
  <Iso title="A sealed document">
    <g>
      <path d="M32 56 L60 40 L88 56 L60 72 Z" fill="url(#green)" />
      <path d="M32 56 L60 72 L60 92 L32 76 Z" fill="url(#greenSide)" />
      <path d="M88 56 L60 72 L60 92 L88 76 Z" fill="#065f46" />
    </g>
    <path d="M52 50 a8 8 0 0 1 16 0" fill="none" stroke="#d1fae5" strokeWidth="3" strokeLinecap="round" />
    <circle cx="60" cy="56" r="4" fill="#022c22" />
  </Iso>
);

/** A phone with the scalloped edge the app is actually about. */
const MoneyZoldMark = () => (
  <Iso title="A phone with a scalloped panel">
    <g>
      {/* Top face, then the two sides — a slab lying back, read as a handset. */}
      <path d="M38 40 L66 24 L94 40 L66 56 Z" fill="url(#warm)" />
      <path d="M38 40 L66 56 L66 98 L38 82 Z" fill="url(#warmSide)" />
      <path d="M94 40 L66 56 L66 98 L94 82 Z" fill="#92400e" />
      {/* The scallop, on the lit side, in the mark as well as the diagram. */}
      <path
        d="M68 62 Q76 56 84 63 Q88 66 92 63 L92 71 Q88 74 84 71 Q76 64 68 70 Z"
        fill="#fffbeb"
        opacity="0.92"
      />
      <rect x="70" y="80" width="18" height="2.4" rx="1.2" fill="#fde68a" opacity="0.55" />
      <rect x="70" y="86" width="12" height="2.4" rx="1.2" fill="#fde68a" opacity="0.4" />
    </g>
  </Iso>
);

/* --------------------------------------------------------------- diagrams */

const frame = 'diagram-frame w-full rounded-xl border border-white/10 bg-white/[0.03] p-4 md:p-6';
const caption = 'mt-3 text-[11px] leading-relaxed text-white/60';
const label = 'fill-white/45 text-[9px]';
const stroke = 'stroke-white/25';

/*
 * The arrowhead, in every drawing that points at something.
 *
 * It was defined once, in the ot-core diagram, and referenced from two others
 * — which resolves only when that diagram happens to be in the same document,
 * so on their own pages the editor's and the file app's arrows had no heads.
 * An id is document-wide; depending on a sibling page's markup for it is not
 * a dependency anyone would find by reading either file.
 */
const Tip = () => (
  <defs>
    <marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
      <path d="M0 0 L7 3.5 L0 7 z" className="fill-white/35" />
    </marker>
  </defs>
);

const SKY = '#93c5fd';
const MINT = '#6ee7b7';
const GOLD = '#fcd34d';

/*
 * What moves. A signal is a short bright dash that runs along a connector; a
 * pulse lights the box it arrives at. Each carries --at, the fraction of the
 * drawing's loop at which it starts, so one drawing plays as one sequence.
 *
 * Both are invisible unless the drawing is on screen and motion is welcome:
 * the rules are in index.css, and a still drawing is complete without them.
 */
const Signal = ({ d, at, tone = SKY, long = false }) => (
  <path
    d={d}
    pathLength="1"
    className={long ? 'art-signal art-signal--long' : 'art-signal'}
    style={{ '--at': at, '--tone': tone }}
  />
);
Signal.propTypes = { d: PropTypes.string, at: PropTypes.number, tone: PropTypes.string, long: PropTypes.bool };

const Pulse = ({ at, tone = SKY, ...box }) => <rect {...box} className="art-pulse" style={{ '--at': at, '--tone': tone }} />;
Pulse.propTypes = { at: PropTypes.number, tone: PropTypes.string };

/** Everything that moves in a drawing, as one part of it and above the rest. */
const Signals = ({ children }) => (
  <g aria-hidden="true">
    {children}
  </g>
);
Signals.propTypes = { children: PropTypes.node };

const OT_STATES = [
  { x: 16, w: 138, name: 'synchronized', note: 'nothing in flight', tone: 'stroke-emerald-400/50', light: MINT, at: [0, 0.74] },
  { x: 190, w: 118, name: 'awaiting', note: 'one on the wire', tone: 'stroke-amber-400/50', light: GOLD, at: [0.13, 0.52] },
  { x: 344, w: 160, name: 'awaiting + buffer', note: 'and more behind it', tone: 'stroke-amber-400/50', light: GOLD, at: [0.29] },
];

/**
 * The client's three states, and what moves between them. Straight out of the
 * comment at the top of src/client.js.
 *
 * The loop is one full round trip: two edits out, two acknowledgements back.
 */
const OtCoreDiagram = () => (
  <svg
    viewBox="0 26 520 106"
    role="img"
    aria-label="The client state machine: synchronized, awaiting, and awaiting with buffer"
    className="w-full min-w-[460px]"
    style={{ '--loop': '8s' }}
  >
    <Tip />
    {OT_STATES.map((s) => (
      <g key={s.name}>
        <rect x={s.x} y="34" width={s.w} height="44" rx="9" className={`fill-white/[0.04] ${s.tone}`} strokeWidth="1" />
        <text x={s.x + s.w / 2} y="54" textAnchor="middle" className="fill-white/85 text-[11px] font-medium">{s.name}</text>
        <text x={s.x + s.w / 2} y="68" textAnchor="middle" className={label}>{s.note}</text>
      </g>
    ))}
    <path d="M154 48 L188 48" className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />
    <text x="171" y="42" textAnchor="middle" className={label}>edit</text>
    <path d="M308 48 L342 48" className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />
    <text x="325" y="42" textAnchor="middle" className={label}>edit</text>
    <path d="M249 82 C249 108, 85 108, 85 82" className={stroke} strokeWidth="1.2" fill="none" markerEnd="url(#tip)" />
    <text x="167" y="120" textAnchor="middle" className={label}>ack</text>
    <path d="M424 82 C424 96, 249 96, 249 82" className={stroke} strokeWidth="1.2" fill="none" markerEnd="url(#tip)" />
    <text x="336" y="104" textAnchor="middle" className={label}>ack, then the next buffered edit goes</text>
    <Signals>
      {OT_STATES.flatMap((s) =>
        s.at.map((at) => <Pulse key={`${s.name}${at}`} x={s.x} y="34" width={s.w} height="44" rx="9" at={at} tone={s.light} />),
      )}
      <Signal d="M154 48 L188 48" at={0.05} tone={GOLD} />
      <Signal d="M308 48 L342 48" at={0.21} tone={GOLD} />
      <Signal d="M424 82 C424 96, 249 96, 249 82" at={0.4} tone={MINT} long />
      <Signal d="M249 82 C249 108, 85 108, 85 82" at={0.62} tone={MINT} long />
    </Signals>
  </svg>
);

/** Two edits at the same index, and what the server does about it. */
const EditorDiagram = () => (
  <svg
    viewBox="0 24 520 126"
    role="img"
    aria-label="Two concurrent edits, transformed, converging"
    className="w-full min-w-[460px]"
    style={{ '--loop': '6s' }}
  >
    <Tip />
    <g>
      <rect x="16" y="30" width="150" height="34" rx="8" className="fill-blue-500/10 stroke-blue-400/40" strokeWidth="1" />
      <text x="91" y="51" textAnchor="middle" className="fill-blue-200 text-[11px] font-mono">insert(4, &quot;big &quot;)</text>
      <rect x="354" y="30" width="150" height="34" rx="8" className="fill-emerald-500/10 stroke-emerald-400/40" strokeWidth="1" />
      <text x="429" y="51" textAnchor="middle" className="fill-emerald-200 text-[11px] font-mono">remove(4, 4)</text>
    </g>
    <path d="M91 66 L091 86" className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />
    <path d="M429 66 L429 86" className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />
    <g>
      <rect x="176" y="86" width="168" height="34" rx="8" className="fill-white/[0.05] stroke-white/25" strokeWidth="1" />
      <text x="260" y="107" textAnchor="middle" className="fill-white/85 text-[11px] font-mono">transform(a, b, side)</text>
    </g>
    <path d="M91 86 C91 103, 172 103, 176 103" className={stroke} strokeWidth="1.2" fill="none" />
    <path d="M429 86 C429 103, 348 103, 344 103" className={stroke} strokeWidth="1.2" fill="none" />
    <path d="M260 120 L260 132" className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />
    <text x="260" y="146" textAnchor="middle" className="fill-white/70 text-[11px] font-mono">&quot;the big sat&quot; on both screens</text>
    <Signals>
      <Pulse x="16" y="30" width="150" height="34" rx="8" at={0} />
      <Pulse x="354" y="30" width="150" height="34" rx="8" at={0} tone={MINT} />
      <Signal d="M91 66 L91 86 C91 103, 172 103, 176 103" at={0.08} long />
      <Signal d="M429 66 L429 86 C429 103, 348 103, 344 103" at={0.08} tone={MINT} long />
      <Pulse x="176" y="86" width="168" height="34" rx="8" at={0.2} tone="#e2e8f0" />
      <Signal d="M260 120 L260 132" at={0.3} tone="#e2e8f0" />
      <text x="260" y="146" textAnchor="middle" className="art-flash text-[11px] font-mono" style={{ '--at': 0.38, '--tone': MINT }}>
        &quot;the big sat&quot; on both screens
      </text>
    </Signals>
  </svg>
);

const FILE_STEPS = [
  { x: 16, t: 'AES-256-GCM', n: 'tampering is detected,\nnot silently decrypted' },
  { x: 186, t: 'audit log', n: 'who opened what,\nand when' },
  { x: 356, t: 'expiry', n: 'the link stops working\nwithout anyone acting' },
];

/** Encrypt, log, expire. */
const FileDiagram = () => (
  <svg viewBox="0 24 520 84" role="img" aria-label="Encrypt, audit, expire" className="w-full min-w-[460px]" style={{ '--loop': '5s' }}>
    <Tip />
    {FILE_STEPS.map((s, i) => (
      <g key={s.t}>
        <rect x={s.x} y="30" width="148" height="60" rx="9" className="fill-emerald-500/[0.07] stroke-emerald-400/30" strokeWidth="1" />
        <text x={s.x + 74} y="50" textAnchor="middle" className="fill-emerald-100 text-[11px] font-medium">{s.t}</text>
        {s.n.split('\n').map((line, k) => (
          <text key={line} x={s.x + 74} y={64 + k * 12} textAnchor="middle" className={label}>{line}</text>
        ))}
        {i < 2 && <path d={`M${s.x + 150} 60 L${s.x + 184} 60`} className={stroke} strokeWidth="1.2" markerEnd="url(#tip)" />}
      </g>
    ))}
    <Signals>
      {FILE_STEPS.map((s, i) => (
        <Pulse key={s.t} x={s.x} y="30" width="148" height="60" rx="9" at={i * 0.2} tone={MINT} />
      ))}
      {FILE_STEPS.slice(0, 2).map((s, i) => (
        <Signal key={s.t} d={`M${s.x + 150} 60 L${s.x + 184} 60`} at={0.1 + i * 0.2} tone={MINT} />
      ))}
    </Signals>
  </svg>
);

/*
 * The loop WaveClipper.dart runs, at whatever width it is given: ten quadratic
 * curves along a baseline, control points alternating above and below it,
 * which is why the edge scallops instead of undulating. The proportions are
 * the Dart's. The Dart builds a clip region and so walks right to left; this
 * returns only the edge, in that same direction.
 */
const SEGMENTS = 10;
const scallopEdge = (x, width, baseline) => {
  const rise = width / 24;
  const dip = (width * 7) / 120;
  let d = `M${x + width} ${baseline}`;
  for (let i = 0; i < SEGMENTS; i++) {
    const cx = x + width - width / (SEGMENTS * 2) - (i * width) / SEGMENTS;
    const cy = i % 2 !== 0 ? baseline - rise : baseline + dip;
    const end = x + width - ((i + 1) * width) / SEGMENTS;
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${end.toFixed(1)} ${baseline}`;
  }
  return d;
};

const Handset = ({ x, children }) => (
  <g>
    <rect x={x} y="6" width="66" height="122" rx="11" className="fill-slate-950/60 stroke-white/30" strokeWidth="1.2" />
    <rect x={x + 26} y="11" width="14" height="3" rx="1.5" className="fill-white/25" />
    {children}
  </g>
);
Handset.propTypes = { x: PropTypes.number, children: PropTypes.node };

const HOME = { x: 19, width: 56, baseline: 50 };
const CURVE = { x: 128, width: 270, baseline: 48 };
const HOME_EDGE = scallopEdge(HOME.x, HOME.width, HOME.baseline);
const CURVE_EDGE = scallopEdge(CURVE.x, CURVE.width, CURVE.baseline);
const CARD_ROWS = [34, 68];

/**
 * MoneyZold is a phone app, so the drawing is two of its screens.
 *
 * It used to be the scalloped curve alone, correct and unexplained: a wave in
 * a box, with nothing to say it was the edge of a panel in a handset. The curve
 * is still here at a size where its ten segments can be counted, now between
 * the screen it comes from and the screen that shows the other thing worth
 * knowing about this project, a data layer that makes the cards wait three
 * seconds on purpose. That wait is the loop.
 */
const MoneyZoldDiagram = () => (
  <svg
    viewBox="0 0 520 152"
    role="img"
    aria-label="Two phone screens from the app: a home screen with a scalloped panel, that curve enlarged, and a cards screen that loads after three seconds"
    className="w-full min-w-[460px]"
    style={{ '--loop': '6s' }}
  >
    <defs>
      <linearGradient id="scallop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="mz-card" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#d97706" stopOpacity="0.75" />
      </linearGradient>
    </defs>

    <Handset x={14}>
      <rect x="24" y="24" width="22" height="3" rx="1.5" className="fill-white/35" />
      <rect x="24" y="31" width="14" height="3" rx="1.5" className="fill-white/20" />
      <rect x="62" y="23" width="9" height="9" rx="4.5" className="fill-white/20" />
      <path
        d={`${HOME_EDGE} L19 116 Q19 123 26 123 L68 123 Q75 123 75 116 Z`}
        fill="url(#scallop)"
        stroke="#fbbf24"
        strokeOpacity="0.7"
        strokeWidth="1"
      />
      <rect x="25" y="62" width="44" height="22" rx="4" className="fill-amber-300/20 stroke-amber-300/40" strokeWidth="0.8" />
      <rect x="25" y="92" width="30" height="3" rx="1.5" className="fill-amber-100/40" />
      <rect x="25" y="99" width="20" height="3" rx="1.5" className="fill-amber-100/25" />
    </Handset>

    <path d="M78 44 L126 28 M78 58 L126 92" className="stroke-white/15" strokeWidth="1" strokeDasharray="2 3" fill="none" />

    <g>
      <path
        d={`${CURVE_EDGE} L${CURVE.x} 92 L${CURVE.x + CURVE.width} 92 Z`}
        fill="url(#scallop)"
        stroke="#fbbf24"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      {Array.from({ length: SEGMENTS + 1 }, (_, i) => (
        <rect
          key={i}
          x={CURVE.x + (CURVE.width * i) / SEGMENTS - 1.8}
          y={CURVE.baseline - 1.8}
          width="3.6"
          height="3.6"
          rx="1.8"
          className="fill-amber-200/80"
        />
      ))}
    </g>

    <g>
      <text x="263" y="112" textAnchor="middle" className="fill-white/85 text-[11px] font-mono">WaveClipper.dart</text>
      <text x="263" y="126" textAnchor="middle" className={label}>ten Bézier segments, control points alternating high and low</text>
      <text x="47" y="144" textAnchor="middle" className={label}>home screen</text>
      <text x="465" y="144" textAnchor="middle" className={label}>cards, after a fake 3 s</text>
    </g>

    <Handset x={432}>
      <rect x="442" y="24" width="20" height="3" rx="1.5" className="fill-white/35" />
      <g className="mz-skeleton">
        {CARD_ROWS.map((y) => (
          <rect key={y} x="441" y={y} width="48" height="28" rx="5" className="fill-white/[0.07] stroke-white/20" strokeWidth="0.8" />
        ))}
      </g>
      <g className="mz-wait">
        <circle cx="465" cy="111" r="8" fill="none" className="stroke-white/15" strokeWidth="1.6" />
        <circle
          cx="465"
          cy="111"
          r="8"
          fill="none"
          stroke="#fcd34d"
          strokeWidth="1.6"
          strokeLinecap="round"
          pathLength="1"
          transform="rotate(-90 465 111)"
          className="mz-ring"
        />
        <text x="465" y="113.6" textAnchor="middle" className="fill-amber-100/80 text-[7px] font-medium">3s</text>
      </g>
      <g className="mz-loaded">
        {CARD_ROWS.map((y, i) => (
          <g key={y} opacity={i ? 0.7 : 1}>
            <rect x="441" y={y} width="48" height="28" rx="5" fill="url(#mz-card)" />
            <rect x="446" y={y + 6} width="8" height="6" rx="1.5" className="fill-amber-50/80" />
            <rect x="446" y={y + 19} width="26" height="2.4" rx="1.2" className="fill-amber-50/60" />
          </g>
        ))}
        <rect x="449" y="105" width="32" height="11" rx="5.5" className="fill-amber-300/25 stroke-amber-300/50" strokeWidth="0.8" />
      </g>
    </Handset>

    <Signals>
      <Signal d={CURVE_EDGE} at={0.56} tone="#fef3c7" long />
      <Signal d={HOME_EDGE} at={0.56} tone="#fef3c7" long />
    </Signals>
  </svg>
);

/* ------------------------------------------------------------------- api */

// The diagrams are memoised: they take nothing, and the card around one
// re-renders each time it crosses into or out of view.
const ART = {
  'ot-core': {
    Mark: OtCoreMark,
    Diagram: memo(OtCoreDiagram),
    caption: 'One operation on the wire at a time; the rest are composed while they wait.',
  },
  'real-time-code-editor': {
    Mark: EditorMark,
    Diagram: memo(EditorDiagram),
    caption: 'Both edits were written against "the cat sat", neither having seen the other.',
  },
  'secure-file-sharing': {
    Mark: FileMark,
    Diagram: memo(FileDiagram),
    caption: 'Every access answerable, and access that ends on a schedule.',
  },
  moneyzold: {
    Mark: MoneyZoldMark,
    Diagram: memo(MoneyZoldDiagram),
    caption:
      'The panel edge is ten quadratic Bézier segments, drawn here by the same rule as WaveClipper.dart. The cards arrive after the fake API has made them wait three seconds.',
  },
};

/**
 * The isometric mark for a case study, or nothing if it has none.
 *
 * Extra props land on the wrapper. The project cards use that to tag the mark
 * as one end of the card-to-page transition, and the page to name the other.
 */
export const CaseStudyMark = ({ slug, className = '', ...rest }) => {
  const art = ART[slug];
  if (!art) return null;
  return (
    <div className={className} aria-hidden="false" {...rest}>
      <art.Mark />
    </div>
  );
};
CaseStudyMark.propTypes = { slug: PropTypes.string.isRequired, className: PropTypes.string };

/**
 * The drawing on its own — no frame, no caption.
 *
 * The case study wraps it in both. A project card shows it bare, beside the
 * number it explains, and is only ever wide enough for it on a laptop: the
 * drawings are 520 units across and their smallest labels are 9, so anything
 * much under 460px puts type on screen that nobody can read.
 *
 * data-playing is what lets the drawing run: only while most of it is on
 * screen, so a page of four does not animate the ones still below the fold.
 * A card the stack has since covered is still on screen as far as this can
 * tell, and its drawing runs on underneath.
 */
export const CaseStudyDrawing = ({ slug, ...rest }) => {
  const ref = useRef(null);
  const playing = useInView(ref, { amount: 0.6 });
  const art = ART[slug];
  if (!art) return null;
  return (
    <div ref={ref} data-playing={playing ? '' : undefined} {...rest}>
      <art.Diagram />
    </div>
  );
};
CaseStudyDrawing.propTypes = { slug: PropTypes.string.isRequired };

/** The diagram for a case study, or nothing if it has none. */
export const CaseStudyDiagram = ({ slug }) => {
  const art = ART[slug];
  if (!art) return null;
  return (
    <figure className={frame}>
      {/* A floor on the width, and a scroller under it. Squeezing a 520-unit
          drawing into a 326px phone column shrinks its labels along with it,
          and an illegible diagram is worse than none. A scroller with
          nothing to say so is a diagram cut off at the frame, though, so
          where it is one it fades at the edge and says which way. */}
      <div className="diagram-scroll overflow-x-auto">
        <CaseStudyDrawing slug={slug} style={{ viewTransitionName: MORPH.art }} />
      </div>
      <p aria-hidden="true" className="diagram-frame__cue mt-2 text-[11px] text-white/60">
        Swipe sideways for the rest
      </p>
      <figcaption className={caption}>{art.caption}</figcaption>
    </figure>
  );
};
CaseStudyDiagram.propTypes = { slug: PropTypes.string.isRequired };

export default CaseStudyMark;
