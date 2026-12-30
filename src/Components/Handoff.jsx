import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { SECTIONS } from '../constants/sections';

/*
 * The sentence between two sections.
 *
 * The page is one night under one sky, but it read as five documents stacked:
 * each section ended, there was a gap, and the next began as though nothing
 * had come before it. A handoff is the line a person would say at that point —
 * what you have just seen, and why the next thing follows from it — with the
 * next thing one click away.
 *
 * It is a Link to the section's fragment, the same as the nav's, so the scroll
 * is the router's and the address bar says where the reader is.
 */
const Handoff = ({ to, children }) => (
  <div className="flex flex-col items-center px-4 pt-2 pb-6 text-center">
    <span className="handoff__thread mb-5 block h-14 w-px bg-gradient-to-b from-transparent to-blue-400/60" aria-hidden="true" />
    <p className="max-w-md text-base md:text-lg text-white/70 text-balance">{children}</p>
    <div className="mt-4 flex items-center gap-3">
      <Link
        to={`/#${to}`}
        className="group inline-flex items-center gap-2 min-h-[44px] rounded-full border border-white/15 bg-white/[0.03] px-5 text-sm font-semibold text-white transition-colors hover:border-blue-400/60 hover:bg-blue-400/10"
      >
        {SECTIONS.find((section) => section.id === to).label}
        <svg
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transform-none"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </Link>
      {/* There is no asking a browser whether a keyboard is attached. A
          pointer that hovers is the nearest thing: it rules out phones and
          tablets, where the hint would name a key nobody has. */}
      <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline text-sm text-white/60">
        or press <kbd className="rounded border border-white/20 bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-white/70">J</kbd>
      </span>
    </div>
  </div>
);

Handoff.propTypes = {
  // The section this leads to.
  to: PropTypes.oneOf(SECTIONS.map((section) => section.id)).isRequired,
  children: PropTypes.node.isRequired,
};

export default Handoff;
