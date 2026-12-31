import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useInView, useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';
import { projects } from '../constants';
import { caseStudyForProject, headlineMetric } from '../constants/caseStudies';
import { prewarm } from '../utils/prewarm';
import { canMorph, morphTo } from '../utils/morph';
import useMediaQuery from '../hooks/useMediaQuery';
import { CaseStudyDrawing, CaseStudyMark } from './CaseStudyArt';
import CountUp from './CountUp';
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

const secondaryLinkClass =
  'relative z-10 inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] py-1.5 -my-1.5 text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium';

// The route's chunk, asked for when the card is reached for. The card opens
// inside a view transition, and the browser holds the old page on screen until
// the new one exists — so every millisecond of download is a millisecond the
// click appears to have done nothing.
const preloadCaseStudy = () => import('../pages/CaseStudy');

const isPlainClick = (event) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/*
 * The headline figure, running up to its value when the card arrives.
 *
 * The metrics are strings, written to be read — "16.2%", "4s", "14" — so the
 * number is taken off the front and whatever follows it is kept as written.
 *
 * Two kinds of value are shown as written instead. A zero: nought counting up
 * to nought is a number that sits still for a second, with machinery behind
 * it. And anything that does not start with a plain number — "5,044" would
 * otherwise run to 5 and have ",044" appended.
 */
const LEADING_NUMBER = /^(?<digits>\d+(?:\.(?<fraction>\d+))?)(?![\d,.])(?<unit>.*)$/;

const HeadlineValue = ({ value, play }) => {
  const { digits, fraction = '', unit } = LEADING_NUMBER.exec(value)?.groups ?? {};
  const to = Number(digits);
  if (!to) return value;
  return (
    <>
      <CountUp to={to} decimals={fraction.length} play={play} />
      {unit}
    </>
  );
};

HeadlineValue.propTypes = {
  value: PropTypes.string.isRequired,
  play: PropTypes.bool.isRequired,
};

// Everything in a card's drawing that arrives on its own beat: the top-level
// shapes, and the points along MoneyZold's curve. The same selector hides and
// reveals them in index.css; the two have to name the same elements.
const DRAWN_PARTS = '.project-card__art svg > :not(defs), .project-card__art svg > g > circle';

