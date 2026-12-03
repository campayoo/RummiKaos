// vela.mjs — Mechita: una vela de cera derretida con su llama siempre encendida. Se apaga si pierde.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'vela', nombre: 'Mechita', bio: 'La única que trae luz cuando alguien apaga la lámpara.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const CERA = '#f4ead6';
  const B = cuerpo(E, { piel: CERA, ropa: CERA, matRopa: 'piel', pantalon: '#6a3a2a', zapato: '#c9a24a', suela: '#7a5a20', cordones: '#7a5a20', guantes: CERA, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.4 });
  B.ropa.cilindro([0, 0.48, 0], 0.15, 0.3, { redondeo: 0.03 });
  for (const [a, l] of [[0.3, 0.12], [1.4, 0.2], [2.6, 0.09], [3.9, 0.16], [5.1, 0.1]]) { B.ropa.cono([Math.cos(a) * 0.15, 0.76, Math.sin(a) * 0.15], [Math.cos(a) * 0.155, 0.76 - l, Math.sin(a) * 0.155], 0.025, 0.02, { k: 0.02 }); }
  B.ropa.toro([0, 0.77, 0], 0.13, 0.025, { k: 0.02 });
  // plato de latón alrededor de los pies
  const pl = E.pieza('plato', 'oro', { resolucion: res(0.004) }).pincel({ color: '#c9a24a', tex: 'liso', k: 0.004 });
  pl.cilindro([0, 0.2, 0], 0.17, 0.012, {});
  pl.toro([0.2, 0.22, 0], 0.035, 0.008, { base: [[0, 1, 0], [1, 0, 0], [0, 0, 1]] });
  const mecha = E.pieza('mecha', 'piel', { resolucion: res(0.0025) }).pincel({ color: '#2a1a14', tex: 'liso', k: 0.002 });
  mecha.cono([0, 0.78, 0], [0, 0.83, 0], 0.006, 0.004, {});
  const lla = E.pieza('llama', 'fuego', { resolucion: res(0.003) }).pincel({ color: '#ffb23a', tex: 'liso', k: 0.004 });
  lla.cadena([[0, 0.82, 0], [0, 0.87, 0], [0.01, 0.94, 0]], [0.03, 0.03, 0.004], 0, {});
  lla.esfera([0, 0.85, 0.005], 0.015, { color: '#fff2b0' });
  const F = cara([0, 0.55, 0], [0.15, 0.25, 0.155]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.055, y: 0.03, ancho: 0.025, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.08, sep: 0.055, alza: 0.012, grosor: 0.006, color: '#8a6a4a' });
  boca(P.boca, F, { y: -0.035, tipo: 'sonrisa', ancho: 0.024 });
  mofletes(B.ropa, F, { sep: 0.09, y: -0.01, color: '#ffb08a' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['mecha', 'llama'] });
  return E;
}
