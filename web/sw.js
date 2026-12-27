// Offline support: use the newest page when online, the saved copy otherwise.
const CACHE = 'bahasa-__VERSION__';
const PICS = 'bahasa-photos-1';
const FILES = ['./', 'journey.css', 'journey.js', 'crew.js', 'sync.js', 'joy.js', 'photos/photos.js', 'photos/map.webp', 'photos/boat.webp', 'photos/bromo.webp',
  ...['sumatra', 'jakarta', 'yogyakarta', 'surabaya', 'bali', 'lombok', 'kalimantan', 'sulawesi', 'maluku', 'papua'].map(s => `data/${s}.js`), 'fonts/baloo2.ttf', 'fonts/nunito.ttf', 'manifest.webmanifest', 'icons/192.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(/\.(js|css)$/.test(f) ? f + '?v=__VERSION__' : f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bahasa-') && k !== CACHE && k !== PICS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('push', e => {
  let msg = 'There is news from your crew.'; try { msg = e.data.json().msg || msg } catch { }
  e.waitUntil(self.registration.showNotification('Bahasa Drill', { body: msg, icon: 'icons/192.png', tag: 'crew' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => c.length ? c[0].focus() : self.clients.openWindow('./')));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    const fresh = fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) }).then(r => { if (!r.ok) throw r; return r; });
    e.respondWith(fresh.catch(() => caches.match('./')));
  } else if (e.request.url.endsWith('.webp')) {
    // photos never change, so keep every one that was seen
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(PICS).then(c => c.put(e.request, copy)); } return r; })));
  } else e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
