// Plays through the app at phone size, light and dark, then reloads it offline.
//   node scripts/smoke.mjs [screenshot-folder]
import { mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ROOT, serve, launch, watch } from './browser.mjs';

const shots = path.resolve(process.argv[2] || path.join(tmpdir(), 'kana-smoke'));
const problems = [];
const VERSION = readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];

/** Waits for finite animations, so screenshots and coordinates are stable. */
const settle = (page) => page.evaluate(() => Promise.race([
  Promise.all(document.getAnimations()
    .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity) // looping ones never finish
    .map((a) => a.finished.catch(() => {}))),
  new Promise((ok) => setTimeout(ok, 4000)),
]));

async function shot(page, mode, name) {
  await settle(page);
  await page.screenshot({ path: path.join(shots, `${mode}-${name}.png`) });
}

// Exercises that only move on: no answer, no verdict.
const NO_VERDICT = new Set(['intro', 'new-word', 'say-it']);

/**
 * Plays a lesson, review or drill to its finish screen. Returns the exercise types seen.
 * `verdicts`: also screenshot the first right and the first wrong verdict.
 */
async function play(page, mode, session, { missOne = false, verdicts = false } = {}) {
  const seen = new Set();
  const shotVerdicts = new Set();
  let missed = false;
  for (let i = 0; i < 80; i++) {
    await page.waitForSelector('.screen.finish, .lesson .stage > *');
    if (await page.$('.screen.finish')) return seen;
    await settle(page);
    const r = await page.evaluate((miss) => window.__smoke.solve(miss), missOne && !missed);
    for (const points of r.strokes || []) {
      await page.mouse.move(...points[0]);
      await page.mouse.down();
      for (const p of points.slice(1)) await page.mouse.move(...p);
      await page.mouse.up();
    }
    if (!NO_VERDICT.has(r.type)) {
      await page.waitForSelector('.foot.ok, .foot.bad', { timeout: 5000 })
        .catch(() => { throw new Error(`${session}: no verdict after the ${r.type} exercise`); });
      const bad = await page.$('.foot.bad');
      if (bad && !r.missed) throw new Error(`${session}: a right answer was marked wrong (${r.type})`);
      if (!bad && r.missed) throw new Error(`${session}: a wrong answer was marked right (${r.type})`);
      const v = bad ? 'verdict-bad' : 'verdict-ok';
      if (verdicts && !shotVerdicts.has(v)) {
        shotVerdicts.add(v);
        await shot(page, mode, `${session}-${v}`);
      }
    }
    missed = missed || r.missed;
    if (!seen.has(r.type)) {
      seen.add(r.type);
      await shot(page, mode, `${session}-${r.type}`);
    }
    if (r.type === 'say-it') {
      // "I said it" replays the word and moves on a moment later.
      await page.evaluate(() => document.querySelectorAll('.lesson .stage > *').forEach((e) => e.setAttribute('data-smoke-old', '')));
      await page.click('.foot .check');
      await page.waitForSelector('.screen.finish, .lesson .stage > :not([data-smoke-old])');
    } else {
      await page.click('.foot .check');
    }
  }
  throw new Error(`${session}: did not finish after 80 exercises`);
}

/** Opens Settings and checks it names the stored version, as in sw.js. */
async function expectVersion(page, when) {
  await page.click('nav.tabs [data-tab="settings"]');
  const want = `Version ${VERSION}`;
  const line = await page.waitForSelector('.app-version', { timeout: 5000 }).catch(() => null);
  const got = line && (await line.textContent()).trim();
  if (got !== want) problems.push(`${when}: Settings should show "${want}", got ${got ? `"${got}"` : 'no version line'}`);
}

/**
 * Runs an async check in the page every 100 ms until it returns true, or throws after `timeout` ms.
 * Not waitForFunction: it takes the Promise an async function returns as truthy and stops at once.
 */
async function until(page, what, check, arg, timeout = 10000) {
  const end = Date.now() + timeout;
  for (;;) {
    const left = end - Date.now();
    let timer;
    const late = new Promise((ok) => { timer = setTimeout(ok, Math.max(left, 0), 'late'); });
    const got = await Promise.race([page.evaluate(check, arg), late]).finally(() => clearTimeout(timer));
    if (got === true) return;
    if (got === 'late' || Date.now() >= end) throw new Error(`timed out after ${timeout} ms waiting for ${what}`);
    await page.waitForTimeout(100);
  }
}

