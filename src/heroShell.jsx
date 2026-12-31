import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import Hero from './Components/Hero';

/*
 * The hero as a string of HTML, for the build to put in the page.
 *
 * Only ever run by the prerender plugin in vite.config.js, in Node, once per
 * build. It is not part of the app's bundle.
 *
 * Rendered from the same component the app renders, so the two cannot drift:
 * the copy in the HTML is the first screen exactly as React will draw it, and
 * React replacing one with the other moves nothing.
 *
 * The wrapper carries the one thing the hero inherits from above it in the
 * real tree, its text colour. Everything else between the root and the hero
 * there is a full-width block with no padding, so the hero lays out the same
 * directly under the root as it does six levels down. Its attribute is how
 * the page hides this copy on an address that is not Home (.no-hero-shell).
 *
 * A router because the buttons are Links; a static one because there is no
 * address bar here. No sky caption or scroll hint (Hero's children): one
 * reads the clock and the other arrives last, long after React has.
 */
export const renderHeroShell = () =>
  renderToStaticMarkup(
    <StaticRouter location="/">
      <div className="text-white" data-hero-shell>
        <Hero />
      </div>
    </StaticRouter>
  );
