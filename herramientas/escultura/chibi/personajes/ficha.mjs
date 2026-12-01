// ficha.mjs — Trece: una ficha de Rummikub con patitas, muy nerviosa porque nadie la quiere jugar.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';

export const ficha = { id: 'ficha', nombre: 'Trece', bio: 'Una ficha con patas. Nadie la juega nunca y está harta.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#f6efdc', ropa: '#f6efdc', matRopa: { rugosidad: 0.22, metal: 0, nombre: 'plastico' }, pantalon: '#2a2a34', colorBrazos: '#2a2a34',
    zapato: '#e0413e', suela: '#ffffff', guantes: '#ffffff', sinCuello: true, sinTronco: true, hombroX: 0.17, hombroY: 0.44, grosorBrazo: 0.55, grosorPierna: 0.55, caderaX: 0.07 });
  const t = B.ropa;
  t.caja([0, 0.53, 0], [0.175, 0.3, 0.065], { redondeo: 0.045, k: 0.01 });
  t.caja([0, 0.53, 0.075], [0.15, 0.27, 0.02], { resta: true, redondeo: 0.03, k: 0.02 }); // cara un pelín hundida, como las fichas de verdad
  // el número 13 en rojo
  const num = E.pieza('numero', 'piel', { resolucion: res(0.004) }).pincel({ color: '#d8283a', tex: 'liso', k: 0.004 });
  const z = 0.058, r = 0.016;
  num.cadena([[-0.085, 0.725, z], [-0.055, 0.755, z], [-0.055, 0.62, z]], r, r);
  num.cadena([[-0.01, 0.74, z], [0.035, 0.76, z], [0.075, 0.735, z], [0.06, 0.7, z], [0.025, 0.69, z]], r, r);
  num.cadena([[0.025, 0.69, z], [0.07, 0.675, z], [0.075, 0.64, z], [0.04, 0.615, z], [-0.01, 0.625, z]], r, r);
  // gotita de sudor
  const gota = E.pieza('gota', 'ojo', { resolucion: res(0.003) }).pincel({ color: '#7fd0ff', tex: 'liso', k: 0.01 });
  gota.esfera([0.15, 0.6, 0.08], 0.022, {});
  gota.cono([0.15, 0.605, 0.08], [0.146, 0.645, 0.08], 0.02, 0.004, {});
  const F = cara([0, 0.42, -0.006], [0.2, 0.6, 0.066]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.035, ancho: 0.034, alto: 0.048 });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.034 });
  cejas(P.rasgos, F, { y: 0.1, sep: 0.07, alza: 0.014, color: '#2a2a34' });
  mofletes(t, F, { sep: 0.12, y: -0.03, color: '#ffaaa0' });
  esqueleto(E, B.J, B.P, { tope: 0.84, cabezaPiezas: ['numero', 'gota'] });
  return E;
}
