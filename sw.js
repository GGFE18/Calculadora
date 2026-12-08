// Funciona sin internet. Siempre pide primero a internet (revalidando) y, si no hay, usa lo guardado.
const CACHE = 'calc-v16';
const ARCHIVOS = ['./', 'index.html', 'nucleo.js', 'manifest.json', 'icono.svg', 'icono-192.png', 'icono-512.png', 'icono-maskable.png', 'importadores.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const clave = url.origin + url.pathname;            // sin ?t=: una sola copia guardada por archivo
  const pedido = url.pathname.endsWith('cotizacion.json') ? fetch(url.href, { cache: 'no-store' }) : fetch(url.href, { cache: 'no-cache' });
  e.respondWith(pedido.then(r => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); } return r; })
    .catch(() => caches.match(clave).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
