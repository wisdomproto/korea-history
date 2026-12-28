const CACHE = "gcnote-v1";

self.addEventListener("install", (e) => {
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/r2\/(civil-notes-auto|civil-notes|notes)\//.test(url.pathname)) return;
  if (!/\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname)) return;

  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req);
      const needsFreshContent = url.pathname.startsWith("/exam-questions/") || url.pathname.startsWith("/history-map/");
      if (cached && !needsFreshContent) return cached;
      try {
        const res = await fetch(req);
        if (res.ok && !/private|no-store/i.test(res.headers.get("cache-control") || "")) cache.put(req, res.clone());
        return res;
      } catch {
        return cached || Response.error();
      }
    })
  );
});
