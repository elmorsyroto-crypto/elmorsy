/* ELMORSY service worker.
   Strategy: navigations + HTML are network-first so a new deploy is seen
   immediately (cache only as offline fallback); hashed build assets are
   cache-first (their names change every build); fonts stale-while-revalidate.
   The library itself lives in IndexedDB/localStorage, so saved presentations
   open offline once the shell is cached. */
const CACHE = 'elmorsy-v2'
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './favicon.svg']

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // never touch the backend / auth / email APIs
  if (url.hostname.endsWith('supabase.co') || url.hostname.includes('emailjs')) return

  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {})
          return res
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))),
    )
    return
  }

  if (url.hostname.includes('fonts.g')) {
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {})
          return res
        }).catch(() => hit)
        return hit || net
      }),
    )
    return
  }

  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {})
        }
        return res
      })),
    )
  }
})
