// motor.mjs — Motor de escultura digital por campos de distancia (SDF).
//
// Una ESCULTURA es un conjunto de PIEZAS (piel, ropa, pelo, ojos, metal…). Cada pieza es una superficie
// cerrada que se esculpe sumando volúmenes que se FUNDEN (unión suave), restando (cuencas, pliegues,
// bocas) y PINTANDO color. Después se le aplica relieve (poros, tejido, vetas de pelo y madera, piedra),
// se convierte en malla (surface nets) y se hornean la oclusión ambiental y la variación de color.
// Cada pieza acaba como una malla con su propio material PBR en el .glb.

import { punto, norma, resta as rst, largo, perlin, fbm, color as col } from './mates.mjs';

// ---------------------------------------------------------------- Calidad (por defecto, la de siempre)
// ESC_LIMPIO=1 → acabado limpio: casi sin ruido de relieve ni manchas, sombras horneadas suaves y más suavizado.
const LIMPIO = process.env.ESC_LIMPIO === '1';
export const CALIDAD = LIMPIO
  ? { relieve: 0.18, manchas: 0.15, aoBase: 0.62, suavizados: 3, fuerzaSuavizado: 0.45 }
  : { relieve: 1, manchas: 1, aoBase: 0.32, suavizados: 1, fuerzaSuavizado: 0.35 };

// ---------------------------------------------------------------- Hueso al que pertenece cada volumen (para el esqueleto)
let HUESO = null;
/** Marca a qué hueso pertenecen los volúmenes que se esculpan a partir de ahora. Devuelve el anterior. */
export function hueso(n) { const a = HUESO; HUESO = n; return a; }

// ---------------------------------------------------------------- Materiales (PBR de glTF)
export const MATERIALES = {
  piel:   { rugosidad: 0.55, metal: 0 },
  tela:   { rugosidad: 0.92, metal: 0 },
  cuero:  { rugosidad: 0.62, metal: 0 },
  pelo:   { rugosidad: 0.7,  metal: 0 },
  metal:  { rugosidad: 0.32, metal: 0.95 },
  oro:    { rugosidad: 0.28, metal: 1 },
  ojo:    { rugosidad: 0.06, metal: 0 },
  madera: { rugosidad: 0.78, metal: 0 },
  piedra: { rugosidad: 0.95, metal: 0 },
  hueso:  { rugosidad: 0.6,  metal: 0 },
  cristal:{ rugosidad: 0.08, metal: 0, emisivo: [0.25, 0.6, 1.0], fuerzaEmisiva: 2.2 },
  fuego:  { rugosidad: 0.5,  metal: 0, emisivo: [1.0, 0.45, 0.08], fuerzaEmisiva: 3.0 },
  papel:  { rugosidad: 0.85, metal: 0 },
  vidrio: { rugosidad: 0.05, metal: 0, alfa: 0.55 }
};

