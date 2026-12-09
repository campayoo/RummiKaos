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
// Ajustes por personaje (cara más expresiva): generar.mjs los fija antes de esculpir cada uno
let AJ = {};
export function fijarAjustes(a) { AJ = a || {}; }
const con = (clave, o) => ({ ...o, ...(AJ[clave] || {}) });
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
export function ojos(piezaOjo, piezaBrillo, F, opciones = {}) {
  const { sep = 0.088, y = -0.035, ancho = 0.038, alto = 0.052, color = '#17121a', iris = '#3b2f4f', mira = 0, pestanas = true, aro = null } = con('ojos', opciones);
  const irisC = AJ.iris || iris;
  for (const s of [-1, 1]) {
    const { p, B, X, Y, n } = F.sup(s * sep + mira, y, 0.006);
    piezaOjo.elipsoide(p, [ancho, alto, 0.016], { base: B, color, k: 0.002 });
    if (irisC) {
      // iris grande, con un aro más claro abajo y la pupila oscura en el centro
      piezaOjo.elipsoide(suma(p, por(Y, -alto * 0.18)), [ancho * 0.8, alto * 0.7, 0.02], { base: B, op: 'pinta', color: irisC, suave: 0.006 });
      piezaOjo.elipsoide(suma(p, por(Y, -alto * 0.5)), [ancho * 0.6, alto * 0.3, 0.02], { base: B, op: 'pinta', color: aro || aclarar(irisC, 0.45), suave: 0.008 });
      piezaOjo.elipsoide(suma(p, por(Y, -alto * 0.08)), [ancho * 0.42, alto * 0.42, 0.022], { base: B, op: 'pinta', color: '#0b080c', suave: 0.004 });
    }
    // brillos (arriba hacia fuera, y uno pequeño abajo)
    const b1 = suma(suma(suma(p, por(X, -s * ancho * 0.18)), por(Y, alto * 0.34)), por(n, 0.011));
    piezaBrillo.elipsoide(b1, [ancho * 0.42, alto * 0.34, 0.006], { base: B, color: '#ffffff', k: 0.001 });
    const b2 = suma(suma(suma(p, por(X, s * ancho * 0.38)), por(Y, -alto * 0.4)), por(n, 0.01));
    piezaBrillo.esfera(b2, ancho * 0.17, { color: '#ffffff', k: 0.001 });
    // línea de pestañas arriba, más gruesa hacia fuera, con un pequeño rabillo
    if (pestanas) {
      const arco = [-0.85, -0.35, 0.2, 0.75, 1.02].map((t) => F.sup(s * sep + mira + s * t * ancho, y + alto * (0.95 - 0.35 * t * t) + 0.004, -0.004).p);
      piezaOjo.cadena(arco, ancho * 0.12, ancho * 0.2, { color: '#140e12', k: 0.002 });
      const r0 = F.sup(s * sep + mira + s * ancho * 1.02, y + alto * 0.6, -0.004).p, r1 = F.sup(s * sep + mira + s * ancho * 1.35, y + alto * 0.85, -0.003).p;
      piezaOjo.cono(r0, r1, ancho * 0.16, ancho * 0.05, { color: '#140e12', k: 0.002 });
    }
  }
}
function oscurecer(hex, t) {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - t)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function aclarar(hex, t) {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** Cejas cortas y redondeadas. alza > 0: cara contenta / sorprendida; < 0: pícaro. */
export function cejas(pieza, F, opciones = {}) {
  const { sep = 0.075, y = 0.045, largo = 0.03, grosor = 0.007, alza = 0.006, color = '#3a2418' } = con('cejas', opciones);
  for (const s of [-1, 1]) {
    const a = F.sup(s * (sep - largo * 0.6), y - alza * 0.3, -0.002).p;
    const m = F.sup(s * sep, y + alza * 0.5, -0.004).p;
    const b = F.sup(s * (sep + largo * 0.6), y - alza * 0.6, -0.002).p;
    pieza.cadena([a, m, b], grosor, grosor * 0.85, { color, k: 0.003 });
  }
}

/** Boca. tipo: 'sonrisa' (arco fino), 'abierta' (D con lengua), 'gato' (:3), 'chula' (media sonrisa). */
export function boca(pieza, F, opciones = {}) {
  const { y = -0.1, ancho = 0.035, tipo = 'sonrisa', color = '#5a2228', lengua = '#ff7f8e' } = con('boca', opciones);
  if (tipo === 'risa' || tipo === 'dientes') {
    // boca abierta en D con la fila de dientes arriba (risa) o sonrisa ancha enseñando dientes
    const { p, B, Y, n } = F.sup(0, y, 0.008);
    const an = Math.max(0.03, ancho) * (tipo === 'dientes' ? 1.45 : 1.3), al = Math.max(0.03, ancho) * (tipo === 'dientes' ? 0.6 : 0.95);
    pieza.elipsoide(p, [an, al, 0.014], { base: B, color, k: 0.002 });
    pieza.caja(suma(p, por(Y, al * 0.95)), [an * 1.6, al * 0.7, 0.05], { base: B, op: 'corta', k: 0.004 });
    pieza.elipsoide(suma(suma(p, por(Y, al * 0.12)), por(n, 0.006)), [an * 0.85, al * 0.26, 0.01], { base: B, color: '#fbf7ef', k: 0.002 });
    if (tipo === 'risa') pieza.elipsoide(suma(suma(p, por(Y, -al * 0.55)), por(n, 0.004)), [an * 0.5, al * 0.28, 0.012], { base: B, op: 'pinta', color: lengua, suave: 0.005 });
    return;
  }
  if (tipo === 'o') {
    const { p, B } = F.sup(0, y, 0.006);
    pieza.elipsoide(p, [Math.max(0.03, ancho) * 0.55, Math.max(0.03, ancho) * 0.68, 0.014], { base: B, color, k: 0.002 });
    return;
  }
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
  const ropa = E.pieza('ropa', mat(o.matRopa) === VINILO ? VINILO : (o.matRopa || 'tela'), { resolucion: hR }).pincel({ color: o.ropa, tex: o.matRopa && o.matRopa !== 'tela' ? 'liso' : 'tela', k: 0.03 });
  const pant = E.pieza('piernas', mat(o.matPantalon) === VINILO ? VINILO : (o.matPantalon || 'tela'), { resolucion: hR }).pincel({ color: o.pantalon || o.ropa, tex: o.matPantalon && o.matPantalon !== 'tela' ? 'liso' : 'tela', k: 0.02 });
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
  if (!o.sinTronco && !o.sinCosturas && o.ropa) {
    const osc = oscurecer(o.ropa, 0.28);
    for (const s of [-1, 1]) ropa.cadena([[s * 0.132 * ancho, 0.2, 0.01], [s * 0.138 * ancho, 0.3, 0.01], [s * 0.112 * ancho, 0.42, 0.0]], 0.003, 0.003, { op: 'pinta', color: osc, suave: 0.002 }); // costuras laterales
    ropa.toro([0, 0.44, 0.0], 0.06, 0.012, { color: oscurecer(o.ropa, 0.12), k: 0.006 }); // cuello
  }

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
    if (o.puno) ropa.toro(suma(muneca, [0, 0.008, 0]), 0.032, 0.012, { color: o.puno, k: 0.008 });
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

/** Cara sobre una superficie plana que mira a +Z (fichas, cartas, cajas). */
export function caraPlana(Cf) {
  return { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.002]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
}
/** Cara sobre un cilindro vertical de radio r (tazas, jarras, latas…). */
export function caraCilindro(Cf, r) {
  return { c: Cf, sup: (x, y, h = 0) => { const a = x / r; const n = [Math.sin(a), 0, Math.cos(a)], X = [Math.cos(a), 0, -Math.sin(a)];
    return { p: [Cf[0] + Math.sin(a) * (r - h + 0.002), Cf[1] + y, Cf[2] + Math.cos(a) * (r - h + 0.002)], n, B: [X, [0, 1, 0], n], X, Y: [0, 1, 0] }; } };
}
