/* RentOS Service Worker
   Versiona la caché de la app. Google (accounts.google.com / googleapis.com)
   NUNCA se cachea ni se intercepta. */
const CACHE_NAME = "rentos-v1.12";
const PRECACHE = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "drive.js",
  "manifest.json",
  "imagenes/logo-rentos.png",
  "imagenes/favicon.png",
  "imagenes/apple-touch-icon.png",
  "imagenes/icon-192.png",
  "imagenes/icon-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  /* Solo mismo origen: Google Identity/Drive y cualquier tercero pasan de largo. */
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(function (response) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put("index.html", copy); });
          return response;
        })
        .catch(function () { return caches.match("index.html"); })
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
        return response;
      })
      .catch(function () { return caches.match(request); })
  );
});
