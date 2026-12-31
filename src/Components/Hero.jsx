import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import DownArrow from './DownArrow';
import HeroLines from './HeroLines';
import HeroProof from './HeroProof';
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
 * name is on screen as soon as the document and its stylesheet have arrived
 * instead of after a quarter of a megabyte of JavaScript has.
 *
 * That is why the entrance is CSS (.hero-in, in index.css) and not a motion
 * library's: it has to play in a page where no script has run yet. Each part
 * carries the moment it arrives, and when React takes the prerendered copy
 * over, keepTime tells the new nodes how long that copy has been on screen so
 * they carry on from where the old ones were instead of starting again.
 * `elapsed` is the same figure for the one part a script still starts, the
 * numbers counting up.
 *
 * What still needs a script stays with one: the parallax, which is bound to
 * the scroll, and `children` — the sky caption and the scroll hint — which
 * Home adds and the prerendered copy does without.
 */
const Hero = ({ parallax = {}, elapsed = 0, children }) => {
  const { y, midY, opacity } = parallax;

  // min-height, not height. The hero holds one more block than it did (the
  // proof lines), and on a short window a fixed 100vh box would push the last
  // of it out through the bottom, over whatever comes next. svh, so a phone's
  // address bar is not counted as screen. The padding is what the fixed
  // things need: the navbar above, and the row with the audio button, the sky
  // caption and the scroll hint below.
  return (
    <section
      id="hero"
      ref={keepTime}
      className="relative min-h-screen supports-[min-height:100svh]:min-h-[100svh] flex flex-col items-center justify-center px-4 md:px-8 bg-transparent"
    >
      <motion.div
        className="relative z-20 container mx-auto px-4 sm:px-6 md:px-8 bg-transparent pt-24 pb-24 md:pb-28"
        style={{ y, opacity }}
      >
        <div className="text-center max-w-5xl mx-auto bg-transparent overflow-hidden">
          <div className="mb-5 md:mb-6 bg-transparent">
            <HeroLines />
          </div>

          <div className="mb-7 md:mb-9">
            <HeroProof elapsed={elapsed} />
          </div>

          {/* On midY: the buttons drift at their own speed, between the
              type's and the page's. */}
          <motion.div className="hero-in flex flex-col sm:flex-row gap-3 sm:gap-4 md:gap-4 justify-center mb-6 sm:mb-8 md:mb-10 px-2 sm:px-4" style={{ y: midY, ...arrives(BUTTONS_AT, 600) }}>
            {/* data-sky-clear, here and on everything else in the hero
                that is read or pressed: the sky keeps its moon out from
                behind whatever carries it. See frameHero in
                AnimatedBackground. */}
            <Link
              data-sky-clear
              to="/#projects"
              // Lit from above and glowing underneath, like everything else
              // that shines on this page. Blue 600 at its lightest, because
              // white on anything paler falls short of 4.5:1.
              className="group w-full sm:w-auto px-6 py-3 sm:px-7 md:px-8 sm:py-3 md:py-4 bg-gradient-to-b from-blue-600 to-blue-700 text-white rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_28px_-8px_rgba(59,130,246,0.75)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_14px_36px_-8px_rgba(96,165,250,0.95)] transition-all duration-300 transform hover:translate-y-[-2px] flex items-center justify-center gap-2 text-sm sm:text-base font-semibold"
            >
              <span>View Projects</span>
              {/* Down, because down is where it goes: the projects are the
                  next thing on this page, not another page. */}
              <DownArrow className="h-4 w-4 md:h-5 md:w-5" />
            </Link>
            <Link
              data-sky-clear
              to="/#contact"
              className="w-full sm:w-auto px-6 py-3 sm:px-7 md:px-8 sm:py-3 md:py-4 bg-white/[0.06] border border-white/25 text-white rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-white/[0.12] hover:border-white/45 transition-all duration-300 transform hover:translate-y-[-2px] text-sm sm:text-base font-semibold"
            >
              Contact Me
            </Link>
          </motion.div>

          <div className="flex justify-center gap-3 sm:gap-4 flex-wrap px-2">
            {socialLinks.map((link, index) => (
              <motion.a
                data-sky-clear
                key={link.name}
                href={link.link}
                target="_blank"
                rel="noopener noreferrer"
                // min-h-44 and justify-center are for the icon-only phone
                // layout: without a label to give it height the pill came
                // to 38px, and centring matters once the icon is the whole
                // content. Desktop already clears 44 from sm:py-3.
                className="hero-in group flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-white/10 border border-white/10 hover:border-white/25 hover:bg-white/15 transition-all duration-300"
                aria-label={link.name}
                style={arrives(SOCIALS_AT + index * 80, 400)}
                whileHover={{ y: -2, transition: { duration: 0.2 } }}
                whileTap={{ scale: 0.97 }}
              >
                <SocialIcon
                  name={link.name}
                  className="w-4 h-4 sm:w-5 sm:h-5 text-white/70 group-hover:text-white transition-colors duration-300"
                />
                {/* Hidden below sm, where the three labelled pills need
                    344px and the column is 305. They wrapped two-then-one,
                    which centres as a visibly lopsided block under a hero
                    that is otherwise symmetrical. Three icons fit on one
                    line with room to spare, and it is the treatment the
                    footer already uses. aria-label on the anchor carries
                    the name for screen readers either way. */}
                <span className="hidden sm:inline text-sm sm:text-base text-white/70 group-hover:text-white transition-colors duration-300 font-medium">
                  {link.name}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </motion.div>

      {children}
    </section>
  );
};

Hero.propTypes = {
  // Motion values bound to the scroll: `y` and `opacity` for the content,
  // `midY` for the buttons, which move at their own speed.
  parallax: PropTypes.shape({
    y: PropTypes.object,
    midY: PropTypes.object,
    opacity: PropTypes.object,
  }),
  // Milliseconds the prerendered hero was on screen before this one replaced it.
  elapsed: PropTypes.number,
  children: PropTypes.node,
};

export default Hero;