// ---------------------------------------------------------------- Relieves de superficie
// Cada textura devuelve un desplazamiento (en unidades del modelo, ~1 = un personaje humano de pie).
const RELIEVES = {
  liso: () => 0,
  piel: (x, y, z) => perlin(x * 70, y * 70, z * 70) * 0.00045 + perlin(x * 210, y * 210, z * 210) * 0.00018,
  arrugada: (x, y, z) => fbm(x * 45, y * 45, z * 45, 3) * 0.0014 + perlin(x * 220, y * 220, z * 220) * 0.0002,
  tela: (x, y, z) => fbm(x * 18, y * 30, z * 18, 2) * 0.0016 + (Math.sin(x * 900) * Math.sin(y * 900)) * 0.00012,
  cuero: (x, y, z) => -Math.abs(perlin(x * 55, y * 55, z * 55)) * 0.0011 + perlin(x * 160, y * 160, z * 160) * 0.00025,
  metal: (x, y, z) => perlin(x * 25, y * 25, z * 25) * 0.00025,
  piedra: (x, y, z) => fbm(x * 9, y * 9, z * 9, 4) * 0.011 - Math.abs(perlin(x * 26, y * 26, z * 26)) * 0.006,
  hueso: (x, y, z) => fbm(x * 30, y * 30, z * 30, 2) * 0.0009,
  // con veta (pelo, barba, madera): ver `vetear`
  pelo: (x, y, z) => perlin(x * 6, y * 6, z * 6) * 0.0006,
  madera: (x, y, z) => perlin(x * 8, y * 8, z * 8) * 0.0008,
  pluma: () => 0
};
// Relieve a lo largo de una dirección (mechones, fibras): ruido estirado en `d`
function vetear(tex, d, x, y, z) {
  const s = x * d[0] + y * d[1] + z * d[2];
  const a = 0.92; // cuánto se estira a lo largo de la veta
  const px = x - d[0] * s * a, py = y - d[1] * s * a, pz = z - d[2] * s * a;
  if (tex === 'pelo') return perlin(px * 140, py * 140, pz * 140) * 0.0028 + perlin(px * 330, py * 330, pz * 330) * 0.0009 + perlin(x * 9, y * 9, z * 9) * 0.0015;
  if (tex === 'madera') return perlin(px * 120, py * 120, pz * 120) * 0.0012 + Math.abs(perlin(px * 30, py * 30, pz * 30)) * -0.0016;
  if (tex === 'pluma') return Math.sin((px * 37 + py * 41 + pz * 43) * 30) * 0.0006;
  return 0;
}
// Variación de color (manchas, fibras) por textura
const MANCHAS = { piel: 0.1, arrugada: 0.14, tela: 0.12, cuero: 0.2, pelo: 0.22, madera: 0.28, piedra: 0.3, hueso: 0.14, metal: 0.12, liso: 0.03, pluma: 0.15 };

