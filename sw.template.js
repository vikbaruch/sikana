const VERSION = '__VERSION__';
const CACHE = 'sikana-' + VERSION;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (e) => {
  // No skipWaiting here: the app asks the person before switching versions.
  e.waitUntil(Promise.all(PRECACHE.map((u) => fetch(u).then((r) => (r.ok ? caches.open(CACHE).then((c) => c.put(u, r)) : null)).catch(() => null))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sikana-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Pages: network first so content stays fresh; offline falls back to the cache, then the app shell.
    e.respondWith(
      fetch(req).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return res; })
        .catch(async () => (await caches.match(req)) || (await caches.match(url.pathname.startsWith('/app') ? '/shell.html' : '/')) || (await caches.match('/shell.html')))
    );
    return;
  }
  // Assets: cache first.
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); }
    return res;
  })));
});
