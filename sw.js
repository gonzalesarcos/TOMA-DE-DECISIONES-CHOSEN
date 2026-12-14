// CHOSEN Service Worker - Estrategia Network-First para Actualizaciones Inmediatas
const CACHE_NAME = 'chosen-cache-v9.5-' + Date.now();
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './logo.jpg'
];

self.addEventListener('install', (e) => {
  // Activa inmediatamente el nuevo service worker sin esperar
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (e) => {
  // Limpia cualquier cache viejo inmediatamente y toma el control de los clientes
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      );
    }).then(() => self.clients.claim())
  );
});

// ESTRATEGIA NETWORK-FIRST:
// Siempre busca la versión más reciente en la red/servidor para que los cambios se vean al instante.
// Solo si el usuario está offline (sin internet), recurre a la copia en caché.
self.addEventListener('fetch', (e) => {
  // Solo interceptar peticiones GET http/https
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;

  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        // Si la red responde bien, guardamos copia fresca en cache en segundo plano
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const resClone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, resClone)).catch(() => {});
        }
        return networkRes;
      })
      .catch(() => {
        // Modo offline: si no hay conexion, usamos la copia guardada
        return caches.match(e.request).then((cachedRes) => {
          if (cachedRes) return cachedRes;
          if (e.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
