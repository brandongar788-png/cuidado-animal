// Service Worker para Cuidado Animal (PWA sin conexión)
// - Navegación HTML: red primero; si está sin conexión o devuelve 404 en una ruta SPA, cae a /index.html.
// - Archivos estáticos (/assets/, íconos, manifiesto): caché primero.
// - Tráfico de Supabase (*.supabase.co): nunca se intercepta ni se guarda en caché.

const CACHE_NAME = 'cuidado-animal-v3'
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.ico',
]

function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/assets/') ||
    PRECACHE_URLS.includes(pathname) ||
    /\.(?:js|css|svg|png|ico|webp|woff2?)$/i.test(pathname)
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  // Nunca cachear llamadas a Supabase ni orígenes externos
  if (url.origin !== self.location.origin || url.hostname.endsWith('.supabase.co')) return

  // Navegación HTML (SPA): red primero; si no hay red o el servidor da 404, sirve /index.html en caché
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copia = res.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copia))
            return res
          }
          // B4: Fallback a /index.html en rutas SPA si el servidor devuelve 404
          if (res && res.status === 404) {
            return caches.match('/index.html').then((cached) => cached || res)
          }
          return res
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/'))),
    )
    return
  }

  // B3: Solo cachear recursos estáticos conocidos de la app
  if (!isStaticAsset(url.pathname)) return

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copia = res.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copia))
        }
        return res
      })
    }),
  )
})