/** Waits until the service worker is active and has stored this version's files. */
const stored = (page, version = VERSION) => until(page, `the service worker to store cache "${version}"`, async (v) => {
  await navigator.serviceWorker.ready;
  return (await caches.keys()).includes(v);
}, version);

async function expectHeading(page, text) {
  const got = await page.textContent('.screen.finish h1');
  if (got.trim() !== text) throw new Error(`expected "${text}", got "${got.trim()}"`);
}

async function run(browser, server, mode) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: mode,
    // Light runs the animations; dark runs the reduced-motion paths.
    reducedMotion: mode === 'dark' ? 'reduce' : 'no-preference',
    hasTouch: true,
  });
  await context.addInitScript({ path: path.join(ROOT, 'scripts', 'smoke_page.js') });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  watch(page, server.url, problems, mode);
  const types = new Set();
  const add = (seen) => seen.forEach((t) => types.add(t));

  await page.goto(server.url);
  await page.waitForSelector('.node.current');
  await shot(page, mode, 'learn');

  await page.click('.node.current');
  await page.click('.sheet .btn.primary');
  add(await play(page, mode, 'lesson'));
  await expectHeading(page, 'Lesson complete');
  await shot(page, mode, 'lesson-done');
  await page.click('.screen.finish .btn.primary');

  await page.click('[data-act="practice"]');
  add(await play(page, mode, 'review', { missOne: true }));
  await expectHeading(page, 'Review complete');
  await shot(page, mode, 'review-done');
  await page.click('.screen.finish .btn.primary');

  await page.click('[data-act="drill"]');
  await page.click('.sheet [data-q="all"]');
  await page.click('.sheet [data-size="10"]');
  await shot(page, mode, 'drill-picker');
  await page.click('.sheet [data-act="start"]');
  add(await play(page, mode, 'drill'));
  await expectHeading(page, 'Drill complete');
  await shot(page, mode, 'drill-done');
  await page.click('[data-a="done"]');

  for (const t of ['trace', 'match']) {
    if (!types.has(t)) problems.push(`${mode}: the run never reached a ${t} exercise`);
  }

  await page.click('nav.tabs [data-tab="chart"]');
  await shot(page, mode, 'chart');
  await stored(page);
  await expectVersion(page, mode);
  await shot(page, mode, 'settings');
  await page.evaluate(() => document.querySelector('.settings-head')?.scrollIntoView({ block: 'start' }));
  await shot(page, mode, 'settings-words');

  // After the kana part, so its seeded sessions are the same as before.
  add(await playWords(page, mode, 'words', { missOne: true, verdicts: true }));
  await shot(page, mode, 'words-done');
  await page.click('.screen.finish .btn.primary');

  // After the word lesson, so the kana and word parts draw as before.
  add(await readFirstBook(page, mode, 'book', { shots: true }));

  return { context, page, types };
}

/** Opens the Words path, starts its current lesson and plays it to the finish screen. */
async function playWords(page, mode, session, opts) {
  await page.click('nav.tabs [data-tab="words"]');
  await page.waitForSelector('.word-node.current');
  await shot(page, mode, `${session}-path`);
  await page.click('.word-node.current');
  await page.click('.sheet [data-act="start"]');
  const seen = await play(page, mode, session, opts);
  await expectHeading(page, 'Lesson complete');
  return seen;
}

/**
 * Opens the first book on the Words path. If it has words you don't know yet,
 * plays the short lesson for them first. Then reads it in Listen mode to the
 * end with the stand-in voice, checks every line was spoken in order, answers
 * its questions and reaches the book's finish screen. Returns the exercise types seen.
 */
