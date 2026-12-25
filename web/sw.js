// Guarda la aplicación para usarla sin conexión. Los PDF no pasan por aquí.
const V = 'unir-pdf-4';
const F = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'fonts/inter.woff2', 'fonts/inter-tight.woff2', 'icons/icon-192.png',
  'lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/pdf-lib.min.js', 'lib/Sortable.min.js'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('unir-pdf-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // primero la red, para recibir las mejoras; sin conexión, la copia guardada
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
