// «Foto» de la app: recorre la app entera y apunta todo lo que hay (fichas, fotos, textos, botones, menús,
// calendario, Mi cielo, buscador, modo 3D, archivos). Sirve para comparar una versión nueva con la anterior
// (comparar.js): la nueva debe tener todo lo de la anterior más lo nuevo.
// Uso: node scripts/revision/foto.js <url-base> <salida.json>   (normalmente lo lanza revisar.sh)
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8790/';
const OUT = process.argv[3] || 'foto.json';
const FECHA = '2026-11-23T20:00:00Z'; // fecha fija para que el cielo sea siempre el mismo
const TLE = 'ISS (ZARYA)\n1 25544U 98067A   26327.50000000  .00016717  00000-0  30413-3 0  9990\n2 25544  51.6416 247.4627 0006703 130.5360 325.0288 15.49815350432389\n';
const ME = { birth: '1990-05-12', name: 'Prueba', seen: { saturn: '2026-11-20', 's:Sirius': '2026-11-21', m42: '2026-11-22' }, nights: ['2026-11-20', '2026-11-21'] };
const norm = t => (t || '').replace(/\s+/g, ' ').trim().replace(/\d+([.,]\d+)*/g, '#'); // sin números: cambian con la fecha

async function abrir(b, lang = 'es') {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'en' ? 'en-GB' : 'es-ES', permissions: ['geolocation'], geolocation: { latitude: 40.4168, longitude: -3.7038 } });
  await ctx.addInitScript(me => { try { localStorage.setItem('dc_guia_vista', '1'); localStorage.setItem('dc_mi_cielo', JSON.stringify(me)); } catch { } }, ME);
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  p.fallos = []; p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) p.fallos.push(r.url().slice(BASE.length).split('?')[0]); });
  await p.route('**/celestrak.org/**', r => r.fulfill({ body: TLE }));
  await p.route('**/api.bigdatacloud.net/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ city: 'Madrid', countryName: 'España', latitude: 40.4168, longitude: -3.7038 }) }));
  await p.goto(`${BASE}?t=${FECHA}&lat=40.4168&lon=-3.7038&name=Madrid&lang=${lang}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('#splash.ready', { timeout: 90000 });
  if (await p.isVisible('#splashStart')) await p.click('#splashStart');
  await p.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 30000 });
  await p.waitForTimeout(3000);
  return p;
}

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const foto = { fecha: new Date().toISOString() };
  const p = await abrir(b);
  foto.version = await p.evaluate(() => (document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/) || [])[1]);

  // ── 1. Fichas de todos los astros (más 3 estrellas sin nombre) ──
  foto.fichas = await p.evaluate(async norm => {
    const P = window.__planetario, $ = id => document.getElementById(id), N = new Function('return ' + norm)();
    const vis = el => el && !el.hidden && getComputedStyle(el).display !== 'none';
    const out = {}, list = [...P.CATALOG()];
    for (const e of list) {
      P.openInfo(e);
      const more = $('infoMore'); if (!more.hidden && more.dataset.open !== '1') more.onclick();
      const slides = [...$('heroTrack').children].map(el => el.tagName === 'IMG' ? 'foto:' + el.getAttribute('src') : el.querySelector('img') ? 'foto:' + el.querySelector('img').getAttribute('src') : el.querySelector('canvas.fit') ? 'dibujo' : 'telescopio');
      out[e.id] = {
        tipo: e.kind, nombre: e.name(), subtitulo: N(e.sub()),
        fotos: $('infoHero').hidden ? [] : slides,
        parrafos: $('infoText').children.length,
        datos: [...$('infoKeyData').children].map(r => r.firstChild?.textContent || ''),
        curiosidades: $('infoCurio').querySelectorAll('li').length,
        cifras: [...$('infoGrid').children].map(d => d.querySelector('small')?.textContent || ''),
        botones: [...$('infoCard').querySelectorAll('button, a')].filter(x => vis(x) && !x.closest('#infoVideos')).map(x => x.id || N(x.textContent)).filter(Boolean),
        videos: $('infoVideos')?.children.length || 0,
      };
      if (more.dataset.open === '1') more.onclick();
    }
    $('infoClose').click();
    return out;
  }, norm.toString());

  // ── 2. Modo 3D de cada astro que lo tiene ──
  const con3d = Object.entries(foto.fichas).filter(([, f]) => f.botones.includes('infoObject')).map(([id]) => id);
  foto.modo3d = {};
  for (const id of con3d) {
    await p.evaluate(id => { const P = window.__planetario; P.openInfo(P.CATALOG().find(e => e.id === id)); document.getElementById('infoObject').click(); }, id);
    await p.waitForTimeout(3500);
    // El primero en abrirse (el Sol) a veces tarda más en poner sus nombres: esperamos hasta 8 s más antes de contar
    await p.waitForFunction(() => document.getElementById('objLabels').children.length > 0, null, { timeout: 8000 }).catch(() => {});
    foto.modo3d[id] = await p.evaluate(() => { const $ = id => document.getElementById(id); return { abierto: !$('objView').hidden && getComputedStyle($('objView')).display !== 'none', titulo: $('objTitle').textContent, nombres: $('objLabels').children.length, boton_luz: !$('objLight').hidden }; });
    await p.evaluate(() => document.getElementById('objClose').click()); await p.waitForTimeout(600);
  }

  await p.evaluate(() => document.getElementById('infoClose').click()); await p.waitForTimeout(500);
  // ── 3. Paneles del menú ──
  const panel = sel => p.evaluate(({ sel, norm }) => {
    const N = new Function('return ' + norm)(), m = document.querySelector(sel);
    if (!m || getComputedStyle(m).display === 'none') return null;
    const cuenta = {}; m.querySelectorAll('[class]').forEach(el => { const k = el.tagName.toLowerCase() + '.' + [...el.classList].sort().join('.'); cuenta[k] = (cuenta[k] || 0) + 1; });
    return { textos: [...new Set([...m.querySelectorAll('h2,h3,h4,.modal-title,.tab,button,label,.mini')].map(x => N(x.textContent)).filter(Boolean))], piezas: cuenta, imagenes: [...m.querySelectorAll('img')].map(i => i.getAttribute('src')).filter(s => s && !/^(https?|data|blob):/.test(s)) };
  }, { sel, norm: norm.toString() });
  const cerrar = () => p.evaluate(() => document.querySelectorAll('.modal.open .close').forEach(b => b.click())).then(() => p.waitForTimeout(400));
  foto.paneles = {};
  const dock = await p.evaluate(() => [...document.querySelectorAll('.dock .dock-btn')].map(b => b.id));
  foto.menu = dock;
  const openModal = async () => p.evaluate(() => { const m = document.querySelector('section.modal.open'); return m ? m.id : null; });
  for (const id of ['dockCal', 'dockMe', 'dockShot', 'dockLayers', 'dockAbout']) {
    if (!dock.includes(id)) continue;
    await p.click('#' + id, { timeout: 8000 }); await p.waitForTimeout(1200);
    const m = await openModal();
    if (id === 'dockCal') for (const t of ['tabNow', 'tabTonight', 'tabEvents']) { await p.click('#' + t); await p.waitForTimeout(900); foto.paneles['Calendario › ' + t] = await panel('#' + m); }
    else if (id === 'dockMe') for (const t of ['meTabBirth', 'meTabPass', 'meTabEcl']) { await p.click('#' + t); await p.waitForTimeout(900); foto.paneles['Mi cielo › ' + t] = await panel('#' + m); }
    else foto.paneles[id] = m ? await panel('#' + m) : null;
    await cerrar();
  }
  for (const [id, nombre] of [['placeBtn', 'Lugar'], ['timeBtn', 'Fecha y hora']]) { await p.click('#' + id); await p.waitForTimeout(800); const m = await openModal(); foto.paneles[nombre] = m ? await panel('#' + m) : null; await cerrar(); }

  // ── 4. Buscador ──
  foto.buscador = {};
  for (const q of ['saturno', 'orion', 'sirio', 'andromeda', 'iss', 'hubble', 'voyager', 'luna', 'HD 11353', 'pleyades']) {
    await p.fill('#search', q).catch(() => { }); await p.waitForTimeout(500);
    foto.buscador[q] = await p.evaluate(() => [...document.querySelectorAll('#skyList .row')].slice(0, 3).map(x => (x.textContent || '').trim().slice(0, 40)));
  }
  await p.fill('#search', '').catch(() => { });

  // ── 5. Capas, idioma y errores ──
  foto.errores = [...new Set(p.errs)];
  foto.archivos_que_fallan = [...new Set(p.fallos)];
  const pe = await abrir(b, 'en');
  foto.ingles = await pe.evaluate(() => Object.fromEntries(window.__planetario.CATALOG().map(e => [e.id, e.name()])));
  foto.errores.push(...pe.errs);
  // ── 6. Archivos de la app (imágenes y datos) ──
  foto.archivos = require('child_process').execSync('git ls-files img data index.html app.js objeto.js satelites.js musica.js foto.js sw.js manifest.webmanifest', { cwd: __dirname + '/../..' }).toString().trim().split('\n');
  fs.writeFileSync(OUT, JSON.stringify(foto, null, 1));
  console.log(`Foto hecha: versión ${foto.version}, ${Object.keys(foto.fichas).length} fichas, ${con3d.length} en 3D, ${Object.keys(foto.paneles).length} paneles, ${foto.archivos.length} archivos.`);
  await b.close();
})().catch(e => { console.error('ERROR al hacer la foto:', e.message); process.exit(2); });
