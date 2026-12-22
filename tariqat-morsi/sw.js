/* Generated from src/sw.ts by scripts/build-sw.mjs — do not edit. */
"use strict";
/* ELMORSY service worker — TypeScript source.
   Built to dist/sw.js by scripts/build-sw.mjs (npm run build:sw, chained
   into npm run build). Do not edit dist/sw.js by hand.

   Cache-busting strategy (2026-12-22, after a phone kept serving the old
   design/content from cache despite a fresh deploy):
   - CACHE is versioned; bump it on any strategy change. On activate every
     other cache is deleted, then clients.claim() takes over open pages
     (pwa.ts reloads once on controllerchange).
   - skipWaiting() on install: a new worker never waits for tabs to close.
   - Navigations/HTML are network-first with cache:'no-store' and
     index.html is NEVER stored, so a deploy is seen on the next open.
   - Same-origin assets (incl. hashed JS/CSS bundles) are network-first
     too; bundles also bypass the HTTP cache. A copy is kept only as an
     offline fallback for an already-open page.
   - Fonts stay stale-while-revalidate (they don't change per deploy).
   The library itself lives in IndexedDB/localStorage. */
const sw = self;
const CACHE = 'elmorsy-v4-20261222-web';
// No './' and no './index.html' here on purpose: the shell HTML is never
// cached, so it can never go stale.
const SHELL = ['./manifest.webmanifest', './icon.svg', './favicon.svg'];
sw.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE)
        .then((c) => c.addAll([...SHELL]).catch(() => undefined))
        .then(() => sw.skipWaiting()));
});
sw.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
        .then(() => sw.clients.claim()));
});
function offlinePage() {
    return new Response('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
        '<title>ELMORSY</title></head><body style="font-family:sans-serif;text-align:center;padding:3rem 1rem">' +
        '<h1>لا يوجد اتصال بالإنترنت</h1><p>اتصل بالإنترنت ثم حدّث الصفحة.</p></body></html>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
sw.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET')
        return;
    const url = new URL(req.url);
    // never touch the backend / auth / email APIs
    if (url.hostname.endsWith('supabase.co') || url.hostname.includes('emailjs'))
        return;
    // Navigations + HTML: always fresh from the network, never stored.
    if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
        e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => offlinePage()));
        return;
    }
    if (url.hostname.includes('fonts.g')) {
        e.respondWith(caches.match(req).then((hit) => {
            const net = fetch(req).then((res) => {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
                return res;
            }).catch(() => hit);
            return hit ?? net;
        }));
        return;
    }
    if (url.origin === location.origin) {
        // Bundles and every other same-origin asset: network-first so a new
        // deploy wins immediately; the cached copy is offline fallback only.
        const isBundle = /\.(?:js|css)$/.test(url.pathname);
        e.respondWith(fetch(req, isBundle ? { cache: 'no-store' } : undefined)
            .then((res) => {
            if (res.ok) {
                const copy = res.clone();
                caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => undefined);
            }
            return res;
        })
            .catch(() => caches.match(req).then((hit) => hit ?? offlinePage())));
    }
});
