// domino.mjs — Doble Seis: una ficha de dominó, primo lejano del Rummikub. Cree que su juego es mejor.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'domino', nombre: 'Doble Seis', bio: 'Primo lejano del Rummikub. No para de decir que su juego es mejor.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#1c1c22', ropa: '#1c1c22', matRopa: 'piel', pantalon: '#3a3a44', zapato: '#f2ece2', suela: '#1c1c22', cordones: '#1c1c22', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.38, hombroX: 0.15 });
  const C = [0, 0.55, 0];
  const d = E.pieza('ficha', 'piel', { resolucion: res(0.005) }).pincel({ color: '#141418', tex: 'liso', k: 0.02 });
  d.caja(C, [0.15, 0.32, 0.06], { k: 0.04 });
  d.caja(suma(C, [0, 0, 0.06]), [0.13, 0.004, 0.004], { op: 'pinta', color: '#c9a24a', suave: 0.003 });
  d.esfera(suma(C, [0, 0, 0.062]), 0.014, { color: '#c9a24a' });
  const pun = E.pieza('puntos', 'piel', { resolucion: res(0.003) }).pincel({ color: '#f6f2ea', tex: 'liso', k: 0.002 });
  for (const [x, y] of [[-0.07, -0.08], [0.07, -0.08], [-0.07, -0.16], [0.07, -0.16], [-0.07, -0.24], [0.07, -0.24]]) pun.cilindro(suma(C, [x, y, 0.06]), 0.02, 0.006, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  const Cf = suma(C, [0, 0.16, 0.062]);
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.002]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.02, ancho: 0.026, alto: 0.034, color: '#f6f2ea', iris: '#5aa0d8' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.06, alza: 0.01, grosor: 0.007, color: '#f6f2ea' });
  boca(P.boca, F, { y: -0.06, tipo: 'chula', ancho: 0.03, color: '#f6f2ea' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['ficha', 'puntos'] });
  return E;
}
