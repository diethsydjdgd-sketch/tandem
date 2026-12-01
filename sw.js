// Offline shell: serve from cache, refresh in the background.
const C = 'tandem-6', A = ['./', 'index.html', 'app.js', 'vendor/zxing.min.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
// cache:'reload' skips the browser's HTTP cache, so a new release never installs stale files.
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(A.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
