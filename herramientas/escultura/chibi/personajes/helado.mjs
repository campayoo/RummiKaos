// helado.mjs — Cucurucho: un helado de tres bolas que se derrite cuando se pone nervioso.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'helado', nombre: 'Cucurucho', bio: 'Se derrite cuando se pone nervioso. O sea, cuando va ganando.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BAR = '#d8a050';
  const B = cuerpo(E, { piel: '#ffd8e0', ropa: BAR, matRopa: 'piel', pantalon: '#5a3a24', zapato: '#7ac8e8', suela: '#ffffff', cordones: '#ffffff', guantes: '#ffffff', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.15 });
  B.ropa.cono([0, 0.18, 0], [0, 0.46, 0], 0.05, 0.16, { k: 0.02 });
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) B.ropa.cono([i * 0.04 - s * 0.08, 0.18, 0.06], [i * 0.04 + s * 0.08, 0.46, 0.16], 0.004, 0.004, { op: 'pinta', color: '#a8703a', suave: 0.004 });
  const bolas = [['#ffd8e0', [0, 0.53, 0], 0.17], ['#7a4a2a', [0.07, 0.7, -0.02], 0.13], ['#c8f0d8', [-0.03, 0.83, -0.02], 0.11]];
  for (const [c, p, r] of bolas) B.piel.esfera(p, r, { color: c, k: 0.04 });
  for (const [x, l] of [[-0.12, 0.08], [0.1, 0.12], [0.0, 0.05]]) B.piel.cono([x, 0.44, 0.1], [x, 0.44 - l, 0.13], 0.025, 0.02, { color: '#ffd8e0', k: 0.03 });
  const vir = E.pieza('virutas', 'piel', { resolucion: res(0.003) }).pincel({ color: '#fff', tex: 'liso', k: 0.002 });
  const cols = ['#ff6f9a', '#5aa0ff', '#ffd23f', '#3fb6a8'];
  for (let i = 0; i < 14; i++) { const a = i * 2.1, b = 0.3 + (i % 3) * 0.3; const p = suma([0.07, 0.7, -0.02], [Math.cos(a) * Math.cos(b) * 0.13, Math.sin(b) * 0.13, Math.sin(a) * Math.cos(b) * 0.13]); vir.cono(p, suma(p, [0.014, 0.006, 0]), 0.005, 0.005, { color: cols[i % 4] }); }
  const bar = E.pieza('barquillo', 'piel', { resolucion: res(0.004) }).pincel({ color: '#e8b060', tex: 'liso', k: 0.004 });
  bar.caja([-0.04, 0.95, -0.02], [0.02, 0.05, 0.008], { base: [[0.9, -0.4, 0], [0.4, 0.9, 0], [0, 0, 1]], k: 0.004 });
  const F = cara([0, 0.53, 0], [0.17, 0.17, 0.17]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.02, ancho: 0.026, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.06, alza: 0.012, grosor: 0.006, color: '#8a4a5a' });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.03 });
  mofletes(B.piel, F, { sep: 0.1, y: -0.03, color: '#ff8aa8' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['virutas', 'barquillo'] });
  return E;
}
