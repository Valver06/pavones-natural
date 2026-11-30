/* Pavones Natural · caché offline.
 * Sube VERSION cuando cambies HTML, CSS, JS, iconos o la portada.
 */
const VERSION = 'pavones-natural-v1.1.2';
const CACHE = VERSION;

const CORE = [
  './',
  './index.html',
  './styles.css',
  './datos.js',
  './catalogo.js',
  './bibliografia.js',
  './creditos-imagenes.js',
  './app.js',
  './manifest.webmanifest',
  './favicon.svg',
  './iconos/icono-192.png',
  './iconos/icono-512.png',
  './iconos/icono-maskable-512.png',
  './iconos/apple-touch-icon.png',
  './imagenes/fotos/hero-golfo.jpg',
  './imagenes/fotos/480/hero-golfo.webp',
  './imagenes/fotos/960/hero-golfo.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function guardar(request, response) {
  if (!response || !response.ok) return;
  const copia = response.clone();
  caches.open(CACHE).then((cache) => cache.put(request, copia));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          guardar(request, response);
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const red = fetch(request)
        .then((response) => {
          guardar(request, response);
          return response;
        })
        .catch(() => cached);
      return cached || red;
    })
  );
});
