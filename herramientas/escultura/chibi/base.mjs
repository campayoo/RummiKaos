// chibi/base.mjs — Personajes "chibi" para RummiKaos: cabeza grande y redonda, ojos negros brillantes,
// mofletes, sonrisa, cuerpo pequeño, manos de manopla y zapatones. Superficies lisas y mallas ligeras.
// Ejes: Y arriba, +Z al frente, la derecha del personaje es −X (huesos _D), la izquierda +X (_I).
import { hueso } from '../motor.mjs';
import { suma, por, norma, cruz } from '../mates.mjs';
export { hueso, suma, por, norma, cruz };

const LADO = (s) => (s < 0 ? 'D' : 'I');
const O = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
// acabado de figura de vinilo: liso y con un brillo suave
export const VINILO = { rugosidad: 0.4, metal: 0, nombre: 'vinilo' };
const mat = (m) => (!m || m === 'piel' ? VINILO : m);
export const ESC = () => Number(process.env.ESC_RES) || 1;
export const res = (h) => h * ESC();

/** Marco de una cara sobre un elipsoide (centro c, radios R): punto de la superficie para (x, y) del frente. */
export function cara(c, R) {
  const [rx, ry, rz] = R;
  const sup = (x, y, hundir = 0) => {
    const q = 1 - (x / rx) ** 2 - (y / ry) ** 2;
    const z = rz * Math.sqrt(Math.max(0.02, q));
    const n = norma([x / (rx * rx), y / (ry * ry), z / (rz * rz)]);
    const p = suma(suma(c, [x, y, z]), por(n, -hundir));
    const X = norma(cruz([0, 1, 0], n)), Y = cruz(n, X);
    return { p, n, B: [X, Y, n], X, Y };
  };
  return { c, R, sup };
}

/** Ojos de dibujo: óvalo negro brillante con dos brillos blancos (sin párpados ni blanco del ojo). */
export function ojos(piezaOjo, piezaBrillo, F, { sep = 0.088, y = -0.035, ancho = 0.038, alto = 0.052, color = '#17121a', iris = '#3b2f4f', mira = 0 } = {}) {
  for (const s of [-1, 1]) {
    const { p, B, X, Y, n } = F.sup(s * sep + mira, y, 0.006);
    piezaOjo.elipsoide(p, [ancho, alto, 0.016], { base: B, color, k: 0.002 });
    if (iris) piezaOjo.elipsoide(suma(p, por(Y, -alto * 0.55)), [ancho * 0.8, alto * 0.45, 0.02], { base: B, op: 'pinta', color: iris, suave: 0.008 });
    // brillos (arriba hacia fuera, y uno pequeño abajo)
    const b1 = suma(suma(suma(p, por(X, -s * ancho * 0.12)), por(Y, alto * 0.38)), por(n, 0.011));
    piezaBrillo.elipsoide(b1, [ancho * 0.4, alto * 0.32, 0.006], { base: B, color: '#ffffff', k: 0.001 });
    const b2 = suma(suma(suma(p, por(X, s * ancho * 0.4)), por(Y, -alto * 0.42)), por(n, 0.01));
    piezaBrillo.esfera(b2, ancho * 0.16, { color: '#ffffff', k: 0.001 });
  }
}

/** Cejas cortas y redondeadas. alza > 0: cara contenta / sorprendida; < 0: pícaro. */
export function cejas(pieza, F, { sep = 0.075, y = 0.045, largo = 0.03, grosor = 0.007, alza = 0.006, color = '#3a2418' } = {}) {
  for (const s of [-1, 1]) {
    const a = F.sup(s * (sep - largo * 0.6), y - alza * 0.3, -0.002).p;
    const m = F.sup(s * sep, y + alza * 0.5, -0.004).p;
    const b = F.sup(s * (sep + largo * 0.6), y - alza * 0.6, -0.002).p;
    pieza.cadena([a, m, b], grosor, grosor * 0.85, { color, k: 0.003 });
  }
}

/** Boca. tipo: 'sonrisa' (arco fino), 'abierta' (D con lengua), 'gato' (:3), 'chula' (media sonrisa). */
export function boca(pieza, F, { y = -0.1, ancho = 0.035, tipo = 'sonrisa', color = '#5a2228', lengua = '#ff7f8e' } = {}) {
  if (tipo === 'abierta') {
    const { p, B, Y, n } = F.sup(0, y, 0.008);
    pieza.elipsoide(p, [ancho, ancho * 0.8, 0.014], { base: B, color, k: 0.002 });
    pieza.caja(suma(p, por(Y, -ancho * 0.8)), [ancho * 1.6, ancho * 0.8, 0.05], { base: B, op: 'corta', k: 0.004 });
    pieza.elipsoide(suma(suma(p, por(Y, -ancho * 0.5)), por(n, 0.004)), [ancho * 0.55, ancho * 0.3, 0.012], { base: B, op: 'pinta', color: lengua, suave: 0.005 });
    return;
  }
  if (tipo === 'gato') {
    for (const s of [-1, 1]) {
      const pts = [F.sup(0, y + 0.004, -0.001).p, F.sup(s * ancho * 0.5, y - 0.01, -0.001).p, F.sup(s * ancho, y + 0.002, -0.001).p];
      pieza.cadena(pts, 0.0055, 0.005, { color, k: 0.002 });
    }
    return;
  }
  const curva = tipo === 'chula' ? [[-ancho, -0.004], [-ancho * 0.3, -0.012], [ancho * 0.5, -0.012], [ancho * 1.1, 0.008]]
    : [[-ancho, 0.006], [-ancho * 0.5, -0.008], [0, -0.012], [ancho * 0.5, -0.008], [ancho, 0.006]];
  pieza.cadena(curva.map(([x, dy]) => F.sup(x, y + dy, -0.001).p), 0.0065, 0.0065, { color, k: 0.003 });
}

