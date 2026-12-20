// Service Worker PWA de OneCourse OneDay.
// Estrategia segura con privacidad por diseño:
// - Precarga las páginas de respaldo sin conexión (/es/offline, /en/offline) y los iconos.
// - Cachea únicamente assets estáticos y páginas públicas de cursos/rutas para lectura offline.
// - Nunca cachea rutas privadas (/api, /studio, /my-learning, /mi-aprendizaje, /sign-in, /entrar).

const CACHE_NAME = 'onecourse-pwa-v1';
const OFFLINE_ES = '/es/offline';
const OFFLINE_EN = '/en/offline';
const PRECACHE_URLS = [OFFLINE_ES, OFFLINE_EN, '/icon.svg', '/icon-192.png'];

const PRIVATE_PREFIXES = [
  '/api/',
  '/mcp',
  '/es/studio',
  '/en/studio',
  '/es/mi-aprendizaje',
  '/en/my-learning',
  '/es/entrar',
  '/en/sign-in',
  '/es/equipos',
  '/en/teams',
];
const PUBLIC_CACHEABLE_PREFIXES = [
  '/es/cursos',
  '/en/courses',
  '/es/rutas',
  '/en/paths',
  '/es/especializaciones',
  '/en/specializations',
  '/es/metodo-one',
  '/en/one-method',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (PRIVATE_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

  // Assets inmutables de Next y recursos de marca: Cache-First con actualización en segundo plano.
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/brand/') ||
    /\.(?:png|svg|ico|woff2)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetched = fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetched;
      }),
    );
    return;
  }

  // Navegación HTML: Network-First con caché de lectura offline para cursos públicos y fallback a /offline.
  if (request.mode === 'navigate') {
    const canCachePage = PUBLIC_CACHEABLE_PREFIXES.some((prefix) =>
      url.pathname.startsWith(prefix),
    );
    const fallbackUrl = url.pathname.startsWith('/en') ? OFFLINE_EN : OFFLINE_ES;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && canCachePage) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return (await caches.match(fallbackUrl)) || Response.error();
        }),
    );
  }
});
