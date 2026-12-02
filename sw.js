/*
SERVICE WORKER - Wallet Digital
Permite abrir la wallet sin conexión.

- Al instalarse guarda en caché los archivos base de la aplicación (APP_SHELL).
- Las peticiones GET del mismo origen se responden desde la caché y,
  si hay red, se actualiza la copia en segundo plano (stale-while-revalidate).
- Cualquier archivo del mismo origen que no esté en APP_SHELL se guarda la
  primera vez que se descarga con conexión.

Al cambiar archivos de la app, subir CACHE_VERSION para que los clientes
descarguen la versión nueva y se borre la caché anterior.
*/

// v17: integración de front (v16) y demo-falsificacion (v4); debe ser mayor que ambas.
const CACHE_VERSION = 'v17';
const CACHE_NAME = `wallet-qr-${CACHE_VERSION}`;

// Todos los archivos que necesita la wallet para abrir sin conexión,
// incluidos los módulos ES que importa app.js (si falta uno, la app no arranca).
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './src/css/styles.css',
  './src/img/icon.svg',
  './src/fonts/manrope.woff2',
  './src/js/vendor/qrcode.min.js',
  './src/js/app.js',
  './src/js/config.js',
  './src/js/auth.js',
  './src/js/auth-simulado.js',
  './src/js/login.js',
  './src/js/wallet.js',
  './src/js/qr-dinamico.js',
  './src/js/storage.js',
  './src/js/cripto.js',
  './src/js/emisor-prueba.js',
  './src/js/demo-consola.js',
  './src/js/vendor/dexie.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('wallet-qr-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  // Nunca guardar en caché respuestas autenticadas (p. ej. /auth/me)
  if (request.headers.has('Authorization')) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // ignoreSearch: "index.html?x=1" usa la misma copia que "index.html"
      const cached = await cache.match(request, { ignoreSearch: true });

      const network = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(network);
        return cached;
      }

      const response = await network;
      if (response) return response;

      // Sin red y sin copia: para navegaciones devolver la página principal
      if (request.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      return new Response('Sin conexión', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    })
  );
});
