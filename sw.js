// Garde l'application sur le téléphone pour qu'elle marche sans internet.
// Changer VERSION à chaque mise à jour des fichiers.
const PREFIX = 'mon-coach-forme-';
const VERSION = PREFIX + '15';
const FILES = ['./', 'style.css', 'app.js', 'logic.js', 'data.js', 'savoirs.js', 'ara.js', 'mannequin.js', 'manifest.webmanifest', 'fredoka.woff2', 'berkshire.woff2', 'plumes.svg', 'confettis.svg',
  'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'zxing-reader.js', 'zxing_reader.wasm'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSION).then((c) => c.match(key, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
