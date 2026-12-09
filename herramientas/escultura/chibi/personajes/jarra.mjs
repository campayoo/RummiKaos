// jarra.mjs — Espumosa: una jarra de limonada de feria, con su espuma de tupé y su rodaja de limón.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'jarra', nombre: 'Espumosa', bio: 'Brinda por todo. Por ganar, por perder y por la ficha que se le cayó.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AM = '#f2d870';
  const B = cuerpo(E, { piel: AM, ropa: AM, pantalon: '#3a5a3a', zapato: '#f2ece2', suela: '#3a5a3a', cordones: '#3a5a3a', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  const j = E.pieza('jarra', 'vidrio', { resolucion: res(0.005) }).pincel({ color: '#f2d870', tex: 'liso', k: 0.01 });
  j.cilindro([0, 0.47, 0], 0.15, 0.22, { redondeo: 0.03 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; j.cono([Math.sin(a) * 0.15, 0.3, Math.cos(a) * 0.15], [Math.sin(a) * 0.15, 0.64, Math.cos(a) * 0.15], 0.012, 0.012, { color: '#f8e8a0', k: 0.01 }); }
  j.toro([0.2, 0.48, 0], 0.07, 0.022, { color: '#f8e8a0', base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  const es = E.pieza('espuma', 'piel', { resolucion: res(0.005) }).pincel({ color: '#fbf8f0', tex: 'liso', k: 0.03 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; es.esfera([Math.sin(a) * 0.12, 0.7 + (i % 2) * 0.02, Math.cos(a) * 0.12], 0.06, {}); }
  es.esfera([0.02, 0.76, 0], 0.08, {});
  es.cilindro([-0.14, 0.7, 0.08], 0.05, 0.006, { color: '#f2e050', base: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] });
  const F = caraCilindro([0, 0.5, 0], 0.15);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.03, ancho: 0.028, alto: 0.034, iris: '#3a7a3a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.06, alza: 0.012, grosor: 0.007, color: '#8a6a10' });
  boca(P.boca, F, { y: -0.07, tipo: 'risa', ancho: 0.04 });
  mofletes(j, F, { sep: 0.11, y: -0.03, color: '#f8a070' });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['jarra', 'espuma'] });
  return E;
}
