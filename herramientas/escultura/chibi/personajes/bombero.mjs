// bombero.mjs — Manguera: una bombera con casco y chaqueta de bandas. Apaga cualquier jugada que arda.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'bombero', nombre: 'Manguera', bio: 'Si alguien va ganando mucho, ella apaga el fuego. Como sea.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#c88a5a', AM = '#e0b030';
  const B = cuerpo(E, { piel: PIEL, ropa: '#3a3a30', pantalon: '#3a3a30', zapato: '#1a1a1a', suela: '#c8242e', cordones: '#1a1a1a', guantes: '#d8a020', matGuantes: 'cuero', puno: AM });
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.155, 0.13], { k: 0.04 });
  for (const y of [0.2, 0.36]) B.ropa.toro([0, y, 0], y < 0.3 ? 0.148 : 0.138, 0.012, { op: 'pinta', color: AM, suave: 0.003 });
  for (const s of [-1, 1]) B.pant.toro([s * 0.066, 0.12, 0.0], 0.046, 0.008, { op: 'pinta', color: AM, suave: 0.003 });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.18], nariz: 0.016 });
  const C = F.c;
  const pe = E.pieza('pelo', 'pelo', { resolucion: res(0.005) }).pincel({ color: '#2a1a12', tex: 'pelo', k: 0.02 });
  pe.elipsoide(suma(C, [0, 0.03, -0.04]), [0.21, 0.19, 0.17], {});
  pe.esfera(suma(C, [0, -0.08, -0.2]), 0.07, {});
  const ca = E.pieza('casco', 'piel', { resolucion: res(0.005) }).pincel({ color: '#c8242e', tex: 'liso', k: 0.02 });
  ca.casquete(suma(C, [0, 0.04, 0]), 0.22, [0, 1, 0], 0.06, {});
  ca.elipsoide(suma(C, [0, 0.07, -0.04]), [0.27, 0.02, 0.3], { k: 0.02 });
  ca.caja(suma(C, [0, 0.16, 0.19]), [0.05, 0.05, 0.01], { color: AM, base: [[1, 0, 0], [0, 0.9, 0.4], [0, -0.4, 0.9]] });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.01, ancho: 0.024, alto: 0.03, iris: '#4a2a1a' });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.075, alza: -0.008, grosor: 0.008, color: '#2a1a12' });
  boca(P.boca, F, { y: -0.1, tipo: 'sonrisa', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['pelo', 'casco'] });
  return E;
}
