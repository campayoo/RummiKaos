// vaca.mjs — Lechera: una vaca granjera con peto vaquero, cencerro y una calma que desespera.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'vaca', nombre: 'Lechera', bio: 'Tarda cinco minutos en cada turno. Rumia la jugada. Literalmente.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#f4f0e8', NEG = '#2a2426', ROSA = '#f2b0b4';
  const B = cuerpo(E, { piel: BL, ropa: '#3a5a8a', pantalon: '#3a5a8a', zapato: '#4a3020', suela: '#2a1a12', cordones: '#c9a24a', guantes: NEG, matGuantes: 'piel', sinCuello: true, ancho: 1.15, manga: 'corta' });
  B.ropa.elipsoide([0, 0.3, 0], [0.155, 0.155, 0.13], { k: 0.04 });
  B.ropa.caja([0, 0.3, 0.11], [0.09, 0.08, 0.03], { color: '#34527e', k: 0.01 }); // peto
  for (const s of [-1, 1]) B.ropa.esfera([s * 0.07, 0.38, 0.13], 0.01, { color: '#c9a24a', tex: 'liso' });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.21, 0.19, 0.18], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0.08, 0.08, 0.1]), [0.09, 0.07, 0.06], { op: 'pinta', color: NEG, suave: 0.006 });
  B.piel.elipsoide(suma(C, [-0.15, -0.02, -0.06]), [0.06, 0.07, 0.07], { op: 'pinta', color: NEG, suave: 0.006 });
  B.piel.elipsoide(suma(C, [0, -0.08, 0.13]), [0.13, 0.07, 0.08], { color: ROSA, k: 0.03 });
  for (const s of [-1, 1]) {
    B.piel.esfera(suma(C, [s * 0.04, -0.08, 0.21]), 0.012, { op: 'resta', color: '#a86a70', k: 0.004 });
    B.piel.elipsoide(suma(C, [s * 0.22, 0.06, -0.01]), [0.06, 0.025, 0.035], { k: 0.02 });
  }
  const cu = E.pieza('cuernos', 'piel', { resolucion: res(0.004) }).pincel({ color: '#e8dcc0', tex: 'liso', k: 0.01 });
  for (const s of [-1, 1]) cu.cadena([suma(C, [s * 0.1, 0.15, -0.02]), suma(C, [s * 0.15, 0.2, -0.02]), suma(C, [s * 0.15, 0.25, 0.0])], 0.025, 0.01, {});
  const cen = E.pieza('cencerro', 'metal', { resolucion: res(0.003) }).pincel({ color: '#b8902a', k: 0.004 });
  cen.cono([0, 0.42, 0.12], [0, 0.36, 0.14], 0.02, 0.032, {});
  cen.toro([0, 0.45, 0.0], 0.1, 0.008, { color: '#5a2a1a', tex: 'cuero' });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.04, ancho: 0.026, alto: 0.03, iris: '#4a3a2a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.08, alza: 0.006, grosor: 0.006, color: '#6a5a50' });
  boca(P.boca, F, { y: -0.14, tipo: 'sonrisa', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['cuernos'] });
  return E;
}
