// pizza.mjs — Porción: el último trozo de pizza que nadie se atreve a coger. Gorra hacia atrás y queso que gotea.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'pizza', nombre: 'Porción', bio: 'El último trozo. Todos lo quieren y nadie se atreve.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MASA = '#e3b06a', QUESO = '#ffd45a';
  const B = cuerpo(E, { piel: QUESO, ropa: MASA, matRopa: 'piel', pantalon: '#2c3a5a', zapato: '#f2ece2', suela: '#d83a34', cordones: '#d83a34', guantes: QUESO, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.38, hombroX: 0.15 });
  // la porción: un triángulo grueso con la punta hacia abajo y el borde de masa arriba
  const T = B.ropa;
  // muchas lonchas finas, cada una más ancha: así el triángulo sale liso y no en escalones
  const N = 22, ancho = (y) => 0.03 + (y - 0.16) / 0.6 * 0.25;
  for (let i = 0; i <= N; i++) { const y = 0.16 + (i / N) * 0.6; T.caja([0, y, 0.01], [ancho(y), 0.02, 0.065], { k: 0.035 }); }
  T.cono([-0.29, 0.8, 0], [0.29, 0.8, 0], 0.07, 0.07, { color: '#c98a44', k: 0.04 }); // el borde
  for (const x of [-0.2, -0.05, 0.12, 0.24]) T.esfera([x, 0.83, 0.05], 0.012, { op: 'pinta', color: '#9a5a22', suave: 0.012 });
  // queso por delante con goterones y pepperoni
  const q = E.pieza('queso', 'piel', { resolucion: res(0.004) }).pincel({ color: QUESO, tex: 'liso', k: 0.01 });
  for (let i = 0; i <= N; i++) { const y = 0.17 + (i / N) * 0.56; q.caja([0, y, 0.072], [ancho(y) - 0.018, 0.016, 0.008], { k: 0.012 }); }
  for (const [x, l] of [[-0.12, 0.08], [0.05, 0.13], [0.17, 0.06]]) q.cono([x, 0.72, 0.075], [x * 0.9, 0.72 - l, 0.08], 0.018, 0.014, { k: 0.01 });
  const pep = E.pieza('pepperoni', 'piel', { resolucion: res(0.004) }).pincel({ color: '#b8322a', tex: 'liso', k: 0.004 });
  for (const [x, y] of [[0.19, 0.68], [-0.2, 0.67], [0.05, 0.36], [-0.03, 0.27]]) pep.cilindro([x, y, 0.084], 0.035, 0.006, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  // gorra hacia atrás encima del borde
  const g = E.pieza('gorra', 'tela', { resolucion: res(0.005) }).pincel({ color: '#d83a34', tex: 'liso', k: 0.01 });
  g.elipsoide([0, 0.87, -0.01], [0.13, 0.07, 0.11], { k: 0.02 });
  g.elipsoide([0, 0.86, -0.13], [0.09, 0.015, 0.07], { color: '#f2ece2', k: 0.01 });
  // cara en la parte ancha (marco plano, como el dado)
  const C = [0, 0.56, 0.09];
  const F = { c: C, sup: (x, y, h = 0) => ({ p: suma(C, [x, y, -h]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.0, ancho: 0.028, alto: 0.036 });
  cejas(P.rasgos, F, { y: 0.05, sep: 0.06, alza: 0.01, grosor: 0.007, color: '#7a3a1a' });
  boca(P.boca, F, { y: -0.075, tipo: 'abierta', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['queso', 'pepperoni', 'gorra'] });
  return E;
}
