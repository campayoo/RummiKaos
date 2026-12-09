// tortilla.mjs — La Cuajada: un pincho de tortilla de patatas con cebolla. Y no hay más que hablar.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'tortilla', nombre: 'La Cuajada', bio: 'Con cebolla. No se discute. Ni en la mesa ni fuera de ella.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AM = '#f0cc60', DOR = '#c88a2a';
  const B = cuerpo(E, { piel: AM, ropa: AM, pantalon: '#3a2a1a', zapato: '#2a1a12', suela: '#5a3a24', cordones: '#2a1a12', guantes: AM, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.34, hombroX: 0.18 });
  const t = E.pieza('pincho', 'piel', { resolucion: res(0.005) }).pincel({ color: AM, tex: 'liso', k: 0.02 });
  const C = [0, 0.46, 0];
  t.caja(C, [0.2, 0.18, 0.16], { k: 0.04, redondeo: 0.05 });
  t.caja(suma(C, [0, 0.17, 0]), [0.205, 0.025, 0.165], { color: DOR, k: 0.02 });
  t.caja(suma(C, [0, -0.17, 0]), [0.205, 0.025, 0.165], { color: DOR, k: 0.02 });
  let n = 13; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) t.esfera(suma(C, [(az() - 0.5) * 0.36, (az() - 0.5) * 0.26, 0.16]), 0.018, { op: 'pinta', color: '#f8e8a8', suave: 0.006 });
  const pa = E.pieza('palillo', 'madera', { resolucion: res(0.003) }).pincel({ color: '#e0c890', tex: 'liso', k: 0.002 });
  pa.cono(suma(C, [0.04, 0.12, 0]), suma(C, [0.06, 0.36, -0.02]), 0.006, 0.004, {});
  pa.esfera(suma(C, [0.06, 0.37, -0.02]), 0.012, { color: '#c8242e' });
  const F = caraPlana(suma(C, [0, 0, 0.16]));
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.04, ancho: 0.026, alto: 0.032, iris: '#8a5a1a' });
  cejas(P.rasgos, F, { y: 0.095, sep: 0.07, alza: -0.006, grosor: 0.008, color: '#7a4a10' });
  boca(P.boca, F, { y: -0.06, tipo: 'sonrisa', ancho: 0.035 });
  mofletes(t, F, { sep: 0.13, y: -0.03, color: '#f0a060' });
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['pincho', 'palillo'] });
  return E;
}
