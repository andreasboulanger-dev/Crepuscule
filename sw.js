/* ==========================================================================
   Lignée Pro — Offline-First PWA Service Worker
   - Precaches all core static assets for instant Airplane Mode startup.
   - Never caches /api/* or /media/* (preserves live local app.py workflow).
   - Uses network-first with cache fallback so updates appear immediately.
   ========================================================================== */
const CACHE_NAME = 'lignee-pro-v2026.12';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './tailwind.min.css?v=2026.8',
  './styles.css?v=2026.19',
  './sf-icons.js?v=2026.7',
  './storage.js?v=2026.8',
  './wright.js?v=2026.6',
  './gedcom.js?v=2026.6',
  './map.js?v=2026.7',
  './app.js?v=2026.35',
  './Logo.png',
  './vendor/leaflet/leaflet.css?v=1.9.4',
  './vendor/leaflet/leaflet.js?v=1.9.4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/media/')) return;

  // Network-first so local edits & deployments show up immediately,
  // with instant offline cache fallback when disconnected.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: false }).then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      )
  );
});
