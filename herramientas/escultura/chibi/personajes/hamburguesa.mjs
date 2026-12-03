// hamburguesa.mjs — Doble: una hamburguesa de dos pisos con sésamo, lechuga que asoma y una sonrisa de oreja a oreja.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'hamburguesa', nombre: 'Doble', bio: 'Todo lo pide doble: fichas, minijuegos y revancha.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PAN = '#d8963e';
  const B = cuerpo(E, { piel: PAN, ropa: PAN, matRopa: 'piel', pantalon: '#3a2a20', zapato: '#c8242e', suela: '#f2ece2', cordones: '#f2ece2', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.4, hombroX: 0.2 });
  const H = B.ropa;
  H.elipsoide([0, 0.3, 0], [0.22, 0.06, 0.21], { k: 0.02 }); // pan de abajo
  const R = E.pieza('relleno', 'piel', { resolucion: res(0.005) }).pincel({ color: '#5a3020', tex: 'liso', k: 0.01 });
  R.cilindro([0, 0.37, 0], 0.22, 0.025, { redondeo: 0.02 }); // carne
  R.cilindro([0, 0.41, 0], 0.235, 0.008, { redondeo: 0.006, color: '#ffc83a' }); // queso
  for (const a of [0.5, 2.2, 4.0]) R.cono([Math.cos(a) * 0.2, 0.41, Math.sin(a) * 0.2], [Math.cos(a) * 0.26, 0.37, Math.sin(a) * 0.26], 0.025, 0.01, { color: '#ffc83a' });
  R.cilindro([0, 0.45, 0], 0.22, 0.025, { redondeo: 0.02 }); // carne 2
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; R.esfera([Math.cos(a) * 0.22, 0.485, Math.sin(a) * 0.22], 0.03, { color: '#5aa83a', k: 0.01 }); } // lechuga
  H.elipsoide([0, 0.58, 0], [0.235, 0.15, 0.225], { k: 0.02 }); // pan de arriba
  H.caja([0, 0.43, 0], [0.3, 0.06, 0.3], { op: 'resta', k: 0.01 });
  const ses = E.pieza('sesamo', 'piel', { resolucion: res(0.0025) }).pincel({ color: '#f6ead0', tex: 'liso', k: 0.001 });
  let n = 9; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, b = 0.35 + r() * 1.0; const p = [Math.cos(a) * Math.cos(b) * 0.235, 0.58 + Math.sin(b) * 0.15, Math.sin(a) * Math.cos(b) * 0.225]; if (p[2] > 0.1 && p[1] < 0.66) continue; ses.elipsoide(p, [0.008, 0.004, 0.005], {}); }
  const F = cara([0, 0.58, 0], [0.235, 0.15, 0.225]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.02, ancho: 0.028, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.08, alza: 0.008, grosor: 0.007, color: '#6a3a14' });
  boca(P.boca, F, { y: -0.075, tipo: 'abierta', ancho: 0.05 });
  esqueleto(E, B.J, B.P, { tope: 0.76, cabezaPiezas: ['sesamo'] });
  return E;
}
