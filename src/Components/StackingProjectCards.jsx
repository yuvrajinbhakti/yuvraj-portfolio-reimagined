import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';
import { projects } from '../constants';
import { caseStudyForProject } from '../constants/caseStudies';
import { prewarm } from '../utils/prewarm';
import GlassCard from './GlassCard';

/**
 * Featured work as a sticky card stack.
 *
 * Replaces the pinned horizontal scroll. That version hijacked vertical scroll
 * to move content sideways, needed GSAP to do it, and could strand cards
 * off-screen when the viewport changed. This is CSS: each card sticks, and a
 * scroll-driven animation scales it down as the next one arrives over the top.
 *
 * Three tiers, degrading safely:
 *   1. animation-timeline supported  -> cards stick AND scale away
 *   2. sticky only (older browsers)  -> cards still stack, just no scale
 *   3. reduced motion / small screen -> plain grid, nothing sticks
 *
 * The scale animation runs on `transform`, so it stays on the compositor
 * thread and doesn't cause layout during scroll.
 */

const ProjectCard = ({ project }) => {
  const study = caseStudyForProject(project.id);
  // Same lookup the Projects page cards use, and for the same reason: the
  // working demo URLs live on the case studies, so a card reading only
  // project.demo_link finds null and offers nothing — on two projects whose
  // demos are deployed and answering.
  const demoUrl = project.demo_link ?? study?.links?.demo ?? null;
  const demoLabel = study?.links?.demoLabel ?? 'Demo';

  // No h-full on the card. It is sized by min-height now, and a percentage
  // height does not resolve against that — worse, specifying any height at all
  // opts the element out of flex stretch, so the glass surface sat 45px short
  // of the card it was meant to fill. Leaving it auto lets stretch do the work.
  return (
    <GlassCard className="overflow-hidden">
      <div className="grid md:grid-cols-2 h-full">
        {/* Visual */}
        <div
          className="relative min-h-[200px] md:min-h-0 overflow-hidden"
        >
          {project.image ? (
            /* Absolutely positioned so the cover fills the column without
               contributing to layout height. Left in flow with h-full against
               a now auto-height card, it fell back to its intrinsic aspect
               ratio and drove the card ~180px taller than its copy needed.

               object-cover, so the cover's gradient runs to the panel edges
               and the feather gradients below can blend it into the copy. The
               mark is sized down in scripts/make-covers.py instead of being
               padded here: object-contain leaves the cover's own background
               visible as a hard-edged square sitting on the card, which reads
               as an image pasted on rather than part of the surface. */
            <img
              src={project.image}
              alt={project.name}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <span className="text-5xl">💻</span>
          )}
          {/* Feathers the cover into the text panel so the two halves read as
              one surface rather than an image pasted next to a card. */}
          <div
            className="absolute inset-0 pointer-events-none hidden md:block
                       bg-gradient-to-r from-transparent via-transparent to-[#0b1020]/85"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 pointer-events-none md:hidden
                       bg-gradient-to-b from-transparent via-transparent to-[#0b1020]/85"
            aria-hidden="true"
          />
          {/* Only when it says something. Every project in the list is
              'Completed', so the badge rendered identically on all six — a green
              pill drawing the eye on every card to tell you nothing that
              distinguishes it from its neighbours. It earns its place the day
              something is in progress. */}
          {project.status && project.status !== 'Completed' && (
            <span className="absolute top-4 right-4 px-2 py-1 rounded-full text-xs font-medium bg-amber-500/25 text-amber-300 border border-amber-400/30">
              {project.status}
            </span>
          )}
        </div>

        {/* Copy */}
        <div className="p-5 md:p-7 flex flex-col justify-center">
          <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{project.name}</h3>
          {/* Three lines, not four. The card is a teaser for the case study —
              the fourth line was buying almost no information and costing a
              row of card height on every card in the stack. */}
          <p className="text-white/70 text-sm md:text-base leading-relaxed mb-4 line-clamp-3">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="text-xs bg-white/10 text-white/70 px-2 py-0.5 rounded-full border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/10">
            {study && (
              <Link
                to={`/work/${study.slug}`}
                className="inline-flex items-center gap-1.5 min-h-[44px] py-1.5 -my-1.5 text-white hover:text-blue-300 transition-colors text-sm font-semibold"
              >
                Read case study
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            )}
            {project.source_code_link && (
              <a
                href={project.source_code_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] py-1.5 -my-1.5 text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium"
              >
                Code
              </a>
            )}
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                // Reaching for the link, rather than merely scrolling past the
                // card. The case study wakes its demo on arrival because a page
                // of reading follows; here there is a second at most, so this
                // only shortens the wait rather than removing it. It is still
                // the right trade — waking on mount would start a container
                // every time anyone loaded the home page, including the
                // visitors who never click.
                onPointerEnter={() => prewarm(demoUrl)}
                onFocus={() => prewarm(demoUrl)}
                className="inline-flex items-center gap-1.5 min-h-[44px] py-1.5 -my-1.5 text-emerald-400 hover:text-emerald-300 transition-colors text-sm font-medium"
              >
                {demoLabel}
              </a>
            )}
            {/* Only ot-core carries one. A card that can say "run the proof"
                and mean it is worth more than any adjective on it. */}
            {study?.proof && (
              <Link
                to={study.proof.to}
                className="inline-flex items-center gap-1.5 min-h-[44px] py-1.5 -my-1.5 text-emerald-300 hover:text-emerald-200 transition-colors text-sm font-medium"
              >
                {study.proof.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    image: PropTypes.string,
    gradient: PropTypes.string,
    status: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    source_code_link: PropTypes.string,
    demo_link: PropTypes.string,
  }).isRequired,
};

const SectionHeading = () => (
  <div className="text-center mb-10 md:mb-14">
    <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
      {/* One white heading, like the other three. This was the only section
          title with a word picked out in blue — an accent on one of four is
          not an accent, it is an inconsistency, and the eye reads it as the
          most important section rather than the second one. */}
      Featured work
    </h2>
    {/* Not "from concept through to deployment", which is what every
        portfolio says of every project. What is actually distinctive about
        these four is the write-ups, and what the write-ups are about. */}
    <p className="text-white/60 text-base md:text-lg max-w-xl mx-auto">
      Four builds with write-ups — each one about what broke, and how I found out.
    </p>
  </div>
);

// Four is enough to establish range without turning the landing page into a
// tunnel. The order is chosen so those four carry all the case studies, and so
// ot-core sits directly beneath the editor it was extracted from — the
// write-ups read in that order.
const FEATURED_COUNT = 4;

/**
 * The rest, as a line rather than a grid.
 *
 * This replaced a "View all projects" button that led to a second project
 * section further down the same page — seven cards, thirty-one filter chips
 * and a counter reading "7 projects · 31 technologies · 100% open source",
 * of which the first four were these same four again. The three that were
 * only there are a rental-site rebuild, a Dockerised Node template and a code
 * scaffolder: real, and on GitHub, and not the work this page is about. A
 * card each would say they are; one quiet line says they exist.
 */
const AlsoBuilt = () => {
  const rest = projects.slice(FEATURED_COUNT).filter((p) => p.source_code_link);
  if (rest.length === 0) return null;
  return (
    <p className="mt-10 text-center text-sm text-white/45 leading-relaxed">
      <span className="text-white/60">Also on GitHub:</span>{' '}
      {rest.map((p, i) => (
        <span key={p.id}>
          <a
            href={p.source_code_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] -my-3 px-1 text-white/70 hover:text-white underline decoration-white/20 underline-offset-4 hover:decoration-blue-400 transition-colors"
          >
            {p.name}
          </a>
          {i < rest.length - 1 && <span aria-hidden="true"> · </span>}
        </span>
      ))}
    </p>
  );
};

const StackingProjectCards = () => {
  const reduce = useReducedMotion();
  const featured = projects.slice(0, FEATURED_COUNT);

  const grid = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {featured.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );

  // Reduced motion: nothing sticks, nothing scales — just read the list.
  if (reduce) {
    return (
      <section className="section-seam py-16 px-4 md:px-8">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading />
          {grid}
          <AlsoBuilt />
        </div>
      </section>
    );
  }

  return (
    <section className="section-seam py-16 px-4 md:px-8">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading />

        {/* Small screens get the grid: a six-card stack is a lot of scrolling
            on a phone, and tall cards would outrun the viewport. */}
        <div className="md:hidden">{grid}</div>

        <ul className="card-stack hidden md:grid" style={{ '--numcards': featured.length }}>
          {featured.map((project, i) => (
            <li key={project.id} className="card-stack__item" style={{ '--index': i + 1 }}>
              <div className="card-stack__card">
                <ProjectCard project={project} />
              </div>
            </li>
          ))}
        </ul>

        <AlsoBuilt />
      </div>
    </section>
  );
};

export default StackingProjectCards;
