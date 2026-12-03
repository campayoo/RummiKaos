// lobo.mjs — DJ Aullido: un lobo pinchadiscos con cascos enormes y camiseta de rayas. Pone música cada ronda.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'lobo', nombre: 'DJ Aullido', bio: 'Pincha música entre turno y turno. Cuando gana, aúlla.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const GRIS = '#7a7680', CLARO = '#d8d2c8';
  const B = cuerpo(E, { piel: GRIS, ropa: '#1c1c22', pantalon: '#2a3a5a', zapato: '#f2ece2', suela: '#7a4ad8', cordones: '#7a4ad8', guantes: GRIS, matGuantes: 'pelo', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  for (let i = 0; i < 4; i++) B.ropa.toro([0, 0.22 + i * 0.05, 0], 0.13 + (i === 1 || i === 2 ? 0.01 : 0), 0.008, { op: 'pinta', color: '#2fd8c8', suave: 0.004 });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.21, 0.19, 0.18], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.05, 0.15]), [0.09, 0.07, 0.1], { color: CLARO, k: 0.03 }); // hocico
  B.piel.esfera(suma(C, [0, -0.02, 0.25]), 0.025, { color: '#1a1416', k: 0.01 });
  for (const s of [-1, 1]) { B.piel.cono(suma(C, [s * 0.12, 0.14, -0.02]), suma(C, [s * 0.17, 0.3, -0.04]), 0.06, 0.01, { k: 0.03 }); B.piel.elipsoide(suma(C, [s * 0.15, -0.06, 0.08]), [0.06, 0.05, 0.05], { op: 'pinta', color: CLARO, suave: 0.02 }); }
  // cascos de DJ
  const cas = E.pieza('cascos', 'piel', { resolucion: res(0.004) }).pincel({ color: '#1c1c22', tex: 'liso', k: 0.006 });
  cas.toro(suma(C, [0, 0.0, -0.02]), 0.225, 0.016, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  for (const s of [-1, 1]) { cas.cilindro(suma(C, [s * 0.215, -0.02, 0]), 0.07, 0.035, { base: [[0, 1, 0], [s, 0, 0], [0, 0, 1]] }); cas.esfera(suma(C, [s * 0.255, -0.02, 0]), 0.03, { op: 'pinta', color: '#2fd8c8', suave: 0.01 }); }
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.03, ancho: 0.026, alto: 0.032, iris: '#c9a23a' });
  cejas(P.rasgos, F, { y: 0.08, sep: 0.08, alza: -0.01, grosor: 0.008, color: '#3a3640' });
  boca(P.boca, F, { y: -0.1, tipo: 'chula', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['cascos'] });
  return E;
}
