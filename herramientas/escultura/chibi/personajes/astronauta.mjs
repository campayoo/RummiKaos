// astronauta.mjs — Órbita: un astronauta que juega con el casco puesto. Por si acaso.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'astronauta', nombre: 'Órbita', bio: 'Dice que en gravedad cero las fichas no se le caen. Aquí sí.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#eeeef0', PIEL = '#e8b898';
  const B = cuerpo(E, { piel: PIEL, ropa: BL, pantalon: BL, zapato: '#c9ccd2', suela: '#5a5a62', cordones: '#c9ccd2', guantes: BL, matGuantes: 'tela', ancho: 1.15, puno: '#e07a2a' });
  B.ropa.elipsoide([0, 0.3, 0], [0.16, 0.16, 0.14], { k: 0.04 });
  B.ropa.caja([0, 0.3, 0.13], [0.06, 0.05, 0.02], { color: '#5a6a8a', k: 0.01 });
  for (const [x, c] of [[-0.03, '#c8242e'], [0, '#3ab84a'], [0.03, '#3a7ee8']]) B.ropa.esfera([x, 0.31, 0.15], 0.009, { color: c });
  B.ropa.caja([0, 0.32, -0.15], [0.12, 0.13, 0.05], { color: '#d8d8dc', k: 0.02 }); // mochila
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.17, 0.16, 0.15], nariz: 0.015 });
  const C = F.c;
  const pe = E.pieza('pelo', 'pelo', { resolucion: res(0.005) }).pincel({ color: '#c8a050', tex: 'pelo', k: 0.02 });
  pe.elipsoide(suma(C, [0, 0.06, -0.03]), [0.175, 0.13, 0.15], {});
  const ca = E.pieza('casco', 'vidrio', { resolucion: res(0.006) }).pincel({ color: '#c8dcf0', tex: 'liso', k: 0.01 });
  ca.cascara(C, [0.25, 0.25, 0.24], 0.012, { color: '#f2f2f4' });
  ca.caja(suma(C, [0, 0, -0.2]), [0.32, 0.32, 0.25], { op: 'corta', k: 0.01 });
  ca.toro(suma(C, [0, 0, 0.04]), 0.235, 0.014, { color: '#c9ccd2', base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  ca.toro(suma(C, [0, -0.2, 0]), 0.16, 0.035, { color: BL });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.0, ancho: 0.022, alto: 0.028, iris: '#3a7ab8' });
  cejas(P.rasgos, F, { y: 0.05, sep: 0.065, alza: 0.012, grosor: 0.006, color: '#a87a30' });
  boca(P.boca, F, { y: -0.08, tipo: 'risa', ancho: 0.03 });
  mofletes(B.piel, F, { sep: 0.1, y: -0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['pelo', 'casco'] });
  return E;
}
