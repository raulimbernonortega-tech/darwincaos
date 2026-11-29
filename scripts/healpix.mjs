// Copia del cálculo HEALPix de app.js (fotos de estrellas desde teselas HiPS del DSS2) para el robot.
// HEALPix (esquema NESTED): posición del cielo → tesela HiPS y píxel dentro de ella
export function spread(v) { let r = 0; for (let b = 0; b < 16; b++) r += ((v >> b) & 1) * 2 ** (2 * b); return r; }
function ang2xyf(nside, raDeg, decDeg) {
  const z = Math.sin(decDeg * Math.PI / 180), za = Math.abs(z);
  let tt = ((raDeg % 360) + 360) % 360 / 90;
  let face, ix, iy;
  if (za <= 2 / 3) {
    const t1 = nside * (0.5 + tt), t2 = nside * z * 0.75;
    const jp = Math.floor(t1 - t2), jm = Math.floor(t1 + t2);
    const ifp = Math.floor(jp / nside), ifm = Math.floor(jm / nside);
    face = ifp === ifm ? (ifp | 4) : ifp < ifm ? ifp : ifm + 8;
    ix = jm & (nside - 1); iy = nside - (jp & (nside - 1)) - 1;
  } else {
    const ntt = Math.min(3, Math.floor(tt)), tp = tt - ntt, tmp = nside * Math.sqrt(3 * (1 - za));
    const jp = Math.min(nside - 1, Math.floor(tp * tmp)), jm = Math.min(nside - 1, Math.floor((1 - tp) * tmp));
    if (z >= 0) { face = ntt; ix = nside - jm - 1; iy = nside - jp - 1; } else { face = ntt + 8; ix = jp; iy = jm; }
  }
  return { face, ix, iy };
}
// Tesela de orden «order» (512 px) que contiene el punto, y su posición (0..1) dentro de la tesela
export function hipsTile(order, raDeg, decDeg) {
  const nside = 2 ** (order + 9), { face, ix, iy } = ang2xyf(nside, raDeg, decDeg);
  const tx = Math.floor(ix / 512), ty = Math.floor(iy / 512), ntile = 2 ** order;
  const npix = face * ntile * ntile + spread(tx) + 2 * spread(ty);
  return { npix, px: ix % 512, py: iy % 512, face, tx, ty, ntile };
}
// Fotos reales de la zona de la estrella: teselas del Digitized Sky Survey en color (HiPS del CDS), recortadas
// y centradas en la estrella en el propio móvil. Son archivos fijos, más fiables que un servicio de recortes.
export const TILE_DEG = o => 58.63 / 2 ** o; // lado aproximado de una tesela de orden o
const tileUrl = (o, n) => `https://alasky.cds.unistra.fr/DSS/DSSColor/Norder${o}/Dir${Math.floor(n / 10000) * 10000}/Npix${n}.jpg`;
// Recorte centrado en la estrella: se elige el orden con más detalle que abarque el campo con 1-4 teselas,
// y se calculan las teselas vecinas (de la misma cara HEALPix) que hacen falta para rellenarlo.
export function starCrop(raDeg, dec, fov) {
  let o = 7;
  while (o > 3 && fov / TILE_DEG(o) > 1.1) o--;
  const t = hipsTile(o, raDeg, dec), L = Math.min(fov / TILE_DEG(o), 1.1) * 512;
  const gc = t.ty * 512 + t.py + 0.5, gr = t.tx * 512 + t.px + 0.5; // en la imagen, columnas = iy y filas = ix
  const c0 = gc - L / 2, r0 = gr - L / 2, tiles = [];
  for (let TY = Math.floor(c0 / 512); TY <= Math.floor((c0 + L) / 512); TY++)
    for (let TX = Math.floor(r0 / 512); TX <= Math.floor((r0 + L) / 512); TX++) {
      if (TX < 0 || TY < 0 || TX >= t.ntile || TY >= t.ntile) continue; // fuera de esta cara: queda en negro
      tiles.push({ url: tileUrl(o, t.face * t.ntile * t.ntile + spread(TX) + 2 * spread(TY)), x: TY * 512 - c0, y: TX * 512 - r0, main: TX === t.tx && TY === t.ty });
    }
  return { L, tiles };
}
