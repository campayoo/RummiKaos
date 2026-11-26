// nucleo.js — El "horno" del escultor: campo de distancias, malla (surface nets), relieve de plastilina,
// sombreado de oclusión horneado y pesos del esqueleto. Es JavaScript puro (sin three.js) para poder
// ejecutarlo en un Web Worker sin congelar el juego.
//
// Primitiva: { f:'esfera'|'elipsoide'|'cono', ...medidas, k (suavidad de la unión), resta (bool),
//              hueso (índice), r,g,b (color 0..1), tipo (0 piel, 1 pelo, 2 tela, 3 brillo, 4 piedra), cota: {x,y,z,r} }

function dEsfera(x, y, z, p) { return Math.hypot(x - p.x, y - p.y, z - p.z) - p.r; }
function dElipsoide(px, py, pz, p) {
  const x = px - p.x, y = py - p.y, z = pz - p.z;
  const k0 = Math.hypot(x / p.rx, y / p.ry, z / p.rz);
  const k1 = Math.hypot(x / (p.rx * p.rx), y / (p.ry * p.ry), z / (p.rz * p.rz));
  return k1 < 1e-9 ? -Math.min(p.rx, p.ry, p.rz) : (k0 * (k0 - 1)) / k1;
}
// Cono redondeado (cápsula con dos radios), de Inigo Quilez
function dCono(px, py, pz, p) {
  const bax = p.bx - p.ax, bay = p.by - p.ay, baz = p.bz - p.az;
  const pax = px - p.ax, pay = py - p.ay, paz = pz - p.az;
  const l2 = bax * bax + bay * bay + baz * baz;
  const rr = p.r1 - p.r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  const y = pax * bax + pay * bay + paz * baz;
  const z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y;
  const x2 = xx * xx + xy * xy + xz * xz;
  const y2 = y * y * l2;
  const z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - p.r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - p.r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - p.r1;
}
export function distancia(p, x, y, z) { return p.f === 'esfera' ? dEsfera(x, y, z, p) : p.f === 'elipsoide' ? dElipsoide(x, y, z, p) : dCono(x, y, z, p); }
export function cota(p, x, y, z) { return Math.hypot(x - p.cota.x, y - p.cota.y, z - p.cota.z) - p.cota.r; }

function smin(a, b, k) {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
function smax(a, b, k) { return -smin(-a, -b, k); }

// ---------------- Ruido (para huellas, arrugas y mechones) ----------------
function hash(i, j, k) {
  let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
export function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const fx = x - i, fy = y - j, fz = z - k;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hash(i, j, k), hash(i + 1, j, k), u), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}
// Relieve de la superficie según el material (en metros)
export function relieve(tipo, x, y, z) {
  switch (tipo) {
    case 0: return ruido(x * 22, y * 22, z * 22) * 0.0016 + ruido(x * 75, y * 75, z * 75) * 0.0005; // piel: huellas de dedo
    case 1: return ruido(x * 70, y * 9, z * 70) * 0.0032 + ruido(x * 160, y * 20, z * 160) * 0.001; // pelo: mechones
    case 2: return ruido(x * 7, y * 34, z * 7) * 0.003 + ruido(x * 30, y * 30, z * 30) * 0.0008; // tela: arrugas
    case 3: return ruido(x * 28, y * 28, z * 28) * 0.0005;
    case 4: return ruido(x * 9, y * 9, z * 9) * 0.012 + ruido(x * 30, y * 30, z * 30) * 0.004; // piedra
    default: return 0;
  }
}

// Campo de la escultura. Devuelve la distancia y deja en `sal.i` la pieza más cercana.
const sal = { i: 0 };
export function campo(lista, x, y, z, conRelieve = true) {
  let d = 1e9, mejor = 1e9, im = 0;
  for (let i = 0; i < lista.length; i++) {
    const p = lista[i];
    const di = distancia(p, x, y, z);
    if (p.resta) { if (!globalThis.__SIN_RESTA) d = smax(d, -di, p.k); }
    else { d = smin(d, di, p.k); if (di < mejor) { mejor = di; im = i; } }
  }
  sal.i = im;
  if (conRelieve && !globalThis.__SIN_RELIEVE && d < 0.03 && d > -0.03) d += relieve(lista[im].tipo, x, y, z);
  return d;
}

/**
 * Hornea la malla. Devuelve arrays tipados listos para un BufferGeometry (y transferibles desde un worker).
 */
