// Genera y guarda las fotos de telescopio (DSS2 en color, teselas HiPS del CDS) de las estrellas con nombre:
// un primer plano y una vista amplia de cada una, centradas en la estrella, en img/estrellas/<índice>-1.webp y -2.webp.
// Mismo encuadre que calcula la app (scripts/healpix.mjs). Uso: node scripts/fotos-estrellas.mjs
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import sharp from 'sharp';
import { starCrop } from './healpix.mjs';

const OUT = 'img/estrellas', SIZE = 560;
const cielo = JSON.parse(await readFile('data/cielo.json', 'utf8'));
await mkdir(OUT, { recursive: true });
const cache = new Map();
async function tile(url) {
  if (cache.has(url)) return cache.get(url);
  for (let k = 0; k < 4; k++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); cache.set(url, b); return b; } } catch { }
    await new Promise(r => setTimeout(r, 1500 * (k + 1)));
  }
  return null;
}
async function render(crop, file) {
  const xs = crop.tiles.map(t => t.x), ys = crop.tiles.map(t => t.y);
  const minX = Math.floor(Math.min(0, ...xs)), minY = Math.floor(Math.min(0, ...ys));
  const W = Math.ceil(Math.max(crop.L, ...xs.map(x => x + 512))) - minX, H = Math.ceil(Math.max(crop.L, ...ys.map(y => y + 512))) - minY;
  const layers = [];
  for (const t of crop.tiles) { const b = await tile(t.url); if (!b) { if (t.main) return false; continue; } layers.push({ input: b, left: Math.round(t.x - minX), top: Math.round(t.y - minY) }); }
  const big = await sharp({ create: { width: W, height: H, channels: 3, background: '#02040a' } }).composite(layers).png().toBuffer();
  const side = Math.round(crop.L);
  await sharp(big).extract({ left: -minX, top: -minY, width: Math.min(side, W + minX), height: Math.min(side, H + minY) })
    .resize(SIZE, SIZE, { fit: 'fill', kernel: 'lanczos3' }).webp({ quality: 62 }).toFile(file);
  return true;
}
const done = [];
for (const [idx] of cielo.names) {
  const [ra, dec, mag] = cielo.stars[idx];
  const fov = Math.max(0.3, 2.4 * Math.pow(0.72, mag + 1));
  let ok = true;
  for (const [n, f] of [[1, fov], [2, Math.min(fov * 5, 5)]]) {
    const file = `${OUT}/${idx}-${n}.webp`;
    try { await access(file); continue; } catch { }
    ok = (await render(starCrop(ra * 15, dec, f), file)) && ok;
  }
  if (ok) done.push(idx);
  console.log(ok ? '✔' : '✘', idx);
}
await writeFile('data/estrellas-fotos.json', JSON.stringify({ _ayuda: 'Índices (cielo.json) de las estrellas con fotos guardadas en img/estrellas', i: done.sort((a, b) => a - b) }) + '\n');
console.log(`${done.length} estrellas con fotos`);
