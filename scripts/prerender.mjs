#!/usr/bin/env node
// Simple, deterministic prerenderer.
// Usage: npm run build && node scripts/prerender.mjs
//
// Boots `vite preview` on a free port, opens each route in headless Chromium,
// waits a fixed 3s, snapshots the rendered HTML, and writes it to
// build/<route>/index.html. Firebase serves these files before falling back to
// the SPA rewrite, so crawlers and AI agents get fully-rendered HTML.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { chromium } from '../node_modules/playwright/index.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BUILD_DIR = join(ROOT, 'build');
const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const WAIT_MS = 3000;

const ROUTES = [
  '/',
  '/services',
  '/resources',
  '/contact',
  '/about',
  '/privacy',
  '/learn',
  '/intake',
  '/pricing'
];

if (!existsSync(BUILD_DIR)) {
  console.error('build/ directory missing — run `npm run build` first.');
  process.exit(1);
}

const waitForServer = (url, timeoutMs = 30000) =>
  new Promise((resolve, reject) => {
    const start = Date.now();
    const tick = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) return resolve();
        retry();
      });
      req.on('error', retry);
      req.setTimeout(2000, () => req.destroy(new Error('timeout')));
    };
    const retry = () => {
      if (Date.now() - start > timeoutMs) return reject(new Error('preview server never came up'));
      setTimeout(tick, 300);
    };
    tick();
  });

const stripHydrationNoise = (html) =>
  html
    .replace(/<script type="application\/javascript">[\s\S]*?<\/script>/g, '')
    .replace(/<!--\s*-->/g, '');

const main = async () => {
  console.log(`Starting vite preview on :${PORT}…`);
  const viteBin = join(ROOT, 'node_modules', '.bin', 'vite');
  const preview = spawn(
    viteBin,
    ['preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'],
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }
  );
  preview.stdout.on('data', (d) => process.stdout.write(`  [preview] ${d}`));
  preview.stderr.on('data', (d) => process.stderr.write(`  [preview-err] ${d}`));

  const cleanup = () => {
    if (!preview.killed) preview.kill('SIGTERM');
  };
  process.on('exit', cleanup);
  process.on('SIGINT', () => { cleanup(); process.exit(130); });

  try {
    await waitForServer(ORIGIN);
    console.log('Preview server up.');

    console.log('Launching headless Chromium…');
    const browser = await chromium.launch();
    const ctx = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ReactSnap',
      viewport: { width: 1280, height: 800 }
    });

    for (const route of ROUTES) {
      const page = await ctx.newPage();
      const url = `${ORIGIN}${route}`;
      console.log(`  ↻ ${url}`);
      try {
        await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      } catch (err) {
        console.warn(`    networkidle timed out, continuing: ${err.message}`);
      }
      await page.waitForTimeout(WAIT_MS);
      const html = await page.content();
      const out = stripHydrationNoise(html);

      const outDir = route === '/' ? BUILD_DIR : join(BUILD_DIR, route.slice(1));
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, 'index.html'), out, 'utf8');
      console.log(`    ✓ wrote ${route === '/' ? 'index.html' : route + '/index.html'} (${(out.length / 1024).toFixed(1)} KB)`);
      await page.close();
    }

    await ctx.close();
    await browser.close();
    console.log(`\nDone. Prerendered ${ROUTES.length} routes.`);
  } finally {
    cleanup();
  }
};

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
