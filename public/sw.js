/* Cadence service worker: offline support for the installed app.
 *
 * - Pages: network first, falling back to the cached copy when offline.
 * - Next.js build assets (/_next/static, content-hashed) and icons: cache first.
 * - API calls and anything that is not a GET are never cached.
 * Conversations are never sent anywhere by this worker: it only caches the app's own files.
 */
const VERSION = 'cadence-v1';
const PAGES = ['/', '/workbench'];

async function precache() {
  const cache = await caches.open(VERSION);
  for (const page of PAGES) {
    try {
      const res = await fetch(page, { cache: 'no-cache' });
      if (!res.ok) continue;
      await cache.put(page, res.clone());
      // Cache every script, stylesheet and font the page needs, so it works offline straight away.
      const html = await res.text();
      const assets = new Set(html.match(/\/_next\/static\/[^"'\s)]+/g) || []);
      await Promise.all(
        [...assets].map((url) =>
          cache.match(url).then((hit) => hit || fetch(url).then((r) => (r.ok ? cache.put(url, r) : undefined)))
        )
      );
    } catch {
      // Offline during install: pages are cached on the next successful visit instead.
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (request.headers.get('RSC') || url.searchParams.has('_rsc')) return;

  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname === '/icon.svg') {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  if (request.mode === 'navigate') {
    const key = url.pathname;
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(key, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(key).then((hit) => hit || caches.match('/workbench')).then((hit) => hit || Response.error())
        )
    );
  }
});
