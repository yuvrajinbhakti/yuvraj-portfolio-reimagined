import PropTypes from 'prop-types';

// On a link that goes further down this page. Inside a `group`, it leans the
// way it points when the link is hovered.
const DownArrow = ({ className = '' }) => (
  <svg
    className={`transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transform-none ${className}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
  </svg>
);

DownArrow.propTypes = {
  className: PropTypes.string,
};

export default DownArrow;
