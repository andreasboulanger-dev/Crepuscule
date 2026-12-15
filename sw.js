/* ==========================================================================
   Empreinte — Offline-First PWA Service Worker
   - Precaches all core static assets for instant Airplane Mode startup.
   - Never caches /api/* or /media/* (preserves live local app.py workflow).
   - On localhost: network-first (local edits show up immediately).
   - On hosted PWA (iOS / Android / Mac / Win): stale-while-revalidate
     for instant (~0.25s) startup even on slow/flaky networks.
   ========================================================================== */
const CACHE_NAME = 'empreinte-v2026.242';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './tailwind.min.css?v=2026.9',
  './styles.css?v=2026.221',
  './sf-icons.js?v=2026.13',
  './storage.js?v=2026.8',
  './wright.js?v=2026.6',
  './gedcom.js?v=2026.10',
  './map.js?v=2026.9',
  './futur3d.js?v=2026.10',
  './app.js?v=2026.332',
  './Logo.png?v=2026.51',
  './vendor/leaflet/leaflet.css?v=1.9.4',
  './vendor/leaflet/leaflet.js?v=1.9.4',
  './vendor/pdfjs/pdf.min.js?v=3.11.174',
  './vendor/pdfjs/pdf.worker.min.js?v=3.11.174'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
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

  const isLocalDev = url.hostname === 'localhost'
    || url.hostname === '127.0.0.1'
    || /^192\.168\./.test(url.hostname)
    || /^10\./.test(url.hostname)
    || /\.local$/i.test(url.hostname);
  const isDocumentNav = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html');

  // Local dev (PC + iPhone sur Wi-Fi local) & navigations HTML : network-first pour voir les changements immédiatement (repli cache si hors-ligne)
  if (isLocalDev || isDocumentNav) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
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
    return;
  }

  // Hosted PWA (iOS / Android / Desktop): Stale-While-Revalidate for instant (~0.25s) startup
  event.respondWith(
    caches.match(req, { ignoreSearch: false }).then((cached) => {
      const networkUpdate = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkUpdate);
        return cached;
      }
      return networkUpdate.then((res) => res || caches.match(req, { ignoreSearch: true }));
    })
  );
});
