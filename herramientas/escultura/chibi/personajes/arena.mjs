// arena.mjs — Tic-Tac: un reloj de arena que mete prisa a todos. Su arena nunca se acaba (nadie sabe por qué).
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'arena', nombre: 'Tic-Tac', bio: '«¿Vas a tirar ya?» Lo dice cada tres segundos.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MAD = '#8a5a2a';
  const B = cuerpo(E, { piel: MAD, ropa: MAD, pantalon: '#3a2a1a', zapato: '#2a1a12', suela: MAD, cordones: MAD, guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.4, hombroX: 0.16 });
  const m = E.pieza('marco', 'madera', { resolucion: res(0.005) }).pincel({ color: MAD, tex: 'madera', k: 0.01 });
  m.cilindro([0, 0.21, 0], 0.17, 0.025, {}); m.cilindro([0, 0.88, 0], 0.17, 0.025, {});
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.28 + 0.5; m.cono([Math.sin(a) * 0.15, 0.21, Math.cos(a) * 0.15], [Math.sin(a) * 0.15, 0.88, Math.cos(a) * 0.15], 0.012, 0.012, {}); }
  const v = E.pieza('vidrio', 'vidrio', { resolucion: res(0.005) }).pincel({ color: '#dce8f0', tex: 'liso', k: 0.04 });
  v.elipsoide([0, 0.38, 0], [0.12, 0.15, 0.12], {}); v.elipsoide([0, 0.71, 0], [0.12, 0.15, 0.12], {});
  v.cilindro([0, 0.545, 0], 0.025, 0.04, {});
  const ar = E.pieza('arenita', 'piel', { resolucion: res(0.004) }).pincel({ color: '#e8c070', tex: 'liso', k: 0.02 });
  ar.casquete([0, 0.38, 0], 0.11, [0, -1, 0], 0.02, {});
  ar.cono([0, 0.37, 0], [0, 0.54, 0], 0.006, 0.006, {});
  ar.casquete([0, 0.72, 0], 0.11, [0, -1, 0], 0.07, {});
  const F = caraCilindro([0, 0.7, 0], 0.125);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.05, y: 0.02, ancho: 0.022, alto: 0.03, iris: '#8a5a1a' });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.05, alza: -0.012, grosor: 0.007, color: '#5a3a1a' });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.025 });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['marco', 'vidrio', 'arenita'] });
  return E;
}
