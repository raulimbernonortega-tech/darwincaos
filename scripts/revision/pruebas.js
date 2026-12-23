const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766/';
// TLE simulado con la fecha de hoy: la app descarta órbitas de más de 30 días (con una fecha fija la prueba caducaba)
const TLE = (() => {
  const d = new Date(), y0 = Date.UTC(d.getUTCFullYear(), 0, 1), doy = (Date.now() - y0) / 864e5 + 1;
  const sum = l => (l.split('').reduce((a, c) => a + (c === '-' ? 1 : /\d/.test(c) ? +c : 0), 0)) % 10;
  const l1 = `1 25544U 98067A   ${String(d.getUTCFullYear() % 100).padStart(2, '0')}${doy.toFixed(8).padStart(12, '0')}  .00016717  00000-0  30413-3 0  999`;
  const l2 = '2 25544  51.6416 247.4627 0006703 130.5360 325.0288 15.4981535043238';
  return `ISS (ZARYA)\n${l1}${sum(l1)}\n${l2}${sum(l2)}\n`;
})();
const results = [];
const check = (name, ok, extra = '') => results.push(`${ok ? '✅' : '❌'} ${name}${extra ? ' — ' + extra : ''}`);
async function open(b, url, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1200, height: 800 }, locale: 'es-ES', permissions: ['geolocation', 'clipboard-read', 'clipboard-write'], geolocation: { latitude: 40.4168, longitude: -3.7038 }, ...opts });
  await ctx.addInitScript(() => { try { localStorage.setItem('dc_guia_vista', '1'); } catch { } }); // la guía de bienvenida se prueba aparte
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_TUNNEL|ERR_CONNECTION/.test(m.text()) && p.errs.push(m.text()));
  p.failed = []; p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) p.failed.push(r.url()); });
  await p.route('**/celestrak.org/**', r => r.fulfill({ body: TLE }));
  await p.route('**/api.bigdatacloud.net/**', r => { const u = new URL(r.request().url()); const hasLat = u.searchParams.has('latitude');
    r.fulfill({ contentType: 'application/json', body: JSON.stringify(hasLat ? { city: 'Madrid', countryName: 'España', latitude: +u.searchParams.get('latitude'), longitude: +u.searchParams.get('longitude') } : { city: 'Sevilla', countryName: 'España', latitude: 37.389, longitude: -5.984 }) }); });
  await p.route('**/geocoding-api.open-meteo.com/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ results: [{ name: 'Lima', country: 'Perú', latitude: -12.0464, longitude: -77.0428, timezone: 'America/Lima' }] }) }));
  await p.goto(BASE + url, { waitUntil: 'networkidle' }); await p.waitForSelector('#splash.ready', { timeout: 60000 }); if (await p.isVisible('#splashStart')) await p.click('#splashStart'); await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 30000 }); await p.waitForTimeout(800);
  return p;
}
const ev = (p, f, a) => p.evaluate(f, a);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let p = await open(b, '?t=2026-11-23T20:00:00Z');
  check('Bienvenida «Planetarium by DarwinCaos» y entrada al cielo', !(await p.$('#splash')));
  check('Todos los archivos se sirven sin 404', p.failed.length === 0, p.failed.join(', '));
  const st = await ev(p, () => { const P = window.__planetario; return { stars: document.querySelector('canvas') && P.CATALOG().length, tex: performance.getEntriesByType('resource').filter(r => /img\//.test(r.name)).length }; });
  check('Catálogo cargado (planetas, estrellas, constelaciones)', st.stars > 190, `${st.stars} objetos`);
  check('Texturas e ilustraciones cargadas', st.tex >= 95, `${st.tex} imágenes`);
  const pos = await ev(p, () => { const P = window.__planetario, A = P.A, d = new Date(Date.now() + P.S.offset), o = new A.Observer(P.S.place.lat, P.S.place.lon, 0);
    const w = P.CATALOG().find(x => x.id === 'saturn').world().normalize(); const e = A.Equator('Saturn', d, o, true, true), h = A.Horizon(d, o, e.ra, e.dec);
    return Math.abs(Math.asin(w.y) * 57.2958 - h.altitude); });
  check('Posición real de los astros (Saturno vs efemérides)', pos < 0.05, `error ${pos.toFixed(3)}°`);
  // Ficha por toque
  await ev(p, () => { const P = window.__planetario; const w = P.CATALOG().find(x => x.id === 'saturn').world().normalize(); P.S.viewAz = (Math.atan2(w.x, -w.z) * 57.2958 + 360) % 360; P.S.viewAlt = Math.asin(w.y) * 57.2958; });
  await p.waitForTimeout(400); await p.mouse.click(600, 400); await p.waitForTimeout(400);
  check('Tocar un astro abre su ficha', (await p.textContent('#infoName')) === 'Saturno' && await p.isVisible('#infoCard'));
  const stats = await p.$$eval('#infoGrid .stat', e => e.length);
  check('Ficha con datos (altura, salida, puesta…)', stats >= 8, `${stats} datos`);
  { const h = await p.getAttribute('#infoVideo', 'href'); check('Botón "Ver en el canal" (último vídeo sobre Saturno)', /youtube\.com\/watch\?v=/.test(h) || h.includes('search?query=Saturno'), h); }
  await p.click('#infoShare'); await p.waitForTimeout(300);
  const clip = await ev(p, () => navigator.clipboard.readText());
  check('Compartir genera enlace', clip.includes('obj=saturn') && clip.includes('lat='), clip.slice(0, 90) + '…');
  await p.click('#infoClose:visible, #heroClose:visible');
  // Arrastre y zoom
  const az0 = await ev(p, () => window.__planetario.S.viewAz);
  await p.mouse.move(600, 400); await p.mouse.down(); await p.mouse.move(800, 420, { steps: 5 }); await p.mouse.up();
  check('Arrastrar mueve el cielo', Math.abs(await ev(p, () => window.__planetario.S.viewAz) - az0) > 5);
  await p.waitForTimeout(600);
  const hb = await p.isVisible('#homeBtn');
  if (hb) { await p.click('#homeBtn'); await p.waitForTimeout(2500); }
  const hv = await ev(p, () => { const S = window.__planetario.S; return Math.abs(((S.viewAz - S.home.az + 540) % 360) - 180) + Math.abs(S.viewAlt - S.home.alt); });
  check('Botón «Vista inicial» aparece y vuelve al inicio', hb && hv < 1, `desvío ${hv.toFixed(2)}°`);
  await p.mouse.wheel(0, -600); await p.waitForTimeout(200);
  check('Zoom con rueda', (await p.textContent('#zoomBtn')) !== '1.0x', await p.textContent('#zoomBtn'));
  await p.click('#zoomBtn'); check('Restablecer zoom', (await p.textContent('#zoomBtn')) === '1.0x');
  // Búsqueda
  await p.fill('#search', 'orion'); await p.waitForTimeout(300);
  check('Búsqueda sin acentos ("orion")', (await p.textContent('#skyList')).includes('Orión'));
  await p.press('#search', 'Enter'); await p.waitForTimeout(1500);
  check('Intro en búsqueda apunta al objeto', (await p.textContent('#infoName')) === 'Orión');
  await p.fill('#search', '');
  // Qué hay en el cielo
  await p.click('#infoClose:visible, #heroClose:visible'); await p.click('#dockCal'); await p.waitForTimeout(1500);
  const list = await p.textContent('#calBody');
  check('Calendario › Ahora (antes «Qué hay en el cielo»)', ['Sistema solar', 'Estrellas brillantes', 'Cielo profundo', 'Gemínidas'].every(s => list.toLowerCase().includes(s.toLowerCase())));
  await p.click('#modalCal .close');
  // Capas
  await p.click('#dockLayers'); await p.waitForTimeout(200);
  const nRows = await p.$$eval('#layerList .switch', e => e.length);
  await p.click('#layerList .switch >> nth=0'); // planetas
  const vis = await ev(p, () => window.__planetario.BODIES[0].holder.parent.visible);
  check('Capas: interruptores funcionan', nRows === 19 && vis === false, `${nRows} capas`);
  await p.click('#layerList .switch >> nth=0');
  await p.click('#layerList .chip >> nth=3');
  check('Entorno: Campo (paisaje + contaminación lumínica)', await ev(p, () => window.__planetario.S.envMode) === 'country');
  await p.click('#layerList .chip >> nth=0');
  await p.click('#dockLayers');
  // Tiempo
  const t0 = await p.textContent('#timeLabel'), off0 = await ev(p, () => window.__planetario.S.offset);
  await p.click('#timeBtn'); await p.click('[data-shift="60"]'); await p.waitForTimeout(1500);
  const t1 = await p.textContent('#timeLabel'), off1 = await ev(p, () => window.__planetario.S.offset);
  check('Viajar en el tiempo (+1 h)', off1 - off0 === 3600e3 && t1 !== t0, `${t0} → ${t1}`);
  await p.click('#nowBtn'); await p.waitForTimeout(400);
  check('Botón "Ahora"', Math.abs(await ev(p, () => window.__planetario.S.offset)) < 1000);
  await p.click('#timeBtn');
  // Ubicación
  await p.click('#placeBtn'); await p.fill('#cityInput', 'Lima'); await p.click('#cityBtn'); await p.waitForTimeout(600);
  check('Buscar ciudad (respuesta simulada)', (await p.textContent('#placeLabel')).includes('Lima'));
  await p.click('#placeBtn'); await p.waitForTimeout(200);
  if (!(await p.isVisible('#geoBtn'))) await p.click('#placeBtn');
  await p.click('#geoBtn'); await p.waitForTimeout(1200);
  const pl = await ev(p, () => window.__planetario.S.place);
  check('Usar mi ubicación (GPS + nombre de ciudad)', Math.abs(pl.lat - 40.4168) < 0.01 && pl.name === 'Madrid, España', pl.name);
  // GPS denegado → ubicación aproximada
  const p2 = await open(b, '?t=2026-11-23T20:00:00Z', { permissions: [] });
  await p2.click('#placeBtn'); await p2.click('#geoBtn'); await p2.waitForTimeout(1500);
  const pl2 = await ev(p2, () => window.__planetario.S.place);
  check('Ubicación con permiso denegado → aproximada por IP', pl2.name.startsWith('Sevilla'), pl2.name + ' · aviso: ' + await p2.textContent('#toast'));
  // Sensor pulsado en ordenador → se desactiva solo y Apuntar funciona
  await p2.click('#btnSensor'); await p2.waitForTimeout(3200);
  const sens = await ev(p2, () => window.__planetario.S.sensor);
  await p2.fill('#search', 'Sirio'); await p2.press('#search', 'Enter');
  const fps = await ev(p2, () => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
  await p2.waitForTimeout(3000);
  const aim = await ev(p2, () => { const P = window.__planetario; const e = P.CATALOG().find(x => x.id === 's:Sirius'); const v = e.world().project(P.camera); return Math.hypot(v.x, v.y); });
  check('Sensor sin brújula se desactiva solo', sens === false);
  check('Buscar + Apuntar centra el objeto (Sirio)', aim < 0.05, `desvío ${aim.toFixed(3)} (0 = centro), ${fps} fps en el navegador de pruebas`);
  // Zoom: Júpiter crece en pantalla
  const px = [];
  for (const f of [62, 20, 6, 1.5]) { px.push(await ev(p2, f => { const P = window.__planetario; P.setFov(f); const b = P.BODIES.find(x => x.id === 'saturn');
    const r = b.radius * b.scaled.scale.x; return Math.round(r / 500 / Math.tan(f * Math.PI / 360) * innerHeight / 2 * 10) / 10 ; }, f)); await p2.waitForTimeout(100); }
  check('Al ampliar, Saturno crece en pantalla', px.every((v, i) => i === 0 || v > px[i - 1]), `radio px: ${px.join(' → ')} (1x, 3x, 10x, 41x)`);
  await p2.click('#zoomBtn'); await p2.click('#zoomIn'); await p2.click('#zoomIn');
  check('Botones + / − de zoom', (await p2.textContent('#zoomBtn')) === '3.2x', await p2.textContent('#zoomBtn'));
  // Flecha guía cuando el objeto está fuera de pantalla
  await p2.click('#zoomBtn'); await ev(p2, () => { window.__planetario.S.viewAz = (window.__planetario.S.viewAz + 180) % 360; }); await p2.waitForTimeout(400);
  check('Flecha guía hacia el objeto fuera de pantalla', await p2.isVisible('#guide'), await p2.textContent('#guide small'));
  check('Sin errores JavaScript (pruebas de ubicación/zoom)', p2.errs.length === 0, p2.errs.join(' | '));
  // Idioma, rojo, acerca de
  await p.click('#dockLang'); await p.waitForTimeout(300);
  check('Cambio de idioma ES→EN', (await p.getAttribute('#search', 'placeholder')).startsWith('Search'));
  await p.click('#dockLang');
  await p.click('#dockRed'); check('Modo nocturno rojo', await ev(p, () => document.body.classList.contains('red'))); await p.click('#dockRed');
  await p.click('#dockAbout'); check('Acerca de + Suscribirse', (await p.getAttribute('#subscribeBtn', 'href')).includes('sub_confirmation=1')); await p.click('#dockAbout');
  // ISS
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const iss = await ev(p, () => ({ st: window.__planetario.ISS.status, n: window.__planetario.issAt(new Date()) }));
  check('ISS: órbita cargada y posición calculada (TLE simulado)', iss.st === 'ok' && iss.n && iss.n.height > 300, iss.n ? `${Math.round(iss.n.height)} km` : '');
  // Persistencia
  check('Recuerda ubicación al recargar', (await p.textContent('#placeLabel')).length > 0, await p.textContent('#placeLabel'));
  check('Sin errores JavaScript (escritorio)', p.errs.length === 0, p.errs.join(' | '));
  // Enlace profundo
  p = await open(b, '?obj=jupiter&t=2026-12-01T03:00:00Z&lat=-34.6&lon=-58.38&name=Buenos%20Aires&lang=en');
  { const n = await p.textContent('#infoName'), pl = await p.textContent('#placeLabel'); check('Enlace compartido abre objeto, fecha, ciudad e idioma', n === 'Jupiter' && pl === 'Buenos Aires', n + ' | ' + pl); }
  // Móvil + sensores (antes cerramos las páginas anteriores: en un móvil real solo hay una)
  for (const c of b.contexts()) await c.close();
  p = await open(b, '?t=2026-11-23T20:00:00Z', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, permissions: ['geolocation', 'accelerometer', 'gyroscope', 'magnetometer'] });
  // «Seguir el móvil» viene activado al entrar en móvil: emitimos la orientación de forma continua
  await ev(p, () => { window.__pose = { alpha: 0, beta: 90, gamma: 0 }; setInterval(() => window.dispatchEvent(Object.assign(new Event('deviceorientationabsolute'), window.__pose)), 16); });
  await p.waitForTimeout(2500);
  check('«Seguir el móvil» activado al entrar', await ev(p, () => window.__planetario.S.sensor));
  await p.waitForTimeout(2500);
  const v = await ev(p, () => { const d = window.__planetario.camera.getWorldDirection(new (window.__planetario.camera.position.constructor)()); return { az: (Math.atan2(d.x, -d.z) * 57.3 + 360) % 360, alt: Math.asin(d.y) * 57.3 }; });
  check('Modo "Seguir el móvil" (brújula simulada: móvil vertical mirando al norte)', (v.az < 3 || v.az > 357) && Math.abs(v.alt) < 3, `az ${v.az.toFixed(1)}° alt ${v.alt.toFixed(1)}°`);
  await ev(p, () => { window.__pose = { alpha: 270, beta: 135, gamma: 0 }; });
  await p.waitForTimeout(2500);
  const v2 = await ev(p, () => { const d = window.__planetario.camera.getWorldDirection(new (window.__planetario.camera.position.constructor)()); return { az: (Math.atan2(d.x, -d.z) * 57.3 + 360) % 360, alt: Math.asin(d.y) * 57.3 }; });
  check('Brújula: mirando al este y hacia arriba', Math.abs(v2.az - 90) < 4 && Math.abs(v2.alt - 45) < 4, `az ${v2.az.toFixed(1)}° alt ${v2.alt.toFixed(1)}°`);
  await p.screenshot({ path: (process.env.TMPDIR_REV || require('os').tmpdir()) + '/final_mobile.png' });
  check('Sin errores JavaScript (móvil)', p.errs.length === 0, p.errs.join(' | '));
  console.log(results.join('\n'));
  await b.close();
})();
