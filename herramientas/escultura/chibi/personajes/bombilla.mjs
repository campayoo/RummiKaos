// bombilla.mjs — Chispa: una bombilla de las antiguas con el filamento siempre encendido. Tiene ideas, casi todas malas.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'bombilla', nombre: 'Chispa', bio: 'Siempre tiene una idea. Casi nunca es buena. A veces gana.', altura: 1.1 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const LATON = '#c9a24a';
  const B = cuerpo(E, { piel: LATON, ropa: LATON, matRopa: 'oro', pantalon: '#2a2a30', zapato: '#1c1c20', suela: '#e8a83a', cordones: '#e8a83a', guantes: '#2a2a30', colorBrazos: '#2a2a30', sinCuello: true, sinTronco: true, hombroY: 0.36 });
  // casquillo de rosca (el cuerpo)
  const R = B.ropa;
  R.cilindro([0, 0.3, 0], 0.1, 0.11, { redondeo: 0.02 });
  for (let i = 0; i < 4; i++) R.toro([0, 0.23 + i * 0.035, 0], 0.102, 0.012, { k: 0.008 });
  R.esfera([0, 0.19, 0], 0.05, { color: '#3a3a40', k: 0.02 });
  // ampolla de cristal (clara y un poco cálida) y el filamento que brilla
  const amp = E.pieza('ampolla', 'vidrio', { resolucion: res(0.007) }).pincel({ color: '#fff6dc', tex: 'liso', k: 0.04 });
  amp.cono([0, 0.4, 0], [0, 0.5, 0], 0.1, 0.13, { k: 0.04 });
  amp.esfera([0, 0.64, 0], 0.21, { k: 0.06 });
  const fil = E.pieza('filamento', 'fuego', { resolucion: res(0.0025) }).pincel({ color: '#ffd27a', tex: 'liso', k: 0.001 });
  const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([-0.07 + t * 0.14, 0.7 + Math.sin(t * Math.PI * 8) * 0.018, -0.03]); }
  fil.cadena(pts, 0.004, 0.004, {});
  const so = E.pieza('soportes', 'metal', { resolucion: res(0.0025) }).pincel({ color: '#8a8e96', tex: 'liso', k: 0.001 });
  for (const s of [-1, 1]) so.cono([s * 0.02, 0.44, -0.03], [s * 0.07, 0.7, -0.03], 0.003, 0.003, {});
  // cara pintada por dentro del cristal (ojos y boca flotan delante)
  const C = [0, 0.62, 0];
  const F = { c: C, sup: (x, y, h = 0) => { const z = Math.sqrt(Math.max(0.001, 0.21 * 0.21 - x * x - y * y)) - h; return { p: [x, C[1] + y, z], n: [x / 0.21, y / 0.21, z / 0.21], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }; } };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.0, ancho: 0.03, alto: 0.04 });
  cejas(P.rasgos, F, { y: 0.065, sep: 0.07, alza: 0.014, grosor: 0.007, color: '#3a3020' });
  boca(P.boca, F, { y: -0.075, tipo: 'abierta', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['ampolla', 'filamento', 'soportes'] });
  return E;
}
