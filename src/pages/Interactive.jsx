import CodePlayground from '../Components/CodePlayground';
import ConvergenceProof from '../Components/ConvergenceProof';
import GlassCard from '../Components/GlassCard';
import ScrollReveal from '../Components/ScrollReveal';
import SectionHeading from '../Components/SectionHeading';

/*
 * A section of the one page now, not a route of its own.
 *
 * It used to mount its own AnimatedBackground, and so did About, Projects and
 * Contact — five independent skies, each running the whole night from dusk to
 * sunrise across its own scroll height. The background is built on the idea
 * that the page is one night ending in one sunrise, and five copies of it made
 * that false five times over.
 *
 * The two ids are anchors. The command palette and the footer link straight at
 * them: picking a playground example from ⌘K should land on the editor, not at
 * the top of a section the editor happens to be near the bottom of.
 *
 * The proof is first because it is the one thing on the site a reader can
 * check and not take on trust. The editor is not in a panel of its own, being
 * one already.
 */
const Interactive = () => (
  // overflow-clip, not hidden. Hidden makes this section a scroll container —
  // one that never scrolls — and a scroll-driven animation inside it (the
  // heading's entrance) then measures progress against that instead of the
  // page, and never moves. Clip cuts the same pixels without becoming
  // anything's scroller.
  <section className="overflow-clip pt-12 md:pt-20 pb-8">
    <div className="page-column">
      <SectionHeading title="Developer playground">
        Check my hardest claim against your own machine, or edit the code and watch it run.
      </SectionHeading>

      <div id="convergence-proof" className="scroll-mt-24 md:scroll-mt-28">
        <ScrollReveal animation="fade">
          <GlassCard tiltEffect={false} className="lit-panel p-5 sm:p-7 md:p-8">
            <ConvergenceProof />
          </GlassCard>
        </ScrollReveal>
      </div>

      <div id="code-playground" className="mt-14 md:mt-20 scroll-mt-24 md:scroll-mt-28">
        <ScrollReveal animation="fade">
          <h3 className="text-2xl md:text-3xl font-bold text-white">Code playground</h3>
          <p className="mt-2 mb-6 max-w-2xl text-base md:text-lg text-white/70 text-pretty">
            Three problems from the work, built live: two people typing in the same line, a rupee input that groups in
            lakhs and crores, and a payment&apos;s lifecycle with every way it goes wrong. Edit anything; it re-runs as
            you type.
          </p>
          <CodePlayground />
        </ScrollReveal>
      </div>
    </div>
  </section>
);

export default Interactive;
