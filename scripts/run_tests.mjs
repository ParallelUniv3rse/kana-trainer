// Opens tests.html in headless Chromium and fails on any failing test.
// tests.html reports by setting, once everything has run:
//   window.testResults = { passed: 12, failed: 1, failures: [{ name, message }] };
import { existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, serve, launch, watch } from './browser.mjs';

if (!existsSync(path.join(ROOT, 'tests.html'))) {
  console.log('skip: no tests.html yet');
  process.exit(0);
}

let server;
let browser;
const problems = [];
try {
  server = await serve();
  browser = await launch();
  const page = await browser.newPage();
  watch(page, server.url, problems, 'tests.html');
  await page.goto(`${server.url}tests.html`);
  const handle = await page.waitForFunction(() => window.testResults, null, { timeout: 30000 })
    .catch(() => { throw new Error('tests.html never set window.testResults'); });
  const { passed = 0, failed = 0, failures = [] } = await handle.jsonValue();
  for (const f of failures) problems.push(`failed: ${f.name}: ${f.message}`);
  if (failed > failures.length) problems.push(`${failed} test(s) failed`);
  if (passed + failed === 0) problems.push('tests.html ran no tests');
  if (!problems.length) console.log(`${passed} tests passed`);
} catch (e) {
  problems.push(e.message);
} finally {
  await browser?.close();
  await server?.close();
}
for (const p of problems) console.log(p);
process.exit(problems.length ? 1 : 0);
