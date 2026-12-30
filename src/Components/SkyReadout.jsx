import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadStarCatalog, starCatalog } from '../utils/loadStarCatalog';
import { localSiderealTime, horizontal } from '../utils/sky';
import { moonHorizontal, moonPhase } from '../utils/moon';
import { OBSERVER, formatLocalTime, compassPoint } from '../constants/observer';
import { subscribeSkyTime } from '../utils/skyClock';

/**
 * The caption the sky did not have.
 *
 * The background is a real star field at a real place and time, and until this
 * line existed a visitor had no way to know that — it was indistinguishable
 * from a particle effect with a good palette. Everything else on this site
 * attaches evidence to its claims; this was the one remarkable claim with no
 * surface at all.
 *
 * So it says something checkable. "Arcturus, 47 degrees above the west" is
 * either true against any sky app right now or it is not, and it comes from the
 * same projection that positions the dots.
 */

// High enough that the star is unambiguously up rather than skimming the
// horizon, where refraction and the observer's own hills make any claim shaky.
const MIN_ALTITUDE = 12;

const currentSubject = (date, { STARS, STAR_STRIDE, STAR_LABELS, NOTABLE }) => {
  const lst = localSiderealTime(date, OBSERVER.longitude);
  // NOTABLE is sorted brightest first, so the first star that is up is also the
  // most impressive one that is up, and the scan stops there.
  for (let n = 0; n < NOTABLE.length; n++) {
    const index = NOTABLE[n];
    const ra = STARS[index * STAR_STRIDE] / 100;
    const dec = STARS[index * STAR_STRIDE + 1] / 100;
    const { altitude, azimuth } = horizontal(ra, dec, OBSERVER.latitude, lst);
    if (altitude < MIN_ALTITUDE) continue;
    return {
      name: STAR_LABELS[index]?.[0],
      altitude: Math.round(altitude),
      direction: compassPoint(azimuth),
    };
  }
  return null;
};

/*
 * The moon, which is the only claim on this page anybody can check from a
 * window.
 *
 * The star line is checkable too, but only against a sky app — a visitor has
 * to care enough to go and look something up. The moon needs nothing: its
 * phase is the one astronomical fact every person already carries around, and
 * "waxing gibbous, 83% lit" is either true tonight or it is not.
 *
 * Only while it is up. A phase for a moon below the horizon is accurate and
 * useless, and worse than useless here, because the whole point of the line is
 * that the reader can go outside and disagree with it.
 */
/*
 * The names are defined by the lit fraction, not by eye: crescent below half,
 * gibbous above it, quarter at half — "first" while filling and "last" while
 * emptying, which is the bit people get backwards. New and full get a couple
 * of per cent of slack either side, because a 99% moon is a full moon to
 * everyone who is not measuring it.
 */
const phaseName = (illuminated, waxing) => {
  if (illuminated >= 0.98) return 'Full moon';
  if (illuminated <= 0.02) return 'New moon';
  if (illuminated >= 0.48 && illuminated <= 0.52) {
    return waxing ? 'First quarter' : 'Last quarter';
  }
  return `${waxing ? 'Waxing' : 'Waning'} ${illuminated < 0.5 ? 'crescent' : 'gibbous'}`;
};

const currentMoon = (date) => {
  const { altitude, azimuth } = moonHorizontal(date, OBSERVER);
  // 3 degrees rather than 0: a moon on the horizon is behind whatever the
  // reader's horizon actually has on it, and refraction makes the last couple
  // of degrees a guess anyway.
  if (altitude < 3) return null;
  const { illuminated, waxing } = moonPhase(date);
  return {
    phase: phaseName(illuminated, waxing),
    percent: Math.round(illuminated * 100),
    altitude: Math.round(altitude),
    direction: compassPoint(azimuth),
  };
};

const read = (when = Date.now(), shifted = false) => ({
  when,
  time: formatLocalTime(new Date(when)),
  moon: currentMoon(new Date(when)),
  shifted,
});

