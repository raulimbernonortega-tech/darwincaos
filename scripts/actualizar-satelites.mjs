// Descarga las órbitas (TLE) y los datos de catálogo (fecha de lanzamiento, propietario) de los
// satélites destacados y de Starlink, desde CelesTrak, y los guarda para la app.
//  · data/satelites.json  → satélites destacados (pocos, con ficha)
//  · data/starlink.tle    → todos los Starlink (solo se descarga si se activa su capa en la app)
//  · data/basura.tle      → basura espacial rastreada de los grandes choques y pruebas antisatélite (capa «Basura espacial»)
// CelesTrak pide no descargar los mismos datos más de una vez cada 2 horas: el robot pasa cada hora y se salta la descarga si no han pasado 2.
import { readFile, writeFile } from 'node:fs/promises';

const OUT = 'data/satelites.json', STARLINK = 'data/starlink.tle', BASURA = 'data/basura.tle', BASURA_INFO = 'data/basura-info.json';
// Grupos de CelesTrak con los fragmentos de cada suceso (la app explica cada uno en su ficha)
export const BASURA_GRUPOS = ['fengyun-1c-debris', 'cosmos-2251-debris', 'iridium-33-debris', 'cosmos-1408-debris'];
// Satélites destacados: por número NORAD o por nombre (CelesTrak busca el nombre que contiene ese texto)
export const SATS = [
  { id: 'tiangong', q: { CATNR: 48274 } },
  { id: 'hubble', q: { CATNR: 20580 } },
  { id: 'landsat9', q: { CATNR: 49260 } },
  { id: 'aqua', q: { CATNR: 27424 } },
  { id: 'suomi', q: { CATNR: 37849 } },
  { id: 'sentinel6', q: { CATNR: 46984 } },
  { id: 'chandra', q: { CATNR: 25867 } },
  { id: 'tdrs13', q: { NAME: 'TDRS 13' } },
  { id: 'goes19', q: { NAME: 'GOES 19' } },
  { id: 'meteosat12', q: { NAME: 'MTG-I1' } },
  { id: 'gps3', grupo: 'gps-ops', filtro: /BIII-1\b/ },
  { id: 'galileo', q: { CATNR: 37846 } },
  { id: 'bluewalker3', q: { CATNR: 53807 } },
];
const UA = { 'User-Agent': 'planetario-darwincaos/1.0 (GitHub Actions; actualizacion cada 6 h)' };
async function get(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.text();
}
export function parseTle(txt) {
  const l = txt.trim().split(/\r?\n/).map(s => s.trimEnd());
  const out = [];
  for (let i = 0; i + 2 < l.length + 1; i += 3) if (l[i + 1]?.startsWith('1 ') && l[i + 2]?.startsWith('2 ')) out.push({ nombre: l[i].trim(), l1: l[i + 1], l2: l[i + 2], norad: +l[i + 1].slice(2, 7) });
  return out;
}
const qs = q => Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

