// queso.mjs — Gruyère: un triángulo de queso con agujeros bien grandes, chistera, monóculo y bastón. Se cree muy refinado.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, caraPlana } from '../base.mjs';
export const ficha = { id: 'queso', nombre: 'Gruyère', bio: 'Muy refinado. Tiene más agujeros en la estrategia que en el cuerpo.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const QUE = '#f8d25c', HUECO = '#dca43a', CORTEZA = '#e8962e';
  const B = cuerpo(E, { piel: QUE, ropa: QUE, matRopa: 'piel', pantalon: '#3a2a4a', zapato: '#1c1a1e', suela: '#3a3a40', cordones: '#1c1a1e', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.33, hombroX: 0.165 });
  // la porción: un triángulo grueso con las esquinas redondeadas (de abajo, ancho, a la punta de arriba)
  const Q = B.ropa, N = 44, Y0 = 0.19, Y1 = 0.8, ANCHO = 0.235, FONDO = 0.11;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, y = Y0 + (Y1 - Y0) * u, w = ANCHO * (1 - u) + 0.03;
    Q.caja([0, y, 0], [w, (Y1 - Y0) / N * 1.1, FONDO], { k: 0.03, redondeo: 0.02 });
    // corteza: una franja naranja a lo largo de los dos lados inclinados
    for (const s of [-1, 1]) Q.caja([s * (w - 0.006), y, 0], [0.012, (Y1 - Y0) / N * 1.1, FONDO + 0.003], { k: 0.012, redondeo: 0.008, color: CORTEZA });
  }
  Q.caja([0, Y0 + 0.006, 0], [ANCHO + 0.02, 0.012, FONDO + 0.003], { k: 0.015, redondeo: 0.01, color: CORTEZA }); // corteza de abajo
  // agujeros: grandes y bien visibles por delante, por los lados y por detrás (lejos de la cara)
  const agujeros = [
    [0.1, 0.58, FONDO, 0.042], [-0.05, 0.66, FONDO, 0.028], [0.15, 0.27, FONDO, 0.03], [-0.16, 0.24, FONDO, 0.026], [0.0, 0.215, FONDO, 0.022],
    [-0.13, 0.5, 0.03, 0.035], [0.12, 0.44, -0.04, 0.03], [0.0, 0.5, -FONDO, 0.05], [-0.09, 0.3, -FONDO, 0.04], [0.11, 0.3, -FONDO, 0.032], [0.03, 0.7, -0.03, 0.024],
  ];
  for (const [x, y, z, r] of agujeros) Q.esfera([x, y, z], r, { op: 'resta', k: 0.01, color: HUECO });
  // la chistera, ladeada en la punta
  const som = E.pieza('chistera', 'tela', { resolucion: res(0.004) }).pincel({ color: '#1e1a22', tex: 'liso', k: 0.004 });
  const P0 = [0.01, Y1 + 0.005, 0];
  som.cilindro(P0, 0.09, 0.008, { base: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] });
  som.cilindro(suma(P0, [0, 0.07, 0]), 0.056, 0.065, {});
  som.cilindro(suma(P0, [0, 0.022, 0]), 0.058, 0.013, { color: '#a8242e' });
  // monóculo: aro de oro con su cristal, en el ojo derecho, y la cadenita
  const Cf = [0, 0.4, FONDO + 0.004];
  const mon = E.pieza('monoculo', 'oro', { resolucion: res(0.0028) }).pincel({ color: '#d6ae4e', tex: 'liso', k: 0.002 });
  const ojoD = suma(Cf, [0.058, 0.03, 0.012]);
  mon.toro(ojoD, 0.036, 0.0055, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  mon.cadena([suma(ojoD, [0.036, -0.004, 0]), suma(ojoD, [0.07, -0.07, 0.004]), suma(ojoD, [0.05, -0.15, 0.004])], 0.0022, 0.0022, {});
  // pajarita
  const paj = E.pieza('pajarita', 'tela', { resolucion: res(0.0035) }).pincel({ color: '#a8242e', tex: 'liso', k: 0.004 });
  const pj = [0, 0.255, FONDO + 0.012];
  for (const s of [-1, 1]) paj.elipsoide(suma(pj, [s * 0.032, 0, 0]), [0.03, 0.022, 0.012], { k: 0.006 });
  paj.esfera(pj, 0.012, { color: '#7a1820' });
  // bastón en la mano izquierda
  const bas = E.pieza('baston', 'madera', { resolucion: res(0.004) }).pincel({ color: '#2a1a14', tex: 'liso', k: 0.003 });
  const m = B.J[1].mano;
  bas.cono(suma(m, [0, 0.03, 0.02]), [m[0] + 0.01, 0.0, m[2] + 0.04], 0.008, 0.008, {});
  bas.esfera(suma(m, [0, 0.045, 0.02]), 0.018, { color: '#d6ae4e' });
  // la cara, grande, en la parte ancha
  const F = caraPlana(Cf);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.058, y: 0.03, ancho: 0.03, alto: 0.04 });
  cejas(P.rasgos, F, { y: 0.088, sep: 0.06, alza: 0.012, grosor: 0.007, color: '#8a5a1a' });
  const big = E.pieza('bigote', 'pelo', { resolucion: res(0.0028) }).pincel({ color: '#5a3a1a', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) big.cadena([suma(Cf, [s * 0.006, -0.028, 0.008]), suma(Cf, [s * 0.045, -0.036, 0.01]), suma(Cf, [s * 0.075, -0.014, 0.008]), suma(Cf, [s * 0.072, 0.004, 0.006])], [0.012, 0.01, 0.006, 0.003], 0, {});
  boca(P.boca, F, { y: -0.068, tipo: 'chula', ancho: 0.026 });
  mofletes(Q, F, { sep: 0.1, y: -0.035, tam: 0.024 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['monoculo', 'bigote', 'chistera'] });
  return E;
}
