import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { ROUTES, SITE_URL, OG_IMAGE } from './src/constants/routeMeta.js'
import { caseStudies } from './src/constants/caseStudies.js'

/**
 * Writes a real HTML file for every route, and regenerates the sitemap.
 *
 * The problem it solves: this is a single-page app, so the server returns the
 * same index.html for every URL and React fills in the rest. Anything that does
 * not execute JavaScript — LinkedIn, WhatsApp, Slack, iMessage, the Twitter
 * card fetcher — reads that file and stops. Every link shared from this site
 * therefore showed the homepage's title and description, including links to the
 * case studies, which are the best writing on it.
 *
 * So: after the bundle is built, copy dist/index.html once per route and swap
 * the tags. /about is served from dist/about/index.html with About's own meta
 * already in the markup. Humans still get the identical React app; the crawler
 * gets the truth on the first request.
 *
 * Meta-only for every route but one. Rendering each route's *body* to static
 * HTML needs a headless browser, which is slow, adds a heavy dependency, and
 * breaks whenever a component touches window during render. Google executes JS
 * and already sees the content, so the body buys little; the meta is the part
 * that is actually broken.
 *
 * The one exception is the first screen of the home page, and it is there for
 * speed rather than for crawlers: see renderHero and bootScript below.
 */
// A PRELOAD_BY_ROUTE map used to live here, emitting a <link rel="modulepreload">
// so the hero globe's 226 kB chunk was requested alongside the entry instead of
// three round trips behind it. The globe is gone and nothing else on any route
// is large enough to be worth pulling forward, so the map and the code reading
// it went with it rather than staying as an empty object.

// Values are interpolated into markup, so they get escaped on the way in. None
// of the current strings contain a quote or an ampersand, which is exactly why
// it is worth doing now — the first description with an "&" in it would
// otherwise produce invalid markup that nothing would flag.
const escapeText = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const escapeAttr = (value) => escapeText(value).replace(/"/g, '&quot;')

/*
 * The home page's first screen, in the HTML.
 *
 * The comment above says the body is not worth prerendering, and for a crawler
 * it is not. For a person it is the whole wait: the root was empty until the
 * entry chunk and three vendor chunks — about 250 kB compressed — had arrived
 * and run, so on a throttled phone the name appeared at around three seconds
 * with nothing but a spinner before it.
 *
 * So the hero, and only the hero, is rendered here and put in the root: the
 * same component the app renders (src/heroShell.jsx), run once in Node. With
 * it in the document the first paint needs the HTML and the stylesheet and
 * nothing else.
 *
 * No headless browser, which is what the objection above was about. Vite's own
 * dev server can load a module for Node (ssrLoadModule), so this starts one,
 * with no HTTP listener, asks it for the hero and closes it. esbuild compiles
 * the JSX; the React plugin is left out because outside a build it emits
 * development JSX calls that the production React this process has loaded
 * does not have.
 */
const renderHero = async () => {
  const server = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'error',
    esbuild: { jsx: 'automatic', jsxDev: false },
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  })
  try {
    const { renderHeroShell } = await server.ssrLoadModule('/src/heroShell.jsx')
    return renderHeroShell()
  } finally {
    await server.close()
  }
}

/*
 * Starts the app after the hero has been painted, not alongside it.
 *
 * With the hero in the HTML the scripts are no longer what the first paint
 * waits for, but fetched in parallel they still compete with the stylesheet
 * for a slow connection, and they would run before the browser had drawn
 * anything if they won. So the tags Vite wrote into the head are taken out and
 * this adds them back once the browser reports its first contentful paint:
 * the same entry, the same preloads, one frame later.
 *
 * The time of that paint is left on window.__heroPaintedAt for the app to
 * find, which is how the hero's entrance carries on across the handover
 * instead of starting again (src/utils/heroClock.js).
 *
 * Three ways it must not wait: a tab opened in the background paints nothing
 * until it is looked at; a browser may not report paint timing at all; and a
 * report that never comes must not leave the page without its app. Each
 * starts it anyway.
 *
 * The host answers every path it has no file for with this same document: a
 * 404, and the old /about-style addresses, which redirect to a section and
 * scroll away from the hero (SectionRedirect in App.jsx). On those the hero
 * must never be seen, so this goes in the document ahead of it and switches
 * it off (.no-hero-shell, index.css) before the parser has reached it;
 * removing it afterwards let it through for a frame whenever the document
 * arrived in two pieces. The spinner shows instead, and React clears the
 * root when it renders, as it does on every other page.
 *
 * Inline and classic, so it runs as the parser reaches it.
 */
