/* Suprema Event · il sito funziona anche con poco segnale.
   Prima prova la rete (così si vede sempre la versione nuova), se manca usa la copia salvata. */
const CACHE = 'se-v1';
const BASE = ['./', 'index.html', 'esperienze.css', 'esperienze.js', 'marchio/sigillo-su-blu.svg', 'marchio/sigillo-su-avorio.svg', 'marchio/icona.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