const ProjectCard = ({ project }) => {
  const study = caseStudyForProject(project.id);
  const headline = headlineMetric(study);
  const navigate = useNavigate();
  const cardRef = useRef(null);
  /*
   * A card performs once, when it is properly on screen: the mark lands, the
   * number runs up, the drawing assembles in the order it is read. Until this,
   * the section had nothing in it that moved unless it was hovered or clicked —
   * four cards of evidence, presented as four still images.
   *
   * Just under half, so a card is committed to the screen before it starts
   * and nobody watches the performance through a 40px slot at the fold.
   */
  const live = useInView(cardRef, { once: true, amount: 0.45 });

  // The drawings are shared with the case studies and know nothing of this;
  // the order of their parts in the markup is already the order they are read
  // in, so each part is simply told its place in the queue (see index.css).
  useEffect(() => {
    cardRef.current.querySelectorAll(DRAWN_PARTS).forEach((part, i) => {
      part.style.setProperty('--i', i);
    });
  }, []);
  // Same lookup the Projects page cards use, and for the same reason: the
  // working demo URLs live on the case studies, so a card reading only
  // project.demo_link finds null and offers nothing — on two projects whose
  // demos are deployed and answering.
  const demoUrl = project.demo_link ?? study?.links?.demo ?? null;
  const demoLabel = study?.links?.demoLabel ?? 'Demo';
  const to = study ? `/work/${study.slug}` : null;
  // Three pills is one row on a phone; a fourth wraps and leaves one alone on
  // a second. Only when it says something: every project but one is
  // 'Completed', and a pill saying so on each card told nobody anything.
  const status = project.status && project.status !== 'Completed' ? project.status : null;
  const tags = project.tags.slice(0, status ? 2 : 3);

  // A modified click is a request for a new tab, and stays the browser's.
  const open = (event) => {
    if (!isPlainClick(event) || !canMorph()) return;
    event.preventDefault();
    morphTo({ go: () => navigate(to), from: cardRef.current });
  };

  // No h-full on the card. It is sized by min-height now, and a percentage
  // height does not resolve against that — worse, specifying any height at all
  // opts the element out of flex stretch, so the glass surface sat 45px short
  // of the card it was meant to fill. Leaving it auto lets stretch do the work.
  return (
    <GlassCard className="group overflow-hidden">
      {/* What the card shows is the project's own evidence.
          It used to give a third of itself to a cover: a generated glyph on a
          gradient, the same picture an app icon is, four times. Nothing on it
          was about the project. Each of these has a write-up with a measured
          number and a drawing of the thing that broke, so the card leads with
          those, and the drawing is the same one the case study opens on — the
          click carries it there.

          The drawing needs a laptop. It is 520 units across with 9-unit
          labels, and below about 460px of width it is type nobody can read;
          narrower than lg the card keeps the number as a line of copy and the
          project's mark beside its name. */}
      <div
        ref={cardRef}
        data-live={live || undefined}
        onPointerEnter={preloadCaseStudy}
        className="project-card grid h-full lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      >
        <div className="p-5 md:px-7 md:py-6 flex flex-col justify-center">
          <div className="flex items-start justify-between gap-4 mb-2">
            {/* w-fit: this box travels to the case study's title, and a box
                the width of the column would stretch its text on the way. */}
            <h3 data-morph="title" className="w-fit text-xl md:text-2xl font-bold text-white">
              {project.name}
            </h3>
            {study && (
              <CaseStudyMark
                slug={study.slug}
                data-morph="mark"
                className="project-card__mark w-12 h-12 md:w-14 md:h-14 flex-none -mt-1 -mr-1"
              />
            )}
          </div>
          {/* Three lines, and every description is now written to fit them.
              The clamp used to do the trimming, which meant it chose where the
              sentence stopped — all four cards ended mid-clause on an ellipsis,
              and the editor's card cut immediately before its own punchline.
              A clamp is a guard against future copy, not a copy editor.
              Four below sm: on a 320px phone the same sentences run to four. */}
          <p className="text-white/70 text-sm md:text-base leading-relaxed mb-4 line-clamp-4 sm:line-clamp-3">
            {project.description}
          </p>

          {headline && (
            <p className="lg:hidden mb-4 text-sm text-white/70">
              <strong className="mr-1.5 text-lg font-bold tabular-nums text-white">
                <HeadlineValue value={headline.value} play={live} />
              </strong>
              {headline.label}
            </p>
          )}

          <div className="flex flex-wrap gap-1.5 mb-4">
            {status && (
              <span className="text-sm px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                {status}
              </span>
            )}
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-sm bg-white/10 text-white/70 px-2.5 py-0.5 rounded-full border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>

          {/*
            * Two levels of link here, not four.
            *
            * This row used to carry three colours — white for the case study,
            * blue for Code, emerald for Demo, a second emerald for Run the
            * proof. Four links in a row, four treatments, and the colours
            * encoded nothing: blue and green did not mean "repository" and
            * "running thing", they were just what each one happened to be
            * given. A reader scanning the stack sees the palette change card
            * to card and reads it as four kinds of importance.
            *
            * So: the case study is the primary and keeps white, semibold and
            * the arrow. Everything else is secondary and shares the site's one
            * accent. Run the proof stays distinguishable by being the only one
            * with a bolt — form, which carries meaning, rather than a colour
            * that did not.
            *
            * The primary is also the card. Its ::after covers the whole
            * surface, so anywhere that is not one of the other links opens the
            * case study, and it is still one link with one name to a screen
            * reader — not a card-sized anchor wrapped around three more.
            */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 border-t border-white/10">
            {study && (
              <Link
                to={to}
                onClick={open}
                onFocus={preloadCaseStudy}
                // Named for its project, here and on the two beside it: four
                // cards made four links called "Read case study" and four
                // called "Code" in a screen reader's list of links.
                aria-label={`Read case study: ${project.name}`}
                className="inline-flex items-center gap-1.5 min-h-[44px] py-1.5 -my-1.5 text-white group-hover:text-blue-300 transition-colors text-sm font-semibold after:absolute after:inset-0 after:content-['']"
              >
                Read case study
                <svg
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
            )}
            {project.source_code_link && (
              <a
                href={project.source_code_link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Code: ${project.name} (opens in a new tab)`}
                className={secondaryLinkClass}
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
                aria-label={`${demoLabel}: ${project.name} (opens in a new tab)`}
                className={secondaryLinkClass}
              >
                {demoLabel}
              </a>
            )}
            {/* Only ot-core carries one. A card that can say "run the proof"
                and mean it is worth more than any adjective on it — so it keeps
                the bolt the case study's own button uses, which says this one
                does something rather than goes somewhere. */}
            {study?.proof && (
              <Link to={study.proof.to} className={secondaryLinkClass}>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                {study.proof.label}
              </Link>
            )}
          </div>
        </div>

        {headline && (
          <div className="hidden lg:flex flex-col justify-center gap-4 border-l border-white/10 bg-white/[0.025] px-6 py-5">
            <p className="flex items-baseline gap-3">
              <strong className="text-4xl font-bold tabular-nums text-white">
                <HeadlineValue value={headline.value} play={live} />
              </strong>
              <span className="text-sm leading-snug text-white/60">{headline.label}</span>
            </p>
            <CaseStudyDrawing slug={study.slug} data-morph="art" className="project-card__art" />
          </div>
        )}
      </div>
    </GlassCard>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    status: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    source_code_link: PropTypes.string,
    demo_link: PropTypes.string,
  }).isRequired,
};

const SectionHeading = () => (
  <div className="text-center mb-10 md:mb-14">
    <h2 className="chapter-heading text-3xl md:text-4xl font-bold text-white mb-3">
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
    // The stack already ends in 80px of its own padding (the room its
    // staggered offsets need), so a full margin on top of that left this line
    // adrift between two sections, belonging to neither.
    <p className="mt-8 md:mt-0 text-center text-sm text-white/60 leading-relaxed">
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
  // In script rather than a pair of breakpoint classes, because the cards
  // carry SVGs that find their gradients and arrowheads by id. Rendering the
  // list twice and hiding one copy leaves the visible copy's fills resolving
  // to definitions inside a display:none subtree, which paint as nothing.
  const wide = useMediaQuery('(min-width: 768px)');
  const featured = projects.slice(0, FEATURED_COUNT);

  /*
   * Phones and reduced motion get a plain column: a four-card stack is a lot
   * of scrolling on a phone, and someone who has asked the OS to stop things
   * moving should not have cards scaling under their thumb. Same card, same
   * width, either way — one layout for the copy to satisfy.
   */
  const stacked = wide && !reduce;

  return (
    <section className="section-seam pt-12 pb-10 px-4 md:px-8">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading />

        {stacked ? (
          <ul className="card-stack grid" style={{ '--numcards': featured.length }}>
            {featured.map((project, i) => (
              <li key={project.id} className="card-stack__item card-rise" style={{ '--index': i + 1 }}>
                <div className="card-stack__card">
                  <ProjectCard project={project} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {featured.map((project) => (
              <div key={project.id} className="card-rise">
                <ProjectCard project={project} />
              </div>
            ))}
          </div>
        )}

        <AlsoBuilt />
      </div>
    </section>
  );
};

export default StackingProjectCards;
