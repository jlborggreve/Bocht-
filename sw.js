const VERSION = "v1";
const base = self.registration.scope,
  prefix = "bocht-" + base + "-",
  name = prefix + VERSION;
const assets = ["index.html", "manifest.json", "apple-touch-icon.png"].map((p) => new URL(p, base).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(name);
      await cache.addAll(assets.map((url) => new Request(url, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys()).filter((k) => k.startsWith(prefix) && k !== name).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (e) => e.ports[0]?.postMessage(VERSION));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  u.search = "";
  const key = u.href === base ? assets[0] : u.href;
  if (e.request.method === "GET" && assets.includes(key))
    e.respondWith(
      caches
        .open(name)
        .then((c) => c.match(key))
        .then((r) => r || fetch(e.request)),
    );
});
