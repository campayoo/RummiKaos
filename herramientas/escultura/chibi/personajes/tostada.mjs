// tostada.mjs — Tostadín: una rebanada de pan tostado con un trozo de mantequilla derritiéndose en la cabeza.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';

export const ficha = { id: 'tostada', nombre: 'Tostadín', bio: 'Siempre cae del lado de la mantequilla. Y de las fichas buenas.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const CORTEZA = '#b8713a', MIGA = '#f4d79c';
  const B = cuerpo(E, { piel: CORTEZA, ropa: CORTEZA, matRopa: 'piel', pantalon: CORTEZA, matPantalon: 'piel', colorBrazos: CORTEZA, matBrazos: 'piel',
    zapato: '#3d8fd6', suela: '#ffffff', guantes: '#ffffff', sinCuello: true, sinTronco: true, hombroX: 0.19, hombroY: 0.46, grosorBrazo: 0.75, grosorPierna: 0.75, caderaX: 0.07 });
  // la rebanada: un rectángulo con la parte de arriba abombada
  const pan = B.ropa;
  pan.caja([0, 0.47, 0], [0.2, 0.27, 0.065], { redondeo: 0.05, k: 0.02 });
  pan.elipsoide([0, 0.74, 0], [0.235, 0.125, 0.065], { k: 0.04 });
  // tostado más oscuro en los bordes
  for (const z of [0.07, -0.07]) pan.caja([0, 0.47, z], [0.18, 0.26, 0.014], { op: 'pinta', color: '#d9a35e', redondeo: 0.04, suave: 0.012 });
  // miga por delante y por detrás (más clarita), con agujeritos
  for (const z of [0.07, -0.07]) {
    pan.caja([0, 0.47, z], [0.165, 0.24, 0.012], { op: 'pinta', color: MIGA, redondeo: 0.03, suave: 0.012 });
    pan.elipsoide([0, 0.74, z], [0.2, 0.095, 0.012], { op: 'pinta', color: MIGA, suave: 0.012 });
  }
  [[0.12, 0.3], [-0.13, 0.36], [0.1, 0.62], [-0.06, 0.28], [0.14, 0.8], [-0.15, 0.7]].forEach(([x, y]) => pan.esfera([x, y, 0.07], 0.009, { op: 'pinta', color: '#d9b06a', suave: 0.005 }));
  // mantequilla derritiéndose
  const man = E.pieza('mantequilla', { rugosidad: 0.22, metal: 0, nombre: 'mantequilla' }, { resolucion: res(0.005) }).pincel({ color: '#ffe680', tex: 'liso', k: 0.02 });
  man.caja([0.02, 0.86, 0.0], [0.075, 0.022, 0.055], { redondeo: 0.015, base: [[0.97, 0.24, 0], [-0.24, 0.97, 0], [0, 0, 1]] });
  man.cadena([[0.04, 0.85, 0.05], [0.05, 0.83, 0.07], [0.055, 0.79, 0.075]], [0.022, 0.016, 0.014], 0, { k: 0.02 });
  man.esfera([0.055, 0.785, 0.076], 0.016, {});
  const F = cara([0, 0.5, 0.0], [0.22, 0.6, 0.08]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.02 });
  boca(P.boca, F, { y: -0.07, tipo: 'abierta', ancho: 0.045 });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.08, alza: 0.012, color: '#6a3a18' });
  mofletes(pan, F, { sep: 0.13, y: -0.035, color: '#ff8f7a' });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['mantequilla'] });
  return E;
}
