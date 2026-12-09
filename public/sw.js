// Çevrimdışı çalışma: sayfa ağdan gelir, olmazsa önbellekten; derlenmiş dosyalar (adları içerik özetli) önbellekten.
// Ses dosyaları önbelleğe alınmaz (büyükler ve tarayıcılar onları parça parça ister).
const V = 'kk-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
const put = (req, res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(V).then(x => x.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/audio/') || r.headers.has('range')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => put(r, res)).catch(async () => (await caches.match(r)) || (await caches.match(new URL('./', self.registration.scope).href)) || Response.error()));
    return;
  }
  const hashed = u.pathname.includes('/assets/');
  e.respondWith(caches.match(r).then(m => {
    const net = fetch(r).then(res => put(r, res));
    if (m) { if (!hashed) e.waitUntil(net.catch(() => {})); return m; } // önbellekteyse hemen ver; değişebilen dosyayı arkada tazele
    return net;
  }));
});
