// cebolla.mjs — Lágrima: una cebolla que llora por todo, con pañuelo de tela y capas que se le caen.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'cebolla', nombre: 'Lágrima', bio: 'Llora si pierde, llora si gana y hace llorar a quien se le sienta al lado.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const CEB = '#e8d0b0';
  const B = cuerpo(E, { piel: CEB, ropa: CEB, matRopa: 'piel', pantalon: '#6a4a8a', zapato: '#4a3a2a', suela: '#c9b89a', cordones: '#4a3a2a', guantes: CEB, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.4 });
  B.ropa.esfera([0, 0.46, 0], 0.22, { k: 0.03 });
  B.ropa.cono([0, 0.6, 0], [0, 0.82, 0], 0.12, 0.015, { k: 0.06 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; B.ropa.cadena([[0, 0.26, 0], [Math.cos(a) * 0.22, 0.46, Math.sin(a) * 0.22], [Math.cos(a) * 0.05, 0.78, Math.sin(a) * 0.05]], 0.004, 0.002, { op: 'pinta', color: '#c8a888', suave: 0.005 }); }
  B.ropa.esfera([0, 0.67, 0], 0.13, { op: 'pinta', color: '#c890a8', suave: 0.08 });
  const rai = E.pieza('raices', 'piel', { resolucion: res(0.003) }).pincel({ color: '#b89a78', tex: 'liso', k: 0.002 });
  rai.cono([0, 0.82, 0], [0.03, 0.9, -0.02], 0.01, 0.004, {});
  const pan = E.pieza('panuelo', 'tela', { resolucion: res(0.004) }).pincel({ color: '#f2ece2', tex: 'liso', k: 0.008 });
  const m = B.J[1].mano;
  pan.elipsoide(suma(m, [0, 0.04, 0.03]), [0.05, 0.035, 0.02], {});
  pan.cono(suma(m, [0, 0.03, 0.03]), suma(m, [0.02, -0.04, 0.05]), 0.03, 0.01, {});
  for (const [x, y] of [[-0.03, -0.01], [0.03, 0.02]]) pan.esfera(suma(m, [x, 0.045 + y, 0.05]), 0.008, { op: 'pinta', color: '#5aa0d8', suave: 0.004 });
  const F = cara([0, 0.46, 0], [0.22, 0.22, 0.22]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.02, ancho: 0.03, alto: 0.036 });
  // lagrimones
  const lag = E.pieza('lagrimas', 'cristal', { resolucion: res(0.003) }).pincel({ color: '#8fd0ff', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) { const a = F.sup(s * 0.085, -0.03, -0.006).p, b = F.sup(s * 0.1, -0.12, -0.008).p; lag.cono(a, b, 0.008, 0.016, {}); }
  cejas(P.rasgos, F, { y: 0.075, sep: 0.07, alza: 0.02, grosor: 0.007, color: '#8a6a4a' });
  boca(P.boca, F, { y: -0.09, tipo: 'abierta', ancho: 0.03, color: '#5a2a3a' });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['raices', 'lagrimas'] });
  return E;
}
