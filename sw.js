/* Caches the shell, the ABG calculator (abg/), preop (preop/), the
   antibiotic guide (abx/), the liver scores (liver/) and the learnings page
   (learn/, its data is kept by the page itself) so they open with no signal. The calendar (../opd-calendar/) sits outside this scope and
   is cached by its own service worker, which registers the first time the
   shell loads it.
   Pages are network-first (a new version lands on the next launch with signal),
   keyed by their own URL so abg/ and preop/ never overwrite the shell.
   Bump CACHE whenever the asset list changes. */
const CACHE = "abg-v11";
const ASSETS = ["./", "./preop/", "./abg/", "./abx/", "./liver/", "./learn/", "./manifest.webmanifest",
                "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png",
                "./abg/manifest.webmanifest", "./abg/icon-192.png", "./abg/icon-512.png"];

/* Every app on dudyalola.github.io shares one cache store, so clear only our
   own old versions — never another app's cache. */
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("abg-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* "./" and "./index.html" are the same page; so are "abg/" and "abg/index.html", etc. */
function key(url) {
  const u = new URL(url);
  u.search = ""; u.hash = "";
  if (u.pathname.endsWith("/index.html")) u.pathname = u.pathname.slice(0, -"index.html".length);
  return u.href;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  /* only this folder: the encrypted learnings (../im-learnings-enc/) must always come
     from the network, and learn/ keeps its own offline copy of them */
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;

  const isPage = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isPage) {
    e.respondWith(
      /* no-cache: revalidate with Pages instead of trusting the browser's
         10-minute HTTP cache, or a fresh push stays invisible after relaunch */
      fetch(req, { cache: "no-cache" }).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key(req.url), copy)).catch(() => {}); }
        return res;
      }).catch(() => caches.match(key(req.url)))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit ||
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
        return res;
      }))
  );
});
