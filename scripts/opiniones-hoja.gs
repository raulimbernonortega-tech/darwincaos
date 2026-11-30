// Recoge las opiniones de la app (estrellas + comentario) en una hoja de Google.
// Dónde va: en la hoja de opiniones → Extensiones → Apps Script → pegar este código → Implementar como
// «Aplicación web» (Ejecutar como: yo · Quién tiene acceso: cualquier usuario). La dirección /exec que da
// Google se pone en FEEDBACK_URL (app.js).
// Hoja donde se guardan (la del equipo). Así da igual desde qué archivo se haya creado el script.
const SHEET_ID = '1rAuC7SGOyvhL-Up1D2_6048t-hMpmtRZz9kX9Olg5h8';
const COLS = ['fecha', 'nota', 'comentario', 'correo', 'origen', 'version', 'idioma', 'plataforma', 'sistema',
  'dias_uso', 'visitas', 'modo_objeto', 'vistos_pasaporte', 'usuario', 'recibido'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.app !== 'planetario') return out('ignorado');
    const nota = Number(d.nota);
    if (!(nota >= 1 && nota <= 5)) return out('nota no válida');
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sh = ss.getSheetByName('Opiniones') || ss.insertSheet('Opiniones');
    if (sh.getLastRow() === 0) { sh.appendRow(COLS); sh.setFrozenRows(1); }
    sh.appendRow(COLS.map(k => k === 'recibido' ? new Date() : k === 'nota' ? nota : clean(d[k])));
    return out('ok');
  } catch (err) {
    return out('error');
  } finally {
    lock.releaseLock();
  }
}

// Texto limpio y corto; lo que empieza por = + - @ se guarda como texto (nunca como fórmula)
function clean(v) {
  if (v === null || v === undefined) return '';
  v = String(v).slice(0, 1000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function out(t) { return ContentService.createTextOutput(t); }

// Para comprobar que la implementación responde: abrir la dirección /exec en el navegador
function doGet() { return out('Opiniones Planetarium by DarwinCaos: funcionando'); }
