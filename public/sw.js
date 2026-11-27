// Timhirt Academy Service Worker: Offline-First Caching for Educational Lessons & Notes
const CACHE_NAME = 'timhirt-academy-v1';
const OFFLINE_URLS = [
  '/',
  '/courses',
  '/dashboard',
  '/offline',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS).catch(() => {
        // Continue if some assets fail to cache in dev
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Ignore non-GET requests or auth/api requests
  if (request.method !== 'GET' || request.url.includes('/api/auth') || request.url.includes('/api/webhooks')) {
    return;
  }

  // Stale-while-revalidate for documents and static assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Return cached if network fails (offline connectivity)
          return cachedResponse;
        });

      return cachedResponse || fetchPromise;
    })
  );
});
