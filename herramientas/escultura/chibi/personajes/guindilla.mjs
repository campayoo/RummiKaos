// guindilla.mjs — Guindi: una guindilla que pica tanto que suda y le sale fuego por la cabeza.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';
export const ficha = { id: 'guindilla', nombre: 'Guindi', bio: 'Se enfada si pierde. Y si gana. Y si nada.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#e8301f';
  const B = cuerpo(E, { piel: ROJO, ropa: ROJO, matRopa: 'piel', pantalon: ROJO, matPantalon: 'piel', colorBrazos: ROJO, matBrazos: 'piel',
    zapato: '#2b2b38', suela: '#ffd23f', sinCuello: true, sinTronco: true, hombroX: 0.14, hombroY: 0.43, grosorBrazo: 0.8, grosorPierna: 0.75, caderaX: 0.065 });
  const g = B.ropa;
  // cuerpo de guindilla: gordita arriba, se afila y se curva abajo
  g.cadena([[0.0, 0.73, 0], [0, 0.5, 0.01], [0.0, 0.3, 0.02]], 0.165, 0.13, { k: 0.04 });
  g.cadena([[0, 0.3, 0.02], [0.03, 0.2, 0.06], [0.1, 0.17, 0.12]], 0.12, 0.03, { k: 0.04 });
  g.elipsoide([0, 0.73, 0], [0.165, 0.09, 0.165], { k: 0.03 });
  g.cadena([[-0.1, 0.72, 0.12], [-0.12, 0.6, 0.13]], 0.016, 0.012, { op: 'pinta', color: '#ff8a70', suave: 0.01 });
  // rabito verde con hojas
  const v = E.pieza('rabito', 'piel', { resolucion: res(0.0055) }).pincel({ color: '#3f9a3a', tex: 'liso', k: 0.02 });
  v.elipsoide([0, 0.81, 0], [0.12, 0.03, 0.12], {});
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; v.elipsoide([Math.cos(a) * 0.09, 0.8, Math.sin(a) * 0.09], [0.05, 0.02, 0.05], {}); }
  v.cadena([[0, 0.82, 0], [0.01, 0.9, 0], [0.05, 0.95, -0.02]], 0.022, 0.016, {});
  // llamitas y gotas de sudor
  const fu = E.pieza('fuego', 'piel', { resolucion: res(0.005) }).pincel({ color: '#ff9a1f', tex: 'liso', k: 0.02 });
  for (const [x, z, h] of [[-0.09, 0.03, 0.12], [0.1, 0.0, 0.1], [0.0, -0.08, 0.14]]) {
    fu.cono([x, 0.83, z], [x * 1.3, 0.83 + h, z * 1.3], 0.04, 0.004, {});
    fu.cono([x, 0.84, z + 0.012], [x * 1.25, 0.82 + h * 0.65, z * 1.3 + 0.012], 0.022, 0.003, { color: '#ffe14a' });
  }
  const sud = E.pieza('sudor', 'ojo', { resolucion: res(0.0035) }).pincel({ color: '#7fd6ff', tex: 'liso', k: 0.004 });
  for (const [x, y] of [[0.17, 0.7], [-0.175, 0.62]]) { sud.esfera([x, y, 0.06], 0.02, {}); sud.cono([x, y + 0.008, 0.06], [x, y + 0.045, 0.06], 0.018, 0.002, {}); }
  const F = cara([0, 0.6, 0.02], [0.16, 0.26, 0.17]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.02, ancho: 0.034, alto: 0.044 });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.068, alza: -0.022, grosor: 0.013, color: '#5a1410' });
  boca(P.boca, F, { y: -0.08, tipo: 'abierta', ancho: 0.05 });
  mofletes(g, F, { sep: 0.11, y: -0.05, color: '#ff9a7a' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['rabito', 'fuego', 'sudor'] });
  return E;
}
