import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { ARRIVAL_SLACK, CHAPTERS, LANDS_AT } from '../constants/sections';
import useMediaQuery from '../hooks/useMediaQuery';
import StarMark from './StarMark';

const LAST = CHAPTERS.length - 1;

// A section's distance from the top of the page, by way of its offset
// parents rather than its bounding box: the page slides in under a transform
// when it is returned to from a case study, and a box measured then is 16px
// out for as long as nothing prompts a second look.
const pageTop = (node) => {
  let top = 0;
  for (let box = node; box; box = box.offsetParent) top += box.offsetTop;
  return top;
};

/*
 * Where the page is, as a fraction of the line, and the stops it is measured
 * between.
 *
 * The chapters are spaced evenly down the line although they are nothing like
 * the same length on the page (About is three times Projects), so the line is
 * read in pieces: between one chapter's start and the next, it moves one gap.
 * That is what puts the star on a chapter's dot at the moment that chapter
 * arrives under the navbar, instead of somewhere near it.
 *
 * A stop is the scroll position at which a chapter rests where a jump to it
 * would leave it. The last one cannot always be reached, on a tall window the
 * page runs out first, so each is capped at the end of the page and the line
 * finishes when the page does.
 */
const measureStops = () => {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const stops = [0];
  CHAPTERS.slice(1).forEach(({ id }, index) => {
    const section = document.getElementById(id);
    // Never before the one above it, so a section that is missing or capped
    // shares a stop instead of sending the star backwards.
    stops.push(Math.max(stops[index], section ? Math.min(end, pageTop(section) - LANDS_AT) : 0));
  });
  return stops;
};

const progressAt = (y, stops) => {
  let index = 0;
  while (index < LAST - 1 && y >= stops[index + 1]) index += 1;
  const gap = stops[index + 1] - stops[index];
  const within = gap > 0 ? Math.min(1, Math.max(0, (y - stops[index]) / gap)) : 1;
  return (index + within) / LAST;
};

/*
 * The line the page is told along.
 *
 * One thread down the left edge, from under the navbar to above the sound
 * button, with a star that travels it as the page is scrolled and a dot for each
 * chapter that lights as the star reaches it. It is the page's five sections
 * made into one object: where you are and how much is left, in the corner of
 * the eye the whole way down, and what the parts are called wherever there is
 * room to say so.
 *
 * It takes the place of the bar across the top (.scroll-progress), which said
 * only how far; see index.css for how the bar steps aside.
 *
 * Three widths. From 1440 it stands in the gutter, on the axis of the sound
 * button beneath it, the dots are links and the chapter being read keeps its
 * name beside its dot. From 1024 the gutter is 48px and not empty all the way
 * down (the footer's first column starts at it), so the line stands 16px in,
 * clear of that, and the names only come up when it is pointed at. It used
 * to wait for 1280, and a laptop window narrower than that had a hairline
 * with half a star on it. Narrower than 1024 there is no gutter at all: it
 * is a hairline against the edge and nothing on it can be pressed, because a
 * 6px dot is not a target and the nav is one thumb away.
 *
 * In a portal on the body because it is position: fixed and the page around
 * it is moved by a transform as it arrives and leaves (PageTransition), which
 * would make that page, not the window, what it is fixed to.
 */
