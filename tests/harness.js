// A small test runner for tests.html: test(name, fn), a few asserts, and run(),
// which reports through window.testResults = { passed, failed, failures }.

const tests = [];

export function test(name, fn) { tests.push({ name, fn }); }

const show = (v) => JSON.stringify(v);

export function eq(actual, expected, what = 'value') {
  if (show(actual) !== show(expected)) throw new Error(`${what}: expected ${show(expected)}, got ${show(actual)}`);
}

export function ok(cond, message = 'expected true') {
  if (!cond) throw new Error(message);
}

export function throws(fn, what = 'call') {
  try { fn(); } catch (e) { return; }
  throw new Error(`${what} should have thrown`);
}

/** Run fn with Math.random replaced by a seeded generator (mulberry32), then put it back. */
export function seeded(seed, fn) {
  const real = Math.random;
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = real; }
}

export async function run(out) {
  const failures = [];
  let passed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      passed++;
      out.insertAdjacentHTML('beforeend', `<li class="pass">${escape(t.name)}</li>`);
    } catch (e) {
      failures.push({ name: t.name, message: String(e?.message || e) });
      out.insertAdjacentHTML('beforeend', `<li class="fail">${escape(t.name)}: ${escape(e?.message || e)}</li>`);
    }
  }
  window.testResults = { passed, failed: failures.length, failures };
  return window.testResults;
}

const escape = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
