/**
 * One description of every route, used twice.
 *
 * At runtime `useDocumentMeta` reads it to set the document title as you
 * navigate. At build time the prerender plugin in vite.config.js reads the same
 * array to write a real HTML file per route, with that route's tags already in
 * it, and to generate the sitemap.
 *
 * The point of a single source is that the two cannot drift. Previously each
 * page carried its own strings and the sitemap was maintained by hand, so a
 * page could be renamed and its sitemap entry would quietly go stale.
 *
 * IMPORTANT: this module is imported by vite.config.js, which runs in Node. It
 * must therefore never import anything Node cannot resolve — no images, no CSS,
 * no components. caseStudies.js is plain data, which is why it is safe here.
 */
import { caseStudies } from './caseStudies';

export const SITE_URL = 'https://yuvraj-portfolio-reimagined.vercel.app';
export const OG_IMAGE = `${SITE_URL}/og-cover.png`;

/*
 * One entry, because there is one page.
 *
 * /about, /projects, /playground and /contact used to be routes and are now
 * anchors on the home page — App.jsx redirects each to its fragment. They were
 * left in this array, and because this array drives both the prerender and the
 * sitemap, the build kept writing a standalone HTML file for each: served 200,
 * carrying its own <title> and a canonical pointing at itself, containing no
 * content, and redirecting away the moment React booted.
 *
 * That is four empty URLs telling Google they are canonical while duplicating
 * the home page — the textbook setup for having the real page outranked by its
 * own ghosts. Dropping them here removes both the file and the sitemap entry,
 * so the SPA rewrite serves index.html at those addresses instead, whose
 * canonical correctly points at `/`. The client-side redirect still runs, so
 * an old bookmark still lands on the right section — and /playground keeps the
 * query string that the case studies' "Run the algorithm" links depend on.
 */
const STATIC_ROUTES = [
  {
    path: '/',
    /*
     * The title he holds, then both halves of the work.
     *
     * Frontend Engineer is the job title on the contract, on LinkedIn and on
     * the CV, and half the job in practice — the recent work is the reporting
     * and data platform: an Airflow 2→3 migration, the Spark/EMR root cause,
     * pipelines feeding the dashboards. A recruiter filtering on data work
     * never saw this page under the bare title, and one who opened it found a
     * backend-and-infrastructure card the title had not prepared them for.
     *
     * It said "Frontend & Data Engineer" for a while, which found both
     * searches and was a title nobody gave him: the tab and the hero under it
     * disagreed about who he is. So the title is the literal one, and the
     * data work is named after it, as the hero names it in the line beneath.
     */
    title: 'Yuvraj Singh Nain | Frontend Engineer · UI and data pipelines',
    description:
      'Frontend Engineer at Razorpay, working across the reporting and data platform — React and TypeScript dashboards, and the Airflow and Spark pipelines behind them.',
    priority: '1.0',
    changefreq: 'monthly',
  },
];

// Case studies come from the same data the pages render, so adding one gives it
// a prerendered file and a sitemap entry with no further edits.
const CASE_STUDY_ROUTES = caseStudies.map((study) => ({
  path: `/work/${study.slug}`,
  title: `${study.title} | Yuvraj Singh Nain`,
  description: study.tagline,
  priority: '0.9',
  changefreq: 'monthly',
  // Carried so the prerender can emit per-page structured data without
  // re-deriving which routes are case studies from their path shape.
  slug: study.slug,
}));

export const ROUTES = [...STATIC_ROUTES, ...CASE_STUDY_ROUTES];

export const getRouteMeta = (path) => ROUTES.find((r) => r.path === path);

export default ROUTES;
