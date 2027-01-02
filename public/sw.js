/* Zari Safe Network-First Service Worker (CR-18 / BUG-11 / CR-73) */
const CACHE_NAME = 'zari-v5';
const PRECACHE_ASSETS = ['/icons/icon-192.png?v=2', '/brand/zari-crest.svg'];

const BYPASS_HOSTS = ['firestore.googleapis.com', 'identitytoolkit.googleapis.com'];
const BYPASS_PREFIXES = ['/api/', '/admin/', '/__/auth/'];

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Offline — Zari</title>
  <style>
    body{margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;background:#0B0B0C;color:#FAF6F0;font-family:Georgia,serif;text-align:center;padding:24px}
    .card{max-width:340px;border:1px solid rgba(200,162,74,.45);border-radius:16px;padding:32px 24px}
    h1{margin:0 0 8px;color:#F2D88F;font-weight:500;letter-spacing:.2em;font-size:22px}
    p{margin:0 0 20px;font-family:system-ui,sans-serif;font-size:13px;line-height:1.6;color:#CFC6B4}
    button{background:#C8A24A;color:#0B0B0C;border:none;border-radius:999px;padding:12px 24px;font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
  </style>
</head>
<body>
  <div class="card">
    <h1>ZARI</h1>
    <p>You appear to be offline. Reconnect to view live invitation details and send your RSVP.</p>
    <button onclick="location.reload()">Try Again</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (BYPASS_HOSTS.includes(url.hostname)) return;
  if (url.origin === self.location.origin) {
    if (BYPASS_PREFIXES.some((p) => url.pathname.startsWith(p))) return;
  }

  // Network-first for document navigations with inline Matte Obsidian offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          })
      )
    );
    return;
  }

  // Cache-first only for pre-cached core brand assets
  if (
    url.origin === self.location.origin &&
    (PRECACHE_ASSETS.includes(url.pathname + url.search) || PRECACHE_ASSETS.includes(url.pathname))
  ) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