/** Mofletes rosados (pintados sobre la piel). */
export function mofletes(piel, F, { sep = 0.13, y = -0.075, color = '#ff9aa6', tam = 0.036 } = {}) {
  for (const s of [-1, 1]) {
    const { p, B } = F.sup(s * sep, y, 0);
    piel.elipsoide(p, [tam, tam * 0.62, 0.03], { base: B, op: 'pinta', color, suave: 0.018 });
  }
}

/** Mano de manopla: bola con pulgar. */
export function manopla(P, { c, s, r = 0.046, color }) {
  P.elipsoide(c, [r, r * 1.05, r * 0.9], O({ color, k: 0.01 }));
  P.esfera(suma(c, [-s * r * 0.55, r * 0.25, r * 0.6]), r * 0.42, O({ color, k: 0.012 })); // pulgar hacia dentro y adelante
}

/**
 * Cuerpo chibi estándar. Devuelve puntos clave para el esqueleto y para vestirlo.
 * o: { piel, ropa, pantalon, zapato, cabeza:{y,R}, sinPiernas, manga:'larga'|'corta', guantes }
 */
export function cuerpo(E, o) {
  const hP = res(o.hPiel ?? 0.0095), hR = res(o.hRopa ?? 0.0105);
  const piel = o.piezaPiel || E.pieza('piel', VINILO, { resolucion: hP }).pincel({ color: o.piel, tex: 'liso', k: 0.02 });
  const ropa = E.pieza('ropa', mat(o.matRopa) === VINILO ? VINILO : (o.matRopa || 'tela'), { resolucion: hR }).pincel({ color: o.ropa, tex: 'liso', k: 0.03 });
  const pant = E.pieza('piernas', mat(o.matPantalon) === VINILO ? VINILO : (o.matPantalon || 'tela'), { resolucion: hR }).pincel({ color: o.pantalon || o.ropa, tex: 'liso', k: 0.02 });
  const zap = E.pieza('zapatos', mat(o.matZapato || 'cuero') === VINILO ? VINILO : (o.matZapato || { rugosidad: 0.5, metal: 0, nombre: 'zapato' }), { resolucion: hR }).pincel({ color: o.zapato || '#5a3a26', tex: 'liso', k: 0.015 });
  const manos = o.guantes ? E.pieza('guantes', o.matGuantes || 'tela', { resolucion: res(0.008) }).pincel({ color: o.guantes, tex: 'liso', k: 0.01 }) : piel;
  const ancho = o.ancho ?? 1;
  const brazos = o.colorBrazos ? E.pieza('brazos', mat(o.matBrazos) === VINILO ? VINILO : (o.matBrazos || 'tela'), { resolucion: res(0.008) }).pincel({ color: o.colorBrazos, tex: 'liso', k: 0.02 }) : ropa;
  const hx = o.hombroX ?? 0.12 * ancho, hy = o.hombroY ?? 0.4, gb = o.grosorBrazo ?? 1, cx = o.caderaX ?? 0.062;

  // tronco: barriguita redonda
  if (!o.sinTronco) {
    ropa.elipsoide([0, 0.3, 0], [0.135 * ancho, 0.15, 0.12], { k: 0.04 });
    ropa.elipsoide([0, 0.4, -0.005], [0.105 * ancho, 0.06, 0.085], { k: 0.05 });
  }
  if (!o.sinCuello) piel.cono([0, 0.4, 0], [0, 0.52, 0], 0.05, 0.05, { k: 0.02 });

  // brazos
  const J = {};
  for (const s of [-1, 1]) {
    const L = LADO(s);
    const hombro = [s * hx, hy, 0], codo = [s * (hx + 0.055), hy - 0.085, 0.012], muneca = [s * (hx + 0.075), hy - 0.16, 0.03];
    const mano = suma(muneca, [s * 0.006, -0.04, 0.012]);
    J[s] = { hombro, codo, muneca, mano };
    const antes = hueso('hombro_' + L);
    brazos.cono(hombro, codo, 0.036 * gb, 0.033 * gb, { k: 0.02 });
    hueso('codo_' + L);
    (o.manga === 'corta' ? piel : brazos).cono(codo, muneca, 0.032 * gb, 0.03 * gb, { k: 0.015 });
    if (o.manga === 'corta') ropa.esfera(codo, 0.036, { k: 0.02 });
    if (o.puno) ropa.toro(suma(muneca, [0, 0.008, 0]), 0.032, 0.012, { color: o.puno, k: 0.008, base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
    hueso('mano_' + L);
    manopla(manos, { c: mano, s, color: o.guantes || o.piel });
    hueso(antes);
  }
  // piernas cortas y zapatones
  const P = {};
  if (!o.sinPiernas) for (const s of [-1, 1]) {
    const L = LADO(s);
    const cadera = [s * cx, 0.2, 0], rodilla = [s * (cx + 0.004), 0.135, 0.006], tobillo = [s * (cx + 0.006), 0.07, 0];
    P[s] = { cadera, rodilla, tobillo };
    const antes = hueso('muslo_' + L);
    pant.cono(cadera, rodilla, 0.048 * (o.grosorPierna ?? 1), 0.043 * (o.grosorPierna ?? 1), {});
    hueso('rodilla_' + L);
    pant.cono(rodilla, tobillo, 0.043 * (o.grosorPierna ?? 1), 0.04 * (o.grosorPierna ?? 1), {});
    hueso('pie_' + L);
    const zx = s * (cx + 0.008);
    if (o.aletas) { zap.cono(tobillo, [zx, 0.025, 0.02], 0.03, 0.03, { k: 0.02 }); zap.elipsoide([zx, 0.022, 0.045], [0.07, 0.022, 0.1], { k: 0.03 }); }
    else {
      zap.elipsoide([zx, 0.04, 0.022], [0.056, 0.044, 0.078], { k: 0.02 });
      zap.elipsoide([zx, 0.012, 0.022], [0.06, 0.012, 0.082], { color: o.suela || '#f2ece0', k: 0.012 });
      zap.elipsoide([zx, 0.035, 0.085], [0.045, 0.03, 0.03], { op: 'pinta', color: o.suela || '#f2ece0', suave: 0.006 }); // puntera
      for (const dz of [0.015, 0.04]) zap.cono([zx - 0.022, 0.083 - dz * 0.08, dz + 0.004], [zx + 0.022, 0.083 - dz * 0.08, dz + 0.004], 0.005, 0.005, { color: o.cordones || '#ffffff', k: 0.004 }); // cordones
    }
    hueso(antes);
  }
  // cadera (pantalón)
  if (!o.sinPiernas && !o.sinTronco) pant.elipsoide([0, 0.205, 0], [0.12 * ancho, 0.06, 0.1], { k: 0.03 });
  return { piel, ropa, pant, zap, manos, brazos, J, P: o.sinPiernas ? null : P };
}

/** Cabeza redonda con cara. Devuelve el marco de la cara. */
export function cabeza(E, piel, o = {}) {
  const c = [0, o.y ?? 0.66, 0.0], R = o.R || [0.235, 0.215, 0.2];
  piel.elipsoide(c, R, { k: 0.02 });
  if (o.orejas) for (const s of [-1, 1]) piel.esfera(suma(c, [s * R[0] * 0.95, -0.02, -0.01]), 0.045, { k: 0.02 });
  const F = cara(c, R);
  if (o.nariz !== false) piel.esfera(F.sup(0, o.narizY ?? -0.055, 0.004).p, o.nariz ?? 0.02, O({ k: 0.012, color: o.colorNariz }));
  return F;
}

/** Piezas de la cara (ojos, brillos, boca/cejas) con resolución fina. */
export function piezasCara(E) {
  const ojo = E.pieza('ojos', 'ojo', { resolucion: res(0.0034) }).pincel({ color: '#17121a', tex: 'liso', k: 0.002 });
  const brillo = E.pieza('brillos', 'ojo', { resolucion: res(0.0024) }).pincel({ color: '#ffffff', tex: 'liso', k: 0.001 });
  const rasgos = E.pieza('rasgos', 'piel', { resolucion: res(0.0026) }).pincel({ color: '#5a2228', tex: 'liso', k: 0.003 });
  const bocaP = E.pieza('boca', 'piel', { resolucion: res(0.0024) }).pincel({ color: '#5a2228', tex: 'liso', k: 0.003 });
  return { ojo, brillo, rasgos, boca: bocaP };
}

/** Esqueleto común. */
export function esqueleto(E, J, P, { tope = 0.95, cabezaPiezas = [] } = {}) {
  E.esqueleto = { cadera: 0.2, columna: 0.29, pecho: 0.38, cuello: 0.44, cabeza: 0.5, tope, brazos: J, piernas: P,
    cabezaPiezas: ['ojos', 'brillos', 'rasgos', 'boca', ...cabezaPiezas] };
}
