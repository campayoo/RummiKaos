// koala.mjs — Modorro: un koala dormilón en pijama que se despierta justo a tiempo de ganar.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'koala', nombre: 'Modorro', bio: 'Parece dormido toda la partida. Luego cierra con una escalera de trece.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const GRIS = '#9a9aa2', CL = '#e0dcd8';
  const B = cuerpo(E, { piel: GRIS, ropa: '#8ab0d8', pantalon: '#8ab0d8', zapato: '#e8e0f0', suela: '#b8a8d0', cordones: '#b8a8d0', guantes: GRIS, matGuantes: 'pelo', sinCuello: true, ancho: 1.1 });
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.155, 0.13], { k: 0.04 });
  for (let i = 0; i < 6; i++) B.ropa.toro([0, 0.17 + i * 0.05, 0], 0.15 - Math.abs(i - 2.5) * 0.006, 0.004, { op: 'pinta', color: '#f2f0f8', suave: 0.003 }); // rayas del pijama
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.22, 0.19, 0.18], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.03, 0.17]), [0.045, 0.06, 0.04], { color: '#2a2628', k: 0.015 });
  const or = E.pieza('orejas', 'pelo', { resolucion: res(0.006) }).pincel({ color: GRIS, tex: 'pelo', k: 0.02 });
  for (const s of [-1, 1]) { or.elipsoide(suma(C, [s * 0.2, 0.1, -0.03]), [0.09, 0.09, 0.04], {}); or.elipsoide(suma(C, [s * 0.2, 0.1, 0.0]), [0.06, 0.06, 0.02], { op: 'pinta', color: CL, suave: 0.012 }); }
  const gor = E.pieza('gorro', 'tela', { resolucion: res(0.005) }).pincel({ color: '#8ab0d8', tex: 'tela', k: 0.02 });
  gor.cono(suma(C, [0, 0.13, -0.02]), suma(C, [0.18, 0.2, -0.12]), 0.12, 0.02, {});
  gor.esfera(suma(C, [0.2, 0.19, -0.13]), 0.03, { color: '#ffffff' });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.085, y: 0.03, ancho: 0.026, alto: 0.016, iris: '#3a3030' });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.085, alza: 0.0, grosor: 0.006, color: '#5a5a60' });
  boca(P.boca, F, { y: -0.12, tipo: 'o', ancho: 0.02 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['orejas', 'gorro'] });
  return E;
}
