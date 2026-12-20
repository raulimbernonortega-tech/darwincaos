// Compara la foto de la versión nueva con la de referencia (la versión anterior).
// ❌ falta algo que antes estaba → NO se sube.  ⚠️ algo ha cambiado → revisar.  ✨ algo nuevo.
// Uso: node scripts/revision/comparar.js <referencia.json> <nueva.json>
const fs = require('fs');
const [A, B] = process.argv.slice(2).map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const fallos = [], avisos = [], nuevos = [];
const falta = (lista, de) => lista.filter(x => !de.includes(x));
// Partes que dependen de datos que el robot actualiza (eventos, vídeos, órbitas): si bajan es un aviso, no un fallo
const VARIABLE = /^Calendario/;
const variableFicha = f => f.tipo === 'sat' || f.tipo === 'iss' || f.tipo === 'probe';

// Fichas
for (const [id, a] of Object.entries(A.fichas)) {
  const b = B.fichas[id], n = `Ficha «${a.nombre}»`;
  if (!b) { fallos.push(`${n}: ha desaparecido`); continue; }
  if (b.nombre !== a.nombre) avisos.push(`${n}: ahora se llama «${b.nombre}»`);
  if (b.subtitulo !== a.subtitulo) avisos.push(`${n}: subtítulo «${a.subtitulo}» → «${b.subtitulo}»`);
  const fotosA = a.fotos.filter(f => f.startsWith('foto:')), fotosB = b.fotos.filter(f => f.startsWith('foto:'));
  for (const f of falta(fotosA, fotosB)) fallos.push(`${n}: falta la foto ${f.slice(5)}`);
  if (b.fotos.length < a.fotos.length) fallos.push(`${n}: tenía ${a.fotos.length} fotos y ahora ${b.fotos.length}`);
  else if (b.fotos.length > a.fotos.length) nuevos.push(`${n}: ${b.fotos.length - a.fotos.length} foto(s) más`);
  if (b.parrafos < a.parrafos) fallos.push(`${n}: tenía ${a.parrafos} párrafos y ahora ${b.parrafos}`);
  for (const d of falta(a.datos, b.datos)) fallos.push(`${n}: falta el dato «${d}»`);
  for (const d of falta(b.datos, a.datos)) nuevos.push(`${n}: dato nuevo «${d}»`);
  if (b.curiosidades < a.curiosidades) fallos.push(`${n}: tenía ${a.curiosidades} curiosidades y ahora ${b.curiosidades}`);
  else if (b.curiosidades > a.curiosidades) nuevos.push(`${n}: ${b.curiosidades - a.curiosidades} curiosidad(es) más`);
  for (const c of falta(a.cifras, b.cifras)) (variableFicha(a) ? avisos : fallos).push(`${n}: falta la cifra «${c}»`);
  for (const x of falta(a.botones, b.botones)) (/video|vídeo|canal|#/i.test(x) ? avisos : fallos).push(`${n}: falta el botón «${x}»`);
  for (const x of falta(b.botones, a.botones)) nuevos.push(`${n}: botón nuevo «${x}»`);
  if (b.videos < a.videos) avisos.push(`${n}: tenía ${a.videos} vídeos y ahora ${b.videos}`);
}
for (const id of falta(Object.keys(B.fichas), Object.keys(A.fichas))) nuevos.push(`Ficha nueva: «${B.fichas[id].nombre}»`);

// Modo 3D
for (const [id, a] of Object.entries(A.modo3d)) {
  const b = B.modo3d[id], n = `3D de «${A.fichas[id]?.nombre || id}»`;
  if (!b) { fallos.push(`${n}: ya no se puede abrir`); continue; }
  if (a.abierto && !b.abierto) fallos.push(`${n}: no se abre`);
  if (b.nombres < a.nombres) fallos.push(`${n}: tenía ${a.nombres} nombres (lugares y lunas) y ahora ${b.nombres}`);
  else if (b.nombres > a.nombres) nuevos.push(`${n}: ${b.nombres - a.nombres} nombre(s) más`);
  if (a.boton_luz && !b.boton_luz) fallos.push(`${n}: falta el botón de luz/nubes`);
}
for (const id of falta(Object.keys(B.modo3d), Object.keys(A.modo3d))) nuevos.push(`3D nuevo: «${B.fichas[id]?.nombre || id}»`);

// Menú y paneles
for (const x of falta(A.menu, B.menu)) fallos.push(`Menú: falta el botón ${x}`);
for (const x of falta(B.menu, A.menu)) nuevos.push(`Menú: botón nuevo ${x}`);
for (const [k, a] of Object.entries(A.paneles)) {
  const b = B.paneles[k], lista = VARIABLE.test(k) ? avisos : fallos;
  if (!a) continue;
  if (!b) { fallos.push(`Panel «${k}»: no se abre`); continue; }
  for (const t of falta(a.textos, b.textos)) lista.push(`Panel «${k}»: falta «${t}»`);
  for (const t of falta(b.textos, a.textos)) nuevos.push(`Panel «${k}»: nuevo «${t}»`);
  for (const [pz, c] of Object.entries(a.piezas)) if ((b.piezas[pz] || 0) < c) lista.push(`Panel «${k}»: había ${c} «${pz}» y ahora ${b.piezas[pz] || 0}`);
  for (const im of falta(a.imagenes, b.imagenes)) lista.push(`Panel «${k}»: falta la imagen ${im}`);
}

// Buscador
for (const [q, a] of Object.entries(A.buscador)) {
  const b = B.buscador[q] || [];
  if (a.length && !b.length) fallos.push(`Buscador: «${q}» ya no encuentra nada (antes: ${a[0]})`);
  else if (a[0] && b[0] !== a[0]) avisos.push(`Buscador: «${q}» primero salía «${a[0]}» y ahora «${b[0]}»`);
}

// Inglés, errores y archivos
for (const [id, nm] of Object.entries(A.ingles)) { if (!B.ingles[id]) fallos.push(`Inglés: falta «${nm}»`); else if (B.ingles[id] !== nm) avisos.push(`Inglés: «${nm}» → «${B.ingles[id]}»`); }
for (const e of B.errores) fallos.push(`Error de JavaScript: ${e}`);
for (const f of B.archivos_que_fallan) fallos.push(`Archivo que no carga: ${f}`);
for (const f of falta(A.archivos, B.archivos)) fallos.push(`Archivo borrado: ${f}`);
const añadidos = falta(B.archivos, A.archivos); if (añadidos.length) nuevos.push(`${añadidos.length} archivo(s) nuevo(s): ${añadidos.slice(0, 8).join(', ')}${añadidos.length > 8 ? '…' : ''}`);

const corta = (l, n = 40) => l.slice(0, n).map(x => '   ' + x).join('\n') + (l.length > n ? `\n   … y ${l.length - n} más` : '');
console.log(`\nRevisión: versión ${A.version} (referencia) → ${B.version} (nueva)\n`);
console.log(fallos.length ? `❌ FALTA ALGO QUE ANTES ESTABA (${fallos.length}) — no se puede subir:\n${corta(fallos)}\n` : '✅ No falta nada de la versión anterior.\n');
if (avisos.length) console.log(`⚠️ Cambios para revisar (${avisos.length}):\n${corta(avisos)}\n`);
if (nuevos.length) console.log(`✨ Novedades (${nuevos.length}):\n${corta(nuevos)}\n`);
process.exit(fallos.length ? 1 : 0);