export function hornear(P, nHuesos, h = 0.011) {
  let mnx = 1e9, mny = 1e9, mnz = 1e9, mxx = -1e9, mxy = -1e9, mxz = -1e9;
  for (const p of P) {
    if (p.resta) continue;
    const m = p.cota.r + p.k + 3 * h;
    mnx = Math.min(mnx, p.cota.x - m); mny = Math.min(mny, p.cota.y - m); mnz = Math.min(mnz, p.cota.z - m);
    mxx = Math.max(mxx, p.cota.x + m); mxy = Math.max(mxy, p.cota.y + m); mxz = Math.max(mxz, p.cota.z + m);
  }
  const nx = Math.ceil((mxx - mnx) / h) + 1, ny = Math.ceil((mxy - mny) / h) + 1, nz = Math.ceil((mxz - mnz) / h) + 1;
  const F = new Float32Array(nx * ny * nz).fill(1);
  const idx = (i, j, k) => i + nx * (j + ny * k);
  const B = 8, radioBloque = B * h * 0.87 + h;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const cx = mnx + (bi + B / 2) * h, cy = mny + (bj + B / 2) * h, cz = mnz + (bk + B / 2) * h;
    const cerca = P.filter((p) => cota(p, cx, cy, cz) < radioBloque + p.k + 0.03);
    if (!cerca.some((p) => !p.resta)) continue;
    for (let k = bk; k < Math.min(bk + B + 1, nz); k++) for (let j = bj; j < Math.min(bj + B + 1, ny); j++) for (let i = bi; i < Math.min(bi + B + 1, nx); i++) {
      F[idx(i, j, k)] = campo(cerca, mnx + i * h, mny + j * h, mnz + k * h);
    }
  }
  // surface nets
  const celda = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const ic = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const E = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const A = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let dentro = 0;
    for (let e = 0; e < 8; e++) { v[e] = F[idx(i + E[e][0], j + E[e][1], k + E[e][2])]; if (v[e] < 0) dentro++; }
    if (dentro === 0 || dentro === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of A) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += E[a][0] + (E[b][0] - E[a][0]) * t; sy += E[a][1] + (E[b][1] - E[a][1]) * t; sz += E[a][2] + (E[b][2] - E[a][2]) * t; n++;
    }
    celda[ic(i, j, k)] = pos.length / 3;
    pos.push(mnx + (i + sx / n) * h, mny + (j + sy / n) * h, mnz + (k + sz / n) * h);
  }
  const caras = [];
  // un quad por arista que cruza la superficie; se orienta para que mire hacia fuera (eje `eje`, signo `sg`)
  const quad = (a, b, c, d, eje, sg) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
    const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az;
    const vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
    const n = eje === 0 ? uy * vz - uz * vy : eje === 1 ? uz * vx - ux * vz : ux * vy - uy * vx;
    if (n * sg >= 0) caras.push(a, b, c, a, c, d); else caras.push(a, c, b, a, d, c);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d0 = F[idx(i, j, k)] < 0;
    const sg = d0 ? 1 : -1; // si dentro está en el lado bajo, la normal apunta hacia el lado alto
    if (d0 !== (F[idx(i + 1, j, k)] < 0)) quad(celda[ic(i, j - 1, k - 1)], celda[ic(i, j, k - 1)], celda[ic(i, j, k)], celda[ic(i, j - 1, k)], 0, sg);
    if (d0 !== (F[idx(i, j + 1, k)] < 0)) quad(celda[ic(i - 1, j, k - 1)], celda[ic(i - 1, j, k)], celda[ic(i, j, k)], celda[ic(i, j, k - 1)], 1, sg);
    if (d0 !== (F[idx(i, j, k + 1)] < 0)) quad(celda[ic(i - 1, j - 1, k)], celda[ic(i, j - 1, k)], celda[ic(i, j, k)], celda[ic(i - 1, j, k)], 2, sg);
  }
  // por vértice: normal, color con oclusión horneada, material y pesos
  const nv = pos.length / 3;
  const posA = new Float32Array(pos);
  const nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), tipo = new Float32Array(nv);
  const sIdx = new Uint16Array(nv * 4), sPeso = new Float32Array(nv * 4);
  const e = h * 0.5;
  const pesoH = new Float32Array(nHuesos);
  for (let q = 0; q < nv; q++) {
    const x = posA[q * 3], y = posA[q * 3 + 1], z = posA[q * 3 + 2];
    let lista = P.filter((p) => cota(p, x, y, z) < p.k + 0.14);
    if (!lista.length) lista = P;
    const gx = campo(lista, x + e, y, z) - campo(lista, x - e, y, z);
    const gy = campo(lista, x, y + e, z) - campo(lista, x, y - e, z);
    const gz = campo(lista, x, y, z + e) - campo(lista, x, y, z - e);
    const gl = Math.hypot(gx, gy, gz) || 1;
    const nxv = gx / gl, nyv = gy / gl, nzv = gz / gl;
    nor[q * 3] = nxv; nor[q * 3 + 1] = nyv; nor[q * 3 + 2] = nzv;
    // oclusión ambiental: cuánto "aprieta" la plastilina alrededor (huecos más oscuros)
    let occ = 0;
    for (let s = 1; s <= 5; s++) {
      const dd = s * 0.014;
      occ += (dd - campo(lista, x + nxv * dd, y + nyv * dd, z + nzv * dd, false)) / (1 << s);
    }
    const ao = Math.min(1, Math.max(0.3, 1 - occ * 9));
    // color y pesos
    let dmin = 1e9;
    const ds = lista.map((p) => { const d = p.resta ? 1e9 : distancia(p, x, y, z); if (d < dmin) dmin = d; return d; });
    let r = 0, g = 0, b = 0, wt = 0, mejor = 0, dm = 1e9;
    pesoH.fill(0);
    for (let i = 0; i < lista.length; i++) {
      const p = lista[i];
      if (p.resta) continue;
      const w = Math.exp(-(ds[i] - dmin) / 0.004);
      r += p.cr * w; g += p.cg * w; b += p.cb * w; wt += w;
      if (ds[i] < dm) { dm = ds[i]; mejor = i; }
      pesoH[p.hueso] += Math.exp(-(ds[i] - dmin) / 0.018);
    }
    const sombra = 0.25 + 0.75 * ao;
    col[q * 3] = (r / wt) * sombra; col[q * 3 + 1] = (g / wt) * sombra; col[q * 3 + 2] = (b / wt) * sombra;
    tipo[q] = lista[mejor].tipo;
    const orden = Array.from(pesoH.keys()).sort((a, c) => pesoH[c] - pesoH[a]).slice(0, 4);
    const suma = orden.reduce((s, i) => s + pesoH[i], 0) || 1;
    orden.forEach((bi, n) => { sIdx[q * 4 + n] = bi; sPeso[q * 4 + n] = pesoH[bi] / suma; });
  }
  const indice = nv > 65535 ? new Uint32Array(caras) : new Uint16Array(caras);
  return { pos: posA, nor, col, tipo, sIdx, sPeso, indice };
}
