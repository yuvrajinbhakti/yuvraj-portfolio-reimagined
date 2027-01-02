import { useState, useCallback, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { caseStudies } from '../constants/caseStudies';
import { RESUME_URL } from '../constants';
import { useCursorPresence } from '../contexts/cursorPresence';
import { HAS_PRESENCE_RELAY } from '../utils/presenceTransport';
// The same city and the same clock the sky in the background is drawn for.
// Two independent copies of "where he is" is how one of them ends up wrong.
import { OBSERVER, formatLocalTime } from '../constants/observer';
import useSunWindow from '../hooks/useSunWindow';

// The nav links that used to live here duplicated a bar that is fixed to the
// top of every page — the visitor could already see them without scrolling. A
// footer earns its place by offering something the header cannot: here, the
// long-form write-ups, which are otherwise two clicks deep.

const footerSocials = [
  {
    name: 'Email',
    href: 'mailto:yuvrajsinghnain03@gmail.com',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: 'https://github.com/yuvrajinbhakti/',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/yuvraj-singh-nain-76715921b/',
    icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  // The resume used to hang off a "Connect with Me" card in the middle of the
  // About section — one of four places the page stopped to ask for contact.
  // That card went, and with it the only visible link to the CV: ⌘K still had
  // it, but a resume nobody can find without knowing the shortcut exists is a
  // resume that isn't there. It belongs beside the other ways to reach him.
  {
    name: 'Resume',
    href: RESUME_URL,
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
  },
];

const EMAIL = 'yuvrajsinghnain03@gmail.com';

/**
 * The way back.
 *
 * The pill over the cursor layer can turn the cursors off, and if that were
 * the only control it would be a one-way door — the switch would vanish along
 * with the thing it switches. This is the counterpart: always present, states
 * plainly where the data goes, and hidden entirely on touch devices where
 * there is no pointer to mirror in the first place.
 *
 * The description is derived from the build rather than written down, because
 * it used to read "nothing is sent anywhere" and that stopped being true the
 * moment a relay was configured. A privacy claim that a config change can
 * quietly falsify is worse than no claim, so this one cannot drift: no relay
 * URL, no network sentence.
 */
const CURSOR_EXPLANATION = HAS_PRESENCE_RELAY
  ? 'Your pointer position is shared with other people reading this same page, and nothing else is. Trails stay in this browser.'
  : 'Cursor trails stay in this browser. Nothing is sent anywhere';

const CursorSetting = () => {
  const { enabled, setEnabled, supported } = useCursorPresence();
  if (!supported) return null;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => setEnabled(!enabled)}
      className="group inline-flex items-center gap-2 py-1.5 -my-1.5 text-white/60 hover:text-white/90 transition-colors"
      title={CURSOR_EXPLANATION}
    >
      <span
        aria-hidden="true"
        className={`relative h-3.5 w-6 flex-none rounded-full transition-colors duration-200 ${
          enabled ? 'bg-blue-500/70' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all duration-200 ${
            enabled ? 'left-3' : 'left-0.5'
          }`}
        />
      </span>
      <span className="text-sm">Cursor trails</span>
    </button>
  );
};

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  const scrimRef = useRef(null);
  useSunWindow(scrimRef);

  // Ticks on the minute rather than every second: a seconds display is a
  // moving element in the corner of every page, which is exactly the kind of
  // thing this site just spent a day removing.
  const [localTime, setLocalTime] = useState(() => formatLocalTime());

  useEffect(() => {
    const tick = () => setLocalTime(formatLocalTime());
    const now = new Date();
    const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    let interval;
    const timeout = setTimeout(() => {
      tick();
      interval = setInterval(tick, 60_000);
    }, msToNextMinute);
    return () => { clearTimeout(timeout); clearInterval(interval); };
  }, []);

  // An email address in a footer is nearly always going to be copied rather
  // than clicked — mailto: opens whatever the OS thinks is a mail client, which
  // for a lot of people is nothing useful. Copying is the action people
  // actually want, so it gets to be the primary one.
  const copyEmail = useCallback(async (event) => {
    if (!navigator.clipboard) return;      // let the mailto: fall through
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard refused. The click was already taken from the link, so
      // hand it back: otherwise it did nothing at all.
      setCopied(false);
      window.location.href = `mailto:${EMAIL}`;
    }
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // A case study pins the sky at night and reads through a veil (see
  // CaseStudy). There is no sunrise under this footer there.
  const underNight = useLocation().pathname.startsWith('/work/');

  return (
    <footer className="relative">
      {/* The sky runs the length of the page now, and this used to end it with
          a hard line: a 1px border over `backdrop-blur-lg bg-white/5`, which
          smeared the stars behind it into grey and lifted the black. Against a
          flat background that glass read as a panel; against a real star field
          it read as frosted glass taped over the window.
          A gradient instead — transparent at the top, deepening downward —
          which lets the field carry through and simply thickens under the type.

          Both the colour and the strength changed, because the thing behind it
          changed. The footer is at the bottom of the page, so it is only ever on
          screen at full scroll depth — and full scroll depth is sunrise. This
          scrim is therefore always sitting on a dawn sky, and it used to be a
          cold navy at 90%, which composited the dawn to rgb(19,20,32): still
          blue-dominant, thirteen points of red *below* its own blue. The sunrise
          was being painted and then covered over at exactly the point it lands.

          A warm near-black instead, at 70%. Darkening the type's background is
          the job; doing it in navy also cancelled the colour, and there was no
          reason the two had to come together. Measured against the sunrise sky,
          the composite goes from thirteen points cool to twenty-six warm.

          70% is where the contrast budget puts it, not taste. The white/50 body
          copy holds about 4.8:1 against a 4.5:1 AA floor; dropping to 60% buys
          four more points of warmth and leaves 4.52:1, which is a margin of
          nothing. Full-white type sits at 14:1. The fainter decorative type is
          under AA either way and moves by a third of a point.

          It also thins out again over the last stretch, so the water at the
          very bottom of the page keeps some of its light.

          That thinning was once meant to uncover the sun as well, and it never
          could. It is a percentage of this element's height, and the sun is
          wherever the ephemeris and the projection put it: on a 1440x900
          window the horizon crosses at 71% and the closing sentence sits on
          the 90% stop, so the disc was under the thickest part of the scrim
          and came through as rgb(112,93,70) — khaki, on the frame the whole
          page is a run-up to. No set of stops fixes that for more than one
          window size. So the gradient no longer tries: useSunWindow cuts a
          hole in it where the canvas says the disc is, as far as the nearest
          line of type allows. See the hook, and .footer-scrim in index.css.

          All of that is for a sunrise. Over a case study's pinned night the
          same warm veil was a brown band across blue, starting at a line
          where the page's own veil stopped, and thinning at the bottom over
          no water at all. There it is the page's veil, carried on down. */}
      <div
        ref={scrimRef}
        className={`footer-scrim pointer-events-none absolute inset-0 ${
          underNight
            ? 'bg-slate-950/45'
            : '-top-24 bg-[linear-gradient(to_bottom,transparent_0%,rgba(26,14,12,0.5)_55%,rgba(26,14,12,0.8)_90%,rgba(26,14,12,0.2)_95%,rgba(26,14,12,0.16)_100%)]'
        }`}
        aria-hidden="true"
      />
      <div className="relative">
        {/* pb-24 on phones, where the last row is the email address and two
            fixed controls live in the bottom corners. Measured at 390x844,
            scrolled to the very end: the link ran 38→352 at y 784–818 and the
            audio button (16→52) and cursor pill (343→374) both sat on top of
            it, from 792 down. The primary way to contact him was covered at
            both ends, and half its tap target was unreachable. The controls
            occupy the bottom 52px; this clears them. */}
        <div className="page-column pt-8 pb-24 md:py-12">
          {/* Was a three-track grid, `[1.4fr_1fr_auto]`, which handed the brand
              column 595px to hold 310px of text and flung three 20px icons into
              the far corner under a full section heading. Measured: 459 of
              1216px — 38% of the row — was gap, and it read as three blocks
              that failed to meet rather than as whitespace.
              A grid cannot fix this by sizing tracks either: `auto` tracks
              absorb the leftover space, so packing the content just moved the
              chasms rather than closing them. So: two groups, pushed to the two
              edges. One deliberate gutter in the middle instead of two
              accidental ones, and it puts the brand above the copyright and the
              links above the email — the row below is anchored to the same two
              edges, which is what makes the whole block read as one thing. */}
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between md:gap-16">
            {/* Brand */}
            <div>
              <Link to="/" className="inline-flex items-center min-h-[44px] min-w-[44px] text-xl font-bold tracking-tight text-white hover:text-blue-300 transition-colors duration-200">
                YSN
              </Link>
              {/* A footer line is the last thing read, so it should leave
                  something rather than restate the header. The old one was a
                  business card — title, then stack, no turn in it. */}
              <p className="text-white/85 mt-2 text-sm leading-relaxed max-w-xs">
                Interfaces, the pipelines behind them, and the tests that keep both honest.
              </p>
              {/* Real, and true right now — which is the whole reason it earns a
                  place here rather than another line of copy. */}
              <p className="mt-4 text-white/85 text-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" aria-hidden="true" />
                {OBSERVER.city}
                <span aria-hidden="true">&middot;</span>
                <time className="font-mono tabular-nums">{localTime}</time>
                <span className="text-white/60">local time</span>
              </p>
            </div>

            {/* The two link columns travel together, so the gutter above stays
                between the groups rather than opening up inside one. */}
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-[auto_auto] sm:gap-x-16 md:flex-none">
            {/* Read next */}
            <div>
              <h3 id="footer-case-studies" className="text-white font-semibold mb-3 text-sm">Case studies</h3>
              <nav aria-labelledby="footer-case-studies" className="flex flex-col gap-2">
                {caseStudies.map((study) => (
                  <Link
                    key={study.slug}
                    to={`/work/${study.slug}`}
                    className="group relative inline-flex items-center min-h-[44px] w-fit py-1 -my-1 text-white/85 hover:text-white transition-colors text-sm after:absolute after:left-0 after:right-0 after:bottom-[2px] after:h-px after:bg-blue-400 after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100"
                  >
                    {study.title}
                  </Link>
                ))}
                <Link to="/#projects" className="group relative inline-flex items-center min-h-[44px] w-fit py-1 -my-1 text-white/85 hover:text-white transition-colors text-sm after:absolute after:left-0 after:right-0 after:bottom-[2px] after:h-px after:bg-blue-400 after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100">
                  All projects
                </Link>
              </nav>
            </div>

            {/* Social.
                A row of three bare glyphs under a full section heading was the
                narrowest thing on the page carrying the widest label, and it
                gave the eye nothing to line up with. Stacked with their names,
                it is the same shape as Case Studies beside it — one column of
                links, not a column and a stray cluster. */}
            <div>
              <h3 id="footer-connect" className="text-white font-semibold mb-3 text-sm">Connect</h3>
              <nav aria-labelledby="footer-connect" className="flex flex-col gap-2">
                {footerSocials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-fit items-center gap-2.5 min-h-[44px] py-1 -my-1 text-white/85 hover:text-white transition-colors duration-200 text-sm"
                  >
                    <span className="text-white/50 transition-colors group-hover:text-blue-300" aria-hidden="true">
                      {social.icon}
                    </span>
                    {social.name}
                  </a>
                ))}
              </nav>
            </div>
            </div>
          </div>

          {/* The sentence the rest of the site is built to earn.
              Every portfolio asserts; this one attaches a check to the two
              claims that would otherwise be hardest to believe. It sits here,
              last, because it is a summary and not a headline — a reader who
              has scrolled the whole night has already seen both proofs work. */}
          <p className="mt-10 max-w-2xl text-sm text-white/60 leading-relaxed">
            <span className="text-white/75">Not everything here has to be taken on trust.</span>{' '}
            The sky behind it is a real catalogue at a real hour:{' '}
            <Link
              to="/work/the-sky"
              className="text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-blue-400 transition-colors"
            >
              check it against the window
            </Link>
            . The hardest claim on it runs in your own browser:{' '}
            <Link
              to="/#convergence-proof"
              className="text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-blue-400 transition-colors"
            >
              run the proof
            </Link>
            .
          </p>

          {/* Copyright */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row gap-2 sm:gap-4 items-center justify-between text-white/85 text-sm">
            <div className="flex items-center gap-4">
              <span>&copy; {currentYear} Yuvraj Singh Nain</span>
              <CursorSetting />
            </div>
            <a
              href={`mailto:${EMAIL}`}
              onClick={copyEmail}
              className="group relative inline-flex items-center min-h-[44px] hover:text-white transition-colors"
              title="Click to copy"
            >
              <span className="font-mono">{EMAIL}</span>
              {/* aria-live, so the confirmation is announced rather than only
                  seen — the whole point is feedback that the copy happened. */}
              {/* Hidden until hover, so it does not read as part of the
                  address. The copied state overrides that — confirmation has to
                  show even if the pointer has already moved away.
                  Out of the flow: as a word beside the address it was 84px
                  of nothing for most of its life, which pushed the address
                  off the centre of a phone and off the right edge of the
                  column everywhere else. Under it on a phone, before it
                  from sm. */}
              <span
                aria-live="polite"
                className={`absolute left-1/2 top-full -mt-2 -translate-x-1/2 whitespace-nowrap sm:left-auto sm:right-full sm:top-1/2 sm:mr-3 sm:mt-0 sm:translate-x-0 sm:-translate-y-1/2 text-xs transition-opacity duration-200 ${
                  copied ? 'text-emerald-300 opacity-100' : 'text-white/60 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                }`}
              >
                {copied ? 'copied' : 'click to copy'}
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