async function readFirstBook(page, mode, session, { shots = false } = {}) {
  await page.click('nav.tabs [data-tab="words"]');
  const node = await page.waitForSelector('.book-node');
  const id = await node.getAttribute('data-id');
  if (await node.isDisabled()) throw new Error(`${session}: the first book (${id}) is locked`);
  await node.scrollIntoViewIfNeeded();
  if (shots) await shot(page, mode, `${session}-path`);
  await node.click();
  const seen = new Set();
  await page.waitForSelector('.sheet .book-first, .book-reader .book-cover');
  if (await page.$('.sheet .book-first')) {
    if (shots) await shot(page, mode, `${session}-first`);
    await page.click('.sheet .book-first [data-act="learn"]');
    (await play(page, mode, `${session}-lesson`)).forEach((t) => seen.add(t));
    await expectHeading(page, 'Lesson complete');
    await page.click('.screen.finish .btn.primary');
  }
  await page.waitForSelector('.book-reader .book-cover');
  await page.click('.book-reader [data-mode="listen"]');
  if (shots) await shot(page, mode, `${session}-modes`);
  const lines = await page.evaluate(async (bookId) => {
    const { bookById } = await import(new URL('src/courses/words/books.js', document.baseURI).href);
    return bookById(bookId.replace(/^words:book:/, '')).pages.map((p) => p.text);
  }, id);
  const before = (await page.evaluate(() => window.__smoke.said())).length;
  await page.click('.book-reader [data-act="begin"]');
  await page.waitForSelector('.book-reader .book-line');
  if (shots) await shot(page, mode, `${session}-page`);
  // Listen turns the pages by itself: about 2–3 s a page with the stand-in voice.
  await page.waitForSelector('.book-quiz .stage > *', { timeout: 15000 + lines.length * 5000 })
    .catch(() => { throw new Error(`${session}: Listen did not reach the questions`); });
  const said = (await page.evaluate(() => window.__smoke.said())).slice(before);
  const heard = said.filter((t) => lines.includes(t));
  if (heard.join('|') !== lines.join('|')) {
    problems.push(`${mode} ${session}: Listen should speak the ${lines.length} lines in order, heard ${heard.length}: ${heard.join(' / ')}`);
  }
  (await play(page, mode, session)).forEach((t) => seen.add(t));
  if (!(await page.$('.screen.finish.book-finish'))) throw new Error(`${session}: no book finish screen after the questions`);
  await expectHeading(page, 'Book finished');
  await shot(page, mode, `${session}-done`);
  await page.click('.book-finish [data-act="done"]');
  await page.waitForSelector('nav.tabs');
  return seen;
}

/** Takes the server away and checks the app still opens from the service worker. */
async function offline(server, { context, page }) {
  const sw = readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const listed = sw.match(/const FILES = \[([\s\S]*?)\]/)[1].match(/'[^']+'/g).map((f) => f.slice(1, -1));
  await page.click('nav.tabs [data-tab="learn"]');
  await until(page, 'the service worker to control the page', async () => {
    await navigator.serviceWorker.ready;
    return !!navigator.serviceWorker.controller;
  });
  await server.close();
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.node');
  const missing = await page.evaluate(async (files) => {
    const hits = await Promise.all(files.map((f) => caches.match(new URL(f, document.baseURI).href)));
    await document.fonts.ready;
    return files.filter((f, i) => !hits[i]);
  }, listed);
  if (missing.length) problems.push(`offline: not cached: ${missing.join(', ')}`);
  await shot(page, 'light', 'offline');
  await expectVersion(page, 'offline');
  await playWords(page, 'light', 'offline-words');
  await shot(page, 'light', 'offline-words-done');
  await page.click('.screen.finish .btn.primary');
  await readFirstBook(page, 'light', 'offline-book');
}

let server;
let browser;
try {
  mkdirSync(shots, { recursive: true });
  server = await serve();
  browser = await launch();
  const light = await run(browser, server, 'light');
  const dark = await run(browser, server, 'dark');
  await dark.context.close();
  await offline(server, light);
  if (!problems.length) console.log(`smoke ok: ${[...light.types].join(', ')}; offline reload; screenshots in ${shots}`);
} catch (e) {
  problems.push(e.message.split('\n')[0]);
} finally {
  await browser?.close();
  await server?.close().catch(() => {});
}
for (const p of [...new Set(problems)]) console.log(p);
process.exit(problems.length ? 1 : 0);
