/**
 * ============================================================================
 * RAJAB ALI PORTFOLIO & FREE TOOLS — TRUE OFFLINE SERVICE WORKER (PWA)
 * ============================================================================
 * Strategy:
 *  - Pre-caches all core HTML, CSS, JS, and local images on install.
 *  - Uses Network-First with Cache Fallback for local pages & scripts so fresh
 *    updates appear when online, and pages still open 100% offline when Wi-Fi
 *    is disconnected.
 * ============================================================================
 */

const CACHE_NAME = "rajab-portfolio-offline-v12";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./invoice-tool.html",
  "./image-compressor.html",
  "./qr-studio.html",
  "./pdf-studio.html",
  "./manifest.json",
  "./css/styles.css",
  "./css/invoice-tool.css",
  "./css/image-compressor.css",
  "./css/qr-studio.css",
  "./css/pdf-studio.css",
  "./js/site-config.js",
  "./js/3d-engine.js",
  "./js/main.js",
  "./js/invoice-tool.js",
  "./js/image-compressor.js",
  "./js/qr-engine.js",
  "./js/qr-studio.js",
  "./js/doc-engines.js",
  "./js/pdf-studio.js",
  "./js/pwa.js",
  "./images/rajab-profile.jpg",
  "./images/app-icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Only cache same-origin requests (skip external links / APIs)
  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === "basic") {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return networkRes;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        // Fallback for root navigation offline
        if (req.mode === "navigate") {
          return caches.match("./index.html");
        }
        return new Response("Offline — resource not cached yet.", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain" },
        });
      })
  );
});
