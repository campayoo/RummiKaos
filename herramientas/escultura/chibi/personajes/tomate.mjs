// tomate.mjs — Kétchup: un tomate boxeador, guantes rojos, calzón de raso y la nariz ya chafada.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'tomate', nombre: 'Kétchup', bio: 'Exboxeador. Si pierde una mano, pide la revancha a los puños.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#d8302a';
  const B = cuerpo(E, { piel: ROJO, ropa: ROJO, matRopa: 'piel', pantalon: '#f2ece2', zapato: '#f2ece2', suela: '#1c1a1e', cordones: '#1c1a1e', guantes: '#b8222a', matGuantes: 'cuero', sinCuello: true, sinTronco: true, hombroY: 0.42, hombroX: 0.2, grosorBrazo: 1.2 });
  // tomate gordo y achatado
  B.ropa.elipsoide([0, 0.47, 0], [0.25, 0.22, 0.23], { k: 0.04 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; B.ropa.cono([0, 0.7, 0], [Math.cos(a) * 0.25, 0.47, Math.sin(a) * 0.23], 0.008, 0.002, { op: 'pinta', color: '#c02420', suave: 0.01 }); }
  const rabo = E.pieza('rabo', 'piel', { resolucion: res(0.004) }).pincel({ color: '#3a8a2a', tex: 'liso', k: 0.008 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; rabo.cono([0, 0.69, 0], [Math.cos(a) * 0.1, 0.67, Math.sin(a) * 0.1], 0.022, 0.006, {}); }
  rabo.cono([0, 0.69, 0], [0.02, 0.77, 0], 0.012, 0.009, {});
  // guantes grandes de boxeo
  for (const s of [-1, 1]) B.manos.esfera(B.J[s].mano, 0.07, { k: 0.02 });
  // calzón blanco con franja
  B.pant.elipsoide([0, 0.23, 0], [0.13, 0.06, 0.11], { k: 0.03 });
  B.pant.toro([0, 0.27, 0], 0.13, 0.012, { color: '#c8242e' });
  // tirita en la frente
  const tir = E.pieza('tirita', 'tela', { resolucion: res(0.003) }).pincel({ color: '#e8c8a0', tex: 'liso', k: 0.002 });
  const F = cara([0, 0.47, 0], [0.25, 0.22, 0.23]);
  const t = F.sup(0.08, 0.12, -0.002);
  tir.caja(t.p, [0.04, 0.012, 0.006], { base: [[0.9, 0.4, 0], [-0.4, 0.9, 0], [0, 0, 1]] });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.03, ancho: 0.028, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.08, sep: 0.075, alza: -0.016, grosor: 0.009, color: '#6a1010' });
  boca(P.boca, F, { y: -0.07, tipo: 'abierta', ancho: 0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.78, cabezaPiezas: ['rabo', 'tirita'] });
  return E;
}
