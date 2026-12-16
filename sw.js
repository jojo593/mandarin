// Offline support for the Mandarin swatch book.
// App files: try the network first (so updates arrive straight away), fall back to the saved copy offline.
// Audio clips never change, so they are served from the saved copy once played.
const C = 'msb-v37';
const FILES = ['./', 'index.html', 'config.js', 'icon.png', 'manifest.json', 'hsk.json', 'course.json', 'audio/index.json','opening.jpg','paper.jpg','speckle.png','flecks.png','cover-title.png','fret.svg','corner.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  if (/\/audio\/[0-9a-f]+\.mp3$/.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
      return r;
    })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