// ---------------------------------------------------------------- Distancias
function dElipsoide(x, y, z, a, b, c) {
  const k0 = Math.hypot(x / a, y / b, z / c);
  const k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-12 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
function dConoRedondo(px, py, pz, p) { // de Inigo Quilez
  const bax = p.bx - p.ax, bay = p.by - p.ay, baz = p.bz - p.az;
  const pax = px - p.ax, pay = py - p.ay, paz = pz - p.az;
  const l2 = bax * bax + bay * bay + baz * baz, rr = p.r1 - p.r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y;
  const x2 = xx * xx + xy * xy + xz * xz, y2 = y * y * l2, z2 = z * z * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - p.r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - p.r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - p.r1;
}
function caja2(qx, qy, bx, by, r) {
  const dx = Math.abs(qx) - bx + r, dy = Math.abs(qy) - by + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function distancia(p, x, y, z) {
  if (p.f === 'cono') return dConoRedondo(x, y, z, p);
  // a coordenadas locales
  const dx = x - p.cx, dy = y - p.cy, dz = z - p.cz;
  let qx = dx, qy = dy, qz = dz;
  if (p.B) {
    const B = p.B;
    qx = dx * B[0][0] + dy * B[0][1] + dz * B[0][2];
    qy = dx * B[1][0] + dy * B[1][1] + dz * B[1][2];
    qz = dx * B[2][0] + dy * B[2][1] + dz * B[2][2];
  }
  switch (p.f) {
    case 'esfera': return Math.hypot(qx, qy, qz) - p.r;
    case 'elipsoide': return dElipsoide(qx, qy, qz, p.rx, p.ry, p.rz);
    case 'caja': {
      const r = p.redondeo, ax = Math.abs(qx) - p.bx + r, ay = Math.abs(qy) - p.by + r, az = Math.abs(qz) - p.bz + r;
      return Math.hypot(Math.max(ax, 0), Math.max(ay, 0), Math.max(az, 0)) + Math.min(Math.max(ax, ay, az), 0) - r;
    }
    case 'toro': return Math.hypot(Math.hypot(qx, qz) - p.R, qy) - p.r;
    case 'cilindro': {
      const r = p.redondeo, a = Math.hypot(qx, qz) - p.r + r, b = Math.abs(qy) - p.h + r;
      return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r;
    }
    case 'banda': { // anillo elíptico de sección rectangular redondeada (cinturones, aros, cuellos)
      const e = (Math.hypot(qx / p.a, qz / p.b) - 1) * Math.min(p.a, p.b);
      return caja2(e, qy, p.grosor, p.h, p.redondeo);
    }
    case 'casquete': { // esfera cortada por un plano: se queda la parte con dot(q,n) >= o (párpados, capuchas)
      const d1 = Math.hypot(qx, qy, qz) - p.r;
      const d2 = p.o - (qx * p.nx + qy * p.ny + qz * p.nz);
      return Math.max(d1, d2);
    }
    case 'cascara': { // capa de elipsoide hueca (ala de sombrero, capa, hombreras)
      return Math.abs(dElipsoide(qx, qy, qz, p.rx, p.ry, p.rz)) - p.grosor;
    }
    case 'lamina': { // elipse plana extruida (orejas, hojas, plumas, cuchillas): semiejes bx, by y medio grosor bz
      const k0 = Math.hypot(qx / p.bx, qy / p.by), k1 = Math.hypot(qx / (p.bx * p.bx), qy / (p.by * p.by));
      const e = k1 < 1e-12 ? -Math.min(p.bx, p.by) : (k0 * (k0 - 1)) / k1;
      const r = Math.min(p.bz * 0.9, p.by * 0.5);
      const wx = e + r, wy = Math.abs(qz) - p.bz + r;
      return Math.min(Math.max(wx, wy), 0) + Math.hypot(Math.max(wx, 0), Math.max(wy, 0)) - r;
    }
  }
  return 1e9;
}

const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

// ---------------------------------------------------------------- Pieza
let contador = 0;
export class Pieza {
  constructor(nombre, material = 'piel', o = {}) {
    this.nombre = nombre;
    this.material = typeof material === 'string' ? { ...MATERIALES[material], nombre: material } : material;
    this.h = o.resolucion || 0.004;
    this.prims = [];
    this.def = { color: '#cccccc', tex: o.tex || (MATERIALES[material] ? (material === 'ojo' || material === 'cristal' || material === 'vidrio' || material === 'fuego' ? 'liso' : material === 'oro' ? 'metal' : material) : 'liso'), k: 0.01 };
    if (!RELIEVES[this.def.tex]) this.def.tex = 'liso';
  }
  /** Valores por defecto para las siguientes primitivas (color, textura, suavidad). */
  pincel(o) { Object.assign(this.def, o); return this; }

  _add(p, o, centro, radio) {
    const opc = { ...this.def, ...o };
    p.op = opc.op || (opc.resta ? 'resta' : opc.pinta ? 'pinta' : opc.corta ? 'corta' : 'suma');
    p.k = opc.k;
    p.rgb = col(opc.color);
    p.conColor = opc.op === 'resta' || opc.resta ? !!o.color : true;
    p.tex = opc.tex;
    p.relieve = opc.relieve ?? 1;
    p.veta = opc.veta ? norma(opc.veta) : null;
    p.suave = opc.suave ?? 0.004; // borde de la pintura
    p.cxb = centro[0]; p.cyb = centro[1]; p.czb = centro[2]; p.rb = radio;
    p.id = contador++;
    p.hueso = HUESO;
    this.prims.push(p);
    return this;
  }
  _B(o) { // base de orientación (filas = ejes locales en el mundo)
    if (!o || !o.base) return null;
    return o.base;
  }
  esfera(c, r, o = {}) { return this._add({ f: 'esfera', cx: c[0], cy: c[1], cz: c[2], r, B: null }, o, c, r); }
  elipsoide(c, radios, o = {}) {
    const [rx, ry, rz] = radios;
    return this._add({ f: 'elipsoide', cx: c[0], cy: c[1], cz: c[2], rx, ry, rz, B: this._B(o) }, o, c, Math.max(rx, ry, rz));
  }
  /** Cono redondeado (cápsula de dos radios) entre a y b. */
  cono(a, b, r1, r2 = r1, o = {}) {
    let B = b;
    if (largo(rst(b, a)) < 1e-5) B = [b[0], b[1] + 1e-4, b[2]];
    const c = [(a[0] + B[0]) / 2, (a[1] + B[1]) / 2, (a[2] + B[2]) / 2];
    const opc = { ...o };
    if (!opc.veta && (opc.tex === 'pelo' || opc.tex === 'madera' || (!opc.tex && (this.def.tex === 'pelo' || this.def.tex === 'madera')))) opc.veta = rst(B, a);
    return this._add({ f: 'cono', ax: a[0], ay: a[1], az: a[2], bx: B[0], by: B[1], bz: B[2], r1, r2 }, opc, c, largo(rst(B, a)) / 2 + Math.max(r1, r2));
  }
  /** Cadena de conos por varios puntos, con radio que va de r1 a r2 (o una lista de radios). */
  cadena(puntos, r1, r2 = r1, o = {}) {
    const n = puntos.length - 1;
    const R = Array.isArray(r1) ? r1 : puntos.map((_, i) => r1 + (r2 - r1) * (i / n));
    for (let i = 0; i < n; i++) this.cono(puntos[i], puntos[i + 1], R[i], R[i + 1], o);
    return this;
  }
  caja(c, medias, o = {}) {
    const [bx, by, bz] = medias;
    return this._add({ f: 'caja', cx: c[0], cy: c[1], cz: c[2], bx, by, bz, redondeo: o.redondeo ?? Math.min(bx, by, bz) * 0.3, B: this._B(o) }, o, c, Math.hypot(bx, by, bz));
  }
  toro(c, R, r, o = {}) { return this._add({ f: 'toro', cx: c[0], cy: c[1], cz: c[2], R, r, B: this._B(o) }, o, c, R + r); }
  cilindro(c, r, h, o = {}) { return this._add({ f: 'cilindro', cx: c[0], cy: c[1], cz: c[2], r, h, redondeo: o.redondeo ?? Math.min(r, h) * 0.2, B: this._B(o) }, o, c, Math.hypot(r, h)); }
  banda(c, a, b, h, grosor, o = {}) {
    return this._add({ f: 'banda', cx: c[0], cy: c[1], cz: c[2], a, b, h, grosor, redondeo: o.redondeo ?? Math.min(h, grosor) * 0.6, B: this._B(o) }, o, c, Math.max(a, b) + grosor + h);
  }
  /** Casquete: esfera (c, r) de la que se queda la parte donde dot(q, n) >= o. */
  casquete(c, r, n, o_, o = {}) {
    const N = norma(n);
    return this._add({ f: 'casquete', cx: c[0], cy: c[1], cz: c[2], r, nx: N[0], ny: N[1], nz: N[2], o: o_, B: null }, o, c, r);
  }
  cascara(c, radios, grosor, o = {}) {
    const [rx, ry, rz] = radios;
    return this._add({ f: 'cascara', cx: c[0], cy: c[1], cz: c[2], rx, ry, rz, grosor, B: this._B(o) }, o, c, Math.max(rx, ry, rz) + grosor);
  }
  /** Lámina: elipse plana de semiejes bx (X local) y by (Y local), con medio grosor bz (Z local). */
  lamina(c, bx, by, bz, o = {}) {
    return this._add({ f: 'lamina', cx: c[0], cy: c[1], cz: c[2], bx, by, bz, punta: o.punta ?? 1.2, B: this._B(o) }, o, c, Math.max(bx, by) + bz);
  }

  // ------------------------------------------------ campo
  /** Distancia de la pieza (lista ya filtrada `L`). Deja las distancias parciales en `this._d`. */
  campo(L, x, y, z, conRelieve) {
    let d = 1e9;
    const D = this._d || (this._d = new Float64Array(4096));
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (p.op === 'pinta') continue;
      const di = distancia(p, x, y, z);
      D[i] = di;
      if (p.op === 'suma') d = smin(d, di, p.k);
      else if (p.op === 'resta') d = smax(d, -di, p.k);
      else if (p.op === 'corta') d = smax(d, di, p.k);
    }
    if (conRelieve && d < 0.02 && d > -0.02) d += this.relieve(L, D, x, y, z);
    return d;
  }
  relieve(L, D, x, y, z) {
    let amin = 1e9;
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.op === 'pinta' || p.op === 'corta' || (p.op === 'resta' && !p.conColor)) continue; const a = Math.abs(D[i]); if (a < amin) amin = a; }
    let s = 0, w = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (p.op === 'pinta' || p.op === 'corta' || (p.op === 'resta' && !p.conColor)) continue;
      const wi = Math.exp(-(Math.abs(D[i]) - amin) / 0.004);
      if (wi < 0.03) continue;
      const r = p.veta ? vetear(p.tex, p.veta, x, y, z) + RELIEVES[p.tex](x, y, z) * 0.3 : RELIEVES[p.tex](x, y, z);
      s += wi * r * p.relieve; w += wi;
    }
    return w ? (s / w) * CALIDAD.relieve : 0;
  }
  /** Color (lineal) de la superficie en un punto. */
  colorEn(L, x, y, z) {
    this.campo(L, x, y, z, false);
    const D = this._d;
    let amin = 1e9;
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.op === 'pinta' || p.op === 'corta' || !p.conColor) continue; const a = Math.abs(D[i]); if (a < amin) amin = a; }
    let r = 0, g = 0, b = 0, w = 0, tex = 'liso', mejor = 1e9, man = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (p.op === 'pinta' || p.op === 'corta' || !p.conColor) continue;
      const a = Math.abs(D[i]);
      const wi = Math.exp(-(a - amin) / 0.0025);
      if (wi < 0.01) continue;
      r += p.rgb[0] * wi; g += p.rgb[1] * wi; b += p.rgb[2] * wi; w += wi;
      if (a < mejor) { mejor = a; tex = p.tex; }
    }
    if (w) { r /= w; g /= w; b /= w; } else { r = g = b = 0.5; }
    // pintura encima
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (p.op !== 'pinta') continue;
      const di = distancia(p, x, y, z);
      if (di > p.suave) continue;
      const t = Math.min(1, Math.max(0, (p.suave - di) / (2 * p.suave)));
      const tt = t * t * (3 - 2 * t);
      r += (p.rgb[0] - r) * tt; g += (p.rgb[1] - g) * tt; b += (p.rgb[2] - b) * tt;
      if (tt > 0.5 && p.tex) tex = p.tex;
    }
    man = MANCHAS[tex] ?? 0.05;
    return { r, g, b, tex, man };
  }
}

