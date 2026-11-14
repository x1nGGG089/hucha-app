// Cache-first: the app works fully offline. Bump VERSION after changing any file so phones get the update.
const VERSION = 'hucha-v1';
const FILES = ['./', 'index.html', 'logic.js', 'manifest.json', 'icon.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(
  caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))));
