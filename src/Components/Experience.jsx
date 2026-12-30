import { useRef } from 'react';
import { useInView } from 'framer-motion';
import PropTypes from 'prop-types';
import { experiences } from '../constants';
import ExperienceFigure from './ExperienceFigure';

/*
 * One line of the record: its figure, then the sentence.
 *
 * The role cards were seven paragraphs of bold-then-grey, each as heavy as
 * the last, and the numbers that make them worth reading were in the first
 * four words of each where only a careful reader finds them. A figure per
 * line puts the evidence where a skimming eye lands, and hairlines between
 * the lines make a ledger of what was a block.
 *
 * A row performs once, when most of it is on screen — it is the row that goes
 * live, so a figure never plays for a sentence that is still below the fold.
 */
const ExperiencePoint = ({ point }) => {
  const row = useRef(null);
  const live = useInView(row, { once: true, amount: 0.6 });

  return (
    <li
      ref={row}
      data-live={live || undefined}
      className="experience-point border-t border-white/[0.08] pt-5 first:border-t-0 first:pt-0 sm:grid sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6"
    >
      <ExperienceFigure figure={point.figure} live={live} />
      <p className="text-white/70 text-[15px] md:text-base leading-relaxed">
        <strong className="font-semibold text-white">{point.lead} </strong>
        {point.text}
      </p>
    </li>
  );
};

ExperiencePoint.propTypes = {
  point: PropTypes.shape({
    lead: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    figure: ExperienceFigure.propTypes.figure,
  }).isRequired,
};

/*
 * The roles, newest first, in one column.
 *
 * Two roles at one company are not a timeline that needs a spine: the dates
 * are in the headings and the order says the rest. What does join them is the
 * conversion, so that sits between the cards as the link it is, rather than
 * as the last bullet of the internship where it read as an afterthought.
 */
const Experience = () => (
  <ol>
    {experiences.map((experience) => (
      // Company alone is not unique: both of these are Razorpay. A role held
      // once at one company is the smallest honest identity here.
      <li key={`${experience.company_name}-${experience.date}`}>
        {experience.ledTo && (
          <div className="flex flex-col items-center">
            <span className="h-6 w-px bg-white/15" aria-hidden="true" />
            <p className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-1.5 text-center text-sm font-medium text-blue-100">
              {experience.ledTo}
            </p>
            <span className="h-6 w-px bg-white/15" aria-hidden="true" />
          </div>
        )}
        <div className="rounded-2xl border border-white/10 bg-[#0b1020]/70 p-5 md:p-7">
          <div className="flex items-start gap-4">
            <span
              className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center"
              style={{ background: experience.iconBg }}
            >
              {/* Far below the fold, so not in the first wave of requests.
                  alt is empty because the company is named in the line
                  beside it. */}
              <img
                src={experience.icon}
                alt=""
                width="26"
                height="26"
                loading="lazy"
                decoding="async"
                className="w-[60%] h-[60%] object-contain"
              />
            </span>
            <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-4">
              <div>
                <h4 className="text-lg md:text-xl font-bold text-white">{experience.title}</h4>
                <p className="text-blue-300 font-medium text-base">{experience.company_name}</p>
              </div>
              <p className="text-sm text-white/60 sm:shrink-0">{experience.date}</p>
            </div>
          </div>
          <ul className="mt-6 space-y-5">
            {experience.points.map((point) => (
              <ExperiencePoint key={point.text} point={point} />
            ))}
          </ul>
        </div>
      </li>
    ))}
  </ol>
);

export default Experience;
