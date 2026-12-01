const CACHE = 'vietqr-v2';

self.addEventListener('install', e => self.skipWaiting());

self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const navigation = req.mode === 'navigate';
  e.respondWith((async () => {
    try {
      const res = await fetch(navigation ? req.url : req, navigation ? { cache: 'no-store', credentials: 'same-origin' } : {});
      if (res && res.ok) {
        const cache = await caches.open(CACHE);
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch {
      return (await caches.match(req)) || Response.error();
    }
  })());
});
