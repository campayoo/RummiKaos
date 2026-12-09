// taza.mjs — Cortado: una taza de café que nunca ha dormido. Ojeras, temblor y vapor por la cabeza.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'taza', nombre: 'Cortado', bio: 'Lleva despierto desde 2019. Juega rapidísimo. Demasiado.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#f4f0ea';
  const B = cuerpo(E, { piel: BL, ropa: BL, pantalon: '#4a3428', zapato: '#2a1c14', suela: '#f4f0ea', cordones: '#2a1c14', guantes: BL, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  const tz = E.pieza('taza', 'piel', { resolucion: res(0.005) }).pincel({ color: BL, tex: 'liso', k: 0.01 });
  const C = [0, 0.48, 0];
  tz.cono([0, 0.26, 0], [0, 0.68, 0], 0.13, 0.17, { k: 0.02 });
  tz.cilindro([0, 0.68, 0], 0.15, 0.04, { op: 'resta', k: 0.01 });
  tz.cilindro([0, 0.64, 0], 0.15, 0.004, { color: '#6a3a1a', k: 0.004 });
  tz.toro([0.19, 0.48, 0], 0.06, 0.02, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  tz.toro([0, 0.4, 0], 0.15, 0.006, { op: 'pinta', color: '#3a6ab8', suave: 0.003 });
  const va = E.pieza('vapor', 'vidrio', { resolucion: res(0.004) }).pincel({ color: '#e8eef4', tex: 'liso', k: 0.01 });
  va.cadena([[0.0, 0.7, -0.04], [0.05, 0.78, -0.04], [-0.02, 0.86, -0.04], [0.03, 0.94, -0.04]], 0.02, 0.006, {});
  const F = caraCilindro([0, 0.5, 0], 0.155);
  const P = piezasCara(E);
  for (const s of [-1, 1]) tz.elipsoide(F.sup(s * 0.06, -0.01).p, [0.035, 0.016, 0.01], { op: 'pinta', color: '#a898b0', suave: 0.01 }); // ojeras
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.03, ancho: 0.03, alto: 0.04, iris: '#6a3a1a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.06, alza: 0.02, grosor: 0.007, color: '#4a2a1a' });
  boca(P.boca, F, { y: -0.07, tipo: 'dientes', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['taza', 'vapor'] });
  return E;
}
