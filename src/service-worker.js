const CACHE_NAME = 'ecosystem-simulator-cache-v1';
const APP_SHELL_URLS = ['./', './index.html', './manifest.webmanifest', './favicon.ico'];

const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp'
};

function withIsolationHeaders(response) {
  const responseHeaders = new Headers(response.headers);
  Object.entries(isolationHeaders).forEach(([headerName, headerValue]) => {
    responseHeaders.set(headerName, headerValue);
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders
  });
}

self.addEventListener('install', (installEvent) => {
  installEvent.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (activateEvent) => {
  activateEvent.waitUntil(
    caches
      .keys()
      .then((cacheNames) => Promise.all(cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (fetchEvent) => {
  const request = fetchEvent.request;

  if (request.method !== 'GET') {
    return;
  }

  fetchEvent.respondWith(
    fetch(request)
      .then((networkResponse) => {
        const isolatedResponse = withIsolationHeaders(networkResponse);
        caches.open(CACHE_NAME).then((cache) => cache.put(request, isolatedResponse.clone()));
        return isolatedResponse;
      })
      .catch(() => caches.match(request).then((cachedResponse) => cachedResponse || caches.match('./index.html')))
  );
});
