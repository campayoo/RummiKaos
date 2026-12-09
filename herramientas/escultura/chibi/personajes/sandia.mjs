// sandia.mjs — Rajita: una tajada de sandía veraniega con gafas de sol y chanclas. Siempre está de vacaciones.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, caraPlana } from '../base.mjs';
export const ficha = { id: 'sandia', nombre: 'Rajita', bio: 'Juega en bañador aunque sea diciembre. Escupe las pepitas cuando pierde.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#e8404a', VER = '#3a7a3a';
  const B = cuerpo(E, { piel: '#7ab858', ropa: '#f0c040', pantalon: '#2a8ab8', zapato: '#f0c040', suela: '#e87a30', cordones: '#f0c040', guantes: '#7ab858', matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.38, hombroX: 0.17 });
  const t = E.pieza('tajada', 'piel', { resolucion: res(0.005) }).pincel({ color: ROJO, tex: 'liso', k: 0.015 });
  const C = [0, 0.5, 0];
  // triángulo de tajada: punta abajo, corteza arriba en arco
  t.cadena([[0, 0.24, 0], [0, 0.5, 0], [0, 0.66, 0]], [0.03, 0.17, 0.25], [0.03, 0.17, 0.25], { k: 0.04 });
  t.elipsoide([0, 0.5, 0], [0.24, 0.26, 0.07], { op: 'corta', k: 0.01 });
  t.elipsoide([0, 0.74, 0], [0.3, 0.09, 0.075], { color: '#f2f0d8', k: 0.02 });
  t.elipsoide([0, 0.77, 0], [0.31, 0.08, 0.08], { color: VER, k: 0.02 });
  for (let i = 0; i < 7; i++) t.elipsoide([(-0.24 + i * 0.08), 0.79, 0.06], [0.012, 0.04, 0.01], { op: 'pinta', color: '#2a5a2a', suave: 0.004 });
  const pep = E.pieza('pepitas', 'piel', { resolucion: res(0.003) }).pincel({ color: '#1a1416', tex: 'liso', k: 0.002 });
  for (const [x, y] of [[-0.12, 0.6], [0.13, 0.6], [-0.06, 0.4], [0.07, 0.42], [0, 0.32], [-0.15, 0.68], [0.16, 0.67]]) pep.elipsoide([x, y, 0.066], [0.008, 0.013, 0.004], {});
  const F = caraPlana([0, 0.55, 0.07]);
  const P = piezasCara(E);
  const gaf = E.pieza('gafas', 'vidrio', { resolucion: res(0.003) }).pincel({ color: '#1a1a22', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) gaf.cilindro([s * 0.065, 0.57, 0.078], 0.04, 0.006, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  gaf.cono([-0.03, 0.58, 0.08], [0.03, 0.58, 0.08], 0.005, 0.005, { color: '#e8b830' });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.065, alza: 0.012, grosor: 0.007, color: '#7a1a20' });
  boca(P.boca, F, { y: -0.06, tipo: 'risa', ancho: 0.05 });
  mofletes(t, F, { sep: 0.13, y: -0.03, color: '#f88a90' });
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['tajada', 'pepitas', 'gafas'] });
  return E;
}
