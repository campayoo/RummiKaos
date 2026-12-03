// lata.mjs — Abollada: una lata de refresco que ha sobrevivido a tres fiestas. La anilla le hace de tupé.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'lata', nombre: 'Abollada', bio: 'Ha sobrevivido a tres fiestas y a un pisotón. A ti también te va a ganar.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#c8242e', ALU = '#c9ccd2';
  const B = cuerpo(E, { piel: ALU, ropa: ALU, matRopa: 'metal', pantalon: '#24262c', zapato: '#f2ece2', suela: '#c8242e', cordones: '#c8242e', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.42, hombroX: 0.16 });
  // la lata: cilindro con cuello y tapa de aluminio, abollada en un lado
  const lata = E.pieza('lata', 'piel', { resolucion: res(0.006) }).pincel({ color: ROJO, tex: 'liso', k: 0.01 });
  const C = [0, 0.48, 0];
  lata.cilindro(C, 0.15, 0.27, { redondeo: 0.03 });
  lata.esfera([-0.17, 0.55, 0.06], 0.06, { op: 'resta', k: 0.04 }); // la abolladura
  lata.esfera([0.12, 0.33, -0.1], 0.04, { op: 'resta', k: 0.03 });
  const tapa = B.ropa;
  tapa.cono([0, 0.74, 0], [0, 0.79, 0], 0.15, 0.12, { k: 0.01 });
  tapa.cilindro([0, 0.21, 0], 0.13, 0.03, { redondeo: 0.02 });
  tapa.toro([0, 0.795, 0], 0.115, 0.01, {});
  // franja blanca de la marca inventada (una onda)
  for (let i = 0; i <= 24; i++) { const a = -Math.PI * 0.9 + (i / 24) * Math.PI * 1.8; lata.esfera([Math.sin(a) * 0.15, 0.36 + Math.sin(a * 3) * 0.02, Math.cos(a) * 0.15], 0.018, { op: 'pinta', color: '#f2ece2', suave: 0.004 }); }
  // anilla levantada
  const an = E.pieza('anilla', 'metal', { resolucion: res(0.003) }).pincel({ color: '#d8dbe0', tex: 'liso', k: 0.003 });
  an.toro([0.0, 0.83, 0.02], 0.035, 0.007, { base: [[1, 0, 0], [0, 0.7, 0.7], [0, -0.7, 0.7]] });
  an.cono([0, 0.8, -0.02], [0, 0.82, 0.0], 0.008, 0.008, {});
  const Cf = [0, 0.56, 0.0];
  const F = { c: Cf, sup: (x, y, h = 0) => { const a = x / 0.15; const n = [Math.sin(a), 0, Math.cos(a)]; return { p: [Math.sin(a) * (0.15 - h), Cf[1] + y, Math.cos(a) * (0.15 - h)], n, B: [[Math.cos(a), 0, -Math.sin(a)], [0, 1, 0], n], X: [Math.cos(a), 0, -Math.sin(a)], Y: [0, 1, 0] }; } };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.055, y: 0.04, ancho: 0.028, alto: 0.036 });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.055, alza: 0.012, grosor: 0.007, color: '#f2ece2' });
  boca(P.boca, F, { y: -0.03, tipo: 'chula', ancho: 0.035, color: '#3a0a10' });
  esqueleto(E, B.J, B.P, { tope: 0.88, cabezaPiezas: ['lata', 'anilla'] });
  return E;
}
