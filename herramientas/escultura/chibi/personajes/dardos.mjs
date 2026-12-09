// dardos.mjs — Puntería: una diana de bar con un dardo clavado en la frente. Dice que fue a propósito.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'dardos', nombre: 'Puntería', bio: 'Tiene un dardo en la frente desde 1998. Dice que le da suerte.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#1a1a1e', ropa: '#1a1a1e', matRopa: 'piel', pantalon: '#3a2a20', zapato: '#c8242e', suela: '#f2ece2', cordones: '#f2ece2', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.14 });
  const d = E.pieza('diana', 'piel', { resolucion: res(0.005) }).pincel({ color: '#1a1a1e', tex: 'liso', k: 0.01 });
  const C = [0, 0.55, 0];
  d.cilindro(C, 0.24, 0.04, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], redondeo: 0.02 });
  const cols = ['#f0e6d0', '#c8242e', '#f0e6d0', '#2a8a4a', '#c8242e'];
  [0.2, 0.15, 0.1, 0.06, 0.025].forEach((r, i) => d.cilindro(suma(C, [0, 0, 0.041 + i * 0.0005]), r, 0.002, { op: 'pinta', color: cols[i], suave: 0.003, base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] }));
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; d.cono(suma(C, [Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.042]), suma(C, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.042]), 0.002, 0.002, { op: 'pinta', color: '#c9ccd2', suave: 0.002 }); }
  const da = E.pieza('dardo', 'metal', { resolucion: res(0.003) }).pincel({ color: '#c9ccd2', k: 0.003 });
  const p0 = suma(C, [0.08, 0.15, 0.04]);
  da.cono(p0, suma(p0, [0.03, 0.04, 0.1]), 0.004, 0.009, {});
  da.cono(suma(p0, [0.03, 0.04, 0.1]), suma(p0, [0.045, 0.06, 0.16]), 0.006, 0.006, { color: '#3a6ab8', tex: 'liso' });
  for (const a of [0, 2.1, 4.2]) da.cono(suma(p0, [0.045, 0.06, 0.16]), suma(p0, [0.045 + Math.cos(a) * 0.025, 0.06 + Math.sin(a) * 0.025, 0.2]), 0.002, 0.012, { color: '#f0c040', tex: 'liso' });
  const F = caraPlana(suma(C, [0, -0.02, 0.043]));
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.03, ancho: 0.026, alto: 0.032, color: '#1a1a1e', iris: '#2a8a4a' });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.07, alza: 0.01, grosor: 0.008, color: '#1a1a1e' });
  boca(P.boca, F, { y: -0.07, tipo: 'dientes', ancho: 0.035, color: '#1a1a1e' });
  esqueleto(E, B.J, B.P, { tope: 0.82, cabezaPiezas: ['diana', 'dardo'] });
  return E;
}
