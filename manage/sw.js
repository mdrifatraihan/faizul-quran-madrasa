/* Service worker: offline app shell (cache-first for local files, network-first for HTML). */
const CACHE = 'fqm-v2';
const SHELL = ['./', './index.html', './css/app.css?v=2', './js/icons.js?v=2', './js/core.js?v=2', './js/seed.js?v=2', './js/v-dash.js?v=2', './js/v-edu.js?v=2', './js/v-acc.js?v=2', './js/v-main.js?v=2', './manifest.webmanifest', './icons/icon-192.png', '../assets/img/logo.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html'))); return; }
  if (url.origin === location.origin || url.host.includes('fonts.g')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return r; })));
  }
});
