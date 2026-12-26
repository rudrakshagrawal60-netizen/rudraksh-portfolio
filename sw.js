const CACHE_NAME = 'rudraksh-portfolio-complete-1';
const CORE = [
  './', './index.html', './style.css', './script.js', './audio.js',
  './v2.css', './v2.js', './v3.css', './v3.js', './v4.css', './v4.js', './scroll-effects.css', './scroll-effects.js'
];
const MEDIA = ['./assets/portfolio-theme.wav'];
const OPTIONAL = [
  './manifest.json', './assets/portfolio-icon.svg',
  './assets/Rudraksh_Agrawal_Resume.pdf'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE);
    await Promise.allSettled(OPTIONAL.map((asset) => cache.add(asset)));
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('rudraksh-portfolio-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key))
  )));
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const paths = [...CORE, ...OPTIONAL, ...MEDIA].map((asset) => new URL(asset, self.registration.scope).pathname);
  if (!paths.includes(url.pathname)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic' && response.status !== 206) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch (_) {}
      }
      return response;
    } catch (_) {
      return (await caches.match(request)) ||
        (request.mode === 'navigate' && await caches.match('./index.html')) || Response.error();
    }
  })());
});