import PropTypes from 'prop-types';
import useEvidenceRow from '../hooks/useEvidenceRow';
import FigureCount from './FigureCount';
import { figureShape } from '../utils/figureShape';
import StarMark from './StarMark';

// --figure-starts in index.css, in seconds: the number sets off with its star.
const STARTS = 0.25;

// Sooner than an experience row, which waits for most of itself. The number
// is not shown until it runs, and an entry a third on screen is already
// being read.
const IN_VIEW = 0.35;

/*
 * One entry of the education and achievements record: the result, where it
 * stands, then the entry itself.
 *
 * These were five paragraphs behind a grey rule, and what makes each worth
 * a line (a 9.24, a top 0.2%) was three words into a sentence under a title
 * and a date. The roles above them had already been given their evidence
 * (see Experience); this is the same idea for a result, which is a position
 * rather than a quantity. So each is drawn as one: a scale with the far end
 * as the top of it, and a star where he finished. Most of them finish so
 * close to the end that the star is nearly on it, which is the point.
 *
 * A result with no scale to place it on (a rating, a team's rank among
 * unnumbered others) is just the figure. Inventing a scale for one would be
 * drawing something nobody measured.
 *
 * The star is the one from the line down the page's edge (StoryLine), doing
 * the same job, and it plays as an experience row's evidence does, only
 * sooner (IN_VIEW).
 */
const RecordItem = ({ item }) => {
  const { live, replaying, rowProps } = useEvidenceRow({ amount: IN_VIEW });
  const { standing } = item;

  return (
    <li
      {...rowProps}
      className="evidence-row record-item px-4 py-5 md:px-5"
    >
      {/* Hidden from a screen reader whole, as an experience figure is:
          everything in it is in the sentence below. */}
      <div aria-hidden="true" className="evidence-row__figure mb-4">
        <div className="flex items-center gap-4">
          <FigureCount figure={standing} live={live} delay={replaying ? 0 : STARTS} className="record-item__figure shrink-0" />
          {standing.at !== undefined && (
            <span className="relative h-4 flex-1" style={{ '--at': standing.at }}>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/15" />
              <span className="record-item__reach absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-blue-400/20 to-blue-200" />
              <span className="absolute right-0 top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/40" />
              <StarMark className="record-item__star absolute top-1/2 h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <p className="record-item__caption mt-2 text-xs text-white/55">{standing.caption}</p>
      </div>

      <h4 className="text-base font-semibold text-white">{item.title}</h4>
      <p className="text-sm text-white/60">{item.date}</p>
      <p className="evidence-row__text mt-1.5 text-[15px] leading-relaxed">
        {/* Not bold. The figure above has already said it large, and its
            caption said what it is of; a third statement in bold made three
            headlines of one result. Here it is the start of a sentence. */}
        <span className="text-white/90">{item.lead}</span> {item.text}
      </p>
    </li>
  );
};

RecordItem.propTypes = {
  item: PropTypes.shape({
    title: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    lead: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    standing: PropTypes.shape({
      ...figureShape,
      caption: PropTypes.string.isRequired,
      // Where it stands on its scale, 0 to 1 with 1 the top. Left out for a
      // result that has no scale.
      at: PropTypes.number,
    }).isRequired,
  }).isRequired,
};

export default RecordItem;
