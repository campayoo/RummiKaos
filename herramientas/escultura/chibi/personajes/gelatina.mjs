// gelatina.mjs — Tembleque: un flan de gelatina verde lima con una guinda encima. Tiembla por todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';
export const ficha = { id: 'gelatina', nombre: 'Tembleque', bio: 'Tiembla cuando miente. O sea, siempre.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VERDE = '#7fe05a', CLARO = '#b9f59a';
  const B = cuerpo(E, { piel: VERDE, ropa: VERDE, matRopa: 'piel', pantalon: VERDE, matPantalon: 'piel', colorBrazos: VERDE, matBrazos: 'piel',
    zapato: '#ff5fa2', suela: '#ffffff', sinCuello: true, sinTronco: true, hombroX: 0.2, hombroY: 0.42, grosorBrazo: 0.8, grosorPierna: 0.7, caderaX: 0.08 });
  const g = B.ropa;
  // molde de flan: cono truncado con anillos
  g.cono([0, 0.27, 0], [0, 0.66, 0], 0.25, 0.19, { k: 0.03 });
  g.elipsoide([0, 0.68, 0], [0.19, 0.06, 0.19], { k: 0.04 });
  for (const [y, r] of [[0.33, 0.25], [0.46, 0.232], [0.58, 0.212]]) g.toro([0, y, 0], r, 0.022, { k: 0.03 });
  // brillo de gelatina
  g.cadena([[-0.13, 0.62, 0.13], [-0.17, 0.5, 0.16], [-0.19, 0.36, 0.17]], 0.018, 0.012, { op: 'pinta', color: '#ecffe0', suave: 0.01 });
  g.esfera([-0.12, 0.66, 0.12], 0.018, { op: 'pinta', color: '#ffffff', suave: 0.008 });
  // nata y guinda
  const nata = E.pieza('nata', 'piel', { resolucion: res(0.005) }).pincel({ color: '#fffaf0', tex: 'liso', k: 0.02 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; nata.esfera([Math.cos(a) * 0.06, 0.775, Math.sin(a) * 0.07], 0.06, {}); }
  nata.cono([0, 0.78, 0], [0, 0.85, 0], 0.06, 0.02, {});
  const gui = E.pieza('guinda', 'piel', { resolucion: res(0.004) }).pincel({ color: '#e0203a', tex: 'liso', k: 0.01 });
  gui.esfera([0, 0.9, 0], 0.05, {});
  gui.esfera([-0.018, 0.918, 0.035], 0.012, { op: 'pinta', color: '#ffb0b8', suave: 0.006 });
  gui.cadena([[0, 0.94, 0], [0.02, 0.99, -0.01], [0.05, 1.02, -0.02]], 0.007, 0.006, { color: '#4a7a22' });
  const F = cara([0, 0.44, 0.012], [0.235, 0.3, 0.248]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.085, y: 0.03, ancho: 0.038, alto: 0.05 });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.055 });
  cejas(P.rasgos, F, { y: 0.11, sep: 0.085, alza: 0.016, color: '#2f7a1c' });
  mofletes(g, F, { sep: 0.14, y: -0.03, color: '#ff8fa8' });
  esqueleto(E, B.J, B.P, { tope: 1.04, cabezaPiezas: ['nata', 'guinda'] });
  return E;
}
