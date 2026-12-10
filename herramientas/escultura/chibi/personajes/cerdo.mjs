// cerdo.mjs — Don Tocino: un cerdito banquero con chaleco, reloj de bolsillo y hucha propia.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'cerdo', nombre: 'Don Tocino', bio: 'Presta fichas a quien se las pida. Con intereses. Muchos intereses.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROSA = '#f2a6a8';
  const B = cuerpo(E, { piel: ROSA, ropa: '#f2ede4', pantalon: '#2e2a34', zapato: '#2a1c14', suela: '#4a3020', cordones: '#2a1c14', guantes: ROSA, matGuantes: 'piel', sinCuello: true, ancho: 1.2, hombroX: 0.16 });
  B.ropa.elipsoide([0, 0.3, 0], [0.165, 0.16, 0.14], { k: 0.04 });
  // chaleco de banquero de verdad (una capa encima de la camisa, abierto en pico, con botones) y corbata
  const cha = E.pieza('chaleco', 'tela', { resolucion: res(0.004) }).pincel({ color: '#34446a', tex: 'tela', k: 0.02 });
  cha.elipsoide([0, 0.3, 0.004], [0.174, 0.168, 0.148], { k: 0.03 });
  cha.cono([0, 0.48, 0.15], [0, 0.29, 0.17], 0.075, 0.004, { op: 'resta', k: 0.012 });
  cha.elipsoide([0, 0.47, 0], [0.12, 0.05, 0.1], { op: 'resta', k: 0.02 });
  for (const y of [0.27, 0.23, 0.19]) cha.esfera([0, y, Math.sqrt(Math.max(0, 1 - ((y - 0.3) / 0.168) ** 2)) * 0.148 + 0.004], 0.011, { color: '#d8b24a', k: 0.002 });
  const cor = E.pieza('corbata', 'tela', { resolucion: res(0.003) }).pincel({ color: '#a8242e', tex: 'liso', k: 0.004 });
  cor.cono([0, 0.43, 0.115], [0, 0.32, 0.155], 0.014, 0.022, { k: 0.006 }); cor.esfera([0, 0.43, 0.115], 0.016, {});
  const oro = E.pieza('reloj', 'oro', { resolucion: res(0.003) }).pincel({ color: '#d8b24a', k: 0.003 });
  oro.cadena([[-0.04, 0.3, 0.165], [0.02, 0.26, 0.172], [0.08, 0.28, 0.165]], 0.004, 0.004, {});
  oro.cilindro([0.09, 0.27, 0.16], 0.018, 0.004, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  const F = cabeza(E, B.piel, { y: 0.65, R: [0.23, 0.2, 0.19], nariz: false });
  const C = F.c;
  B.piel.cilindro(suma(C, [0, -0.05, 0.2]), 0.055, 0.03, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], color: '#f6b4b6', k: 0.015 });
  for (const s of [-1, 1]) {
    B.piel.esfera(suma(C, [s * 0.02, -0.05, 0.235]), 0.011, { op: 'resta', color: '#a85a60', k: 0.004 });
    B.piel.cono(suma(C, [s * 0.12, 0.14, 0]), suma(C, [s * 0.2, 0.22, 0.04]), 0.05, 0.012, { k: 0.02 });
  }
  const cola = E.pieza('cola', 'piel', { resolucion: res(0.004) }).pincel({ color: ROSA, tex: 'liso', k: 0.006 });
  const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 3; pts.push([Math.cos(a) * 0.025, 0.24 + i * 0.004, -0.15 - i * 0.006 + Math.sin(a) * 0.02]); }
  cola.cadena(pts, 0.008, 0.006, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.04, ancho: 0.024, alto: 0.028, iris: '#5a3a2a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.08, alza: 0.004, grosor: 0.007, color: '#b86a70' });
  boca(P.boca, F, { y: -0.13, tipo: 'sonrisa', ancho: 0.04 });
  mofletes(B.piel, F, { sep: 0.14, y: -0.06, color: '#f0848c' });
  const gaf = E.pieza('gafas', 'oro', { resolucion: res(0.003) }).pincel({ color: '#d8b24a', k: 0.003 });
  gaf.toro(F.sup(0.08, 0.04, -0.01).p, 0.035, 0.004, { base: (() => { const q = F.sup(0.08, 0.04); return [q.X, q.n, q.Y]; })() });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['gafas'] });
  return E;
}
