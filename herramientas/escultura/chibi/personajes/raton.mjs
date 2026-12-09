// raton.mjs — Queso Gris: un ratoncito contable con visera verde y lápiz detrás de la oreja. Lleva la cuenta de todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'raton', nombre: 'Queso Gris', bio: 'Apunta cada punto de cada jugador. Y se equivoca a su favor.', altura: 0.85 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const GR = '#b0aaa6', ROSA = '#f0a8b0';
  const B = cuerpo(E, { piel: GR, ropa: '#f0ece4', pantalon: '#4a4a52', zapato: '#2a1c14', suela: '#4a3020', cordones: '#2a1c14', guantes: ROSA, matGuantes: 'piel', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.135, 0.15, 0.12], { k: 0.04 });
  for (const s of [-1, 1]) B.ropa.toro([s * 0.17, 0.31, 0.02], 0.035, 0.012, { color: '#2a2a30' }); // ligas de manga
  const F = cabeza(E, B.piel, { y: 0.62, R: [0.19, 0.17, 0.17], nariz: 0.018, narizY: -0.05, colorNariz: ROSA });
  const C = F.c;
  B.piel.cono(suma(C, [0, -0.03, 0.1]), suma(C, [0, -0.05, 0.17]), 0.07, 0.03, { k: 0.03 });
  const or = E.pieza('orejas', 'piel', { resolucion: res(0.004) }).pincel({ color: GR, tex: 'liso', k: 0.01 });
  for (const s of [-1, 1]) { or.cilindro(suma(C, [s * 0.15, 0.15, -0.03]), 0.09, 0.012, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] }); or.cilindro(suma(C, [s * 0.15, 0.15, -0.018]), 0.065, 0.002, { op: 'pinta', color: ROSA, suave: 0.006, base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] }); }
  const vis = E.pieza('visera', 'vidrio', { resolucion: res(0.004) }).pincel({ color: '#3a8a5a', tex: 'liso', k: 0.008 });
  vis.lamina(suma(C, [0, 0.13, 0.15]), 0.13, 0.07, 0.004, { base: [[1, 0, 0], [0, 0.34, 0.94], [0, -0.94, 0.34]] });
  vis.toro(suma(C, [0, 0.1, -0.01]), 0.17, 0.008, { color: '#1a3a2a' });
  const la = E.pieza('lapiz', 'madera', { resolucion: res(0.003) }).pincel({ color: '#e8b830', tex: 'liso', k: 0.003 });
  la.cono(suma(C, [0.12, 0.1, -0.02]), suma(C, [0.2, 0.0, 0.05]), 0.008, 0.008, {});
  la.cono(suma(C, [0.2, 0.0, 0.05]), suma(C, [0.215, -0.015, 0.06]), 0.008, 0.002, { color: '#2a2a2a' });
  const cola = E.pieza('cola', 'piel', { resolucion: res(0.004) }).pincel({ color: ROSA, tex: 'liso', k: 0.006 });
  cola.cadena([[0, 0.2, -0.12], [0.06, 0.12, -0.2], [0.14, 0.1, -0.24], [0.2, 0.16, -0.26]], 0.012, 0.005, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.02, ancho: 0.026, alto: 0.032, iris: '#2a2a3a' });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.07, alza: 0.008, grosor: 0.006, color: '#6a6266' });
  boca(P.boca, F, { y: -0.1, tipo: 'sonrisa', ancho: 0.02 });
  mofletes(B.piel, F, { sep: 0.11, y: -0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.85, cabezaPiezas: ['orejas', 'visera', 'lapiz'] });
  return E;
}
