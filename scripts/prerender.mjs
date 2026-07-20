// scripts/prerender.mjs
//
// Real prerendering: builds the app (vite build already ran), spins up a
// local static server for the built dist/, then uses headless Chrome to
// actually render each route and capture the FULL post-hydration HTML —
// not just an empty <div id="root"></div> with injected meta tags.
//
// Why this replaces the old approach: react-helmet-async already sets
// the correct title/canonical/meta tags reactively when each page mounts
// (confirmed working in production). By waiting for real rendering and
// capturing page.content() afterward, those correct tags are captured
// naturally — there's no separate manual injection step left to
// conflict with them, which is what caused the duplicate canonical tag
// bug in the first place. Single source of truth: whatever React
// actually renders is what search engines now see too.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');
const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

// ── Every public route to prerender ───────────────────────────────
// (Auth-gated pages are deliberately excluded — Google can't log in,
// so there's nothing to gain from prerendering them, and every route
// here matches what react-helmet-async already handles correctly.)
const routes = [
  '/',
  '/pricing',
  '/reseller',
  '/login',
  '/accounts/create',
  '/buy-data',
  '/buy-data/mtn',
  '/buy-data/airtel',
  '/buy-data/glo',
  '/buy-data/9mobile',
  '/buy-airtime',
  '/cable-tv',
  '/electricity',
  '/exam-pins',
  '/auto-purchase',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/refund-policy',
  '/api-docs',
  '/developers',
  '/docs',
  '/privacy',
  '/refund',
];

function waitForServer(url, retries = 30) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      fetch(url)
        .then(() => resolve())
        .catch(() => {
          if (n <= 0) return reject(new Error('Static server did not start in time'));
          setTimeout(() => attempt(n - 1), 300);
        });
    };
    attempt(retries);
  });
}

async function main() {
  console.log('🔧 Starting local static server for dist/ ...');
  const server = spawn('npx', ['serve', DIST, '-l', String(PORT), '-s'], {
    stdio: 'inherit',
    shell: true,
  });

  try {
    await waitForServer(BASE_URL);
    console.log('✅ Static server ready\n');

    console.log('🔧 Launching headless Chromium ...');
    const browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });

    let successCount = 0;
    let errorCount = 0;

    for (const routePath of routes) {
      const page = await browser.newPage();
      try {
        await page.goto(`${BASE_URL}${routePath}`, {
          waitUntil: 'networkidle0',
          timeout: 30000,
        });

        // Small settle delay for Framer Motion / animation-driven layout
        // shifts to finish after networkidle0 fires, so the captured DOM
        // reflects final rendered state, not a mid-animation frame.
        await new Promise((r) => setTimeout(r, 400));

        const html = await page.content();

        const routeDir = routePath === '/' ? DIST : path.join(DIST, routePath);
        fs.mkdirSync(routeDir, { recursive: true });
        fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf-8');

        console.log(`✅  ${routePath}`);
        successCount++;
      } catch (err) {
        console.error(`❌  ${routePath} — ${err.message}`);
        errorCount++;
      } finally {
        await page.close();
      }
    }

    await browser.close();
    console.log(`\n🚀 Prerender complete — ${successCount} routes rendered, ${errorCount} errors`);

    if (errorCount > 0) {
      process.exitCode = 1;
    }
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
