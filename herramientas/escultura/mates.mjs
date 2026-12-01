// mates.mjs — Vectores, bases de orientación, ruido de Perlin y color (sin dependencias).

export const v = (x, y, z) => [x, y, z];
export const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a) => Math.hypot(a[0], a[1], a[2]);
export const norma = (a) => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const rad = (g) => (g * Math.PI) / 180;

/** Gira el vector `p` alrededor del eje unitario `e` un ángulo `a` (radianes). */
export function girar(p, e, a) {
  const c = Math.cos(a), s = Math.sin(a), d = punto(e, p), x = cruz(e, p);
  return [p[0] * c + x[0] * s + e[0] * d * (1 - c), p[1] * c + x[1] * s + e[1] * d * (1 - c), p[2] * c + x[2] * s + e[2] * d * (1 - c)];
}

/** Base ortonormal: X apunta a `dirX`; Y lo más parecido posible a `arriba`. */
export function base(dirX, arriba = [0, 1, 0]) {
  const X = norma(dirX);
  let Z = cruz(X, arriba);
  if (largo(Z) < 1e-6) Z = cruz(X, [0, 0, 1]);
  Z = norma(Z);
  const Y = cruz(Z, X);
  return [X, Y, Z];
}
/** Base a partir de los ejes Y (largo) y Z (frente). */
export function baseYZ(dirY, dirZ) {
  const Y = norma(dirY);
  const X = norma(cruz(Y, dirZ));
  const Z = cruz(X, Y);
  return [X, Y, Z];
}
/** Base girada con ángulos de Euler en grados (orden X, luego Y, luego Z). */
export function euler(rx = 0, ry = 0, rz = 0) {
  let X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  const ejes = [[[1, 0, 0], rx], [[0, 1, 0], ry], [[0, 0, 1], rz]];
  for (const [e, g] of ejes) { if (!g) continue; const a = rad(g); X = girar(X, e, a); Y = girar(Y, e, a); Z = girar(Z, e, a); }
  return [X, Y, Z];
}
/** Lleva un punto local (en la base B con origen o) al mundo. */
export const aMundo = (o, B, l) => [
  o[0] + B[0][0] * l[0] + B[1][0] * l[1] + B[2][0] * l[2],
  o[1] + B[0][1] * l[0] + B[1][1] * l[1] + B[2][1] * l[2],
  o[2] + B[0][2] * l[0] + B[1][2] * l[1] + B[2][2] * l[2]
];

// ---------------- Ruido de Perlin mejorado (determinista) ----------------
const P = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function grad(h, x, y, z) {
  const u = h < 8 ? x : y, w = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) ? -u : u) + ((h & 2) ? -w : w);
}
export function perlin(x, y, z) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const u = fade(x), w = fade(y), q = fade(z);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  const l = (a, b, t) => a + t * (b - a);
  return l(
    l(l(grad(P[AA] & 15, x, y, z), grad(P[BA] & 15, x - 1, y, z), u), l(grad(P[AB] & 15, x, y - 1, z), grad(P[BB] & 15, x - 1, y - 1, z), u), w),
    l(l(grad(P[AA + 1] & 15, x, y, z - 1), grad(P[BA + 1] & 15, x - 1, y, z - 1), u), l(grad(P[AB + 1] & 15, x, y - 1, z - 1), grad(P[BB + 1] & 15, x - 1, y - 1, z - 1), u), w), q);
}
export function fbm(x, y, z, oct = 3) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * perlin(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
  return s;
}

// ---------------- Color ----------------
const aLineal = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
/** '#rrggbb' (sRGB) → [r,g,b] lineal */
export function color(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [aLineal(((n >> 16) & 255) / 255), aLineal(((n >> 8) & 255) / 255), aLineal((n & 255) / 255)];
}
