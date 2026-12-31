import PropTypes from 'prop-types';

/*
 * The four-pointed star the page marks a position with: where the reader is
 * on the line down its edge (StoryLine), and where a result stands on its
 * scale (Record). One shape for both, so the second reads as the first.
 */
const StarMark = ({ className = '' }) => (
  <svg className={`text-white drop-shadow-[0_0_6px_rgba(147,197,253,0.95)] ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12 7.5-1.8 11.1-5.4 12-12z" />
  </svg>
);

StarMark.propTypes = {
  className: PropTypes.string,
};

export default StarMark;
