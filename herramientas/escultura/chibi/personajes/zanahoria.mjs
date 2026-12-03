// zanahoria.mjs — Raíz: una zanahoria rockera con bandana, chupa de cuero y el pelo verde de punta.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'zanahoria', nombre: 'Raíz', bio: 'Tuvo un grupo de rock. Ahora toca la mesa con los dedos mientras piensa.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const NAR = '#f07a24';
  const B = cuerpo(E, { piel: NAR, ropa: '#1c1a1e', matRopa: 'cuero', pantalon: '#2a3a5a', zapato: '#1c1a1e', suela: '#f2ece2', cordones: '#f2ece2', guantes: NAR, matGuantes: 'piel', sinCuello: true, sinTronco: true, colorBrazos: '#1c1a1e', matBrazos: 'cuero' });
  // la zanahoria: cono redondeado, ancha arriba, con surcos
  B.piel.cadena([[0, 0.17, 0], [0, 0.4, 0], [0, 0.62, 0], [0, 0.76, 0]], [0.06, 0.13, 0.155, 0.15], 0, { k: 0.04 });
  for (let i = 0; i < 6; i++) B.piel.toro([0, 0.25 + i * 0.075, 0], 0.07 + i * 0.016, 0.004, { op: 'pinta', color: '#d8641a', suave: 0.004 });
  // hojas de punta y bandana roja
  const hoja = E.pieza('hojas', 'piel', { resolucion: res(0.004) }).pincel({ color: '#4aa83a', tex: 'liso', k: 0.01 });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; hoja.cono([0, 0.78, 0], [Math.cos(a) * 0.08, 0.96 + (i % 2) * 0.04, Math.sin(a) * 0.06 - 0.02], 0.025, 0.006, {}); }
  const ban = E.pieza('bandana', 'tela', { resolucion: res(0.004) }).pincel({ color: '#c8242e', tex: 'liso', k: 0.006 });
  ban.toro([0, 0.71, 0], 0.152, 0.018, {});
  ban.cono([0, 0.71, -0.15], [0.04, 0.64, -0.2], 0.018, 0.008, {});
  for (let i = 0; i < 10; i++) { const a = i * 0.63; ban.esfera([Math.cos(a) * 0.168, 0.71, Math.sin(a) * 0.168], 0.005, { op: 'pinta', color: '#f2ece2', suave: 0.003 }); }
  const F = cara([0, 0.56, 0], [0.152, 0.12, 0.168]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.058, y: 0.02, ancho: 0.026, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.058, alza: -0.012, grosor: 0.007, color: '#7a3a10' });
  boca(P.boca, F, { y: -0.055, tipo: 'chula', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['hojas', 'bandana'] });
  return E;
}
