// ───────────── 📸 ¿Qué estoy viendo? ─────────────
// Foto con la cámara del móvil y, encima, los nombres de lo que sale en ella.
// 1) Al disparar se congelan la imagen y la orientación del móvil (brújula + giroscopio): con eso, la hora y el
//    lugar ya sabemos qué astro cae en cada punto de la foto.
// 2) La brújula falla unos grados, así que buscamos en la foto los puntos brillantes y movemos/giramos un poco
//    las etiquetas hasta que coinciden con las estrellas y planetas esperados («afinado»). Si se ven muy pocas
//    estrellas (cielo de ciudad, crepúsculo) nos quedamos con la posición de los sensores.
// 3) Nombres sin amontonarse: Luna y planetas siempre; luego las estrellas más brillantes según el nivel
//    (Básico / Normal / Completo). Al ampliar con dos dedos aparecen más nombres. Tocar un punto abre su ficha.
export function createPhotoId({ THREE, lang, camera, video, collect, footer, openEntry, track, toast, shareText }) {
  const $ = id => document.getElementById(id);
  const en = () => lang() === 'en';
  const TXT = {
    es: { levels: ['Básico', 'Normal', 'Completo'], searching: 'Buscando estrellas en la foto…', fitted: n => `✓ Posición afinada con ${n} astros de la foto`,
      sensor: 'Nombres colocados con la brújula del móvil (pueden desviarse un poco)', noVideo: 'La cámara aún no está lista',
      card: 'Ver ficha ›', save: '💾 Guardar', share: '📤 Compartir', retake: '📷 Otra', saved: 'Imagen guardada ✔', caption: '¿Qué estoy viendo?',
      zoomHint: 'Amplía con dos dedos para ver más nombres · toca un punto para su ficha', nothing: 'No hay astros conocidos en esta foto. Prueba apuntando más arriba.' },
    en: { levels: ['Basic', 'Normal', 'Full'], searching: 'Looking for stars in the photo…', fitted: n => `✓ Position refined with ${n} objects in the photo`,
      sensor: 'Labels placed with the phone compass (they may be slightly off)', noVideo: 'The camera is not ready yet',
      card: 'Open card ›', save: '💾 Save', share: '📤 Share', retake: '📷 Another', saved: 'Image saved ✔', caption: 'What am I looking at?',
      zoomHint: 'Pinch to see more names · tap a point to open its card', nothing: 'No known objects in this photo. Try aiming higher.' },
  };
  const T = () => TXT[en() ? 'en' : 'es'];
  let shot = null, level = 1, zoom = { s: 1, x: 0, y: 0 }, blob = null;

  // ── Captura ──
  // Imagen (vídeo de la cámara o una imagen de prueba) recortada igual que se ve en pantalla + cámara congelada
  function grab(src) {
    const sw = src.videoWidth || src.width, sh = src.videoHeight || src.height;
    const cw = innerWidth, ch = innerHeight;
    const s = outScale(cw, ch), W = Math.round(cw * s), H = Math.round(ch * s);
    const img = document.createElement('canvas'); img.width = W; img.height = H;
    const k = Math.max(W / sw, H / sh); // igual que object-fit: cover
    img.getContext('2d').drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);
    const cam = camera.clone();
    cam.clearViewOffset(); cam.aspect = cw / ch; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { img, W, H, cam, data: collect(), items: [], cons: [], fit: null, date: new Date() };
  }
  function capture() {
    if (!video.videoWidth) { toast(T().noVideo); return; }
    shot = grab(video);
    level = 1; zoom = { s: 1, x: 0, y: 0 };
    open();
    $('idStatus').textContent = T().searching;
    paint();
    setTimeout(() => { analyse(); paint(); }, 30); // que se vea la foto antes de calcular
  }

  // Tamaño de la imagen: al menos 1080 px de ancho (lo que piden las redes) y como mucho 2400 de alto
  const outScale = (cw, ch) => Math.min(Math.max(1080 / Math.min(cw, ch), 1), 2400 / Math.max(cw, ch));
  // Proyección con la cámara congelada → píxeles de la foto
  const tmp = new THREE.Vector3();
  function proj(w) {
    tmp.copy(w).project(shot.cam);
    if (tmp.z > 1 || tmp.z < -1) return null;
    return [(tmp.x + 1) / 2 * shot.W, (1 - tmp.y) / 2 * shot.H];
  }
  // Altura sobre el horizonte de un píxel de la foto (para no buscar estrellas entre los árboles)
  function pixelAlt(x, y) {
    const v = new THREE.Vector3(x / shot.W * 2 - 1, 1 - y / shot.H * 2, 0.5).unproject(shot.cam).sub(shot.cam.position).normalize();
    return Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)) * 180 / Math.PI;
  }

  function project() {
    const { W, H, data } = shot, m = 0.15;
    shot.items = data.items.map(it => { const p = proj(it.w); return p && p[0] > -m * W && p[0] < (1 + m) * W && p[1] > -m * H && p[1] < (1 + m) * H ? { ...it, p } : null; }).filter(Boolean);
    shot.cons = data.cons.map(c => {
      const seg = c.seg.map(([a, b]) => { const pa = proj(a), pb = proj(b); return pa && pb ? [pa, pb] : null; }).filter(Boolean);
      const p = proj(c.w);
      return seg.length ? { ...c, seg, p } : null;
    }).filter(Boolean);
  }
  function analyse() {
    const { W, H } = shot;
    project();
    shot.fit = match(detect());
    if (shot.fit) {
      const f = shot.fit, cx = W / 2, cy = H / 2, cs = Math.cos(f.rot), sn = Math.sin(f.rot);
      const tf = p => { const x = p[0] - cx, y = p[1] - cy; return [cx + f.s * (cs * x - sn * y) + f.tx, cy + f.s * (sn * x + cs * y) + f.ty]; };
      shot.items.forEach(it => { it.p = tf(it.p); });
      shot.cons.forEach(c => { c.seg = c.seg.map(([a, b]) => [tf(a), tf(b)]); if (c.p) c.p = tf(c.p); });
    }
    const n = shot.items.filter(inFrame).length;
    $('idStatus').textContent = !n ? T().nothing : shot.fit ? T().fitted(shot.fit.n) : T().sensor;
    track('foto-identificar', { accion: 'captura', afinado: shot.fit ? shot.fit.n : 0, astros: n });
  }
  const inFrame = it => it.p[0] >= 0 && it.p[0] <= shot.W && it.p[1] >= 0 && it.p[1] <= shot.H;

  // ── Puntos brillantes de la foto ──
  function detect() {
    const { img, W, H } = shot, sc = Math.min(1, 640 / Math.max(W, H)), w = Math.round(W * sc), h = Math.round(H * sc);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = 0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2];
    // media local con imagen integral (ventana 13×13)
    const I = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += L[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
    const R = 6, mean = (x, y) => { const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), x1 = Math.min(w, x + R + 1), y1 = Math.min(h, y + R + 1);
      return (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); };
    // Ruido de la foto (desviación robusta) para fijar el umbral: con mucho grano hace falta más contraste
    const sample = [];
    for (let y = 4; y < h - 4; y += 3) for (let x = 4; x < w - 4; x += 3) sample.push(Math.abs(L[y * w + x] - mean(x, y)));
    sample.sort((a, b) => a - b);
    const noise = 1.48 * (sample[sample.length >> 1] || 0), thr = Math.max(22, 6 * noise), tol = Math.max(12, 3.5 * noise);
    const out = [], ring = [];
    for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
      const v = L[y * w + x], bg = mean(x, y), d = v - bg;
      if (d < thr || bg > 190) continue; // cielo de ciudad: el fondo puede ser bastante claro
      let peak = true, big = 0;
      for (let j = -2; j <= 2 && peak; j++) for (let i = -2; i <= 2; i++) { const u = L[(y + j) * w + x + i]; if (u > v) { peak = false; break; } }
      if (!peak) continue;
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < w && yy < h && L[yy * w + xx] > bg + d / 2) big++; }
      // Manchas grandes: farolas, la Luna. Un planeta muy brillante sale en el vídeo como una manchita algo mayor
      if (big > (d > 3 * thr ? 48 : 30)) continue;
      // Fondo con textura (ramas, nubes iluminadas, edificios): una estrella está sobre cielo liso.
      // Se mira un anillo alrededor del punto (fuera de su halo) y se compara con su mediana, con tolerancia según el grano
      const core = Math.min(4, Math.ceil(Math.sqrt(big / Math.PI)) + 1);
      ring.length = 0;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) <= core) continue;
        const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        ring.push(L[yy * w + xx]);
      }
      ring.sort((a, b) => a - b);
      const med = ring[ring.length >> 1];
      let busy = 0; for (const u of ring) if (Math.abs(u - med) > tol) busy++;
      if (busy > ring.length * 0.15) continue;
      const X = x / sc, Y = y / sc;
      if (pixelAlt(X, Y) < 2) continue;
      out.push({ x: X, y: Y, d: v - med });
    }
    out.sort((a, b) => b.d - a.d);
    shot.pts = out.slice(0, 25);
    return shot.pts;
  }

  // ── Afinado: pequeño giro, escala y desplazamiento que mejor casan lo esperado con lo detectado ──
  function match(pts, reach = 0.16) {
    if (pts.length < 2) return null;
    const { W, H } = shot, cx = W / 2, cy = H / 2, diag = Math.hypot(W, H), sig = 0.013 * diag, maxT = reach * diag;
    const exp = shot.items.filter(it => it.kind !== 'sun' && it.kind !== 'moon' && !it.faint && (it.kind === 'planet' || it.mag < 3.6))
      .sort((a, b) => a.mag - b.mag).slice(0, 14).map(it => ({ it, wt: it.kind === 'planet' ? 3 : THREE.MathUtils.clamp(3 - it.mag, 0.6, 3) }));
    if (exp.length < 2) return null;
    // Los puntos más brillantes de la foto tienen que corresponder a algún astro conocido
    const strong = pts.filter(p => p.d >= 0.45 * pts[0].d).slice(0, 4);
    let best = null;
    for (let rd = -6; rd <= 6; rd += 1.5) for (let s = 0.86; s <= 1.141; s += 0.035) {
      const r = rd * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
      const q = exp.map(e => { const x = e.it.p[0] - cx, y = e.it.p[1] - cy; return [cx + s * (cs * x - sn * y), cy + s * (sn * x + cs * y)]; });
      for (let i = 0; i < Math.min(8, q.length); i++) for (const d of pts) {
        const tx = d.x - q[i][0], ty = d.y - q[i][1];
        if (Math.hypot(tx, ty) > maxT) continue;
        let score = 0, n = 0;
        for (let a = 0; a < q.length; a++) {
          const X = q[a][0] + tx, Y = q[a][1] + ty;
          if (X < 0 || Y < 0 || X > W || Y > H) continue;
          let dm = Infinity; for (const p of pts) { const dd = (p.x - X) ** 2 + (p.y - Y) ** 2; if (dd < dm) dm = dd; }
          if (dm < sig * sig) { score += exp[a].wt * (1 - dm / (sig * sig)); n++; }
        }
        for (const p of strong) { let ok = false; for (let a = 0; a < q.length && !ok; a++) ok = (q[a][0] + tx - p.x) ** 2 + (q[a][1] + ty - p.y) ** 2 < sig * sig; if (!ok) score -= 1.5; }
        score -= Math.hypot(tx, ty) / maxT * 0.3 + Math.abs(rd) * 0.02 + Math.abs(s - 1); // a igualdad, lo más parecido a los sensores
        if (!best || score > best.score) best = { score, n, rot: r, s, tx, ty };
      }
    }
    if (!best || best.n < 2) return null;
    // Con solo 2 coincidencias, únicamente si son astros muy brillantes (si no, hay demasiadas soluciones posibles)
    if (best.n === 2 && best.score < 3.5) return null;
    // Ajuste fino por mínimos cuadrados (semejanza) con las parejas encontradas
    const r = best.rot, cs = Math.cos(r), sn = Math.sin(r), pairs = [];
    exp.forEach(e => {
      const x = e.it.p[0] - cx, y = e.it.p[1] - cy, X = cx + best.s * (cs * x - sn * y) + best.tx, Y = cy + best.s * (sn * x + cs * y) + best.ty;
      let bp = null, dm = sig * sig; for (const p of pts) { const dd = (p.x - X) ** 2 + (p.y - Y) ** 2; if (dd < dm) { dm = dd; bp = p; } }
      if (bp) { pairs.push([x, y, bp.x - cx, bp.y - cy]); (best.used ||= []).push(e.it); }
    });
    if (pairs.length >= 2) {
      const n = pairs.length, mx = pairs.reduce((a, q) => a + q[0], 0) / n, my = pairs.reduce((a, q) => a + q[1], 0) / n, Mx = pairs.reduce((a, q) => a + q[2], 0) / n, My = pairs.reduce((a, q) => a + q[3], 0) / n;
      let a = 0, b = 0, d = 0;
      pairs.forEach(([x, y, X, Y]) => { x -= mx; y -= my; X -= Mx; Y -= My; a += x * X + y * Y; b += x * Y - y * X; d += x * x + y * y; });
      if (d > 0) {
        const A = a / d, B = b / d, s2 = Math.hypot(A, B), r2 = Math.atan2(B, A);
        if (Math.abs(s2 - 1) < 0.2 && Math.abs(r2) < 0.17) {
          best.s = s2; best.rot = r2;
          best.tx = Mx - (A * mx - B * my); best.ty = My - (B * mx + A * my);
        }
      }
    }
    return best;
  }

  // ── Dibujo de la foto con nombres ──
  function render(lv, z = 1) {
    const { img, W, H } = shot, out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d'); g.drawImage(img, 0, 0);
    const u = Math.min(W, H) / 1080 / Math.sqrt(z), band = 190 * Math.min(W, H) / 1080, maxY = H - band - 10 * u;
    const font = (sz, wt) => `${wt} ${sz * u}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    // Líneas y nombres de constelaciones (Normal y Completo)
    if (lv >= 1) {
      g.strokeStyle = 'rgba(147,197,253,0.45)'; g.lineWidth = 2.2 * u; g.beginPath();
      shot.cons.forEach(c => c.seg.forEach(([a, b]) => { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }));
      g.stroke();
    }
    const rects = [], fits = (r) => r.x > 6 * u && r.y > 6 * u && r.x + r.w < W - 6 * u && r.y + r.h < maxY && !rects.some(o => r.x < o.x + o.w && r.x + r.w > o.x && r.y < o.y + o.h && r.y + r.h > o.y);
    const vis = shot.items.filter(it => inFrame(it) && it.p[1] < maxY);
    const bodies = vis.filter(it => ['moon', 'planet', 'sun', 'iss'].includes(it.kind) && (lv >= 2 || !it.faint));
    const nStars = Math.round([5, 12, 30][lv] * z * z);
    const stars = vis.filter(it => it.kind === 'star' && it.name).sort((a, b) => a.mag - b.mag).slice(0, nStars);
    const dsos = lv >= 1 ? vis.filter(it => it.kind === 'dso' && (lv >= 2 || it.eye)) : [];
    const marks = [...bodies, ...stars, ...dsos];
    const rad = it => (it.kind === 'moon' || it.kind === 'sun' ? 40 : it.kind === 'planet' || it.kind === 'iss' ? 30 : it.kind === 'dso' ? 26 : 18 + Math.max(0, 2 - it.mag) * 3) * u;
    marks.forEach(it => rects.push({ x: it.p[0] - rad(it), y: it.p[1] - rad(it), w: 2 * rad(it), h: 2 * rad(it) }));
    if (lv >= 1) {
      g.font = font(26, 700); g.fillStyle = 'rgba(191,219,254,0.75)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      shot.cons.filter(c => c.p && c.p[0] > 0 && c.p[0] < W && c.p[1] > 0 && c.p[1] < maxY).slice(0, lv >= 2 ? 8 : 4).forEach(c => {
        const t = c.name.toUpperCase().split('').join(String.fromCharCode(8202)), tw = g.measureText(t).width;
        const r = { x: c.p[0] - tw / 2, y: c.p[1] - 14 * u, w: tw, h: 28 * u };
        if (fits(r)) { rects.push(r); g.fillText(t, c.p[0], c.p[1]); }
      });
    }
    // Marcas: anillo en cada astro + etiqueta con línea guía, buscando hueco alrededor
    const ANG = [-45, 45, -135, 135, 0, 180, -90, 90].map(a => a * Math.PI / 180);
    marks.forEach(it => {
      const big = it.kind !== 'star' && it.kind !== 'dso', r = rad(it);
      const col = it.kind === 'planet' ? '#fbbf24' : it.kind === 'moon' || it.kind === 'sun' ? '#fde68a' : it.kind === 'iss' ? '#f8fafc' : it.kind === 'dso' ? '#d8b4fe' : '#bae6fd';
      g.strokeStyle = col; g.lineWidth = (big ? 3 : 2) * u; g.globalAlpha = 0.95;
      g.beginPath(); g.arc(it.p[0], it.p[1], r, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
      const label = it.name, sz = big ? 40 : 32;
      g.font = font(sz, big ? 800 : 600);
      const tw = g.measureText(label).width + 18 * u, th = (sz + 12) * u;
      let place = null;
      for (const dist of [r + 34 * u, r + 70 * u]) {
        for (const a of ANG) {
          const ax = it.p[0] + Math.cos(a) * dist, ay = it.p[1] + Math.sin(a) * dist;
          const x = Math.cos(a) > 0.3 ? ax : Math.cos(a) < -0.3 ? ax - tw : ax - tw / 2, y = ay - th / 2;
          const rr = { x, y, w: tw, h: th };
          if (fits(rr)) { place = { rr, ax, ay, a }; break; }
        }
        if (place) break;
      }
      if (!place && big) { const a = ANG[0], ax = it.p[0] + Math.cos(a) * (r + 34 * u), ay = it.p[1] + Math.sin(a) * (r + 34 * u); place = { rr: { x: Math.min(ax, W - tw - 6 * u), y: Math.max(6 * u, ay - th / 2), w: tw, h: th }, ax, ay, a }; }
      if (!place) return;
      rects.push(place.rr);
      g.strokeStyle = col; g.lineWidth = 1.6 * u; g.globalAlpha = 0.85; g.beginPath();
      g.moveTo(it.p[0] + Math.cos(place.a) * r, it.p[1] + Math.sin(place.a) * r); g.lineTo(place.ax, place.ay); g.stroke(); g.globalAlpha = 1;
      const { x, y, w, h } = place.rr;
      g.fillStyle = 'rgba(2,6,18,0.62)'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
      g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(label, x + 9 * u, y + h / 2 + 1);
    });
    // Pie con logo, qué se ve, lugar y fecha (el mismo de «Compartir el cielo»)
    const names = [...bodies.filter(b => b.kind !== 'sun'), ...stars].slice(0, 4).map(it => it.name);
    footer(g, W, H, names.length ? names.join(' · ') : T().caption, '');
    return out;
  }

  // ── Visor ──
  function open() {
    $('idView').hidden = false; document.body.classList.add('idview');
    const box = $('idLevels'); box.replaceChildren();
    T().levels.forEach((l, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (i === level ? ' on' : ''); b.textContent = l;
      b.onclick = () => { level = i; box.querySelectorAll('.chip').forEach((x, j) => x.classList.toggle('on', j === i)); paint(); track('foto-identificar', { accion: 'nivel', nivel: i }); };
      box.append(b);
    });
    $('idSave').textContent = T().save; $('idShare').textContent = T().share; $('idRetake').textContent = T().retake;
    $('idHint').textContent = T().zoomHint; $('idTip').hidden = true;
    applyZoom();
  }
  function close() { $('idView').hidden = true; document.body.classList.remove('idview'); shot = null; blob = null; }
  function paint() {
    if (!shot) return;
    const c = $('idCanvas'), out = shot.items.length || shot.fit !== undefined ? render(level, zoom.s >= 1.8 ? Math.min(zoom.s, 4) : 1) : shot.img;
    c.width = out.width; c.height = out.height; c.getContext('2d').drawImage(out, 0, 0);
    blob = null;
  }
  async function getBlob() {
    if (blob) return blob;
    const c = render(level, 1);
    blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.92));
    return blob;
  }
  const fileName = () => `darwincaos-que-estoy-viendo-${shot.date.toISOString().slice(0, 16).replace(/[:T]/g, '-')}.jpg`;
  async function save() {
    const b = await getBlob(), url = URL.createObjectURL(b), a = document.createElement('a');
    a.href = url; a.download = fileName(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    track('foto-identificar', { accion: 'guardar' }); toast(T().saved);
  }
  async function share() {
    const b = await getBlob(), file = new File([b], fileName(), { type: 'image/jpeg' });
    track('foto-identificar', { accion: 'compartir' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Planetarium by DarwinCaos', text: shareText() });
      else save();
    } catch { /* cancelado */ }
  }

  // Zoom con dos dedos / rueda, arrastre con uno y toque para la ficha
  const stage = () => $('idStage');
  function applyZoom() {
    const c = $('idCanvas');
    c.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.s})`;
  }
  const P = new Map(); let gest = null, lastZoomPaint = 1;
  function onDown(e) { if (e.target.closest('#idTip, .idTop')) return; stage().setPointerCapture?.(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const ps = [...P.values()];
    gest = ps.length === 1 ? { kind: 'pan', x: e.clientX, y: e.clientY, zx: zoom.x, zy: zoom.y, moved: false }
      : { kind: 'pinch', d: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), s: zoom.s, zx: zoom.x, zy: zoom.y, mx: (ps[0].x + ps[1].x) / 2, my: (ps[0].y + ps[1].y) / 2, moved: true }; }
  function onMove(e) {
    if (!P.has(e.pointerId) || !gest) return;
    P.set(e.pointerId, { x: e.clientX, y: e.clientY }); const ps = [...P.values()];
    if (gest.kind === 'pan' && ps.length === 1) {
      const dx = e.clientX - gest.x, dy = e.clientY - gest.y;
      if (Math.hypot(dx, dy) > 8) gest.moved = true;
      if (zoom.s > 1) { zoom.x = gest.zx + dx; zoom.y = gest.zy + dy; clamp(); applyZoom(); }
    } else if (gest.kind === 'pinch' && ps.length >= 2) {
      const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y), s = THREE.MathUtils.clamp(gest.s * d / gest.d, 1, 6);
      const r = stage().getBoundingClientRect(), ox = gest.mx - r.left - r.width / 2, oy = gest.my - r.top - r.height / 2;
      zoom.x = ox - (ox - gest.zx) * s / gest.s; zoom.y = oy - (oy - gest.zy) * s / gest.s; zoom.s = s; clamp(); applyZoom();
    }
  }
  function onUp(e) {
    P.delete(e.pointerId);
    if (gest?.kind === 'pan' && !gest.moved) tap(e.clientX, e.clientY);
    if (!P.size) { gest = null; const zs = zoom.s >= 1.8 ? Math.min(zoom.s, 4) : 1; if (Math.abs(zs - lastZoomPaint) > 0.3) { lastZoomPaint = zs; paint(); } }
    else if (P.size === 1) { const p = [...P.values()][0]; gest = { kind: 'pan', x: p.x, y: p.y, zx: zoom.x, zy: zoom.y, moved: true }; }
  }
  function clamp() {
    const r = stage().getBoundingClientRect(), c = $('idCanvas'), bw = c.offsetWidth * zoom.s, bh = c.offsetHeight * zoom.s;
    const mx = Math.max(0, (bw - r.width) / 2), my = Math.max(0, (bh - r.height) / 2);
    zoom.x = THREE.MathUtils.clamp(zoom.x, -mx, mx); zoom.y = THREE.MathUtils.clamp(zoom.y, -my, my);
    if (zoom.s <= 1.001) { zoom.x = 0; zoom.y = 0; }
  }
  function tap(x, y) {
    if (!shot) return;
    const r = $('idCanvas').getBoundingClientRect(), X = (x - r.left) / r.width * shot.W, Y = (y - r.top) / r.height * shot.H;
    const k = shot.W / r.width; // píxeles de foto por píxel de pantalla
    let best = null, bd = 40 * k;
    for (const it of shot.items) { if (!inFrame(it) || !it.entry) continue; const d = Math.hypot(it.p[0] - X, it.p[1] - Y) - (it.kind === 'star' ? 0 : 10 * k); if (d < bd) { bd = d; best = it; } }
    if (!best) for (const c of shot.cons) { if (c.p && c.entry && Math.hypot(c.p[0] - X, c.p[1] - Y) < 70 * k) { best = c; break; } }
    const tip = $('idTip');
    if (!best) { tip.hidden = true; return; }
    tip.replaceChildren();
    const b = document.createElement('b'); b.textContent = best.name;
    const s = document.createElement('span'); s.textContent = best.sub || '';
    const go = document.createElement('button'); go.type = 'button'; go.textContent = T().card;
    go.onclick = () => { const e = best.entry; close(); openEntry(e); };
    tip.append(b, s, go); tip.hidden = false;
  }
  function wire() {
    const st = stage();
    st.addEventListener('pointerdown', onDown); st.addEventListener('pointermove', onMove);
    st.addEventListener('pointerup', onUp); st.addEventListener('pointercancel', onUp);
    st.addEventListener('wheel', e => { e.preventDefault(); zoom.s = THREE.MathUtils.clamp(zoom.s * Math.exp(-e.deltaY * 0.002), 1, 6); clamp(); applyZoom(); clearTimeout(wire.t); wire.t = setTimeout(() => onUp({ pointerId: -1 }), 200); }, { passive: false });
    $('idClose').onclick = close; $('idRetake').onclick = close; $('idSave').onclick = save; $('idShare').onclick = share;
  }
  wire();
  // ── 🎯 Cuadrar con el cielo ──
  // Foto interna (no se enseña), se buscan las estrellas y se calcula el giro que hay que dar a la cámara virtual
  // para que lo dibujado caiga encima de lo real. Devuelve { q (giro en el sistema del mundo), deg, names } o { fail }.
  const MAXDEG = 35;
  // Comprobación final (con la cámara ya corregida): los puntos más brillantes de la foto tienen que caer sobre
  // astros conocidos y los astros brillantes esperados tienen que verse. Evita «cuadrar» con estrellas equivocadas.
  function verify(pts, fit) {
    const { W, H } = shot, r2 = (0.02 * Math.hypot(W, H)) ** 2;
    const known = shot.items.filter(it => it.kind !== 'dso' && it.kind !== 'sun' && (it.kind !== 'star' || it.mag < 3.8));
    const near = (x, y, list) => list.some(it => (it.p[0] - x) ** 2 + (it.p[1] - y) ** 2 < r2);
    // Solo cuentan los puntos claramente brillantes (un píxel suelto o un avión lejano no deben tumbar el ajuste)
    const top = pts.filter(p => p.d >= 0.35 * pts[0].d).slice(0, 6), okPts = top.filter(p => near(p.x, p.y, known)).length;
    if (okPts < Math.max(Math.min(2, top.length), Math.ceil(top.length * 0.6))) return false;
    // Los astros brillantes que deberían verse tienen que verse. En la ciudad solo se ven los más brillantes:
    // se exigen los que son al menos tan brillantes como el más débil que sí se ha reconocido
    const lim = Math.max(...(fit.used || []).map(it => it.mag), -5) + 0.3;
    const brightExp = shot.items.filter(it => inFrame(it) && ((it.kind === 'planet' && !it.faint) || (it.kind === 'star' && it.mag < 2)) && it.mag <= lim && pixelAlt(it.p[0], it.p[1]) > 5);
    const seen = brightExp.filter(it => pts.some(p => (it.p[0] - p.x) ** 2 + (it.p[1] - p.y) ** 2 < r2)).length;
    return brightExp.length < 2 || seen >= Math.ceil(brightExp.length * 0.5);
  }
  // Giro (sistema del mundo) que lleva la cámara congelada a donde de verdad apuntaba, según el ajuste de la foto
  function rotFromFit(fit) {
    const { W, H, cam } = shot, cx = W / 2, cy = H / 2, cs = Math.cos(fit.rot), sn = Math.sin(fit.rot);
    // Lo que se ve en el píxel P de la foto es lo que la cámara de los sensores ponía en tf⁻¹(P)
    const inv = (X, Y) => { const x = X - cx - fit.tx, y = Y - cy - fit.ty; return [cx + (cs * x + sn * y) / fit.s, cy + (-sn * x + cs * y) / fit.s]; };
    const dir = ([x, y]) => new THREE.Vector3(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(cam).sub(cam.position).normalize();
    const fwd = dir(inv(cx, cy)), rt = dir(inv(cx + 0.25 * W, cy));
    const xA = rt.sub(fwd.clone().multiplyScalar(fwd.dot(rt))).normalize(), zA = fwd.clone().negate(), yA = new THREE.Vector3().crossVectors(zA, xA);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)).multiply(cam.quaternion.clone().invert());
  }
  function align(src = video) {
    if (!src || !(src.videoWidth || src.width)) return { fail: 'video' };
    const keep = shot; shot = grab(src);
    try {
      project();
      const bright = shot.items.filter(it => (it.kind === 'planet' && !it.faint) || (it.kind === 'star' && it.mag < 3.6)).length;
      if (bright < 2) return { fail: 'few' };
      const pts = detect(), { W, H, cam } = shot, cam0 = cam.quaternion.clone();
      let fit = match(pts, 0.26), last = null;
      // Para el aviso: cuántos puntos se han visto y qué astros brillantes hay en pantalla
      const info = { pts: pts.length, top: shot.items.filter(it => inFrame(it) && it.name && ((it.kind === 'planet' && !it.faint) || (it.kind === 'star' && it.mag < 1))).sort((a, b) => a.mag - b.mag).slice(0, 2).map(it => it.name) };
      if (!fit) return { fail: 'nomatch', info: { ...info, paso: pts.length < 2 ? 'puntos' : 'casar' } };
      // Hasta 3 pasadas sobre la misma foto: tras cada corrección lo esperado cae más cerca y el ajuste afina
      for (let it = 0; it < 3 && fit; it++) {
        last = fit;
        cam.quaternion.premultiply(rotFromFit(fit)); cam.updateMatrixWorld(true);
        project();
        if (Math.abs(fit.tx) + Math.abs(fit.ty) < 0.002 * W && Math.abs(fit.rot) < 0.002) break;
        fit = match(pts, 0.06);
      }
      fit = last;
      if (!verify(pts, fit)) return { fail: 'nomatch', info: { ...info, paso: 'comprobar' } };
      const q = cam.quaternion.clone().multiply(cam0.invert());
      const deg = 2 * Math.acos(Math.min(1, Math.abs(q.w))) * 180 / Math.PI;
      if (deg > MAXDEG) return { fail: 'nomatch' };
      const used = (fit.used || []).sort((a, b) => a.mag - b.mag);
      return { q, deg, n: fit.n, names: used.filter(it => it.name).slice(0, 3).map(it => it.name), marks: used.map(it => it.w.clone()) };
    } finally { shot = keep; }
  }

  // Para probar sin salir a la calle: una imagen cualquiera con la orientación actual del cielo
  function fromImage(image) {
    const cw = innerWidth, ch = innerHeight, sc = outScale(cw, ch), W = Math.round(cw * sc), H = Math.round(ch * sc);
    const img = document.createElement('canvas'); img.width = W; img.height = H;
    const k = Math.max(W / image.width, H / image.height);
    img.getContext('2d').drawImage(image, (W - image.width * k) / 2, (H - image.height * k) / 2, image.width * k, image.height * k);
    const cam = camera.clone(); cam.clearViewOffset(); cam.aspect = cw / ch; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    shot = { img, W, H, cam, data: collect(), items: [], cons: [], fit: null, date: new Date() };
    level = 1; zoom = { s: 1, x: 0, y: 0 }; open(); analyse(); paint();
    return shot;
  }
  return { capture, close, fromImage, align, get shot() { return shot; } };
}