const SkyReadout = () => {
  const [state, setState] = useState(() => read());

  // The catalogue arrives a moment after the first frame (see loadStarCatalog),
  // which is well inside the two and a half seconds this caption takes to fade
  // in. Until it does there is no star to name and the line is left empty.
  const [catalog, setCatalog] = useState(starCatalog);
  useEffect(() => {
    if (catalog) return;
    let cancelled = false;
    loadStarCatalog().then((loaded) => { if (!cancelled && loaded) setCatalog(loaded); });
    return () => { cancelled = true; };
  }, [catalog]);

  const star = useMemo(
    () => (catalog ? currentSubject(new Date(state.when), catalog) : null),
    [catalog, state.when],
  );

  /*
   * This line names the place and the hour the sky above it is showing, and the
   * sky is no longer always now — scrolling runs it forward to the next sunrise.
   * So the words follow the canvas rather than the wall clock, and say when they
   * have left it.
   *
   * Two sources, deliberately. The subscription covers scrolling; the interval
   * covers standing still, because a reader who stops at the top of the page
   * should still watch the minute tick over. The store ignores changes under a
   * minute, so the subscription cannot outpace what this renders.
   */
  useEffect(() => subscribeSkyTime((time, shifted) => setState(read(time, shifted))), []);

  useEffect(() => {
    const now = new Date();
    const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
    let interval;
    const tick = () => setState((prev) => (prev.shifted ? prev : read()));
    const timeout = setTimeout(() => {
      tick();
      interval = setInterval(tick, 60_000);
    }, msToNextMinute);
    return () => { clearTimeout(timeout); clearInterval(interval); };
  }, []);

  return (
    <div data-sky-clear className="font-mono text-[11px] leading-relaxed text-white/65 select-none">
      <p>
        {OBSERVER.city}
        <span className="text-white/40"> · </span>
        <span className="tabular-nums">{state.time}</span>
        <span className="text-white/55"> IST</span>
        {/* The one word that keeps this honest. Without it the line reads as a
            report of the current time, and it is not one: the page shows the
            night that ends at the next sunrise, so the hour named here is an
            hour of that night rather than this one. It said "scrolled" while
            depth 0 meant now and scrolling was the only thing that could move
            it — that stopped being true when the top of the page became
            nightfall, and a label that survives the thing it described is just
            a wrong label. */}
        {state.shifted && <span className="text-white/55"> · tonight</span>}
      </p>
      {/* Nothing bright enough is up — which happens, and saying so is better
          than promoting a star nobody has heard of to keep the line full. The
          two wordings exist because "right now" stops being true the moment the
          scroll has moved the sky, and this is the sentence whose whole job is
          to be true. */}
      <p className="text-white/60">
        {star
          ? `${star.name}, ${star.altitude}° above the ${star.direction}`
          // A space, not the fallback, while the catalogue is on its way: "no
          // bright star is up" is a claim, and it is not known yet.
          : catalog ? 'the sky above, at that hour' : '\u00A0'}
      </p>
      {/* Below the star, because it is the stronger line and the last one read
          is the one carried away. Only rendered while the moon is up — see
          currentMoon. */}
      {state.moon && (
        <p className="text-white/60">
          {`${state.moon.phase}, ${state.moon.percent}% lit, ${state.moon.altitude}° above the ${state.moon.direction}`}
        </p>
      )}
      {/* Only where there is a pointer to hover with, and hidden from screen
          readers everywhere: an instruction to point at something is not an
          instruction anyone reaching this by keyboard or voice can follow. The
          two lines above stay readable, because what the background *is* is
          worth knowing however you are reading. */}
      <p aria-hidden="true" className="mt-1 hidden text-white/55 [@media(pointer:fine)]:block">
        point at a star to name it
      </p>
      {/* The claim, and where it is substantiated. The two lines above assert
          that this is a real sky at a real hour; this is the route to checking
          that, and to how it is computed. A remarkable claim with no way to
          verify it is indistinguishable from a decorative one. */}
      <p className="mt-1">
        <Link
          to="/work/the-sky"
          className="inline-flex items-center min-h-[44px] -my-3 text-white/65 hover:text-white transition-colors underline decoration-white/30 underline-offset-4 hover:decoration-blue-400"
        >
          what this sky is, and how to check it →
        </Link>
      </p>
    </div>
  );
};

export default SkyReadout;
