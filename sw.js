/* PilatesBio Studio · funcionamiento sin conexión (service worker, alcance /app-pilates/).
 *
 * - La app (index.php o index.html): RED PRIMERO. Con conexión siempre se descarga la versión publicada,
 *   así que las mejoras entran solas; la copia guardada solo se usa sin conexión, o si la red tarda más
 *   de 4 s (y entonces se renueva en segundo plano para la próxima vez).
 *   Solo se guarda la página de la app de verdad (lleva data-pb-app), nunca la de contraseña ni un error.
 * - Modelo 3D, fotos de los ejercicios, iconos y manifiesto: se guardan la primera vez que se usan.
 * - Nunca se tocan las peticiones a PHP (cuentas, acceso, actualizador), los POST, los vídeos ni otros dominios.
 *
 * Si cambian anatomia.glb o las fotos de media/, sube RECURSOS (pb-recursos-v2…) para que se descarguen de nuevo.
 */
const APP = 'pb-app-v1';
const RECURSOS = 'pb-recursos-v1';
const ESPERA_RED = 4000;
const RAIZ = new URL('./', self.location).pathname;      // /app-pilates/
const CLAVE_APP = new URL('./', self.location).href;     // la app se guarda con una sola clave
const MARCA = 'data-pb-app';

const esApp = (u) => u.pathname === RAIZ || u.pathname === RAIZ + 'index.php' || u.pathname === RAIZ + 'index.html';
const esRecurso = (u) => /^(anatomia\.glb|manifest\.json|iconos\/[^/]+\.(png|svg)|media\/.+\.(jpe?g|png|webp))$/i.test(u.pathname.slice(RAIZ.length));

async function guardarApp(res) {
  if (!res || !res.ok || !(res.headers.get('content-type') || '').includes('text/html')) return;
  const html = await res.text();
  if (!html.includes(MARCA)) return;
  const cache = await caches.open(APP);
  await cache.put(CLAVE_APP, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // Primera visita: deja ya guardada la app, para que funcione sin conexión desde el principio
  e.waitUntil(fetch(CLAVE_APP, { credentials: 'same-origin', cache: 'no-store' }).then(guardarApp).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('pb-') && k !== APP && k !== RECURSOS) await caches.delete(k);
    await self.clients.claim();
  })());
});

/** Red primero; sin red (o si tarda más de ESPERA_RED), la última copia guardada de la app */
function paginaApp(e) {
  const red = fetch(e.request);
  e.waitUntil(red.then((r) => guardarApp(r.clone())).catch(() => {}));
  return new Promise((resolver) => {
    let hecho = false;
    const dar = (r) => { if (!hecho) { hecho = true; resolver(r); } };
    const copia = () => caches.match(CLAVE_APP, { cacheName: APP });
    const t = setTimeout(() => copia().then((c) => c && dar(c)), ESPERA_RED);
    red.then((r) => { clearTimeout(t); dar(r); })
      .catch(() => { clearTimeout(t); copia().then((c) => dar(c || Response.error())); });
  });
}

async function cachePrimero(req) {
  const cache = await caches.open(RECURSOS);
  const c = await cache.match(req);
  if (c) return c;
  const r = await fetch(req);
  if (r.status === 200) cache.put(req, r.clone());
  return r;
}

async function redPrimero(req, opciones) {
  const cache = await caches.open(RECURSOS);
  try {
    const r = await fetch(req);
    if (r.status === 200) cache.put(req, r.clone());
    return r;
  } catch {
    return (await cache.match(req, opciones)) || Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(RAIZ)) return;
  if (req.mode === 'navigate') {
    if (esApp(u) && !u.search) e.respondWith(paginaApp(e));                        // ?admin, ?salir: siempre red
    else if (u.pathname === RAIZ + 'casa.html') e.respondWith(redPrimero(req, { ignoreSearch: true }));
    return;
  }
  if (req.headers.has('range') || !esRecurso(u)) return;
  e.respondWith(/\.glb$|\/media\//i.test(u.pathname) ? cachePrimero(req) : redPrimero(req));
});