async function main() {
  const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));
  // El robot pasa cada hora, pero CelesTrak pide no descargar lo mismo más de una vez cada 2 horas
  if (prev.actualizado && Date.now() - Date.parse(prev.actualizado) < 115 * 60e3) { console.log('Satélites: actualizados hace menos de 2 h, no se descargan'); return; }
  const prevById = Object.fromEntries((prev.sats || []).map(s => [s.id, s]));
  const sats = [], groups = {};
  for (const s of SATS) {
    try {
      // Por número/nombre, o dentro de un grupo de CelesTrak filtrando por nombre (cada grupo se descarga una vez)
      const tles = s.grupo ? (groups[s.grupo] ||= parseTle(await get(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${s.grupo}&FORMAT=TLE`))).filter(t => s.filtro.test(t.nombre))
        : parseTle(await get(`https://celestrak.org/NORAD/elements/gp.php?${qs(s.q)}&FORMAT=TLE`));
      if (!tles.length) throw new Error('sin resultados');
      const list = s.varios ? tles.slice(0, 8) : [tles[0]]; // los BlueBird son varios
      for (const [k, t] of list.entries()) {
        let cat = {};
        try { cat = JSON.parse(await get(`https://celestrak.org/satcat/records.php?CATNR=${t.norad}&FORMAT=JSON`))[0] || {}; } catch { }
        const id = list.length > 1 ? `${s.id}${k + 1}` : s.id, old = prevById[id]?.norad === t.norad ? prevById[id] : {}; // si el catálogo no responde, se conservan los datos de antes
        sats.push({ id, tipo: s.id, nombre: t.nombre, norad: t.norad, l1: t.l1, l2: t.l2,
          lanzamiento: cat.LAUNCH_DATE || old.lanzamiento || null, propietario: cat.OWNER || old.propietario || null, cospar: cat.OBJECT_ID || old.cospar || null });
      }
      console.log(`✔ ${s.id}: ${list.map(t => `${t.nombre} (${t.norad})`).join(', ')}`);
    } catch (e) {
      console.warn(`✘ ${s.id}: ${e.message} — se conserva el anterior`);
      for (const p of prev.sats || []) if (p.tipo === s.id) sats.push(p);
    }
  }
  await writeFile(OUT, JSON.stringify({ actualizado: new Date().toISOString(), fuente: 'CelesTrak (celestrak.org)', sats }, null, 1) + '\n');
  try {
    const txt = await get('https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=TLE');
    const n = parseTle(txt).length;
    if (n > 1000) { await writeFile(STARLINK, txt.trim() + '\n'); console.log(`Starlink: ${n} satélites`); }
    else console.warn(`Starlink: solo ${n}, se conserva el anterior`);
  } catch (e) { console.warn('Starlink: se conserva el anterior →', e.message); }
  // Basura espacial: si falla un grupo se conserva lo que había de ese suceso en el archivo anterior
  const prevDeb = parseTle(await readFile(BASURA, 'utf8').catch(() => ''));
  const partes = [];
  for (const g of BASURA_GRUPOS) {
    const origen = g.replace(/-debris$/, '').replace(/-/g, ' ').toUpperCase(); // «fengyun-1c-debris» → «FENGYUN 1C»
    try {
      const t = parseTle(await get(`https://celestrak.org/NORAD/elements/gp.php?GROUP=${g}&FORMAT=TLE`));
      if (!t.length) throw new Error('vacío');
      partes.push(...t); console.log(`Basura ${g}: ${t.length}`);
    } catch (e) {
      const old = prevDeb.filter(x => x.nombre.startsWith(origen));
      partes.push(...old); console.warn(`Basura ${g}: se conserva el anterior (${old.length}) →`, e.message);
    }
  }
  if (partes.length > 100) await writeFile(BASURA, partes.map(t => `${t.nombre}\n${t.l1}\n${t.l2}`).join('\n') + '\n');
  // Tamaño por radar de cada trozo (eco de radar en m², del catálogo SATCAT): si falla un grupo se conserva lo anterior
  const prevInfo = JSON.parse(await readFile(BASURA_INFO, 'utf8').catch(() => '{}')).rcs || {}, rcs = {};
  const vivos = new Set(partes.map(t => String(t.norad)));
  for (const g of BASURA_GRUPOS) {
    try {
      for (const x of JSON.parse(await get(`https://celestrak.org/satcat/records.php?GROUP=${g}&FORMAT=JSON`))) if (!x.DECAY_DATE && x.RCS != null) rcs[x.NORAD_CAT_ID] = x.RCS;
    } catch (e) { console.warn(`Basura ${g} (radar): se conserva el anterior →`, e.message); }
  }
  for (const [k, v] of Object.entries(prevInfo)) if (!(k in rcs) && vivos.has(k)) rcs[k] = v;
  if (Object.keys(rcs).length) await writeFile(BASURA_INFO, JSON.stringify({ fuente: 'CelesTrak SATCAT (eco de radar, m²)', rcs }) + '\n'); // sin fecha: solo cambia si cambian los datos
}
if (import.meta.url === `file://${process.argv[1]}`) main();
