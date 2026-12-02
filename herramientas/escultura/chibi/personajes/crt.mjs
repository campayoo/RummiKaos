// crt.mjs — CRT: un robot de recreativa antigua. Su cara es una pantalla de tubo con ojos de píxel.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'crt', nombre: 'CRT', bio: 'Salió de una recreativa de 1987. Todavía se acuerda de todas las partidas.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const CARCASA = '#cfc6b2', METAL = '#8a8e96';
  const B = cuerpo(E, { piel: METAL, ropa: '#2a2c34', matRopa: 'metal', pantalon: METAL, matPantalon: 'metal', zapato: '#1c1d22', suela: '#3a3c44', cordones: '#1c1d22',
    guantes: '#3a3c44', matGuantes: 'metal', colorBrazos: METAL, matBrazos: 'metal', sinCuello: true });
  // pecho: caja con rejilla de altavoz y dos botones de arcade
  B.ropa.caja([0, 0.32, 0], [0.13, 0.12, 0.1], { k: 0.03 });
  for (let i = 0; i < 4; i++) B.ropa.cono([-0.07, 0.36 - i * 0.022, 0.1], [0.0, 0.36 - i * 0.022, 0.1], 0.004, 0.004, { op: 'resta', k: 0.002 });
  const bot = E.pieza('botones', 'piel', { resolucion: res(0.003) }).pincel({ color: '#d83a34', tex: 'liso', k: 0.003 });
  bot.cilindro([0.05, 0.35, 0.105], 0.018, 0.012, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], color: '#d83a34' });
  bot.cilindro([0.05, 0.3, 0.105], 0.018, 0.012, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], color: '#2f6fd8' });
  B.ropa.cono([0, 0.44, 0], [0, 0.49, 0], 0.035, 0.035, { color: METAL });
  // cabeza: la tele de tubo, con su carcasa beige, el marco y la pantalla curva
  const caja = E.pieza('tele', 'piel', { resolucion: res(0.007) }).pincel({ color: CARCASA, tex: 'liso', k: 0.03 });
  const C = [0, 0.65, 0];
  caja.caja(C, [0.22, 0.17, 0.15], { k: 0.035 });
  caja.caja(suma(C, [0, 0, -0.13]), [0.15, 0.11, 0.06], { k: 0.04 }); // culo del tubo
  caja.caja(suma(C, [0, 0, 0.15]), [0.18, 0.13, 0.03], { op: 'resta', k: 0.02 });
  for (let i = 0; i < 4; i++) caja.cono(suma(C, [0.16, -0.12 + i * 0.022, 0.15]), suma(C, [0.2, -0.12 + i * 0.022, 0.15]), 0.003, 0.003, { op: 'resta', k: 0.002 });
  const pant = E.pieza('pantalla', 'cristal', { resolucion: res(0.004) }).pincel({ color: '#0e1a16', tex: 'liso', k: 0.01 });
  pant.elipsoide(suma(C, [0, 0, 0.095]), [0.175, 0.125, 0.05], {});
  // cara de píxeles verdes (cristal: brilla)
  const pix = E.pieza('pixeles', 'fuego', { resolucion: res(0.0028) }).pincel({ color: '#6dff9a', tex: 'liso', k: 0.0015 });
  const px = (x, y) => pix.caja(suma(C, [x, y, 0.145]), [0.011, 0.011, 0.004], { k: 0.002 });
  for (const s of [-1, 1]) { for (const [x, y] of [[0, 0], [0, 0.022], [0.022, 0], [0.022, 0.022], [0, -0.022], [0.022, -0.022]]) px(s * 0.07 + x - 0.011, 0.02 + y); }
  for (const [x, y] of [[-0.055, -0.055], [-0.033, -0.077], [-0.011, -0.077], [0.011, -0.077], [0.033, -0.077], [0.055, -0.055]]) px(x, y);
  // antena de conejo
  const ant = E.pieza('antena', 'metal', { resolucion: res(0.003) }).pincel({ color: '#b8bcc4', tex: 'liso', k: 0.002 });
  for (const s of [-1, 1]) { ant.cono(suma(C, [0, 0.17, -0.02]), suma(C, [s * 0.12, 0.36, -0.04]), 0.005, 0.004, {}); ant.esfera(suma(C, [s * 0.12, 0.36, -0.04]), 0.012, { color: '#d83a34' }); }
  ant.esfera(suma(C, [0, 0.175, -0.02]), 0.025, { color: '#3a3c44' });
  piezasCara(E); // piezas vacías para que el animador no eche nada en falta
  esqueleto(E, B.J, B.P, { tope: 1.02, cabezaPiezas: ['tele', 'pantalla', 'pixeles', 'antena'] });
  return E;
}