const StoryLine = ({ delay = 0 }) => {
  const line = useRef(null);
  const [reached, setReached] = useState(0);
  const pressable = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    let stops = measureStops();

    // Straight from the scroll event rather than through rAF, as the nav's
    // marker is and for its reason: it keeps working in a tab that is not
    // being drawn. Nothing here reads layout; the stops are already measured.
    const place = () => {
      // A scroll event queued as the page unmounts arrives after the ref has gone.
      if (!line.current) return;
      const y = window.scrollY;
      line.current.style.setProperty('--story', progressAt(y, stops).toFixed(4));
      // The same rule as the nav's marker, so the two never name different
      // chapters: a chapter is the current one once its top is within
      // ARRIVAL_SLACK of where it lands.
      setReached(stops.filter((stop) => y >= stop - ARRIVAL_SLACK).length - 1);
    };
    const measure = () => {
      stops = measureStops();
      place();
    };

    place();
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    // The page grows after it mounts (images, the playground, fonts), and
    // every stop below the growth moves with it.
    const grown = new ResizeObserver(measure);
    grown.observe(document.body);
    return () => {
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', measure);
      grown.disconnect();
    };
  }, []);

  return createPortal(
    <motion.nav
      ref={line}
      aria-label="Chapters"
      aria-hidden={pressable ? undefined : true}
      className="story-line group/line fixed z-30 top-[5.5rem] bottom-[5.5rem] left-0 w-3 sm:w-3.5 lg:w-8 lg:bottom-36 min-[1440px]:left-[1.875rem] pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.6 }}
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" aria-hidden="true" />
      <span
        className="story-line__fill absolute inset-y-0 left-1/2 w-px lg:w-0.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-blue-400/30 to-blue-300 shadow-[0_0_8px_rgba(96,165,250,0.55)]"
        aria-hidden="true"
      />

      <ol className="absolute inset-0">
        {CHAPTERS.map(({ id, label }, index) => {
          const lit = index <= reached;
          const dot = (
            <span
              className={`relative block rounded-full transition-[background-color,box-shadow,transform] duration-300 h-1.5 w-1.5 lg:h-2 lg:w-2 ${
                lit ? 'bg-blue-200 shadow-[0_0_8px_rgba(147,197,253,0.8)]' : 'bg-slate-500'
              } ${index === reached ? 'lg:scale-125' : ''}`}
            >
              {/* A ring each time the star arrives: it is mounted with the
                  chapter the star is on, so arriving is what plays it. */}
              {index === reached && (
                <span className="story-line__ring pointer-events-none absolute inset-0 rounded-full border border-blue-200" />
              )}
            </span>
          );

          return (
            <li
              key={id}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: `${(index / LAST) * 100}%` }}
            >
              {pressable ? (
                <Link
                  to={index === 0 ? '/' : `/#${id}`}
                  aria-current={index === reached ? 'true' : undefined}
                  className="pointer-events-auto relative flex h-8 w-8 items-center justify-center rounded-full"
                >
                  {dot}
                  {/* All five while the line is pointed at or tabbed into,
                      on a plate because below 1440 they open over the page;
                      from 1440 the chapter being read keeps its name up.
                      :focus-visible, not focus-within: a clicked link keeps
                      focus, and the names would stay up until something else
                      was clicked. */}
                  <span
                    className={`pointer-events-none absolute left-7 whitespace-nowrap rounded bg-slate-950/85 px-1.5 py-0.5 font-mono text-[11px] opacity-0 transition-opacity duration-200 group-hover/line:opacity-100 group-has-[:focus-visible]/line:opacity-100 min-[1440px]:bg-transparent min-[1440px]:px-0 ${
                      index === reached ? 'text-white min-[1440px]:opacity-100' : 'text-white/70'
                    }`}
                  >
                    {label}
                  </span>
                </Link>
              ) : (
                dot
              )}
            </li>
          );
        })}
      </ol>

      {/* The star rides a box the height of the line, moved by a percentage
          of itself: a transform, where moving the star by `top` would lay
          the page out again on every scroll event. Its glow and the trail
          it leaves ride with it. */}
      <span className="story-line__travel absolute inset-0" aria-hidden="true">
        <span className="story-line__tail absolute bottom-full left-1/2 h-20 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-t from-blue-200/80 to-transparent blur-[1px]" />
        <span className="absolute left-1/2 top-0 h-10 w-10 bg-[radial-gradient(closest-side,rgba(96,165,250,0.4),transparent)] [translate:-50%_-50%]" />
        <StarMark className="story-line__star absolute left-1/2 top-0 h-3 w-3 sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4" />
      </span>
    </motion.nav>,
    document.body
  );
};

StoryLine.propTypes = {
  // Seconds before it fades in: with the last things to arrive in the hero.
  delay: PropTypes.number,
};

export default StoryLine;
