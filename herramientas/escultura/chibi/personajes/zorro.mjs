// zorro.mjs — Raposo: un zorro trilero con chaleco de cuadros y una carta escondida detrás de la oreja.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'zorro', nombre: 'Raposo', bio: 'Trilero de feria. ¿Dónde está la ficha? No donde tú crees.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const NAR = '#d8702a', BLANCO = '#f4eee4';
  const B = cuerpo(E, { piel: NAR, ropa: '#5a6a3a', pantalon: '#3a3040', zapato: '#4a2a1a', suela: '#2a1810', cordones: '#4a2a1a', guantes: '#2a1e1e', matGuantes: 'pelo', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  for (const k of [-1, 1]) B.ropa.cono([k * 0.035, 0.45, 0.115], [0, 0.32, 0.14], 0.012, 0.012, { op: 'pinta', color: '#f2ece2', suave: 0.004 }); // la camisa en V
  B.ropa.cono([0, 0.45, 0.115], [0, 0.34, 0.14], 0.03, 0.006, { op: 'pinta', color: '#f2ece2', suave: 0.004 });
  for (let i = -3; i <= 3; i++) { B.ropa.cono([i * 0.04, 0.17, 0.12], [i * 0.04, 0.44, 0.12], 0.003, 0.003, { op: 'pinta', color: '#c9a24a', suave: 0.002 }); B.ropa.cono([-0.16, 0.2 + (i + 3) * 0.04, 0.1], [0.16, 0.2 + (i + 3) * 0.04, 0.1], 0.003, 0.003, { op: 'pinta', color: '#c9a24a', suave: 0.002 }); }
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.21, 0.18, 0.18], nariz: false });
  const C = F.c;
  B.piel.cono(suma(C, [0, -0.03, 0.08]), suma(C, [0, -0.05, 0.27]), 0.09, 0.02, { k: 0.04 });
  B.piel.esfera(suma(C, [0, -0.045, 0.275]), 0.022, { color: '#1a1416', k: 0.01 });
  B.piel.elipsoide(suma(C, [0, -0.1, 0.13]), [0.13, 0.06, 0.1], { op: 'pinta', color: BLANCO, suave: 0.02 });
  for (const s of [-1, 1]) { B.piel.cono(suma(C, [s * 0.12, 0.14, -0.02]), suma(C, [s * 0.18, 0.31, -0.03]), 0.07, 0.008, { k: 0.03 }); B.piel.cono(suma(C, [s * 0.15, 0.25, -0.02]), suma(C, [s * 0.18, 0.31, -0.03]), 0.025, 0.006, { op: 'pinta', color: '#2a1e1e', suave: 0.01 }); }
  const cola = E.pieza('cola', 'pelo', { resolucion: res(0.006) }).pincel({ color: NAR, tex: 'liso', k: 0.03 });
  cola.cadena([[0, 0.2, -0.1], [0.1, 0.2, -0.22], [0.2, 0.3, -0.26]], 0.04, 0.07, {});
  cola.esfera([0.23, 0.33, -0.27], 0.055, { color: BLANCO, k: 0.03 });
  const car = E.pieza('carta', 'papel', { resolucion: res(0.003) }).pincel({ color: '#fbfaf6', tex: 'liso', k: 0.002 });
  car.caja(suma(C, [-0.19, 0.05, -0.03]), [0.035, 0.05, 0.003], { base: [[0.7, 0.7, 0], [-0.7, 0.7, 0], [0, 0, 1]] });
  car.esfera(suma(C, [-0.19, 0.05, -0.025]), 0.012, { op: 'pinta', color: '#c8242e', suave: 0.004 });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.085, y: 0.03, ancho: 0.024, alto: 0.03, iris: '#c9862a' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.085, alza: -0.016, grosor: 0.007, color: '#4a2a14' });
  boca(P.boca, F, { y: -0.1, tipo: 'chula', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['carta'] });
  return E;
}
