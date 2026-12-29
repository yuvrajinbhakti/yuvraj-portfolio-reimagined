/**
 * Generates public/og-cover.png — the 1200x630 card that LinkedIn, WhatsApp,
 * Slack and X render when this site's link is pasted anywhere.
 *
 * Run by hand when the card's wording changes, like make-covers.py:
 *
 *   node scripts/make-og-image.mjs
 *
 * Not part of `vite build`. The card changes about once a year and this needs a
 * Chrome on the machine; making every build depend on that to re-emit a
 * byte-identical PNG would be a poor trade.
 *
 * ## Why Chrome rather than an image library
 *
 * The card is typeset in Work Sans, the same family as the site, which is
 * loaded from Google Fonts and exists nowhere on disk. Pillow and friends need
 * a TTF. Rendering the card as HTML in the browser that already knows how to
 * fetch that font gives an exact match with the page the card links to —
 * including the weights, the letter-spacing and the radial glow — instead of an
 * approximation that drifts a little further from the site every time either
 * one is edited.
 *
 * ## Why the filename changed
 *
 * It was og-image.png. Every platform that renders these caches them hard and
 * keyed by URL — LinkedIn's post inspector holds one for around a week, and
 * nothing you can do to the file at the same address will dislodge it. The
 * previous card said "Full Stack Developer & Software Engineer", a title that
 * appears nowhere else on this site. A new path is the only reliable way to
 * retire it everywhere at once.
 */
import { writeFileSync, mkdtempSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '..', 'public', 'og-cover.png');
const PORT = 9333;

/** Candidate Chromes, in order. Override with CHROME=/path/to/binary. */
const CHROMES = [
  process.env.CHROME,
  `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].filter(Boolean);

/*
 * The card, as it reads.
 *
 * The subtitle is the job title on the contract. The row beneath it is where
 * the range lives: Airflow and Spark sit in the same line as React, because the
 * recent work is the reporting and data platform and a recruiter scanning for
 * "Airflow" has nowhere else on this card to find it.
 */
const NAME = 'Yuvraj Singh Nain';
const SUBTITLE = 'Frontend Engineer at Razorpay';
const STACK = ['React', 'TypeScript', 'Go', 'Airflow', 'Spark', 'AWS'];
const URL_LINE = 'yuvraj-portfolio-reimagined.vercel.app';

/**
 * Stars, placed by a seeded PRNG so re-running this produces the same card.
 * An unseeded Math.random would make every regeneration a different image and
 * every regeneration a diff.
 */
function stars(seed, count) {
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    const r = rand();
    out.push({
      x: +(rand() * 100).toFixed(3),
      y: +(rand() * 100).toFixed(3),
      // Most stars are faint specks; a handful are bright enough to notice.
      size: r > 0.94 ? 2.5 : r > 0.75 ? 1.6 : 1,
      alpha: +(0.18 + rand() * 0.6).toFixed(2),
    });
  }
  return out;
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;700;800&display=block" rel="stylesheet">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    font-family: 'Work Sans', system-ui, sans-serif;
    background: #050a18;
    position: relative;
  }
  .glow {
    position: absolute; inset: 0;
    background:
      radial-gradient(900px 520px at 78% 34%, rgba(37, 99, 235, .20), transparent 68%),
      radial-gradient(700px 420px at 12% 88%, rgba(29, 78, 216, .13), transparent 70%);
  }
  .star { position: absolute; border-radius: 50%; background: #fff; }
  .content { position: absolute; inset: 0; padding: 86px 92px; display: flex; flex-direction: column; }
  .rule { width: 76px; height: 6px; border-radius: 3px; background: #3b82f6; margin-bottom: 34px; }
  h1 {
    font-size: 86px; font-weight: 800; color: #fff;
    letter-spacing: -2.4px; line-height: 1.02;
  }
  .subtitle {
    margin-top: 22px; font-size: 40px; font-weight: 500;
    color: #9fb3d4; letter-spacing: -.5px;
  }
  .stack {
    margin-top: 26px; font-size: 25px; font-weight: 400;
    color: #64748b; letter-spacing: .2px;
  }
  .stack .dot { color: #334155; padding: 0 13px; }
  .url {
    margin-top: auto; font-size: 25px; font-weight: 700;
    color: #3b82f6; letter-spacing: -.2px;
  }
  .badge {
    position: absolute; top: 60px; right: 92px;
    width: 96px; height: 96px; border-radius: 24px;
    border: 2px solid rgba(96, 165, 250, .45);
    background: rgba(37, 99, 235, .10);
    display: flex; align-items: center; justify-content: center;
    font-size: 31px; font-weight: 700; color: #dbeafe; letter-spacing: .5px;
  }
</style>
</head>
<body>
  <div class="glow"></div>
  ${stars(20260101, 190)
    .map(
      (s) =>
        `<div class="star" style="left:${s.x}%;top:${s.y}%;width:${s.size}px;height:${s.size}px;opacity:${s.alpha}"></div>`
    )
    .join('')}
  <div class="badge">YSN</div>
  <div class="content">
    <div class="rule"></div>
    <h1>${NAME}</h1>
    <div class="subtitle">${SUBTITLE}</div>
    <div class="stack">${STACK.join('<span class="dot">·</span>')}</div>
    <div class="url">${URL_LINE}</div>
  </div>
</body>
</html>`;

const dir = mkdtempSync(join(tmpdir(), 'og-'));
const page = join(dir, 'card.html');
writeFileSync(page, html);

const chrome = CHROMES[process.env.CHROME ? 0 : 1];
const proc = spawn(
  chrome,
  [
    '--headless=new',
    '--hide-scrollbars',
    '--no-first-run',
    '--force-color-profile=srgb',
    '--disable-backgrounding-occluded-windows',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${join(dir, 'profile')}`,
    'about:blank',
  ],
  { stdio: 'ignore', detached: false }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCdp() {
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  throw new Error('Chrome did not expose a debugging port');
}

await waitForCdp();

// The tab Chrome opens with, not one made via /json/new: a tab created that way
// is backgrounded, so requestAnimationFrame never fires in it and
// Page.captureScreenshot waits forever for a frame that is not coming.
const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const target = targets.find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const myId = ++id;
    pending.set(myId, { resolve, reject });
    ws.send(JSON.stringify({ id: myId, method, params }));
    setTimeout(() => {
      if (pending.has(myId)) {
        pending.delete(myId);
        reject(new Error(`timeout: ${method}`));
      }
    }, 30000);
  });

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {
  width: 1200,
  height: 630,
  deviceScaleFactor: 1,
  mobile: false,
});
await send('Page.navigate', { url: `file://${page}` });

// display=block holds the text invisible until Work Sans arrives, so shooting
// before document.fonts.ready produces a card with no words on it.
await sleep(1500);
await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
await sleep(400);

const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
console.log(`wrote ${OUT}`);

ws.close();
proc.kill();
process.exit(0);
