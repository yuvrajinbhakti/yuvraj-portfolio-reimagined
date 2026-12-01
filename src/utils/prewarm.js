/**
 * Wake a sleeping demo host before the visitor clicks through to it.
 *
 * The collaborative editor runs on Render's free tier, which stops the
 * container after fifteen minutes with no traffic and takes thirty to sixty
 * seconds to start it again. Someone who reads the write-up and then clicks
 * through lands on what looks like a broken link — the case study already says
 * as much, in a comment next to the URL.
 *
 * Reading takes longer than the cold start does. So the fix is to spend the
 * reading time waking the host instead of spending it afterwards, waiting.
 *
 * This is not a keep-alive. It fires only when somebody is actually looking at
 * the project, which is the difference between using the free tier's 750 hours
 * on real visitors and burning them on an empty room.
 */

// Only hosts that actually sleep. `links.demo` is not always a running app —
// ot-core's is its npm page — and firing requests at npmjs.com would wake
// nothing while asking something of a host that never offered.
const SLEEPS = /(^|\.)onrender\.com$/;

const alreadyAsked = new Set();

export function prewarm(url) {
  // The case study pages are prerendered at build time, where there is no
  // window, no fetch and nobody to wait for a demo.
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  if (!url) return;

  let target;
  try {
    target = new URL(url, window.location.href);
  } catch {
    return;
  }

  if (!SLEEPS.test(target.hostname)) return;
  if (alreadyAsked.has(target.hostname)) return;

  // A visitor on a metered connection did not ask for this request and may be
  // paying for it by the megabyte.
  if (navigator.connection?.saveData) return;

  alreadyAsked.add(target.hostname);

  // A plain timer, not requestIdleCallback. Idle was the politer choice and it
  // measured badly: this site pulls down close to two megabytes of audio and
  // imagery, so there is no idle moment anywhere near page load, and the
  // callback had still not run eight seconds after mount — with a two second
  // timeout set, which browsers defer anyway under that kind of load.
  //
  // Half a second is late enough to stay out of the way of the page's own
  // assets and early enough to be worth having. The entire value here is head
  // start, and ten seconds of it was being given away for politeness nobody
  // asked for.
  window.setTimeout(() => {
    // /health, not the demo's own URL. Both wake the container; this one
    // answers with a few bytes of JSON where the other would pull down the
    // whole application bundle to accomplish exactly the same thing.
    //
    // no-cors because nothing here reads the reply. The request arriving is
    // the entire point, and without it a CORS rejection would fill the
    // visitor's console with errors about a request they never made.
    fetch(new URL('/health', target).href, {
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit',
    }).catch(() => {
      // A failed wake is not worth telling anyone about. The link still works;
      // it is just slow, which is the situation this started from.
    });
  }, 500);
}
