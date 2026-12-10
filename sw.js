const CACHE_NAME = 'produksi-portal-coral-lagoon-v3';

const LOCAL_ASSETS = [
    './',
    './index.html',
    './lagoon-theme.css',
    './lagoon-scene.js',
    './manifest.json',
    './ikon-192.png',
    './ikon-512.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(LOCAL_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key.startsWith('produksi-portal-') && key !== CACHE_NAME).map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const requestUrl = new URL(event.request.url);
    const isLocal = requestUrl.origin === self.location.origin;

    if (!isLocal || !requestUrl.pathname.startsWith(new URL(self.registration.scope).pathname)) {
        event.respondWith(fetch(event.request));
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(cache => cache.match(event.request)).then((cached) => {
            const network = fetch(event.request).then((response) => {
                if (response && response.ok) {
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
                }
                return response;
            });

            return cached || network.catch(() => caches.open(CACHE_NAME).then(cache => cache.match('./index.html')));
        })
    );
});
