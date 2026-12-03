// gata.mjs — La Gata: gata negra jugadora de póker, visera verde, tirantes y la cola siempre enroscada en la silla.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'gata', nombre: 'La Gata', bio: 'Siete vidas, siete partidas a la vez. Da mala suerte… a los demás.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const NEGRO = '#1e1c22';
  const B = cuerpo(E, { piel: NEGRO, ropa: '#e8e2d6', pantalon: '#2a2630', zapato: '#7a1f2a', suela: '#2a1418', cordones: '#7a1f2a', guantes: NEGRO, matGuantes: 'pelo', sinCuello: false });
  // camisa blanca con tirantes rojos y ligas en los brazos
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  const tir = E.pieza('tirantes', 'cuero', { resolucion: res(0.004) }).pincel({ color: '#2a2630', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) tir.cadena([[s * 0.07, 0.42, 0.07], [s * 0.07, 0.36, 0.118], [s * 0.065, 0.28, 0.128], [s * 0.06, 0.21, 0.11]], 0.009, 0.009, {});
  for (const s of [-1, 1]) tir.cilindro([s * 0.065, 0.25, 0.13], 0.012, 0.004, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], color: '#c9a24a' });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.23, 0.19, 0.19], nariz: 0.016, narizY: -0.045, colorNariz: '#d87a8a' });
  const C = F.c;
  for (const s of [-1, 1]) {
    B.piel.cono(suma(C, [s * 0.14, 0.13, -0.01]), suma(C, [s * 0.18, 0.27, -0.02]), 0.065, 0.008, { k: 0.03 }); // orejas
    B.piel.cono(suma(C, [s * 0.145, 0.15, 0.015]), suma(C, [s * 0.172, 0.24, 0.01]), 0.035, 0.005, { op: 'pinta', color: '#4a2a34', suave: 0.01 });
  }
  // visera verde de jugador de cartas
  const vis = E.pieza('visera', 'piel', { resolucion: res(0.004) }).pincel({ color: '#1f6a3a', tex: 'liso', k: 0.004 });
  vis.toro(suma(C, [0, 0.1, -0.01]), 0.2, 0.012, {});
  vis.elipsoide(suma(C, [0, 0.105, 0.19]), [0.16, 0.014, 0.1], { k: 0.01 });
  // bigotes
  const big = E.pieza('bigotes', 'hueso', { resolucion: res(0.0025) }).pincel({ color: '#e8e2d6', tex: 'liso', k: 0.001 });
  for (const s of [-1, 1]) for (const dy of [-0.01, 0.012]) { const a = F.sup(s * 0.06, -0.055 + dy, 0).p; big.cono(a, suma(a, [s * 0.13, dy * 1.5, -0.02]), 0.0025, 0.0015, {}); }
  // cola larga en S
  const cola = E.pieza('cola', 'pelo', { resolucion: res(0.006) }).pincel({ color: NEGRO, tex: 'liso', k: 0.03 });
  cola.cadena([[0, 0.2, -0.1], [0.08, 0.17, -0.2], [0.16, 0.28, -0.25], [0.14, 0.42, -0.24], [0.08, 0.46, -0.2]], 0.03, 0.022, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.085, y: 0.005, ancho: 0.04, alto: 0.042, color: '#e8c23a', iris: '#2a8a4a' });
  for (const s of [-1, 1]) { const o = F.sup(s * 0.085, 0.005, -0.012); P.rasgos.elipsoide(o.p, [0.008, 0.032, 0.006], { base: o.B, color: '#0a0a0c' }); } // pupila rasgada
  cejas(P.rasgos, F, { y: 0.07, sep: 0.085, alza: -0.012, grosor: 0.006, color: '#4a4650' });
  boca(P.boca, F, { y: -0.08, tipo: 'gato', ancho: 0.025, color: '#d87a8a' });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['visera', 'bigotes'] });
  return E;
}
