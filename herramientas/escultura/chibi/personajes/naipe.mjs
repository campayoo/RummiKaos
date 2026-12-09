// naipe.mjs — As de Oros: una carta de baraja española que presume de ser la más valiosa del mazo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'naipe', nombre: 'As de Oros', bio: 'Vale once en el tute y lo dice cada vez que puede.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#f8f4ea';
  const B = cuerpo(E, { piel: BL, ropa: BL, matRopa: 'papel', pantalon: '#8a1a24', zapato: '#e0b040', suela: '#8a1a24', cordones: '#8a1a24', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  const c = E.pieza('carta', 'papel', { resolucion: res(0.004) }).pincel({ color: BL, tex: 'liso', k: 0.004 });
  const C = [0, 0.55, 0];
  c.caja(C, [0.17, 0.3, 0.012], { redondeo: 0.01 });
  c.caja(suma(C, [0, 0, 0.012]), [0.15, 0.28, 0.001], { op: 'pinta', color: '#c8242e', suave: 0.002 });
  c.caja(suma(C, [0, 0, 0.013]), [0.14, 0.27, 0.001], { op: 'pinta', color: BL, suave: 0.002 });
  const oro = E.pieza('oro', 'oro', { resolucion: res(0.003) }).pincel({ color: '#e0b040', k: 0.003 });
  oro.cilindro(suma(C, [0, -0.1, 0.018]), 0.08, 0.006, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  oro.toro(suma(C, [0, -0.1, 0.022]), 0.06, 0.006, { color: '#c8242e', base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  for (const [x, y] of [[-0.11, 0.24], [0.11, -0.24]]) oro.cilindro(suma(C, [x, y, 0.016]), 0.018, 0.003, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  const F = caraPlana(suma(C, [0, 0.1, 0.014]));
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.02, ancho: 0.026, alto: 0.032, iris: '#b8801a' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.06, alza: 0.012, grosor: 0.007, color: '#5a2a10' });
  boca(P.boca, F, { y: -0.06, tipo: 'chula', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['carta', 'oro'] });
  return E;
}
