import PropTypes from 'prop-types';

// Long enough to recognise the words, short enough for two to pass.
const shorten = (label) => (label.length > 13 ? `${label.slice(0, 12)}…` : label);

/*
 * The wire between the two people, with the server in the middle of it and
 * every message on it drawn where it is.
 *
 * These are the session's real messages. That is why the first letter of a
 * word goes alone and the rest follows in a clump: a client has one edit out
 * at a time, and saves up what is typed until the answer (the small dot coming
 * back) is in.
 *
 * You are the left end and they are the right, so an edit of yours crosses
 * left to right in the upper lane and one of theirs comes back in the lower.
 * Each leg is half the wire: see .pair-packet for how it is moved.
 */
const PairWire = ({ packets, cut }) => (
  <div className="pair-wire" data-cut={cut || undefined} aria-hidden="true">
    <span className="pair-wire__line" />
    {packets.map(({ id, author, leg, label }) => {
      const mine = author === 'you';
      return (
        <span
          key={id}
          data-author={author}
          className="pair-packet"
          data-half={mine === (leg !== 'out') ? 'left' : 'right'}
          data-leftward={mine === (leg === 'ack') || undefined}
        >
          {label ? <span className="pair-packet__words pair-ink">{shorten(label)}</span> : <span className="pair-packet__ack pair-ink" />}
        </span>
      );
    })}
    <span className="pair-wire__server">server</span>
  </div>
);

PairWire.propTypes = {
  packets: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      author: PropTypes.oneOf(['you', 'them']).isRequired,
      // To the server, on to the other person, or the server's answer.
      leg: PropTypes.oneOf(['in', 'out', 'ack']).isRequired,
      label: PropTypes.string,
    }),
  ).isRequired,
  cut: PropTypes.bool.isRequired,
};

export default PairWire;