// ---------------------------------------------------------------- Escultura
export class Escultura {
  constructor(nombre, info = {}) { this.nombre = nombre; this.info = info; this.piezas = []; }
  pieza(nombre, material, o) { const p = new Pieza(nombre, material, o); this.piezas.push(p); return p; }
}

// ---------------------------------------------------------------- Mallado
const cerca = (p, x, y, z, m) => Math.hypot(x - p.cxb, y - p.cyb, z - p.czb) - p.rb < m;

/**
 * Convierte cada pieza en malla. Devuelve [{ nombre, material, pos, nor, col, indice }].
 */
export function mallar(esc, { log = () => {} } = {}) {
  const todas = esc.piezas.flatMap((p) => p.prims.filter((q) => q.op === 'suma').map((q) => ({ p, q })));
  const salida = [];
  for (const pieza of esc.piezas) {
    const t0 = Date.now();
    const m = mallarPieza(pieza);
    if (!m) continue;
    hornearColor(pieza, m, esc, todas);
    salida.push(m);
    log(`  · ${pieza.nombre}: ${m.pos.length / 3} vértices, ${m.indice.length / 3} triángulos (${Date.now() - t0} ms)`);
  }
  return salida;
}

function mallarPieza(pieza) {
  const P = pieza.prims, h = pieza.h;
  const sumas = P.filter((p) => p.op === 'suma');
  if (!sumas.length) return null;
  let mnx = 1e9, mny = 1e9, mnz = 1e9, mxx = -1e9, mxy = -1e9, mxz = -1e9;
  for (const p of sumas) {
    const m = p.rb + p.k + 0.02 + 3 * h;
    mnx = Math.min(mnx, p.cxb - m); mny = Math.min(mny, p.cyb - m); mnz = Math.min(mnz, p.czb - m);
    mxx = Math.max(mxx, p.cxb + m); mxy = Math.max(mxy, p.cyb + m); mxz = Math.max(mxz, p.czb + m);
  }
  const nx = Math.ceil((mxx - mnx) / h) + 1, ny = Math.ceil((mxy - mny) / h) + 1, nz = Math.ceil((mxz - mnz) / h) + 1;
  const F = new Float32Array(nx * ny * nz).fill(1);
  const idx = (i, j, k) => i + nx * (j + ny * k);
  const B = 8, rB = (B / 2) * h * Math.sqrt(3) + h;
  const kmax = Math.max(...P.map((p) => p.k));
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const cx = mnx + (bi + B / 2) * h, cy = mny + (bj + B / 2) * h, cz = mnz + (bk + B / 2) * h;
    const L = P.filter((p) => p.op !== 'pinta' && cerca(p, cx, cy, cz, rB + p.k + 0.03));
    if (!L.some((p) => p.op === 'suma')) continue;
    const dc = pieza.campo(L, cx, cy, cz, false);
    if (Math.abs(dc) > rB * 1.35 + kmax * 0.3 + 0.015) { // lejos de la superficie: no hace falta afinar
      const val = Math.sign(dc) * Math.max(Math.abs(dc) - rB * 1.35, h);
      for (let k = bk; k < Math.min(bk + B + 1, nz); k++) for (let j = bj; j < Math.min(bj + B + 1, ny); j++) for (let i = bi; i < Math.min(bi + B + 1, nx); i++) F[idx(i, j, k)] = val;
      continue;
    }
    for (let k = bk; k < Math.min(bk + B + 1, nz); k++) for (let j = bj; j < Math.min(bj + B + 1, ny); j++) for (let i = bi; i < Math.min(bi + B + 1, nx); i++) {
      F[idx(i, j, k)] = pieza.campo(L, mnx + i * h, mny + j * h, mnz + k * h, true);
    }
  }
  // ---- surface nets
  const celda = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const ic = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const E = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const A = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const vv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let dentro = 0;
    for (let e = 0; e < 8; e++) { vv[e] = F[idx(i + E[e][0], j + E[e][1], k + E[e][2])]; if (vv[e] < 0) dentro++; }
    if (dentro === 0 || dentro === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of A) {
      if ((vv[a] < 0) === (vv[b] < 0)) continue;
      const t = vv[a] / (vv[a] - vv[b]);
      sx += E[a][0] + (E[b][0] - E[a][0]) * t; sy += E[a][1] + (E[b][1] - E[a][1]) * t; sz += E[a][2] + (E[b][2] - E[a][2]) * t; n++;
    }
    celda[ic(i, j, k)] = pos.length / 3;
    pos.push(mnx + (i + sx / n) * h, mny + (j + sy / n) * h, mnz + (k + sz / n) * h);
  }
  const caras = [];
  const quad = (a, b, c, d, eje, sg) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
    const ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az;
    const vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
    const n = eje === 0 ? uy * vz - uz * vy : eje === 1 ? uz * vx - ux * vz : ux * vy - uy * vx;
    // parte el cuadrado por la diagonal más corta (menos dientes de sierra)
    const dAC = Math.hypot(pos[c * 3] - ax, pos[c * 3 + 1] - ay, pos[c * 3 + 2] - az);
    const dBD = Math.hypot(pos[d * 3] - pos[b * 3], pos[d * 3 + 1] - pos[b * 3 + 1], pos[d * 3 + 2] - pos[b * 3 + 2]);
    const ok = sg > 0; // la orientación sale de la rejilla, no de la geometría (que puede estar plegada)
    if (dAC <= dBD) { if (ok) caras.push(a, b, c, a, c, d); else caras.push(a, c, b, a, d, c); }
    else { if (ok) caras.push(a, b, d, b, c, d); else caras.push(a, d, b, b, d, c); }
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d0 = F[idx(i, j, k)] < 0;
    const sg = d0 ? 1 : -1;
    if (d0 !== (F[idx(i + 1, j, k)] < 0)) quad(celda[ic(i, j - 1, k - 1)], celda[ic(i, j, k - 1)], celda[ic(i, j, k)], celda[ic(i, j - 1, k)], 0, sg);
    if (d0 !== (F[idx(i, j + 1, k)] < 0)) quad(celda[ic(i - 1, j, k - 1)], celda[ic(i - 1, j, k)], celda[ic(i, j, k)], celda[ic(i, j, k - 1)], 1, sg);
    if (d0 !== (F[idx(i, j, k + 1)] < 0)) quad(celda[ic(i - 1, j - 1, k)], celda[ic(i, j - 1, k)], celda[ic(i, j, k)], celda[ic(i - 1, j, k)], 2, sg);
  }
  if (!caras.length) return null;
  const posA = new Float32Array(pos);
  // un paso de suavizado de Laplace muy ligero (quita el "escalonado" de la rejilla sin perder forma)
  for (let i = 0; i < CALIDAD.suavizados; i++) suavizar(posA, caras, CALIDAD.fuerzaSuavizado);
  // normales de la propia malla (por si el gradiente del campo falla en una arista viva)
  const nm = new Float32Array(posA.length);
  for (let t = 0; t < caras.length; t += 3) {
    const a = caras[t], b = caras[t + 1], c = caras[t + 2];
    const ux = posA[b * 3] - posA[a * 3], uy = posA[b * 3 + 1] - posA[a * 3 + 1], uz = posA[b * 3 + 2] - posA[a * 3 + 2];
    const vx = posA[c * 3] - posA[a * 3], vy = posA[c * 3 + 1] - posA[a * 3 + 1], vz = posA[c * 3 + 2] - posA[a * 3 + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { nm[q * 3] += fx; nm[q * 3 + 1] += fy; nm[q * 3 + 2] += fz; }
  }
  return { nombre: pieza.nombre, material: pieza.material, pos: posA, nm, indice: new Uint32Array(caras) };
}

