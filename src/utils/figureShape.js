import PropTypes from 'prop-types';

// What FigureCount prints, for it and for the components that hand it a figure.
export const figureShape = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  // Where a running number starts, and how many decimals it shows.
  from: PropTypes.number,
  decimals: PropTypes.number,
  // Printed either side of the value, as in HeroProof.
  before: PropTypes.string,
  after: PropTypes.string,
};
