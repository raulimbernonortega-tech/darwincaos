// «Ayudante» de la app instalable (service worker): guarda la app en el móvil para que abra al
// instante y funcione sin cobertura. Lo que cambia (noticias, vídeos, órbitas) se pide primero a
// internet y, si no hay conexión, se usa lo último guardado.
const VERSION = '2.9.29';
const CACHE = `planetario-${VERSION}`;
// Lo imprescindible para arrancar sin conexión
const CORE = [
  './', 'index.html', 'manifest.webmanifest', `app.js?v=${VERSION}`, `objeto.js?v=${VERSION}`, `foto.js?v=${VERSION}`, `satelites.js?v=${VERSION}`, `musica.js?v=${VERSION}`, 'starlink-worker.js?v=2.4',
  `vendor/three.module.min.js`, `vendor/astronomy.browser.min.js?v=${VERSION}`, `vendor/satellite.min.js?v=${VERSION}`, `vendor/geomag.min.js?v=${VERSION}`,
  'vendor/addons/GLTFLoader.js', 'vendor/addons/utils/BufferGeometryUtils.js', 'vendor/addons/libs/meshopt_decoder.module.js',
  `data/cielo.json?v=${VERSION}`, `data/descripciones.json?v=${VERSION}`, `data/mitologia.json?v=${VERSION}`,
  'img/logo.png', 'img/icons/icon-192.png', 'img/icons/apple-touch-icon.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('planetario-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const TILES = 'cielo-teselas';
async function trimTiles(c) { const keys = await c.keys(); for (let i = 0; i < keys.length - 150; i++) await c.delete(keys[i]); }
const DYNAMIC = /data\/(eventos|satelites|sondas)\.json|starlink\.tle|sol-hoy\.jpg|api\.open-meteo\.com\/v1\/forecast/; // (la búsqueda de ciudades va directa)
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  // Datos que cambian y la propia página: primero internet; sin conexión, lo guardado
  if (req.mode === 'navigate' || DYNAMIC.test(url.href)) {
    // no-cache: siempre pregunta si hay versión nueva (si no la hay, no se descarga de nuevo)
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  // Teselas del cielo (fotos de estrellas): se guardan en el móvil la primera vez y después salen al instante y sin conexión.
  // Van en un almacén aparte que no se borra al actualizar la app; se limita a las últimas 150.
  if (url.hostname === 'alasky.cds.unistra.fr' && url.pathname.startsWith('/DSS/')) {
    e.respondWith(caches.open(TILES).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { c.put(req, res.clone()).then(() => trimTiles(c)); }
      return res;
    }))));
    return;
  }
  // Resto de archivos de la app (código, texturas, modelos 3D, ilustraciones): lo guardado y, si no está, se descarga y se guarda
  if (same) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