function suavizar(pos, caras, f) {
  const n = pos.length / 3, acc = new Float32Array(n * 3), cnt = new Uint16Array(n);
  for (let i = 0; i < caras.length; i += 3) {
    for (let e = 0; e < 3; e++) {
      const a = caras[i + e], b = caras[i + ((e + 1) % 3)];
      acc[a * 3] += pos[b * 3]; acc[a * 3 + 1] += pos[b * 3 + 1]; acc[a * 3 + 2] += pos[b * 3 + 2]; cnt[a]++;
    }
  }
  for (let i = 0; i < n; i++) if (cnt[i]) for (let c = 0; c < 3; c++) pos[i * 3 + c] += (acc[i * 3 + c] / cnt[i] - pos[i * 3 + c]) * f;
}

// normales, color con manchas y oclusión ambiental (contra TODAS las piezas: el sombrero oscurece la frente)
function hornearColor(pieza, m, esc, todas) {
  const nv = m.pos.length / 3, pos = m.pos;
  const nor = new Float32Array(nv * 3), colr = new Uint16Array(nv * 4);
  const e = pieza.h * 0.5;
  const ext = esc.piezas.filter((p) => p !== pieza);
  const lin = (c) => Math.round(65535 * Math.max(0, Math.min(1, c))); // glTF guarda el color de vértice en lineal
  for (let q = 0; q < nv; q++) {
    const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2];
    const L = pieza.prims.filter((p) => cerca(p, x, y, z, p.k + 0.05));
    const Lc = L.length ? L : pieza.prims;
    const gx = pieza.campo(Lc, x + e, y, z, true) - pieza.campo(Lc, x - e, y, z, true);
    const gy = pieza.campo(Lc, x, y + e, z, true) - pieza.campo(Lc, x, y - e, z, true);
    const gz = pieza.campo(Lc, x, y, z + e, true) - pieza.campo(Lc, x, y, z - e, true);
    const gl = Math.hypot(gx, gy, gz) || 1;
    let nx = gx / gl, ny = gy / gl, nz = gz / gl;
    const ml = Math.hypot(m.nm[q * 3], m.nm[q * 3 + 1], m.nm[q * 3 + 2]) || 1;
    const mx = m.nm[q * 3] / ml, my = m.nm[q * 3 + 1] / ml, mz = m.nm[q * 3 + 2] / ml;
    const acuerdo = nx * mx + ny * my + nz * mz;
    if (acuerdo < 0.5) { // el gradiente no es fiable aquí: mezcla hacia la normal de la malla
      const t = Math.min(1, (0.5 - acuerdo) / 0.5);
      nx = nx * (1 - t) + mx * t; ny = ny * (1 - t) + my * t; nz = nz * (1 - t) + mz * t;
      const l2 = Math.hypot(nx, ny, nz) || 1; nx /= l2; ny /= l2; nz /= l2;
    }
    nor[q * 3] = nx; nor[q * 3 + 1] = ny; nor[q * 3 + 2] = nz;
    // oclusión: muestras a lo largo de la normal, contra esta pieza y las vecinas
    const Lao = pieza.prims.filter((p) => p.op !== 'pinta' && cerca(p, x, y, z, p.k + 0.1));
    const vecinas = ext.map((pz) => [pz, pz.prims.filter((p) => p.op !== 'pinta' && cerca(p, x, y, z, p.k + 0.1))]).filter(([, l]) => l.some((p) => p.op === 'suma'));
    let occ = 0;
    for (let s = 1; s <= 5; s++) {
      const dd = s * 0.011;
      const px = x + nx * dd, py = y + ny * dd, pz = z + nz * dd;
      let d = Lao.length ? pieza.campo(Lao, px, py, pz, false) : dd;
      for (const [pz2, l] of vecinas) d = Math.min(d, pz2.campo(l, px, py, pz, false));
      occ += Math.max(0, dd - d) / (1 << s);
    }
    const ao = Math.min(1, Math.max(0.22, 1 - occ * 11));
    const c = pieza.colorEn(Lc, x, y, z);
    // manchas y variación (lo que hace que no parezca plástico de un solo color)
    const man = CALIDAD.manchas * c.man * (fbm(x * 22, y * 22, z * 22, 3) * 1.4 + perlin(x * 90, y * 90, z * 90) * 0.4);
    const f = (CALIDAD.aoBase + (1 - CALIDAD.aoBase) * ao) * (1 + man);
    colr[q * 4] = lin(c.r * f); colr[q * 4 + 1] = lin(c.g * f); colr[q * 4 + 2] = lin(c.b * f); colr[q * 4 + 3] = 65535;
  }
  m.nor = nor; m.col = colr; delete m.nm;
}
export { distancia };
