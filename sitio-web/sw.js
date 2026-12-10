// Service worker de NurseVerse: permite instalar la app y abrirla sin conexión.
// - Páginas: primero la red (siempre la versión nueva) y, si no hay conexión, la copia guardada.
// - Archivos propios (js, css, íconos): copia guardada y se actualiza en segundo plano.
// - Nunca guarda pagos (/.netlify/functions), Firebase ni otros dominios.
const CACHE = 'nurseverse-v1';
const BASE = ['/', '/index.html', '/auth.js', '/auth.css', '/firebase-config.js', '/manifest.webmanifest', '/logo.webp', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/.netlify/') || url.pathname.startsWith('/.well-known/')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put('/index.html', copia)); return r; })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => {
      const red = fetch(req).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); } return r; }).catch(() => hit);
      return hit || red;
    })
  );
});
