// Lee la agenda de la Fundación AstroHita (https://fundacionastrohita.org/agenda/, WordPress + EventON)
// y la guarda en data/socios/astrohita-agenda.json para la pestaña «🔭 AstroHita» del calendario.
// También trae los vídeos nuevos de su canal (youtube.com/@Astrohita) → data/socios/astrohita-videos.json,
// y los asigna a los astros de los que hablan (por palabras del título) para que salgan en sus fichas.
// Si la web falla o cambia de formato, se conserva el archivo anterior (no se borra la agenda).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const URL_AGENDA = 'https://fundacionastrohita.org/agenda/';
const OUT = 'data/socios/astrohita-agenda.json';
const OUT_VIDEOS = 'data/socios/astrohita-videos.json';
const CANAL = 'UCvzwAB7hWBr-H2peKrmGUeQ'; // Fundacion AstroHita (@Astrohita)

// Palabras del título → astro de la app (ids del catálogo)
const TEMAS = [
  [/\b(sol|solar|h-?alfa|celostato)\b/i, 'sun'],
  [/\b(luna|lunar|moon)\b/i, 'moon'],
  [/\bmercurio\b/i, 'mercury'],
  [/\bvenus\b/i, 'venus'],
  [/\bmarte\b/i, 'mars'],
  [/\bj[uú]piter\b/i, 'jupiter'],
  [/\bsaturno\b/i, 'saturn'],
  [/\b(neptuno|trit[oó]n)\b/i, 'neptune'],
  [/\burano\b/i, 'uranus'],
];
export const temasDe = titulo => [...new Set(TEMAS.filter(([re]) => re.test(titulo.replace(/_/g, ' '))).map(([, id]) => id))];

const ent = s => String(s || '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const attr = (html, re) => { const m = html.match(re); return m ? ent(m[1]) : ''; };

// EventON guarda la hora LOCAL de España como si fuera UTC (18:00 → «18:00 UTC»): se corrige con la diferencia horaria de ese día.
function horaMadrid(falsoUtc) {
  const d = new Date(falsoUtc * 1000);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(d).map(x => [x.type, x.value]));
  const comoLocal = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) / 1000;
  return falsoUtc - (comoLocal - falsoUtc);
}

export function parseAgenda(html) {
  const eventos = [];
  // Cada evento empieza en un <div … class="eventon_list_event …" data-event_id="…" data-time="inicio-fin">
  const parts = html.split(/(?=<div[^>]*class="eventon_list_event)/).slice(1);
  for (const p of parts) {
    const id = attr(p, /data-event_id="(\d+)"/);
    const t = p.match(/data-time="(\d+)-(\d+)"/);
    const titulo = attr(p, /itemprop='name'\s*>([^<]+)</) || attr(p, /class='evcal_desc2 evcal_event_title'[^>]*>([^<]+)</);
    if (!id || !t || !titulo) continue;
    eventos.push({
      id: +id,
      titulo,
      inicio: horaMadrid(+t[1]), // segundos Unix reales
      fin: horaMadrid(+t[2]),
      url: attr(p, /itemprop='url'\s+href='([^']+)'/),
      imagen: attr(p, /data-thumb='([^']+)'/) || attr(p, /itemprop='image' content='([^']+)'/),
      resumen: attr(p, /itemprop='description' content='([^']*)'/).slice(0, 300),
      aviso: attr(p, /class='evcal_event_subtitle'\s*>([^<]+)</), // p. ej. «aforo completo»
      lugar: attr(p, /data-location_name="([^"]+)"/),
    });
  }
  return eventos;
}

async function main() {
  let html;
  try {
    const r = await fetch(URL_AGENDA, { headers: { 'User-Agent': 'Mozilla/5.0 (Planetarium by DarwinCaos; agenda)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    html = await r.text();
  } catch (e) { console.log(`Agenda AstroHita: no se pudo leer (${e.message}); se conserva la anterior`); return; }
  const nuevos = parseAgenda(html);
  if (!nuevos.length) { console.log('Agenda AstroHita: 0 eventos leídos (¿cambió la web?); se conserva la anterior'); return; }
  // Se juntan con los ya guardados: la página solo enseña el mes en curso y así no se pierden los siguientes ya vistos
  const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).eventos || [] : [];
  const porId = new Map(prev.map(e => [e.id, e]));
  for (const e of nuevos) porId.set(e.id, e);
  const limite = Date.now() / 1000 - 60 * 86400; // se olvidan los de hace más de 60 días
  const eventos = [...porId.values()].filter(e => e.fin > limite).sort((a, b) => a.inicio - b.inicio);
  const antes = JSON.stringify(prev), ahora = JSON.stringify(eventos);
  if (antes === ahora) { console.log(`Agenda AstroHita: sin cambios (${eventos.length} eventos)`); return; }
  mkdirSync('data/socios', { recursive: true });
  writeFileSync(OUT, JSON.stringify({ fuente: URL_AGENDA, actualizado: new Date().toISOString(), eventos }, null, 1) + '\n');
  console.log(`Agenda AstroHita: ${eventos.length} eventos guardados`);
}

async function videos() {
  let xml;
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANAL}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    xml = await r.text();
  } catch (e) { console.log(`Vídeos AstroHita: no se pudo leer el canal (${e.message}); se conservan los anteriores`); return; }
  const tag = (e, t) => ent((e.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`)) || [])[1]);
  const nuevos = xml.split('<entry>').slice(1).map(e => {
    const id = tag(e, 'yt:videoId'), corto = /youtube\.com\/shorts\//.test(e), titulo = tag(e, 'title');
    return { id, titulo, fecha: tag(e, 'published').slice(0, 10), corto, temas: temasDe(titulo) };
  }).filter(v => v.id && !v.corto).map(({ corto, ...v }) => v); // solo vídeos largos, como en el canal de DarwinCaos
  const prev = existsSync(OUT_VIDEOS) ? JSON.parse(readFileSync(OUT_VIDEOS, 'utf8')).videos || [] : [];
  const porId = new Map(prev.map(v => [v.id, v]));
  for (const v of nuevos) porId.set(v.id, { ...porId.get(v.id), ...v, temas: porId.get(v.id)?.manual ? porId.get(v.id).temas : v.temas });
  const lista = [...porId.values()].sort((a, b) => b.fecha.localeCompare(a.fecha));
  if (JSON.stringify(lista) === JSON.stringify(prev)) { console.log(`Vídeos AstroHita: sin cambios (${lista.length})`); return; }
  writeFileSync(OUT_VIDEOS, JSON.stringify({ canal: 'https://www.youtube.com/@Astrohita', actualizado: new Date().toISOString(), videos: lista }, null, 1) + '\n');
  console.log(`Vídeos AstroHita: ${lista.length} vídeos guardados`);
}

if (import.meta.url === `file://${process.argv[1]}`) { await main(); await videos(); }
