// Ilova internetsiz ham ochilishi uchun fayllarni telefonda saqlaydi.
const CACHE = 'essential-v14';
const FILES = ['./', './index.html', './sozlar.js?v=14', './misollar.js?v=14', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  const page = req.mode === 'navigate';
  // Sahifa va so'z fayllari: har doim internetdan eng yangisi (brauzer keshini chetlab), internet bo'lmasa saqlangani
  if (page || (own && /\.(html|js)$/.test(url.pathname))) {
    e.respondWith(
      fetch(req.url, { cache: 'no-cache' }).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(page ? './index.html' : req, copy)); }
        return r;
      }).catch(() => caches.match(page ? './index.html' : req, { ignoreSearch: !page }))
    );
    return;
  }
  // Rasm va shriftlar: avval saqlanganidan
  if (own || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});
