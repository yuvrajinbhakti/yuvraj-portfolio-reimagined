import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';
import AnimatedBackground from '../Components/AnimatedBackground';
import BoltIcon from '../Components/BoltIcon';
import GlassCard from '../Components/GlassCard';
import useDocumentMeta from '../hooks/useDocumentMeta';
import NotFound from './NotFound';
import { CaseStudyMark, CaseStudyDiagram } from '../Components/CaseStudyArt';
import StudyFigure from '../Components/StudyFigure';
import { getCaseStudy, caseStudies, sectionId, sectionSummary } from '../constants/caseStudies';
import { prewarm } from '../utils/prewarm';
import { MORPH, arrival, isMorphing } from '../utils/morph';

// A rule, a figure, its caption: set as figures are on the home page, in
// white and without a box, so a number looks like the same kind of thing on
// both sides of the link that brought the reader here.
const Metric = ({ value, label }) => (
  <div className="border-t border-white/15 pt-4">
    <div className="text-2xl md:text-3xl font-bold leading-none tabular-nums text-white mb-2">{value}</div>
    <div className="text-sm text-white/70 leading-snug">{label}</div>
  </div>
);

Metric.propTypes = {
  value: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

const words = (text) => (text ? text.trim().split(/\s+/).filter(Boolean).length : 0);

/**
 * The table of contents, rendered twice from one component: as a sticky rail in
 * the right margin on a wide screen, and inside a disclosure above the body
 * everywhere else.
 *
 * Plain anchors, with no click handler. The browser already does everything
 * wanted here — it honours the scroll-margin-top on the target, it updates the
 * address bar so the position is shareable, it adds a history entry so Back
 * returns you, and it supports middle-click and "copy link address". A handler
 * that called scrollIntoView would have to reimplement all four and would still
 * lose the last two.
 *
 * The jump is instant rather than smooth, which is also the browser's default
 * and the right default: a contents list exists to skip a long distance, and
 * animating a long distance is the classic vestibular trigger this site already
 * avoids elsewhere.
 */
const Outline = ({ sections, activeId, className }) => (
  <nav aria-label="On this page" className={className}>
    <ul className="border-l border-white/10">
      {sections.map((section) => {
        const anchor = sectionId(section.heading);
        const isActive = anchor === activeId;
        return (
          <li key={anchor}>
            {/* A Link, so the jump is an entry in the router's history and
                Back returns to where the reader was. As a bare anchor the
                address went back and the page stayed put. `jump` asks the
                scroll manager not to animate it, for the reason above. */}
            <Link
              to={`#${anchor}`}
              state={{ jump: true }}
              // "location" rather than "true": this marks where the reader is
              // within a set of links, not the current page.
              aria-current={isActive ? 'location' : undefined}
              className={`flex items-center min-h-[44px] xl:min-h-0 -ml-px border-l-2 pl-4 py-1.5 text-sm leading-snug transition-colors ${
                isActive
                  ? 'border-blue-400 text-white'
                  : 'border-transparent text-white/60 hover:text-white/80 hover:border-white/25'
              }`}
            >
              {section.heading}
            </Link>
          </li>
        );
      })}
    </ul>
  </nav>
);

Outline.propTypes = {
  sections: PropTypes.array.isRequired,
  activeId: PropTypes.string,
  className: PropTypes.string,
};

const Study = ({ study }) => {
  const reduce = useReducedMotion();
  // Latched at mount: the flag clears when the transition ends, and a re-render
  // after that must not restart entrances that were skipped.
  const [morphed] = useState(isMorphing);

  const [activeId, setActiveId] = useState(null);
  // The section elements, collected as they mount, so the scroll handler does
  // not run getElementById once per section per frame.
  const sectionNodes = useRef([]);

  useDocumentMeta({
    title: `${study.title} | Yuvraj Singh Nain`,
    description: study.tagline,
    path: `/work/${study.slug}`,
  });

  // Whatever this study links to may be asleep, and there is a page of prose
  // between arriving here and clicking through. Spend it waking the host.
  useEffect(() => {
    prewarm(study.links?.demo);
  }, [study]);

  const anchors = useMemo(
    () => study.sections.map((section) => sectionId(section.heading)),
    [study]
  );

  /**
   * Which section is being read.
   *
   * Deliberately a scroll handler and not an IntersectionObserver. The question
   * is "which heading did I last pass", and that has a single answer at every
   * scroll position, including the two an observer handles worst: a section
   * taller than the viewport, where nothing enters or leaves for a long time,
   * and two short sections in the band at once. Reading the rects answers it
   * directly.
   *
   * Coalesced into one rAF, so a burst of scroll events measures the page once
   * per frame rather than once per event, and the measurement is a single pass
   * over four or five elements.
   */
  useEffect(() => {
    if (!anchors.length) return undefined;

    sectionNodes.current = anchors.map((id) => document.getElementById(id));

    let frame = null;
    const measure = () => {
      frame = null;
      // A third of the way down: high enough that the heading you are reading
      // under has already passed it, low enough not to flip on the last pixel
      // before a heading arrives.
      const line = window.innerHeight * 0.3;
      let current = anchors[0];
      for (let i = 0; i < sectionNodes.current.length; i++) {
        const node = sectionNodes.current[i];
        if (!node) continue;
        if (node.getBoundingClientRect().top > line) break;
        current = anchors[i];
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [anchors]);

  // Arriving from a project card, the browser animates the page in and three
  // parts of it travel here from the card. The staggered entrance below would
  // run underneath that: the title it is flying in would be fading up as well.
  const fade = (delay = 0) =>
    morphed
      ? { initial: false }
      : reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] },
        };

  const others = caseStudies.filter((c) => c.slug !== study.slug);

  // 180 words a minute, not the 200-250 usually quoted. Those figures are for
  // general prose; this is technical writing dense with terms the reader has to
  // stop and parse — "operational transform", "AES-256-GCM", "change-data
  // capture" — and it is read slower. Rounded, with a floor of one, because the
  // number exists to set an expectation and not to be accurate to the second.
  const minutes = Math.max(
    1,
    Math.round(
      (words(study.tagline) +
        study.sections.reduce((n, s) => n + words(s.heading) + words(sectionSummary(s)), 0) +
        words(study.takeaway)) /
        180
    )
  );

  return (
    <div className="w-full">
      <AnimatedBackground still>
        {/* Dimmed. This page is a long read, and the brightest stars were
            sitting inside its words. */}
        <div {...arrival} className="w-full bg-slate-950/45 pt-28 md:pt-36 pb-16 px-4 md:px-8">
          {/* Below xl this is a plain centred column, exactly as before. From xl
              the outline claims a track of its own beside the prose — there is
              no room to float it into the margin at 1280 without it touching
              the text, and a rail that overlaps the thing it indexes is worse
              than no rail. */}
          <div className="max-w-6xl mx-auto xl:grid xl:grid-cols-[minmax(0,48rem)_12rem] xl:gap-10 xl:justify-center">
            <article className="max-w-3xl mx-auto xl:mx-0">
              {/* Back */}
              <motion.div {...fade()}>
                <Link
                  to="/#projects"
                  className="inline-flex items-center gap-2 min-h-[44px] text-sm text-white/60 hover:text-blue-400 transition-colors mb-6"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  All projects
                </Link>
              </motion.div>

              {/* Header */}
              <motion.header {...fade(0.05)} className="mb-10">
                {/* The mark sits beside the title on desktop and above it on a
                    phone, where a 120px square next to 40px type would leave
                    the headline three words wide. */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:gap-8">
                  <div className="min-w-0">
                    <h1
                      className="w-fit text-3xl md:text-5xl font-bold text-white mb-4 leading-tight"
                      style={{ viewTransitionName: MORPH.title }}
                    >
                      {study.title}
                    </h1>
                    <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-6">
                      {study.tagline}
                    </p>
                  </div>
                  <CaseStudyMark
                    slug={study.slug}
                    className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex-none mb-4 sm:mb-0"
                    style={{ viewTransitionName: MORPH.mark }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/50 mb-6">
                  <span>{study.role}</span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  {/* Sets an expectation before the scrollbar does. These are
                      long pieces, and knowing it is five minutes rather than
                      twenty is the difference between reading now and meaning
                      to come back. */}
                  <span>{minutes} min read</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-8">
                  {study.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-sm bg-white/10 text-white/70 px-2.5 py-1 rounded-full border border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  {study.links.demo && (
                    <a
                      href={study.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      {/* Not every project's primary link is a running app.
                          ot-core's is its npm page, and calling that "live
                          demo" would be the sort of small inaccuracy these
                          write-ups are otherwise careful about. */}
                      {study.links.demoLabel ? `View on ${study.links.demoLabel}` : 'View live demo'}
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                  {/* Secondary to the demo, which is the real thing. An
                      internal Link rather than a new tab, because it goes to a
                      page of this site — a new tab is the affordance for
                      leaving, which this is not. */}
                  {study.tryIt && (
                    <Link
                      to={study.tryIt.to}
                      className="btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      <BoltIcon className="h-4 w-4" />
                      {study.tryIt.label}
                    </Link>
                  )}
                  {/* A page that runs the claim rather than stating it.
                      Separate from `demo`, which shows the project working —
                      this shows the property the project rests on being
                      checked, live, against the published library. */}
                  {study.links.visualizer && (
                    <a
                      href={study.links.visualizer}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                      </svg>
                      Check convergence
                    </a>
                  )}
                  {/* Where to install it from, for the projects that are a
                      thing you install. Separate from `demo` because a package
                      page is not a demonstration of anything, and separate from
                      `code` because reading the source and depending on it are
                      different intentions. */}
                  {study.links.package && (
                    <a
                      href={study.links.package}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      View on npm
                    </a>
                  )}
                  {study.links.code && (
                    <a
                      href={study.links.code}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary min-h-[44px] px-5 py-2.5 text-sm"
                    >
                      Source code
                    </a>
                  )}
                </div>
              </motion.header>

              {/* Before the prose rather than inside it: the shape of the thing
                  first, so the sections have somewhere to land. Drawn from the
                  project's own content — the real state machine, the real
                  Bézier loop — so it is worth the space it takes. */}
              <motion.div {...fade(0.08)} className="mb-12">
                <CaseStudyDiagram slug={study.slug} />
              </motion.div>

              {/* Metrics */}
              <motion.div {...fade(0.1)} className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6 mb-10">
                {study.metrics.map((m) => (
                  <Metric key={m.label} value={m.value} label={m.label} />
                ))}
              </motion.div>

              {/* The same contents the rail shows, for every width that has no
                  room for a rail. A <details> rather than a custom disclosure:
                  it is keyboard operable, announced as expandable and closed by
                  the browser without a line of JavaScript, and it starts closed
                  so it costs a reader who does not want it one line. */}
              <motion.div {...fade(0.12)} className="xl:hidden mb-10">
                <details className="rounded-xl border border-white/10 bg-white/5 overflow-hidden">
                  <summary className="cursor-pointer select-none px-5 py-3 text-sm font-medium text-white/75 hover:text-white transition-colors marker:text-white/30">
                    Contents
                    <span className="text-white/60 font-normal">
                      {' '}
                      · {study.sections.length} sections
                    </span>
                  </summary>
                  <Outline
                    sections={study.sections}
                    activeId={activeId}
                    className="px-5 pb-4 pt-1"
                  />
                </details>
              </motion.div>

              {/* Body */}
              <div className="space-y-10">
                {study.sections.map((section, i) => (
                  // The id makes each section addressable, which is what the
                  // command palette's "jump to section" results and the outline
                  // above both link to. scroll-mt clears the fixed navbar so an
                  // anchored heading lands below the bar instead of behind it —
                  // kept on the target rather than as an offset in the scrolling
                  // code, so it stays right if the bar ever changes height.
                  <motion.section
                    key={section.heading}
                    id={sectionId(section.heading)}
                    className="scroll-mt-28 md:scroll-mt-32"
                    {...fade(0.15 + i * 0.05)}
                  >
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-3">
                      {section.heading}
                    </h2>
                    <p className="max-w-[68ch] text-white/75 leading-relaxed text-base md:text-lg">
                      {section.body}
                    </p>
                    {section.points && (
                      <ul className="mt-3 max-w-[68ch] space-y-1.5 text-base text-white/85 md:text-lg">
                        {section.points.map((point) => (
                          <li key={point} className="flex gap-3">
                            <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden="true" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.figure && <StudyFigure figure={section.figure} study={study} />}
                    {section.note && (
                      <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-white/75">{section.note}</p>
                    )}
                    {/* What the section used to say at length. A <details>,
                        so it is the browser that opens it, find-in-page
                        still reaches the words, and it costs a reader who
                        does not want it one line. */}
                    {section.detail && (
                      <details className="study-detail mt-3">
                        <summary className="inline-flex min-h-[44px] cursor-pointer select-none list-none items-center gap-2 text-sm font-medium text-blue-300 transition-colors hover:text-blue-200 [&::-webkit-details-marker]:hidden">
                          <svg className="study-detail__mark h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                          More detail
                        </summary>
                        <div className="mt-2 space-y-6 border-l border-white/10 pl-5">
                          {section.detail.map((part) => (
                            <div key={part.heading}>
                              <h3 className="mb-1.5 text-base font-semibold text-white/90">{part.heading}</h3>
                              <p className="max-w-[68ch] text-[15px] leading-relaxed text-white/70">{part.body}</p>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                  </motion.section>
                ))}
              </div>

              {/* Takeaway */}
              <motion.div {...fade(0.4)} className="mt-12">
                <GlassCard className="p-6 md:p-8 border-l-2 border-l-blue-500">
                  <h2 className="text-sm text-blue-400 font-semibold mb-3">
                    What I took from it
                  </h2>
                  <p className="text-white/80 leading-relaxed text-base md:text-lg">
                    {study.takeaway}
                  </p>
                </GlassCard>
              </motion.div>

              {/* Next case study */}
              {others.length > 0 && (
                <motion.nav {...fade(0.45)} className="mt-14 pt-8 border-t border-white/10">
                  <h2 className="text-sm text-white/60 font-semibold mb-4">
                    Read next
                  </h2>
                  {/* Two columns only when there is something to put in the
                      second one. With a single card the grid left a card-shaped
                      hole beside it, which reads as a page that failed to load
                      rather than as a deliberate one-item list. */}
                  <div className={`grid grid-cols-1 gap-4 ${others.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                    {others.map((o) => (
                      <Link
                        key={o.slug}
                        to={`/work/${o.slug}`}
                        className="group block p-5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-400/40 hover:bg-white/10 transition-all"
                      >
                        <div className="font-semibold text-white group-hover:text-blue-400 transition-colors mb-1">
                          {o.title}
                        </div>
                        <div className="text-sm text-white/60 leading-snug">{o.tagline}</div>
                      </Link>
                    ))}
                  </div>
                </motion.nav>
              )}
            </article>

            {/* The rail. aria-hidden is deliberately absent — it is a real
                navigation landmark — but it is a duplicate of the disclosure
                above, so only ever one of the two is in the layout at a time. */}
            <aside className="hidden xl:block">
              <div className="sticky top-32">
                <p className="text-xs text-white/60 font-semibold mb-3 pl-4">
                  On this page
                </p>
                <Outline sections={study.sections} activeId={activeId} />
              </div>
            </aside>
          </div>
        </div>
      </AnimatedBackground>
    </div>
  );
};

Study.propTypes = {
  study: PropTypes.object.isRequired,
};

// An address that names no study is a wrong address, and gets the page that
// says so, under its own title, rather than a redirect that reads as the link
// having worked.
const CaseStudy = () => {
  const { slug } = useParams();
  const study = getCaseStudy(slug);
  return study ? <Study study={study} /> : <NotFound />;
};

export default CaseStudy;
