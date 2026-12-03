// maceta.mjs — Potus: una planta de interior en su maceta de barro. Lleva años en la esquina de la taberna escuchándolo todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'maceta', nombre: 'Potus', bio: 'Lleva años en la esquina de la taberna. Lo ha oído todo. Todo.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BARRO = '#c06a3a';
  const B = cuerpo(E, { piel: BARRO, ropa: BARRO, matRopa: 'piel', pantalon: '#4a3a2a', zapato: '#3a2a1c', suela: '#7a5a3a', cordones: '#3a2a1c', guantes: '#5a9a3a', matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.38, colorBrazos: '#5a9a3a', matBrazos: 'piel' });
  B.ropa.cono([0, 0.2, 0], [0, 0.48, 0], 0.13, 0.18, { k: 0.02 });
  B.ropa.cilindro([0, 0.5, 0], 0.2, 0.04, { redondeo: 0.02 });
  B.ropa.cilindro([0, 0.54, 0], 0.17, 0.012, { op: 'resta' });
  B.ropa.cilindro([0, 0.535, 0], 0.172, 0.006, { color: '#3a2414' }); // tierra
  const hoj = E.pieza('hojas', 'piel', { resolucion: res(0.005) }).pincel({ color: '#4a9a3a', tex: 'liso', k: 0.01 });
  const L = [[0, 0.82, 0.02, 0], [-0.12, 0.74, 0.0, 1], [0.13, 0.76, -0.02, 2], [-0.06, 0.9, -0.04, 3], [0.08, 0.92, -0.02, 4], [-0.18, 0.62, 0.02, 5], [0.19, 0.64, 0.0, 6]];
  for (const [x, y, z, i] of L) { hoj.cono([0, 0.55, 0], [x * 0.7, y - 0.06, z], 0.008, 0.008, { color: '#3a7a2a' }); hoj.elipsoide([x, y, z], [0.06, 0.08, 0.018], { base: [[Math.cos(x * 4), Math.sin(x * 4), 0], [-Math.sin(x * 4), Math.cos(x * 4), 0], [0, 0, 1]], k: 0.01 }); hoj.cono([x, y - 0.06, z + 0.016], [x, y + 0.06, z + 0.016], 0.003, 0.002, { op: 'pinta', color: '#8acb6a', suave: 0.003 }); }
  const Cf = [0, 0.37, 0.16];
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.008]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.055, y: 0.02, ancho: 0.025, alto: 0.032 });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.055, alza: 0.008, grosor: 0.006, color: '#5a2a14' });
  boca(P.boca, F, { y: -0.05, tipo: 'gato', ancho: 0.02 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['hojas'] });
  return E;
}
