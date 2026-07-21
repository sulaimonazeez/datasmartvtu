// scripts/inline-critical.mjs
//
// Runs after prerender. Walks every generated index.html under dist/,
// extracts the CSS needed for above-the-fold content, and inlines it
// directly into <head>. The full stylesheet is then loaded async
// (via a preload+onload swap) so it no longer blocks first paint.
//
// Uses static analysis only (no headless browser), so this step is
// safe to run in any environment, including Termux.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Critters from 'critters';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');

function findHtmlFiles(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(findHtmlFiles(full));
    } else if (entry.name === 'index.html') {
      results.push(full);
    }
  }
  return results;
}

async function main() {
  const critters = new Critters({
    path: DIST,
    publicPath: '/',
    preload: 'swap',
    pruneSource: false,
    compress: true,
  });

  const files = findHtmlFiles(DIST);
  console.log(`Found ${files.length} HTML file(s) to process`);

  for (const file of files) {
    try {
      const html = fs.readFileSync(file, 'utf-8');
      const result = await critters.process(html);
      fs.writeFileSync(file, result, 'utf-8');
      console.log(`✅ inlined critical CSS — ${path.relative(DIST, file) || 'index.html'}`);
    } catch (err) {
      console.error(`❌ failed — ${path.relative(DIST, file)}: ${err.message}`);
    }
  }

  console.log('\n🎯 Critical CSS inlining complete');
}

main().catch((err) => {
  console.error('Critical CSS step failed:', err);
  process.exit(1);
});
