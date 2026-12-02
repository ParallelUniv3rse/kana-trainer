// Stores the whole app on the device so it runs with no connection.
// Bump VERSION whenever a file changes, so phones pick up the update.
const VERSION = 'kana-v15';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './src/styles.css',
  './src/app.js',
  './src/store.js',
  './src/srs.js',
  './src/trace.js',
  './src/speech.js',
  './src/core/dom.js',
  './src/core/registry.js',
  './src/core/router.js',
  './src/core/runner.js',
  './src/core/kinds.js',
  './src/courses/index.js',
  './src/courses/kana/course.js',
  './src/courses/kana/chart.js',
  './src/courses/kana/lesson.js',
  './src/courses/kana/nodes.js',
  './src/courses/kana/settings.js',
  './src/courses/kana/ui.js',
  './src/courses/kana/kind.js',
  './src/courses/kana/sessions.js',
  './src/courses/kana/exercises/index.js',
  './src/courses/kana/exercises/intro.js',
  './src/courses/kana/exercises/pick-reading.js',
  './src/courses/kana/exercises/pick-char.js',
  './src/courses/kana/exercises/listen.js',
  './src/courses/kana/exercises/type.js',
  './src/courses/kana/exercises/trace.js',
  './src/courses/kana/exercises/match.js',
  './src/courses/words/content.js',
  './src/courses/words/check.js',
  './src/courses/words/picture.js',
  './src/courses/words/kind.js',
  './src/courses/words/zukan.js',
  './src/courses/words/card.js',
  './src/courses/words/course.js',
  './src/courses/words/settings.js',
  './src/courses/words/romaji.js',
  './src/courses/words/ui.js',
  './src/courses/words/path.js',
  './src/courses/words/books.js',
  './src/courses/words/book-check.js',
  './src/courses/words/book.js',
  './src/courses/words/path-screen.js',
  './src/courses/words/nodes.js',
  './src/courses/words/lesson.js',
  './src/courses/words/sessions.js',
  './src/courses/words/exercises/index.js',
  './src/courses/words/exercises/new-word.js',
  './src/courses/words/exercises/say-it.js',
  './src/courses/words/exercises/listen-pick.js',
  './src/courses/words/exercises/what-is-this.js',
  './src/courses/words/exercises/karuta.js',
  './src/courses/words/exercises/baby-word.js',
  './src/courses/words/exercises/pairs.js',
  './src/courses/words/exercises/maru-batsu.js',
  './src/content/words/stage0.js',
  './src/content/words/people.js',
  './src/content/words/body.js',
  './src/content/words/animals.js',
  './src/content/words/food.js',
  './src/content/drawings.js',
  './src/content/path.js',
  './src/content/books/inaiinaibaa.js',
  './src/content/books/buubuu.js',
  './src/content/books/boku-no-tomodachi.js',
  './src/content/books/karada.js',
  './src/content/books/doubutsu.js',
  './src/content/books/mogumogu.js',
  './src/data/kana.js',
  './src/fonts/kana.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  // Bypass the HTTP cache, or a new version can be stored next to stale copies
  // of files the browser fetched minutes ago (GitHub Pages caches for 10 minutes).
  const fresh = FILES.map((f) => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kana-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    }),
  );
});
