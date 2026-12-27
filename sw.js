// Çevrimdışı kullanım. Önce internetten en yeni dosya alınır; bağlantı yoksa kayıtlı kopya açılır.
// Siteyi değiştirdiğinde bu dosyaya dokunman gerekmez.
const CACHE = "ilk-durak-v3";
const FILES = [
  "./",
  "css/style.css",
  "js/strokes.js",
  "js/data.js",
  "js/diyaloglar.js",
  "js/app.js",
  "manifest.webmanifest",
  "img/favicon.svg",
  "img/icon-192.png",
  "img/icon-512.png",
  "img/icon-maskable-512.png",
  "img/apple-touch-icon.png",
  "fonts/oklar.woff2",
  "fonts/klee-one-600.woff2",
  "fonts/overpass-400.woff2",
  "fonts/overpass-600.woff2",
  "fonts/overpass-800.woff2",
  "fonts/zen-kaku-900.woff2",
];
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("ilk-durak-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(() =>
        caches
          .match(e.request, { ignoreSearch: true })
          .then((r) => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error())),
      ),
  );
});
