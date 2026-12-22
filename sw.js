// Trackrill service worker: keeps the app files cached so it opens offline.
// The cache name changes with every build, so old files never stick around.
const CACHE = 'trackrill-736c2b78e3b9';
const FILES = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'chart.umd.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon-32.png',
  'shortcut-add-96.png',
  'shortcut-add-192.png',
  'shortcut-cal-96.png',
  'shortcut-cal-192.png',
];
// fresh copies, so a new version never mixes with files the browser still remembers from the old one
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(
          ks.filter((k) => k.startsWith('trackrill-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});
// answers come only from this app's own cache, never from another cache on the same address
const own = (r, o) => caches.open(CACHE).then((c) => c.match(r, o));
const TEXT_MAX = 2e6,
  FILE_MAX = 20 * 1024 * 1024;
// share sheet: keep the shared file/text for the page, then open the app
async function shareIn(r) {
  const data = { title: '', text: '', url: '', file: null };
  try {
    const f = await r.formData();
    for (const k of ['title', 'text', 'url']) {
      const v = f.get(k);
      if (typeof v === 'string') data[k] = v.slice(0, TEXT_MAX);
    }
    const file = f
      .getAll('backup')
      .find((x) => x && typeof x !== 'string' && (x.size > 0 || x.name));
    if (file) {
      if (file.size > FILE_MAX) ((data.bad = 1), (data.file = ''));
      else data.file = await file.text();
      data.name = file.name || '';
    }
    const c = await caches.open('share-in');
    await c.put(
      'shared',
      new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }),
    );
  } catch (_) {}
  return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
}
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method === 'POST' && new URL(r.url).pathname.endsWith('/share-in')) {
    e.respondWith(shareIn(r));
    return;
  }
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(own('index.html').then((x) => x || fetch(r)));
    return;
  }
  e.respondWith(own(r, { ignoreSearch: true }).then((x) => x || fetch(r)));
});
