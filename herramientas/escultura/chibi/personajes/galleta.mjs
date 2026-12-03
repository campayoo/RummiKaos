// galleta.mjs — Chips: una galleta redonda con pepitas de chocolate y un mordisco. Juega desmigajándose.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'galleta', nombre: 'Chips', bio: 'Deja migas por toda la mesa. Así sabe por dónde ha pasado cada ficha.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const GAL = '#d8a060';
  const B = cuerpo(E, { piel: GAL, ropa: GAL, matRopa: 'piel', pantalon: '#2a4a6a', zapato: '#e8e2d6', suela: '#7a4a2a', cordones: '#7a4a2a', guantes: GAL, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.22, caderaX: 0.08 });
  const C = [0, 0.48, 0], EJE = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  B.ropa.cilindro(C, 0.27, 0.05, { base: EJE, redondeo: 0.045, k: 0.02 });
  B.ropa.esfera([0.24, 0.68, 0], 0.08, { op: 'resta', k: 0.01 });
  B.ropa.esfera([0.3, 0.6, 0], 0.06, { op: 'resta', k: 0.01 });
  let n = 13; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const cho = E.pieza('chocolate', 'piel', { resolucion: res(0.004) }).pincel({ color: '#3a2014', tex: 'liso', k: 0.004 });
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, rr = 0.07 + r() * 0.17, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (Math.abs(x) < 0.13 && y > -0.12 && y < 0.08) continue; if (x > 0.17 && y > 0.07) continue; for (const z of [0.05, -0.05]) cho.elipsoide(suma(C, [x, y, z]), [0.022, 0.018, 0.012], {}); }
  for (let i = 0; i < 30; i++) B.ropa.esfera(suma(C, [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 0.052]), 0.008, { op: 'pinta', color: '#b87a3a', suave: 0.006 });
  const Cf = suma(C, [0, -0.02, 0.055]);
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.004]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.02, ancho: 0.028, alto: 0.036 });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.065, alza: 0.01, grosor: 0.007, color: '#6a3a14' });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.035 });
  mofletes(B.ropa, F, { sep: 0.11, y: -0.03, color: '#e87a5a' });
  esqueleto(E, B.J, B.P, { tope: 0.8, cabezaPiezas: ['chocolate'] });
  return E;
}
