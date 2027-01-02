import PropTypes from 'prop-types';
import { RESUME_URL } from '../constants';

/*
 * The resume, as a link out of the site.
 *
 * It lived in three places — the footer, the contact section and ⌘K — and the
 * shallowest of those is 8,400px down. The first thing a recruiter looks for
 * is the CV, and the fastest route to this one was a keyboard shortcut they
 * had no reason to know existed. So it is in the bar, and on a phone, where
 * the bar is a menu button, beside the marks in the hero.
 *
 * It leaves the site, which the links beside it in the bar do not, and that is
 * why it carries a resting border they don't. That is the whole of its
 * prominence; it is still quieter than the hero's buttons.
 */
const ResumeLink = ({ className = '', ...rest }) => (
  <a
    href={RESUME_URL}
    target="_blank"
    rel="noopener noreferrer"
    {...rest}
    className={`group inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04]
                text-sm font-medium text-white/90 hover:text-white hover:border-blue-400/40
                hover:bg-white/10 transition-colors duration-200 ${className}`}
  >
    <svg
      className="w-4 h-4 shrink-0 text-white/60 group-hover:text-blue-300 transition-colors"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6M9 17h4" />
    </svg>
    Resume
  </a>
);

ResumeLink.propTypes = {
  className: PropTypes.string,
};

export default ResumeLink;
