// leon.mjs — Melenas: un león campeón retirado del circuito de cartas. Melena enorme, ego más grande.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'leon', nombre: 'Melenas', bio: 'Campeón de 1987. Te lo contará. Dos veces por partida.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ORO = '#e0a848', MEL = '#9a4a1a';
  const B = cuerpo(E, { piel: ORO, ropa: '#7a1a24', pantalon: '#2a2030', zapato: '#f2ece2', suela: '#7a1a24', cordones: '#7a1a24', guantes: ORO, matGuantes: 'pelo', sinCuello: true, ancho: 1.1 });
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.155, 0.13], { k: 0.04 });
  const med = E.pieza('medalla', 'oro', { resolucion: res(0.003) }).pincel({ color: '#e0b84a', k: 0.003 });
  med.cadena([[-0.06, 0.44, 0.08], [0, 0.36, 0.14], [0.06, 0.44, 0.08]], 0.004, 0.004, { color: '#2a5aa8', tex: 'tela' });
  med.cilindro([0, 0.34, 0.145], 0.028, 0.005, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.19, 0.18, 0.17], nariz: false });
  const C = F.c;
  const mel = E.pieza('melena', 'pelo', { resolucion: res(0.006) }).pincel({ color: MEL, tex: 'pelo', k: 0.03 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mel.elipsoide(suma(C, [Math.cos(a) * 0.2, Math.sin(a) * 0.19 + 0.01, -0.04]), [0.08, 0.08, 0.07], {}); }
  mel.elipsoide(suma(C, [0, 0.02, -0.08]), [0.24, 0.23, 0.12], {});
  B.piel.elipsoide(suma(C, [0, -0.07, 0.13]), [0.1, 0.07, 0.07], { color: '#f2d8a0', k: 0.03 });
  B.piel.elipsoide(suma(C, [0, -0.03, 0.19]), [0.03, 0.022, 0.02], { color: '#5a2a1a', k: 0.01 });
  for (const s of [-1, 1]) B.piel.esfera(suma(C, [s * 0.13, 0.15, 0.0]), 0.045, { k: 0.02 });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.04, ancho: 0.024, alto: 0.026, iris: '#b8801a' });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.075, alza: -0.008, grosor: 0.01, color: MEL });
  boca(P.boca, F, { y: -0.12, tipo: 'dientes', ancho: 0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['melena'] });
  return E;
}
