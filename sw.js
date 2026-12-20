/* =========================================================
   Chill - Service Worker
   - Precaches the quiet piano radio and trio app shell.
   - Keeps cache cleanup scoped to chill cache names only.
   - Network-first for HTML so deploys propagate quickly.
   - Warm the pinned piano runtime, leave optional drums out of startup.
========================================================= */

const CACHE_PREFIX = "chill-pwa";
const VERSION = `${CACHE_PREFIX}-v10`;
const STATIC_CACHE = `${VERSION}-static`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const SCOPE_URL = new URL(self.registration.scope);
const TONE_URL = "https://unpkg.com/tone@14.7.77/build/Tone.js";

const PRECACHE_URLS = [
  "./",
  "index.html",
  "session.html",
  "style.css?v=pwa-10",
  "engine.js?v=pwa-10",
  "session.js?v=pwa-10",
  "manifest.webmanifest",
  "exports/chill-piano-recipe.json",
  "docs/listening-score-review.md",
  "icons/icon-96.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png"
];

async function installShell() {
  const cache = await caches.open(STATIC_CACHE);
  await Promise.all(PRECACHE_URLS.map(async (url) => {
    try {
      await cache.add(new Request(new URL(url, SCOPE_URL), { cache: "reload" }));
    } catch (error) {
      if (/\.(html|js|css)(\?|$)/.test(url)) throw error;
      console.warn("[Chill SW] precache miss:", url, error);
    }
  }));
  // The first page loads Tone before a service worker controls it. Warm a
  // readable response, reusing the pinned dependency across upgrades.
  const runtime = await caches.open(RUNTIME_CACHE);
  const request = new Request(TONE_URL, { mode: "cors", credentials: "omit", cache: "force-cache" });
  const previous = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX + "-") && name.endsWith("-runtime"));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    for (const name of previous) {
      const cached = await (await caches.open(name)).match(request);
      if (cached?.ok) {
        await runtime.put(request, cached);
        return;
      }
    }
    await runtime.add(new Request(request, {signal: controller.signal}));
  } catch { /* Try the pinned script again when requested online. */ }
  finally { clearTimeout(timer); }
}

self.addEventListener("install", (event) => {
  event.waitUntil(installShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isLocalAppUrl(url) {
  return url.origin === self.location.origin && url.pathname.startsWith(SCOPE_URL.pathname);
}

function isHtmlRequest(request) {
  return request.mode === "navigate" ||
    (request.method === "GET" && request.headers.get("accept")?.includes("text/html"));
}

async function matchCachedRequest(request, options = {}) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached || !options.ignoreSearch) return cached;
  return cache.match(request, { ignoreSearch: true });
}

function fallbackHtml(url) {
  if (url.pathname.endsWith("/session.html")) return "session.html";
  return "index.html";
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (request.headers.get("range")) return;

  const url = new URL(request.url);

  if (url.href === TONE_URL) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async cache => {
        const cached = await cache.match(request);
        if (cached?.ok) return cached;
        const response = await fetch(request);
        if (response.ok) event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
        return response;
      })
    );
    return;
  }

  if (!isLocalAppUrl(url)) return;

  if (isHtmlRequest(request)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await matchCachedRequest(request, { ignoreSearch: true })) || matchCachedRequest(fallbackHtml(url)))
    );
    return;
  }

  event.respondWith(
    matchCachedRequest(request, { ignoreSearch: !url.searchParams.has("v") }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
