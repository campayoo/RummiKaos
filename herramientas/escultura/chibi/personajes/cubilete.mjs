// cubilete.mjs — Agitado: un cubilete de cuero que no para de sacudirse. Dentro suenan dos dados.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'cubilete', nombre: 'Agitado', bio: 'No puede estarse quieto. Se le oye llegar: cloc, cloc, cloc.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const CU = '#6a2a1a';
  const B = cuerpo(E, { piel: CU, ropa: CU, pantalon: '#2a2a30', zapato: '#f2ece2', suela: '#2a6a3a', cordones: '#2a6a3a', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.38, hombroX: 0.17 });
  const c = E.pieza('cubilete', 'cuero', { resolucion: res(0.005) }).pincel({ color: CU, tex: 'cuero', k: 0.01 });
  c.cono([0, 0.22, 0], [0, 0.74, 0], 0.17, 0.14, { k: 0.02 });
  for (const y of [0.26, 0.7]) c.toro([0, y, 0], y < 0.5 ? 0.168 : 0.142, 0.012, { color: '#c9a24a' });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; c.esfera([Math.sin(a) * 0.162, 0.3, Math.cos(a) * 0.162], 0.005, { color: '#c9a24a', tex: 'liso' }); }
  const d = E.pieza('dados', 'piel', { resolucion: res(0.004) }).pincel({ color: '#f6f2ea', tex: 'liso', k: 0.008 });
  d.caja([-0.05, 0.78, 0], [0.04, 0.04, 0.04], { base: [[0.9, 0.3, 0], [-0.3, 0.9, 0], [0, 0, 1]] });
  d.caja([0.05, 0.79, -0.02], [0.04, 0.04, 0.04], { base: [[0.9, -0.3, 0.2], [0.3, 0.9, 0], [-0.2, 0, 0.98]] });
  for (const p of [[-0.05, 0.78, 0.042], [0.06, 0.8, 0.02]]) d.esfera(p, 0.009, { op: 'resta', color: '#1a1a1e', k: 0.002 });
  const F = caraCilindro([0, 0.5, 0], 0.158);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.03, ancho: 0.028, alto: 0.036, iris: '#c9a24a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.06, alza: 0.02, grosor: 0.007, color: '#2a0a04' });
  boca(P.boca, F, { y: -0.07, tipo: 'dientes', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['cubilete', 'dados'] });
  return E;
}
