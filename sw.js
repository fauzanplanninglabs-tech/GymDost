/* Gym Dost service worker: full offline support. Bump VERSION when files change. */
const VERSION = 'gymdost-v2.0.0';
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/data.js', './js/art.js', './js/plan.js', './js/app.js',
  './fonts/teko-latin-500-normal.woff2', './fonts/teko-latin-700-normal.woff2',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Stale-while-revalidate: answer from cache instantly (works offline), refresh in background.
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, {ignoreSearch: true}) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    const net = fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || new Response('Offline', {status: 503, statusText: 'Offline'});
  }));
});
