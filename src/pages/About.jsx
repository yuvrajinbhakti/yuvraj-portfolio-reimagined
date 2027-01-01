import AboutReadAlong from "../Components/AboutReadAlong";
import Experience from "../Components/Experience";
import GlassCard from "../Components/GlassCard";
import RecordItem from "../Components/RecordItem";
import ScrollReveal from "../Components/ScrollReveal";
import ServiceCards from "../Components/ServiceCards";

// Education — kept in sync with resume.tex
//
// `standing` is what RecordItem draws above each entry: the figure, and `at`,
// where it sits on its scale (1 is the top). Every `at` is the entry's own
// number restated: 9.24 of 10, ahead of 99.8% for a top 0.2%, ahead of 95%
// for a top 5 percentile. The two without one have no scale to sit on.
const EDUCATION = [
  {
    title: "B.E. Computer Science, Chitkara University",
    date: "June 2021 - July 2025",
    lead: "CGPA 9.24 / 10.",
    standing: { value: 9.24, decimals: 2, caption: "CGPA, out of 10", at: 0.924 },
    text: "Machine learning, data structures and full-stack development. Rajpura, Punjab.",
  },
  {
    title: "Amazon Machine Learning Summer School",
    date: "July 2024",
    lead: "Top 0.2% of 91,000+ applicants.",
    // Downwards, as in the hero: a smaller top percentile is the better one.
    standing: { before: "Top ", value: 0.2, from: 9.9, decimals: 1, after: "%", caption: "of 91,000+ applicants", at: 0.998 },
    text: "Supervised and unsupervised learning, deep neural networks, reinforcement learning and generative AI, applied in Python with pandas and scikit-learn.",
  },
];

// Achievements — kept in sync with resume.tex
const ACHIEVEMENTS = [
  {
    title: "Adobe GenSolve Hackathon",
    date: "2024",
    lead: "Top 5 percentile",
    standing: { before: "Top ", value: 5, from: 9, after: "%", caption: "of participants, nationwide", at: 0.95 },
    text: "among thousands of participants nationwide.",
  },
  {
    title: "Tata Imagination Challenge",
    date: "2024",
    lead: "National semi-finalist,",
    standing: { value: "Semi-finalist", caption: "national round · Top 10 team at SIH 2024" },
    text: "and part of a Top 10 team at Smart India Hackathon (SIH) 2024.",
  },
  {
    title: "Competitive programming",
    date: "Ongoing",
    lead: "LeetCode 1661 · CodeChef rank 131 (Starters 138).",
    standing: { before: "Rank ", value: 131, from: 999, caption: "CodeChef, Starters 138" },
    text: "5-star HackerRank in C++ and SQL, and 500+ problems solved across platforms.",
  },
];

const RECORD = [
  { id: "education", heading: "Education", items: EDUCATION },
  { id: "achievements", heading: "Achievements", items: ACHIEVEMENTS },
];

const About = () => {
  return (
    <div className="w-full">
      <div>
        <section className="w-full pt-12 md:pt-20 px-4 md:px-8 mb-8 md:mb-10">
          <div className="max-w-6xl mx-auto">
            <ScrollReveal animation="fade">
              <div className="flex flex-col items-center">
                {/* h2, not h1. Each of these was the title of its own route, and one h1
                    per document is the whole point of h1 — five of them on one page
                    leaves a screen reader's heading list with five competing titles
                    and no outline. The hero keeps the only h1 on the page. */}
                <h2 className="chapter-heading text-3xl md:text-4xl font-bold mb-8 md:mb-10 text-center text-white">
                  About
                </h2>
                {/*
                  * No subtitle line here, deliberately — the third attempt at
                  * this heading, and the first one to identify what was
                  * actually wrong.
                  *
                  * The other three sections carry a line under the title
                  * because their content is a grid or a widget, which needs
                  * framing: "each one about what broke", "check my hardest
                  * claim against your own machine". Each makes a claim or
                  * issues an invitation. The line written for this section
                  * did neither — "Where I work, what I've shipped there, and
                  * what I build outside it" is a table of contents, and a
                  * table of contents above three paragraphs is filler.
                  *
                  * This section's content is prose, and prose is its own
                  * subtitle. What made it look plain was not a missing label
                  * but missing hierarchy: a heading dropping straight into
                  * paragraphs of identical size and colour. The read-along
                  * below is the answer to that, and it adds no words.
                  */}

                <AboutReadAlong />

                {/* On the column the projects above and the playground below
                    are set on, so the page keeps one left edge. */}
                <div className="w-full max-w-5xl mx-auto mb-16">
                  <ServiceCards />
                </div>
              </div>
            </ScrollReveal>

            {/* The skills wall went. Fourteen logos with the names hidden until
                hover is the one section every template portfolio has and the
                one no reader learns anything from: "React" as a picture says
                less than the paragraph above it, which says React in production
                for sixteen thousand merchants. The stack is named where it did
                something — in the prose here, on each project card, and in the
                case studies — which is the only place a technology means
                anything. */}

            {/*
              * Experience, education and achievements — all three on the page.
              *
              * They were three tabs, and a tab is a place to put things nobody
              * needs at the same time. These are the opposite: the CGPA and
              * the contest ranking are what a screener is looking for, and
              * both were behind a click that nothing on the page suggested
              * making. Hidden panels also are not in the document, so neither
              * was in a text search of the page or in the prerendered HTML.
              *
              * And one column, read top to bottom. The timeline library set
              * the roles either side of a centre line, so the current job was
              * a 430px column of nine-line bullets beside 600px of empty sky,
              * with the next role diagonally below it. See Experience.
              *
              * The id is what the service cards above link to, so their
              * numbers have somewhere to be checked.
              */}
            <ScrollReveal animation="fade">
              <div className="w-full max-w-5xl mx-auto">
                <div id="experience" className="scroll-mt-24">
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-6">Experience</h3>
                  <Experience />
                </div>

                {/* One panel under the other, each with its entries side by
                    side. Two entries beside three would leave one of a pair
                    of panels a third empty. */}
                {RECORD.map((block) => (
                  <div key={block.id} id={block.id} className="mt-12 scroll-mt-24">
                    <h3 className="text-xl md:text-2xl font-bold text-white mb-6">{block.heading}</h3>
                    <GlassCard tiltEffect={false} className="lit-panel p-1 md:p-3">
                      <ul className="evidence-rows--across">
                        {block.items.map((item) => (
                          <RecordItem key={item.title} item={item} />
                        ))}
                      </ul>
                    </GlassCard>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            {/* The social card that sat here is gone with the CTA below it.
                Three ways to reach him inside the About section, at the halfway
                point of a page whose last section is Contact — and the footer
                carries the same three links on every screen. Repetition is not
                emphasis; it just makes the real one arrive as the fourth ask. */}

            {/* The CTA that used to close this page is gone. It made sense
                when About was a route and this was the bottom of it; on one page
                it asked the reader to get in touch at the halfway mark, with the
                projects, the playground and the actual contact section still
                below. The end of the page does that job once. */}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
