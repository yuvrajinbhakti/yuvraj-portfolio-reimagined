import PropTypes from 'prop-types';
import CountUp from './CountUp';
import { figureShape } from '../utils/figureShape';

/*
 * A figure set large: the number an experience row or a record entry leads
 * with. A number runs up to itself when its row goes live; a string ("1st",
 * "Top 10") is printed as it is.
 */
const FigureCount = ({ figure, live, delay = 0, className = '' }) => (
  <p className={`text-3xl font-bold leading-none text-white ${className}`}>
    {figure.before}
    {typeof figure.value === 'number' ? (
      <CountUp from={figure.from} to={figure.value} decimals={figure.decimals} delay={delay} play={live} />
    ) : (
      figure.value
    )}
    {figure.after}
  </p>
);

FigureCount.propTypes = {
  figure: PropTypes.shape(figureShape).isRequired,
  // True once the row is on screen.
  live: PropTypes.bool.isRequired,
  // Seconds between going live and the number starting to run.
  delay: PropTypes.number,
  className: PropTypes.string,
};

export default FigureCount;
