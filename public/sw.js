/* WuWa Today's service worker (improvement #10, Tom, Dec 2026): pages you've
   visited open with no signal.

   - Pages: from the network, each saved by its path as it arrives; with no
     signal, the saved copy, else /offline.
   - Built files (/_next/static, names change each build) and icons: from
     the cache once fetched.
   - Pictures: from the cache once fetched; the newest 150 are kept.
   - The search index: fresh, else the saved one.
   - Next.js page data (?_rsc), other sites and anything but GET: left to
     the browser. A failed client-side page change then loads the page in
     full, which comes back here.

   Plain JS, served as is. The cache names match lib/offline.ts; bump the
   version in both to start every phone afresh. tests/offline-sw.test.ts runs
   this file. */

const SHELL = "shell-v2";
const PAGES = "pages-v2";
const ASSETS = "assets-v2";
const IMAGES = "images-v2";
const KEEP = [SHELL, PAGES, ASSETS, IMAGES];
const LIMIT = { [PAGES]: 120, [ASSETS]: 300, [IMAGES]: 150 };
const OFFLINE = "/offline";

/** Only cache clean same-origin 2xx responses (never opaque, CORS, or redirected responses). */
function isCacheable(res) {
  return Boolean(res && res.ok && !res.redirected && (res.type === "basic" || res.type === "default"));
}

/** Drop the oldest entries past the cache's limit. */
async function trim(name) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - LIMIT[name]; i++) await cache.delete(keys[i]);
}

async function save(name, key, res) {
  const cache = await caches.open(name);
  await cache.put(key, res);
  await trim(name);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      // /offline, and the scripts and styles it names, so it draws with no signal.
      const shell = await caches.open(SHELL);
      const res = await fetch(OFFLINE);
      if (isCacheable(res)) {
        const html = await res.clone().text();
        await shell.put(OFFLINE, res);
        const files = new Set(html.match(/\/_next\/static\/[^"'\s)]+/g) || []);
        await Promise.all(
          [...files].map(async (f) => {
            try {
              const target = new URL(f, self.location.origin);
              if (target.origin !== self.location.origin || !target.pathname.startsWith("/_next/static/")) return;
              const r = await fetch(target.pathname);
              if (isCacheable(r)) await shell.put(target.pathname, r);
            } catch {
              // one missing file shouldn't stop the install
            }
          }),
        );
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => !KEEP.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

/** Network first, saved under `key`; the saved copy with no signal. */
async function fresh(request, name, key, fallback) {
  try {
    const res = await fetch(request);
    if (isCacheable(res)) await save(name, key, res.clone());
    return res;
  } catch (err) {
    const hit = (await caches.match(key)) || (fallback && (await caches.match(fallback)));
    if (hit) return hit;
    throw err;
  }
}

/** The cache first; the network once, then saved. */
async function stored(request, name, key) {
  const hit = await caches.match(key);
  if (hit) return hit;
  const res = await fetch(request);
  if (isCacheable(res)) await save(name, key, res.clone());
  return res;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has("_rsc") || req.headers.get("RSC")) return;
  const key = url.origin + url.pathname;
  const path = url.pathname;

  if (req.mode === "navigate") {
    event.respondWith(fresh(req, PAGES, key, url.origin + OFFLINE));
  } else if (path.startsWith("/_next/static/") || path.startsWith("/icons/")) {
    event.respondWith(stored(req, ASSETS, key));
  } else if (path.startsWith("/images/")) {
    event.respondWith(stored(req, IMAGES, key));
  } else if (path === "/search-index.json") {
    event.respondWith(fresh(req, ASSETS, key));
  }
});