const bootScript = ({ entry, preloads }) => `<script>
      (function () {
        var started = false;
        function boot() {
          if (started) return;
          started = true;
          ${JSON.stringify(preloads)}.forEach(function (href) {
            var link = document.createElement('link');
            link.rel = 'modulepreload';
            link.crossOrigin = '';
            link.href = href;
            document.head.appendChild(link);
          });
          var script = document.createElement('script');
          script.type = 'module';
          script.crossOrigin = '';
          script.src = ${JSON.stringify(entry)};
          document.head.appendChild(script);
        }
        function painted(at) {
          if (started) return;
          window.__heroPaintedAt = at;
          boot();
        }
        if (location.pathname !== '/') {
          document.documentElement.classList.add('no-hero-shell');
          return boot();
        }
        var canWatch = 'PerformanceObserver' in window &&
          (PerformanceObserver.supportedEntryTypes || []).indexOf('paint') !== -1;
        if (document.visibilityState === 'hidden' || !canWatch) return painted(performance.now());
        new PerformanceObserver(function (list, observer) {
          var paint = list.getEntriesByName('first-contentful-paint')[0];
          if (!paint) return;
          observer.disconnect();
          painted(paint.startTime);
        }).observe({ type: 'paint', buffered: true });
        setTimeout(function () { painted(performance.now()); }, 1000);
      })();
    </script>`

// Puts the hero in the root ahead of the spinner, and swaps the head's script
// tags for bootScript just ahead of the root. Throws rather than writing a
// page with no script in it when index.html stops looking the way this
// expects.
const withHero = (html, hero) => {
  const entry = html.match(/\n\s*<script type="module" crossorigin src="([^"]+)"><\/script>/)
  const preloads = [...html.matchAll(/\n\s*<link rel="modulepreload" crossorigin href="([^"]+)">/g)]
  const root = html.match(/<div id="root"><!--shell-->([\s\S]*?)<!--\/shell--><\/div>/)
  if (!entry || !root) {
    throw new Error('prerender-routes: index.html no longer has the entry script or the shell markers')
  }
  let out = html.replace(entry[0], () => '')
  for (const preload of preloads) out = out.replace(preload[0], () => '')
  return out.replace(
    root[0],
    () =>
      `${bootScript({ entry: entry[1], preloads: preloads.map((m) => m[1]) })}\n    <div id="root">${hero}${root[1].trim()}</div>`
  )
}

