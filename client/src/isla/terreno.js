// terreno.js — La forma de la Isla Fiesta: alturas del suelo, la costa, el volcán, el río y los caminos.
// Todo sale del mapa de casillas (server/isla_mapa.js): el suelo se allana por donde pasa el camino
// (en el volcán eso talla una carretera en espiral), el río corta la isla y los puentes lo cruzan.
// Las alturas se calculan una vez en una rejilla y luego se leen al instante.
import { NODOS, VOLCAN } from '../../../server/isla_mapa.js';

export { VOLCAN };
export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gauss = (d, s) => Math.exp(-((d / s) ** 2));
const difAng = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

// lugares de la isla
export const FARO = { x: -30.2, z: 6.9 };      // sobre un cabo con acantilados, al oeste
export const PUEBLO = { x: 3, z: 20 };         // al sur, junto al puerto
export const PUERTO = { x: 10, z: 28.5 };
export const MOLINOS = { x: -15, z: -9 };      // colina al noroeste
export const CASCADA = { x: 8.6, z: -1.3 };    // cae del volcán al río
const A_FARO = Math.atan2(FARO.z, FARO.x);
export const RIO = [[10.4, -1], [14, -0.3], [18, 0.6], [22, 1.2], [26, 1.5], [30, 1.3], [33, 1.1], [38, 1]];

/** Radio de la costa en el ángulo `a` (el cabo del faro sobresale). */
export function costa(a) { return 31 + 1.6 * Math.sin(a * 3 + 0.5) + 1.1 * Math.cos(a * 5 + 1.3) + 0.6 * Math.sin(a * 9) + 5.5 * gauss(difAng(a, A_FARO), 0.15); }

function distSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l));
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
}
export function distRio(x, z) { let d = Infinity; for (let i = 1; i < RIO.length; i++) d = Math.min(d, distSeg(x, z, ...RIO[i - 1], ...RIO[i])); return d; }

/** El volcán: cono con la cima plana (ahí está la meta). */
export function alturaVolcan(x, z) {
  const d = Math.hypot(x - VOLCAN.x, z - VOLCAN.z), cima = 2.4;
  if (d >= VOLCAN.r) return 0;
  const u = Math.max(0, d - cima) / (VOLCAN.r - cima);
  return VOLCAN.alto * (1 - u) ** 1.35 + 0.25 * Math.sin(Math.atan2(z - VOLCAN.z, x - VOLCAN.x) * 7 + d) * u * (1 - u) * 4;
}

/** El suelo sin caminos ni río. */
function base(x, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x), R = costa(a);
  let h = 1.05 + 0.45 * Math.sin(x * 0.17 + 1) * Math.cos(z * 0.15) + 0.3 * Math.sin(x * 0.07) * Math.sin(z * 0.09);
  h += 2.6 * gauss(Math.hypot(x - MOLINOS.x, z - MOLINOS.z), 7.5);                  // la colina de los molinos
  h = h + (0.9 - h) * (1 - suave(6, 12, Math.hypot(x - PUEBLO.x, z - PUEBLO.z)));  // el pueblo, en llano
  h = Math.max(h, 6.2 * (1 - suave(5, 7.2, Math.hypot(x - FARO.x, z - FARO.z)))); // el cabo del faro, alto
  h = Math.max(h, alturaVolcan(x, z));
  // la orilla: playa suave, salvo en el cabo del faro (acantilado)
  const cabo = gauss(difAng(a, A_FARO), 0.2), ancho = 4.5 - 3.6 * cabo;
  if (r < R) h = 0.22 + (h - 0.22) * suave(R, R - ancho, r);
  else h = 0.22 - (r - R) * (0.55 + cabo * 2);
  return Math.max(h, -3.2);
}

