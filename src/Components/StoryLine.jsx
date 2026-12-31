import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { ARRIVAL_SLACK, CHAPTERS, LANDS_AT } from '../constants/sections';
import useMediaQuery from '../hooks/useMediaQuery';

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
 * made into one object: where you are, how much is left, and what the parts
 * are called, in the corner of the eye the whole way down.
 *
 * It takes the place of the bar across the top (.scroll-progress), which said
 * only how far; see index.css for how the bar steps aside.
 *
 * On a wide window it stands in the gutter, on the axis of the sound button
 * beneath it, and the dots are links with their names beside them. Wide is
 * 1440: below that the footer's first column starts 32px from the edge and
 * About's 64px, under where the line and its names would be. There, and on
 * anything narrower, it is a hairline against the edge itself and nothing on
 * it can be pressed: a 6px dot is not a target, and the nav is one thumb
 * away.
 *
 * In a portal on the body because it is position: fixed and the page around
 * it is moved by a transform as it arrives and leaves (PageTransition), which
 * would make that page, not the window, what it is fixed to.
 */
const StoryLine = ({ delay = 0 }) => {
  const line = useRef(null);
  const [reached, setReached] = useState(0);
  const wide = useMediaQuery('(min-width: 1440px)');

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
      aria-hidden={wide ? undefined : true}
      className="story-line group/line fixed z-30 top-[5.5rem] bottom-[5.5rem] left-0 w-3.5 min-[1440px]:left-[1.875rem] min-[1440px]:w-8 min-[1440px]:bottom-36 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.6 }}
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/15" aria-hidden="true" />
      <span className="story-line__fill absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-blue-400/30 to-blue-300" aria-hidden="true" />

      <ol className="absolute inset-0">
        {CHAPTERS.map(({ id, label }, index) => {
          const lit = index <= reached;
          const dot = (
            <span
              className={`block rounded-full transition-[background-color,box-shadow,transform] duration-300 h-1.5 w-1.5 min-[1440px]:h-2 min-[1440px]:w-2 ${
                lit ? 'bg-blue-200 shadow-[0_0_8px_rgba(147,197,253,0.8)]' : 'bg-slate-500'
              } ${index === reached ? 'min-[1440px]:scale-125' : ''}`}
            />
          );

          return (
            <li
              key={id}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: `${(index / LAST) * 100}%` }}
            >
              {wide ? (
                <Link
                  to={index === 0 ? '/' : `/#${id}`}
                  aria-current={index === reached ? 'true' : undefined}
                  className="pointer-events-auto relative flex h-8 w-8 items-center justify-center rounded-full"
                >
                  {dot}
                  {/* Shown for the chapter being read, and all five while the
                      line is pointed at or tabbed into. :focus-visible, not
                      focus-within: a clicked link keeps focus, and the names
                      would stay up until something else was clicked. */}
                  <span
                    className={`pointer-events-none absolute left-7 whitespace-nowrap font-mono text-[11px] transition-opacity duration-200 group-hover/line:opacity-100 group-has-[:focus-visible]/line:opacity-100 ${
                      index === reached ? 'text-white opacity-100' : 'text-white/70 opacity-0'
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
          the page out again on every scroll event. */}
      <span className="story-line__travel absolute inset-0" aria-hidden="true">
        <svg
          className="story-line__star absolute left-1/2 top-0 h-3 w-3 min-[1440px]:h-3.5 min-[1440px]:w-3.5 text-white drop-shadow-[0_0_6px_rgba(147,197,253,0.95)]"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12 7.5-1.8 11.1-5.4 12-12z" />
        </svg>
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
