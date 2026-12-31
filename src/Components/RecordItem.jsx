import { useRef } from 'react';
import { useInView } from 'framer-motion';
import PropTypes from 'prop-types';
import FigureCount from './FigureCount';
import { figureShape } from '../utils/figureShape';
import StarMark from './StarMark';

// --figure-starts in index.css, in seconds: the number sets off with its star.
const STARTS = 0.25;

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
 * the same job. It plays once, when most of the entry is on screen, for the
 * reason an experience row does.
 */
const RecordItem = ({ item }) => {
  const entry = useRef(null);
  const live = useInView(entry, { once: true, amount: 0.6 });
  const { standing } = item;

  return (
    <li
      ref={entry}
      data-live={live || undefined}
      className="record-item border-t border-white/[0.08] pt-5 first:border-t-0 first:pt-0"
    >
      {/* Hidden from a screen reader whole, as an experience figure is:
          everything in it is in the sentence below. */}
      <div aria-hidden="true" className="mb-3">
        <div className="flex items-center gap-4">
          <FigureCount figure={standing} live={live} delay={STARTS} className="record-item__figure shrink-0" />
          {standing.at !== undefined && (
            <span className="relative h-4 flex-1" style={{ '--at': standing.at }}>
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/15" />
              <span className="record-item__reach absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-blue-400/20 to-blue-200" />
              <span className="absolute right-0 top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/40" />
              <StarMark className="record-item__star absolute top-1/2 h-3.5 w-3.5" />
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-white/55">{standing.caption}</p>
      </div>

      <h4 className="text-base font-semibold text-white">{item.title}</h4>
      <p className="text-sm text-white/60">{item.date}</p>
      <p className="mt-1.5 text-[15px] text-white/70 leading-relaxed">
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