// ---- el camino: muestras finas por cada unión de casillas (curvas suaves), con la altura que lleva
const MUESTRAS = []; // { x, z, y }
{
  const p = (id) => NODOS[id];
  for (const n of NODOS) for (const s of n.sig) {
    const a = n, b = p(s), a0 = p(n.ant[0] ?? n.id), b1 = p(b.sig[0] ?? b.id);
    for (let k = 0; k < 10; k++) {
      const t = k / 10, t2 = t * t, t3 = t2 * t;
      const c = (q0, q1, q2, q3) => 0.5 * (2 * q1 + (-q0 + q2) * t + (2 * q0 - 5 * q1 + 4 * q2 - q3) * t2 + (-q0 + 3 * q1 - 3 * q2 + q3) * t3);
      MUESTRAS.push({ x: c(a0.x, a.x, b.x, b1.x), z: c(a0.z, a.z, b.z, b1.z), de: n.id, a: s, t });
    }
  }
  for (const m of MUESTRAS) m.b = base(m.x, m.z);
  // la altura del camino: el suelo, suavizado a lo largo de cada tramo (que no dé saltos)
  for (const m of MUESTRAS) {
    let s = 0, w = 0;
    for (const o of MUESTRAS) { const d = Math.hypot(o.x - m.x, o.z - m.z); if (d < 2.6) { const k = 1 - d / 2.6; s += o.b * k; w += k; } }
    m.y = Math.max(0.45, s / w);
  }
}
export const CAMINO = MUESTRAS;
// rejilla para buscar rápido la muestra más cercana
const CELDA = 3, cubos = new Map();
for (const m of MUESTRAS) { const k = `${Math.floor(m.x / CELDA)},${Math.floor(m.z / CELDA)}`; (cubos.get(k) || cubos.set(k, []).get(k)).push(m); }
/** La muestra del camino más cercana a (x, z) y su distancia (o null si está lejos). */
export function cercaCamino(x, z, max = 6) {
  const cx = Math.floor(x / CELDA), cz = Math.floor(z / CELDA), r = Math.ceil(max / CELDA);
  let mejor = null, dm = max;
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const m of cubos.get(`${cx + i},${cz + j}`) || []) { const d = Math.hypot(m.x - x, m.z - z); if (d < dm) { dm = d; mejor = m; } }
  return mejor ? { m: mejor, d: dm } : null;
}
export const distCamino = (x, z) => cercaCamino(x, z, 9)?.d ?? 9;

/** El suelo de verdad: con el camino tallado y el río. */
function alturaCalculada(x, z) {
  let h = base(x, z);
  const c = cercaCamino(x, z, 3);
  if (c) h += (c.m.y - 0.05 - h) * (1 - suave(1.15, 2.8, c.d));
  const dr = distRio(x, z);
  if (dr < 2.4) h += (-0.5 - h) * (1 - suave(0.9, 2.3, dr)); // el río (lo cruzan puentes)
  return h;
}
// ---- la rejilla de alturas
const AREA = 92, RES = 0.25, N = Math.round(AREA / RES) + 1;
let MAPA = null;
function construir() {
  MAPA = new Float32Array(N * N);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) MAPA[i * N + j] = alturaCalculada(-AREA / 2 + j * RES, -AREA / 2 + i * RES);
}
/** Altura del suelo en (x, z). */
export function alturaIsla(x, z) {
  if (!MAPA) construir();
  const fx = (x + AREA / 2) / RES, fz = (z + AREA / 2) / RES;
  const j = Math.max(0, Math.min(N - 2, Math.floor(fx))), i = Math.max(0, Math.min(N - 2, Math.floor(fz)));
  const u = Math.min(1, Math.max(0, fx - j)), v = Math.min(1, Math.max(0, fz - i));
  const a = MAPA[i * N + j], b = MAPA[i * N + j + 1], c = MAPA[(i + 1) * N + j], d = MAPA[(i + 1) * N + j + 1];
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
/** La altura del camino en una casilla (sobre los puentes, la del puente). */
export function alturaCasilla(id) {
  const n = NODOS[id];
  const c = cercaCamino(n.x, n.z, 2);
  return Math.max(c ? c.m.y : alturaIsla(n.x, n.z), 0.4);
}
export const sobreRio = (x, z) => distRio(x, z) < 2.2;
