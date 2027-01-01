import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import DownArrow from './DownArrow';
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
  <div className="page-column py-8 md:py-12">
    <div className="relative flex flex-col gap-4 py-1 pl-6 sm:flex-row sm:items-center sm:gap-6">
      <span
        className="handoff__thread absolute inset-y-0 left-0 w-0.5 rounded-full bg-gradient-to-b from-blue-400/10 to-blue-400"
        aria-hidden="true"
      />
      <p className="text-lg md:text-xl text-white/85 text-pretty">{children}</p>
      <div className="flex flex-none items-center gap-3">
        <Link
          to={`/#${to}`}
          className="group inline-flex items-center gap-2 min-h-[44px] rounded-full border border-white/20 bg-white/[0.06] px-5 text-sm font-semibold text-white transition-colors hover:border-blue-400/60 hover:bg-blue-400/10"
        >
          {SECTIONS.find((section) => section.id === to).label}
          <DownArrow className="h-3.5 w-3.5" />
        </Link>
        {/* There is no asking a browser whether a keyboard is attached. A
            pointer that hovers is the nearest thing: it rules out phones and
            tablets, where the hint would name a key nobody has. */}
        <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline text-sm text-white/65">
          or press <kbd className="rounded border border-white/20 bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-white/70">J</kbd>
        </span>
      </div>
    </div>
  </div>
);

Handoff.propTypes = {
  // The section this leads to.
  to: PropTypes.oneOf(SECTIONS.map((section) => section.id)).isRequired,
  children: PropTypes.node.isRequired,
};

export default Handoff;
