import PropTypes from 'prop-types';

/*
 * The title of a section, and the line under it where there is one.
 *
 * Each of the four sections set its own, three centred and one not, at two
 * sizes. An h2: the hero has the page's only h1.
 */
const SectionHeading = ({ title, children }) => (
  <div className="mb-10 md:mb-14">
    <h2 className="chapter-heading text-4xl md:text-5xl font-bold text-white">{title}</h2>
    {children && <p className="mt-3 max-w-2xl text-base md:text-lg text-white/70 text-pretty">{children}</p>}
  </div>
);

SectionHeading.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};

export default SectionHeading;
