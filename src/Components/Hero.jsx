import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import DownArrow from './DownArrow';
import HeroLines from './HeroLines';
import HeroProof from './HeroProof';
import LiveMerge from './LiveMerge';
import ResumeLink from './ResumeLink';
import SocialIcon from './SocialIcon';
import { socialLinks } from '../constants';
import { arrives, keepTime } from '../utils/heroClock';

// When the buttons and the first of the links start to arrive, in
// milliseconds after the hero is first painted.
const BUTTONS_AT = 220;
const SOCIALS_AT = 500;

/*
 * The first screen.
 *
 * Its own component because it is rendered twice: by React, as part of Home,
 * and at build time into the HTML itself (see src/heroShell.jsx), so that the
 * first screen is painted, and the name starts being written, as soon as the
 * document and its stylesheet have arrived instead of after a quarter of a
 * megabyte of JavaScript has.
 *
 * That is why the entrance is CSS (.hero-in, in index.css) and not a motion
 * library's: it has to play in a page where no script has run yet. Each part
 * carries the moment it arrives, and when React takes the prerendered copy
 * over, keepTime tells the new nodes how long that copy has been on screen so
 * they carry on from where the old ones were instead of starting again.
 * `elapsed` is the same figure for the two parts a script still starts, the
 * numbers counting up and the demo.
 *
 * What still needs a script stays with one: the parallax, which is bound to
 * the scroll, and `children` — the sky caption and the scroll hint — which
 * Home adds and the prerendered copy does without.
 */
const Hero = ({ parallax = {}, elapsed = 0, children }) => {
  const { y, opacity } = parallax;

  // min-height, not height. On a short window a fixed 100vh box would push
  // the last of the hero out through the bottom, over whatever comes next.
  // svh, so a phone's address bar is not counted as screen. The padding is
  // what the fixed things need: the navbar above, and the row with the audio
  // button, the sky caption and the scroll hint below. The caption is five
  // lines while the moon is up and stands 32px off the bottom, so 176 is that
  // and room between it and the buttons; at 128 a window too short to centre
  // the column in left 10px there, and none with the moon.
  //
  // `short` is a window the two-column hero does not fit at its full size,
  // which is 850px tall. There the words are set closer and the buttons a
  // little smaller, so the caption under them is on the first screen too,
  // and the name gives up what is still missing (HeroLines). The work
  // beside them stays as it is.
  return (
    <section
      id="hero"
      ref={keepTime}
      className="relative min-h-screen supports-[min-height:100svh]:min-h-[100svh] flex flex-col justify-center overflow-x-clip bg-transparent"
    >
      {/* Who, and beside it what: the words and a piece of the work, each half
          the first screen. Under lg they stack, and the work starts on the
          same screen the words end on. Under xl the work takes less of the
          row: the gutters there are the line's, and the words need what
          they had, or the figures' captions run to a third line. */}
      <motion.div
        className="page-column relative z-20 grid items-center gap-x-12 gap-y-10 pt-24 pb-24 md:pt-28 md:pb-44 lg:short:pt-[5.75rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] xl:gap-x-16"
        style={{ y, opacity }}
      >
        <div className="hero-words">
          <HeroLines />

          <div className="mt-7 md:mt-9 lg:short:mt-6">
            <HeroProof elapsed={elapsed} />
          </div>

          <div className="mt-7 md:mt-9 lg:short:mt-6 flex flex-wrap items-center gap-3">
            {/* data-sky-clear, here and on everything else in the hero that
                is read or pressed: the sky keeps its moon out from behind
                whatever carries it. See frameHero in AnimatedBackground. The
                demo does without: it is close to solid, and a moon may pass
                behind it as behind anything else. */}
            <div className="hero-in flex w-full gap-3 sm:w-auto" style={arrives(BUTTONS_AT, 600)}>
              <Link
                data-sky-clear
                to="/#projects"
                className="btn-primary group flex-1 whitespace-nowrap px-3 py-3 text-sm sm:flex-none sm:px-6 sm:text-base lg:short:px-5 lg:short:py-2.5"
              >
                <span>View Projects</span>
                {/* Down, because down is where it goes: the projects are the
                    next thing on this page, not another page. */}
                <DownArrow className="h-4 w-4" />
              </Link>
              <Link
                data-sky-clear
                to="/#contact"
                className="btn-secondary flex-1 whitespace-nowrap px-3 py-3 text-sm sm:flex-none sm:px-6 sm:text-base lg:short:px-5 lg:short:py-2.5"
              >
                Contact Me
              </Link>
            </div>

            {/* The marks alone, at every width. They are the three best known
                on the web, and with their names they were as wide as the two
                buttons and read as three more. */}
            <div className="flex gap-1">
              {socialLinks.map((link, index) => (
                <a
                  data-sky-clear
                  key={link.name}
                  href={link.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-in flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-colors duration-300 hover:bg-white/10 hover:text-white"
                  aria-label={link.link.startsWith('http') ? `${link.name} (opens in a new tab)` : link.name}
                  title={link.name}
                  style={arrives(SOCIALS_AT + index * 80, 400)}
                >
                  <SocialIcon name={link.name} className="h-5 w-5" />
                </a>
              ))}
            </div>

            {/* Under md the bar's own is inside the menu, and the CV is the
                first thing a recruiter looks for. */}
            <ResumeLink
              data-sky-clear
              className="hero-in h-11 px-4 max-sm:ml-auto md:hidden"
              style={arrives(SOCIALS_AT + socialLinks.length * 80, 400)}
            />
          </div>
        </div>

        <LiveMerge elapsed={elapsed} />
      </motion.div>

      {children}
    </section>
  );
};

Hero.propTypes = {
  // Motion values bound to the scroll.
  parallax: PropTypes.shape({
    y: PropTypes.object,
    opacity: PropTypes.object,
  }),
  // Milliseconds the prerendered hero was on screen before this one replaced it.
  elapsed: PropTypes.number,
  children: PropTypes.node,
};

export default Hero;
