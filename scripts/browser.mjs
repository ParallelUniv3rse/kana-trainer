// Shared by run_tests.mjs and smoke.mjs: a static server and Playwright's Chromium.
// Playwright is not a dependency of the repo; it is found wherever it is installed.
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const SETUP = 'See "Setup" in docs/harness.md.';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

/** Serves the repo on a free port. close() really takes it offline. */
export async function serve() {
  const sockets = new Set();
  const server = createServer(async (req, res) => {
    try {
      let file = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (file.endsWith('/')) file += 'index.html';
      const full = path.join(ROOT, path.normalize(file));
      if (!full.startsWith(ROOT + path.sep)) throw new Error('outside the repo');
      const body = await readFile(full);
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(body);
    } catch (e) {
      res.writeHead(404);
      res.end('not found');
    }
  });
  server.on('connection', (s) => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    close: () => new Promise((ok) => { sockets.forEach((s) => s.destroy()); server.close(() => ok()); }),
  };
}

function findPlaywright() {
  const dirs = (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean);
  try { dirs.push(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()); } catch (e) { /* no npm */ }
  const names = ['playwright', 'playwright-core', '@playwright/test'];
  const tries = [
    process.env.PLAYWRIGHT_MODULE,
    ...names,
    ...dirs.flatMap((d) => names.map((n) => path.join(d, n))),
  ].filter(Boolean);
  for (const t of tries) {
    try {
      const mod = require(t);
      if (mod.chromium) return mod;
    } catch (e) { /* try the next one */ }
  }
  throw new Error(`Playwright not found. ${SETUP}`);
}

export async function launch() {
  const { chromium } = findPlaywright();
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  try {
    return await chromium.launch({ executablePath });
  } catch (e) {
    throw new Error(`Chromium did not start: ${e.message.split('\n')[0]}\n${SETUP}`);
  }
}

/** Collects console errors, page errors, failed requests and calls to other origins. */
export function watch(page, origin, problems, label) {
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`${label} console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${label} page error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${label} HTTP ${r.status()}: ${r.url()}`); });
  page.on('request', (r) => {
    const u = r.url();
    if (/^https?:/.test(u) && !u.startsWith(origin)) problems.push(`${label} request to another origin: ${u}`);
  });
}
