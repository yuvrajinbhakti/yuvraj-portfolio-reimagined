import PropTypes from 'prop-types';

// The words beside a figure: "Top", "years", "ms".
const SMALL = 'whitespace-pre text-[0.5em] font-semibold tracking-normal text-white/80';

/*
 * One figure over its caption, for a row of them: the hero's proof, and the
 * page's own measurements at the other end (PageVitals).
 *
 * The number is what is read from across the room, so it is the only large
 * thing; the words that belong to it (`lead` before, `unit` after) are half
 * its size, and a sign that is part of the number itself (%) is passed with
 * the number as `children`.
 *
 * A screen reader is given the figure as one string, `spoken`. Laid out, it
 * is three boxes on a baseline, and read from those "Top", "0.2" and "%" can
 * come out as three separate stops.
 *
 * The rule between two figures fades out at both ends, so it reads as a gap
 * that is marked and not as the side of a box.
 */
const ProofFigure = ({ lead, unit, caption, spoken, children }) => (
  <li className="relative px-1 min-[360px]:px-2 sm:px-6 before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-gradient-to-b before:from-transparent before:via-white/25 before:to-transparent first:before:hidden">
    {/* A fixed height, on a shared baseline: a figure with small words
        beside it came out taller than one without, and its caption sat
        lower than its neighbours'. 22px on the narrowest phones, where
        "Top 0.2%" at 26 is wider than its third of the row. */}
    <strong className="block text-[1.375rem] font-bold leading-none tracking-tight tabular-nums text-white min-[360px]:text-[1.625rem] sm:text-4xl">
      <span className="sr-only">{spoken}</span>
      <span aria-hidden="true" className="flex h-[1em] items-baseline justify-center whitespace-nowrap">
        {lead && <span className={SMALL}>{lead}</span>}
        {children}
        {unit && <span className={SMALL}>{unit}</span>}
      </span>
    </strong>
    <span className="mt-1.5 block text-xs leading-snug text-white/70 text-balance sm:mt-2 sm:text-sm">{caption}</span>
  </li>
);

ProofFigure.propTypes = {
  lead: PropTypes.string,
  unit: PropTypes.string,
  caption: PropTypes.node.isRequired,
  // The whole figure as it should be read out: "Top 0.2%".
  spoken: PropTypes.string.isRequired,
  // The number, with any sign that is part of it.
  children: PropTypes.node.isRequired,
};

export default ProofFigure;
