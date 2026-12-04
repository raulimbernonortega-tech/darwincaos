// Posición de las sondas espaciales vistas desde la Tierra (efemérides oficiales de la NASA, JPL Horizons):
// ascensión recta, declinación, distancia y velocidad de alejamiento, un punto por día, de 3 días atrás a 60 días adelante.
// La app interpola entre puntos y cuenta la distancia en vivo. Uso: node scripts/actualizar-sondas.mjs
import { readFile, writeFile } from 'node:fs/promises';

const OUT = 'data/sondas.json';
export const SONDAS = [
  { id: 'voyager1', horizons: '-31' },
  { id: 'voyager2', horizons: '-32' },
  { id: 'parker', horizons: '-96' },
];
const AU_KM = 149597870.7;
const day = d => d.toISOString().slice(0, 10);

export function parseHorizons(text) {
  const a = text.indexOf('$$SOE'), b = text.indexOf('$$EOE');
  if (a < 0 || b < 0) throw new Error('sin efemérides');
  return text.slice(a + 5, b).trim().split('\n').map(l => l.split(',').map(x => x.trim())).map(c => {
    // Fecha, (marcas), AR (grados), Dec (grados), distancia (UA), velocidad radial (km/s)
    const nums = c.slice(1).filter(x => x !== '' && !isNaN(+x)).map(Number);
    const [ra, dec, delta, deldot] = nums;
    return [Date.parse(c[0].replace(/^(\d{4})-(\w{3})-(\d{2}) (\d{2}:\d{2})/, '$2 $3 $1 $4') + ' UTC'), +ra.toFixed(5), +dec.toFixed(5), Math.round(delta * AU_KM), +deldot.toFixed(4)];
  });
}

async function main() {
  const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{}'));
  if (prev.actualizado && Date.now() - Date.parse(prev.actualizado) < 12 * 3600e3) { console.log('Sondas: actualizadas hace menos de 12 h'); return; } // un punto por día basta
  const out = { actualizado: new Date().toISOString(), fuente: 'NASA JPL Horizons (ssd.jpl.nasa.gov)', sondas: prev.sondas || {} };
  const now = new Date(), from = new Date(+now - 3 * 864e5), to = new Date(+now + 60 * 864e5);
  for (const s of SONDAS) {
    const q = new URLSearchParams({ format: 'json', COMMAND: `'${s.horizons}'`, OBJ_DATA: "'NO'", MAKE_EPHEM: "'YES'", EPHEM_TYPE: "'OBSERVER'", CENTER: "'500@399'",
      START_TIME: `'${day(from)}'`, STOP_TIME: `'${day(to)}'`, STEP_SIZE: "'1 d'", QUANTITIES: "'1,20'", ANG_FORMAT: "'DEG'", CSV_FORMAT: "'YES'" });
    try {
      const r = await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${q}`, { signal: AbortSignal.timeout(60000) });
      const j = await r.json();
      const pts = parseHorizons(j.result || '');
      if (pts.length < 10) throw new Error(`solo ${pts.length} puntos`);
      out.sondas[s.id] = pts;
      const p = pts[3];
      console.log(`✔ ${s.id}: ${pts.length} días · hoy AR ${p[1]}° Dec ${p[2]}° · ${(p[3] / 1e9).toFixed(2)} mil millones de km · ${p[4]} km/s`);
    } catch (e) { console.warn(`✘ ${s.id}: ${e.message} — se conserva el anterior`); }
    await new Promise(r => setTimeout(r, 1500)); // amable con el servidor de la NASA
  }
  await writeFile(OUT, JSON.stringify(out) + '\n');
}
if (import.meta.url === `file://${process.argv[1]}`) main();
