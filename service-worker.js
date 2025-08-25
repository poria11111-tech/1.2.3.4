/* Auto-generated Service Worker for offline support */
const CACHE_NAME = 'vb-pwa-cache-v1';
const CORE_ASSETS = [
  "assets/icons/icon-128.png",
  "assets/icons/icon-144.png",
  "assets/icons/icon-152.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-256.png",
  "assets/icons/icon-384.png",
  "assets/icons/icon-48.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-72.png",
  "assets/icons/icon-96.png",
  "assets/icons/icon-maskable-192.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/icon-mono-192.png",
  "assets/icons/icon-mono-512.png",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-256.png",
  "icons/icon-384.png",
  "icons/icon-512.png",
  "icons/icon-maskable-192.png",
  "icons/icon-maskable-256.png",
  "icons/icon-maskable-384.png",
  "icons/icon-maskable-512.png",
  "icons/icon-mono-192.png",
  "icons/icon-mono-512.png",
  "icons/logo.png",
  "index.html",
  "manifest.json",
  "offline.html",
  "pwa-bootstrap.js",
  "pwa-tweak.css",
  "service-worker.js",
  "sw-register.js",
  "sw.js"
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => k !== CACHE_NAME && caches.delete(k)));
    self.clients.claim();
  })());
});

/* Network with cache fallback + offline page for navigation requests */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        return fresh;
      } catch (e) {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match('offline.html');
        return cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // For static assets: try cache first, then network
  if (CORE_ASSETS.some(p => url.pathname.endsWith(p))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const fresh = await fetch(req);
        cache.put(req, fresh.clone());
        return fresh;
      } catch (e) {
        return new Response('', { status: 504 });
      }
    })());
  }
});
