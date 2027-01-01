import PropTypes from 'prop-types';

// On a link that runs something rather than goes somewhere: the proof, the
// demo. Sized by the caller.
const BoltIcon = ({ className = '' }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

BoltIcon.propTypes = {
  className: PropTypes.string,
};

export default BoltIcon;
