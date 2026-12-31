// Keeps the whole game on the phone, so it opens without a connection. FILES (name: fingerprint) is filled in by app.py.
// An update fetches only the files that changed and waits; the page lets it in at the next start, never during a mission.
const FILES = {"CREDITS.txt": "e06e479d2192", "icon-180.png": "337c99bb7f19", "icon-192.png": "ce7ae2f4487d", "icon-512.png": "e88cb3ed725a", "index.audio.position.worklet.js": "006bd6de7d9b", "index.audio.worklet.js": "fa4ddbcecba3", "index.html": "0a667f2ebe89", "index.js": "4db8619ae709", "index.png": "3d807795286d", "index_pck_0.bin": "14e6030743eb", "index_pck_1.bin": "13fa5c4ab15e", "index_wasm_0.bin": "864f03d8c33c", "manifest.webmanifest": "f36d9eb4251a"}, CACHE = 'no-flag', key = n => new URL(n + '?h=' + FILES[n], self.registration.scope).href;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const n of Object.keys(FILES)) {
    if (await c.match(key(n))) continue;
    const r = await fetch(key(n), { cache: 'no-store' });
    if (!r.ok) throw new Error(n + ' ' + r.status);
    await c.put(key(n), r);
  }
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(key));
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  const n = u.pathname.slice(new URL(self.registration.scope).pathname.length) || 'index.html';
  if (!(n in FILES)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(key(n))) || fetch(e.request))());
});
