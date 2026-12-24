const CACHE_NAME = "pizza-mont-royal-v1";

const STATIC_FILES = [
  "/manifest.json",
  "/favicon.ico",
  "/icon-192.png",
  "/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_FILES);
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("pizza-mont-royal-") &&
              key !== CACHE_NAME
          )
          .map((key) => caches.delete(key))
      );
    })
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          `<!DOCTYPE html>
          <html>
          <head>
            <meta name="viewport"
              content="width=device-width, initial-scale=1">
            <title>Pizza Mont Royal - Offline</title>
          </head>
          <body style="font-family:Arial;text-align:center;padding:40px">
            <h1>🍕 Pizza Mont Royal</h1>
            <h2>You are offline</h2>
            <p>Please reconnect to continue ordering.</p>
            <button onclick="location.reload()">
              Try Again
            </button>
          </body>
          </html>`,
          {
            headers: {
              "Content-Type": "text/html; charset=utf-8"
            }
          }
        );
      })
    );

    return;
  }

  const isStatic =
    STATIC_FILES.includes(url.pathname) ||
    (
      url.pathname.startsWith("/assets/") &&
      ["script", "style", "image", "font"].includes(
        request.destination
      )
    );

  if (!isStatic) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);

      if (cached) return cached;

      const response = await fetch(request);

      if (response.ok) {
        await cache.put(request, response.clone());
      }

      return response;
    })
  );
});