const prerenderRoutes = () => ({
  name: 'prerender-routes',
  apply: 'build',
  // writeBundle rather than closeBundle: it runs once dist/index.html is on
  // disk.
  async writeBundle() {
    const outDir = resolve(process.cwd(), 'dist')
    const shell = readFileSync(resolve(outDir, 'index.html'), 'utf-8')
    const hero = await renderHero()

    // Anchored to the attribute that identifies each tag, so swapping og:title
    // cannot accidentally match twitter:title or the <title> element.
    //
    // Every replacement is a function. A string replacement would treat `$&`,
    // `$1` and `$'` inside a title or description as backreferences and splice
    // parts of the match back into the output.
    const swap = (html, { title, description, url }) =>
      html
        .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeText(title)}</title>`)
        .replace(/(<meta\s+name="description"\s+content=")[\s\S]*?(")/, (_m, a, b) => `${a}${escapeAttr(description)}${b}`)
        .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(url)}${b}`)
        .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, (_m, a, b) => `${a}${escapeAttr(url)}${b}`)
        .replace(/(<meta\s+property="og:title"\s+content=")[\s\S]*?(")/, (_m, a, b) => `${a}${escapeAttr(title)}${b}`)
        .replace(/(<meta\s+property="og:description"\s*\n?\s*content=")[\s\S]*?(")/, (_m, a, b) => `${a}${escapeAttr(description)}${b}`)
        .replace(/(<meta\s+name="twitter:title"\s+content=")[\s\S]*?(")/, (_m, a, b) => `${a}${escapeAttr(title)}${b}`)
        .replace(/(<meta\s+name="twitter:description"\s*\n?\s*content=")[\s\S]*?(")/, (_m, a, b) => `${a}${escapeAttr(description)}${b}`)

    /*
     * Structured data for a case study, built from the same object the page
     * renders so the two cannot disagree.
     *
     * SoftwareSourceCode rather than Article: these pages are about a
     * repository, and every one of them has a codeRepository to point at. The
     * breadcrumb is two levels because there is no /work index to be the
     * middle one — inventing a crumb for a page that does not exist is a
     * broken link in a machine-readable format.
     */
    const studySchema = (study, url) =>
      `\n    <script type="application/ld+json">\n${JSON.stringify(
        [
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: study.title, item: url },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareSourceCode',
            name: study.title,
            description: study.tagline,
            url,
            ...(study.links.code ? { codeRepository: study.links.code } : {}),
            programmingLanguage: study.stack,
            author: {
              '@type': 'Person',
              name: 'Yuvraj Singh Nain',
              url: `${SITE_URL}/`,
            },
          },
        ],
        null,
        2
      )}\n    </script>`

    let written = 0
    for (const route of ROUTES) {
      const url = `${SITE_URL}${route.path === '/' ? '/' : route.path}`
      let html = swap(shell, { title: route.title, description: route.description, url })

      if (route.slug) {
        const study = caseStudies.find((c) => c.slug === route.slug)
        if (study) html = html.replace('</head>', `${studySchema(study, url)}\n  </head>`)
      }

      if (route.path === '/') html = withHero(html, hero)

      // The comments in index.html are for whoever edits it. They were a
      // sixth of the document every visitor waits for first.
      html = html.replace(/<!--[\s\S]*?-->\n?/g, '').replace(/\n\s*\n/g, '\n')

      // "/" is dist/index.html itself; everything else becomes a directory with
      // an index.html, which is what static hosts serve for a clean URL.
      const file =
        route.path === '/'
          ? resolve(outDir, 'index.html')
          : resolve(outDir, `.${route.path}`, 'index.html')

      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, html)
      written++
    }

    // Sitemap from the same array, so a new route cannot be prerendered and
    // then forgotten here — which is exactly what had happened before.
    const today = new Date().toISOString().slice(0, 10)
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map(
  (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
).join('\n')}
</urlset>
`
    writeFileSync(resolve(outDir, 'sitemap.xml'), sitemap)

    // llms.txt: the site as a page of Markdown, for a language model asked
    // about it (llmstxt.org). The same array a third time, for the same reason.
    //
    // It has to exist as a file because of what happens when it does not: the
    // host answers every unknown path with index.html, so a reader asking for
    // /llms.txt was handed the app shell with a 200 and told it was a summary.
    const home = ROUTES.find((r) => r.path === '/')
    const llms = `# Yuvraj Singh Nain

> ${home.description}

## Site

- [Portfolio](${SITE_URL}/): work, experience, an in-browser code playground and contact details.

## Case studies

${ROUTES.filter((r) => r.slug)
  .map((r) => {
    const study = caseStudies.find((c) => c.slug === r.slug)
    return `- [${study.title}](${SITE_URL}${r.path}): ${r.description}`
  })
  .join('\n')}
`
    writeFileSync(resolve(outDir, 'llms.txt'), llms)

    console.log(`\n  prerendered ${written} routes + sitemap + llms.txt, hero ${(hero.length / 1024).toFixed(1)} kB in / (og image: ${OG_IMAGE})`)
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), prerenderRoutes()],
  // `assetsInclude: ['**/*.glb']` went with three.js. There is not a single
  // .glb in the repo and there has not been for some time.
  build: {
    rollupOptions: {
      output: {
        // Only libraries that are genuinely on the entry path are listed here —
        // naming a chunk in this object makes Rollup wire it into the entry's
        // static graph, so listing three here would get it preloaded on every
        // page even though it is reached exclusively through lazy(). Left
        // unlisted, Rollup emits it as its own chunk behind the dynamic import.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion-vendor': ['framer-motion'],
          'gsap-vendor': ['gsap'],
        },
      },
    },
  },
})
