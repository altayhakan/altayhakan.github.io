/* Edebiyat Saati çevrimdışı deposu. Dosyalar değişince sürümü artır. */
const DEPO = 'edebiyat-saati-2';
const F = '/assets/fonts/source-serif-4-latin-';
const DOSYALAR = ['./', 'veri.js', 'saat.js', 'manifest.webmanifest', 'simge-180.png', 'simge-192.png', 'simge-512.png',
  F + 'opsz-normal.woff2', F + 'ext-opsz-normal.woff2', F + 'opsz-italic.woff2', F + 'ext-opsz-italic.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(DEPO).then(d => d.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(a => Promise.all(a.filter(k => k.startsWith('edebiyat-saati-') && k !== DEPO).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(y => y || fetch(e.request)));
});
