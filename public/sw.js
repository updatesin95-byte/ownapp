const base = new URL(self.registration.scope).pathname;
const cacheName = "akhil-shell-6-" + base;
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(
          [
            "/",
            "/192.png",
            "/512.png",
            "/athlete.jpg",
            "/ridge.jpg",
            "/manifest.webmanifest",
          ].map((path) => base + path.slice(1)),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      base === "/" && caches.delete("akhil-shell-5"),
    ]),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (!url.pathname.startsWith(base)) return;
  const path = "/" + url.pathname.slice(base.length);
  if (
    req.method !== "GET" ||
    url.origin !== location.origin ||
    !(
      path === "/" ||
      path.startsWith("/assets/") ||
      path.startsWith("/coach/") ||
      /\.(png|jpg|webmanifest)$/.test(path)
    )
  )
    return;
  const key = path === "/" ? base : req;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      if (path.startsWith("/coach/")) {
        const cached = await cache.match(key);
        if (cached) return cached;
      }
      try {
        let response = await fetch(req);
        if (response.ok) await cache.put(key, response.clone());
        return response;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
