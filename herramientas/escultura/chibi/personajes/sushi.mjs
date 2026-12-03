// sushi.mjs — Maki: un rollito de sushi con su alga, cinta en la frente y dos palillos a la espalda.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'sushi', nombre: 'Maki', bio: 'Concentración absoluta. Lleva los palillos por si hay que pinchar a alguien.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ALGA = '#1e2a22';
  const B = cuerpo(E, { piel: ALGA, ropa: ALGA, matRopa: 'piel', pantalon: '#2a2a30', zapato: '#c8242e', suela: '#1c1c20', cordones: '#1c1c20', guantes: '#f6f2ea', sinCuello: true, sinTronco: true, hombroY: 0.4, hombroX: 0.18 });
  const C = [0, 0.5, 0];
  B.ropa.cilindro(C, 0.18, 0.26, { redondeo: 0.03, base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] }); // de pie, la cara hacia delante
  const arroz = E.pieza('arroz', 'piel', { resolucion: res(0.004) }).pincel({ color: '#f6f2ea', tex: 'liso', k: 0.01 });
  arroz.cilindro(suma(C, [0, 0, 0.005]), 0.158, 0.26, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  let n = 5; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, rr = 0.08 + r() * 0.08; arroz.elipsoide(suma(C, [Math.cos(a) * rr, Math.sin(a) * rr, 0.262]), [0.012, 0.007, 0.006], { base: [[Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1]], k: 0.004 }); }
  const rel = E.pieza('relleno', 'piel', { resolucion: res(0.004) }).pincel({ color: '#ff7a5a', tex: 'liso', k: 0.004 });
  rel.cilindro(suma(C, [0.07, 0.11, 0.25]), 0.04, 0.02, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  rel.cilindro(suma(C, [-0.08, 0.1, 0.25]), 0.03, 0.02, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], color: '#7ac84a' });
  const pal = E.pieza('palillos', 'madera', { resolucion: res(0.003) }).pincel({ color: '#c99a5a', tex: 'liso', k: 0.002 });
  for (const dx of [-0.02, 0.02]) pal.cono(suma(C, [-0.15 + dx, -0.2, -0.28]), suma(C, [0.12 + dx, 0.3, -0.26]), 0.007, 0.004, {});
  const Cf = suma(C, [0, -0.02, 0.27]);
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.004]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.0, ancho: 0.026, alto: 0.03 });
  cejas(P.rasgos, F, { y: 0.05, sep: 0.06, alza: -0.014, grosor: 0.008, color: '#1c1c20' });
  boca(P.boca, F, { y: -0.07, tipo: 'sonrisa', ancho: 0.025, color: '#3a1a1a' });
  esqueleto(E, B.J, B.P, { tope: 0.8, cabezaPiezas: ['arroz', 'relleno', 'palillos'] });
  return E;
}
