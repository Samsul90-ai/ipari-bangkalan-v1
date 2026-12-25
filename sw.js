const CACHE_NAME = 'ipari-pwa-v5';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './My-Ipari.png',
  './Maskot-Ipari.png',
  './css/style.css?v=2',
  './js/app.js?v=4',
  './js/quran.js?v=2'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache).catch(() => {}))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.map(n => (n !== CACHE_NAME ? caches.delete(n) : null))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return;

  const url = req.url;
  if (
    url.includes('script.google.com') ||
    url.includes('script.googleusercontent.com') ||
    url.includes('equran.id')
  ) {
    return;
  }

  const isAppShell =
    req.mode === 'navigate' ||
    /\.(html|css|js)(\?|$)/i.test(url);

  if (isAppShell) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req))
  );
});
