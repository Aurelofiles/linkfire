// Orvelith — service worker: sempre busca a versão mais nova (rede primeiro)
const CACHE = 'orvelith-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        const c = res.clone();
        caches.open(CACHE).then(ca => ca.put(r, c)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(r))
  );
});
