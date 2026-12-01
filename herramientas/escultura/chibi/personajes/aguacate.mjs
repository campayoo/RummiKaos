// aguacate.mjs — Guaca: medio aguacate muy satisfecho con su hueso-barriga.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';

export const ficha = { id: 'aguacate', nombre: 'Guaca', bio: 'Tiene un hueso en la barriga y un as en la manga.', altura: 0.95 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#3d6b2c';
  const B = cuerpo(E, { piel: PIEL, ropa: PIEL, matRopa: 'piel', pantalon: PIEL, matPantalon: 'piel', zapato: '#f0a030', suela: '#ffffff',
    sinCuello: true, sinTronco: true, hombroX: 0.17, hombroY: 0.42, grosorBrazo: 0.8, grosorPierna: 0.85, caderaX: 0.08 });
  const cu = B.ropa;
  cu.elipsoide([0, 0.43, 0], [0.205, 0.25, 0.165], { k: 0.04 });
  cu.esfera([0, 0.66, -0.005], 0.145, { k: 0.1 });
  // pulpa por delante: borde amarillento y centro verde clarito
  cu.elipsoide([0, 0.47, 0.145], [0.19, 0.295, 0.055], { op: 'pinta', color: '#2a4c1e', suave: 0.008 });
  cu.elipsoide([0, 0.47, 0.15], [0.18, 0.28, 0.05], { op: 'pinta', color: '#e3ec8a', suave: 0.012 });
  cu.elipsoide([0, 0.46, 0.165], [0.16, 0.25, 0.04], { op: 'pinta', color: '#bfdc74', suave: 0.02 });
  // el hueso, como una barriga
  const hueso = E.pieza('hueso', { rugosidad: 0.25, metal: 0, nombre: 'hueso' }, { resolucion: res(0.005) }).pincel({ color: '#8a5230', tex: 'liso', k: 0.01 });
  hueso.esfera([0, 0.36, 0.115], 0.088, {});
  hueso.elipsoide([-0.03, 0.39, 0.19], [0.02, 0.014, 0.01], { op: 'pinta', color: '#c08458', suave: 0.01 });
  const F = cara([0, 0.58, 0.0], [0.19, 0.4, 0.168]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.072, y: 0.025, ancho: 0.034, alto: 0.046 });
  boca(P.boca, F, { y: -0.035, tipo: 'gato', ancho: 0.026 });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.072, alza: -0.006, color: '#2a4a1c' });
  mofletes(cu, F, { sep: 0.12, y: -0.01, color: '#ff9a8a' });
  esqueleto(E, B.J, B.P, { tope: 0.82, cabezaPiezas: [] });
  return E;
}
