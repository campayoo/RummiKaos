// magdalena.mjs — Magda: una magdalena con copete de nata, cereza y su papel rizado. Lleva la cuenta de todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'magdalena', nombre: 'Magda', bio: 'Apunta todas las jugadas en una libreta. Por si acaso.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BIZ = '#e6b066';
  const B = cuerpo(E, { piel: BIZ, ropa: '#5aa0d8', matRopa: 'papel', pantalon: '#5aa0d8', matPantalon: 'papel', zapato: '#d84a6a', suela: '#ffffff', cordones: '#ffffff', guantes: '#ffffff', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  // el papel rizado: cono invertido con pliegues
  const pap = B.ropa;
  pap.cono([0, 0.2, 0], [0, 0.42, 0], 0.13, 0.19, { k: 0.02 });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; pap.cono([Math.cos(a) * 0.135, 0.2, Math.sin(a) * 0.135], [Math.cos(a) * 0.195, 0.42, Math.sin(a) * 0.195], 0.012, 0.016, { op: 'resta', k: 0.008 }); }
  // el bizcocho que rebosa (la cara)
  B.piel.elipsoide([0, 0.52, 0], [0.22, 0.15, 0.21], { k: 0.04 });
  // la nata en espiral y la cereza
  const nata = E.pieza('nata', 'piel', { resolucion: res(0.005) }).pincel({ color: '#fff4ea', tex: 'liso', k: 0.02 });
  for (let i = 0; i < 3; i++) nata.toro([0, 0.66 + i * 0.06, -0.01], 0.15 - i * 0.045, 0.045 - i * 0.008, { k: 0.03 });
  nata.esfera([0, 0.83, -0.01], 0.035, { k: 0.02 });
  const cer = E.pieza('cereza', 'ojo', { resolucion: res(0.003) }).pincel({ color: '#c8102e', tex: 'liso', k: 0.002 });
  cer.esfera([0, 0.88, -0.01], 0.04, {});
  cer.cadena([[0, 0.91, -0.01], [0.02, 0.95, -0.02], [0.05, 0.98, -0.04]], 0.005, 0.004, { color: '#4a6a20' });
  // virutas de colores sobre la nata
  const vir = E.pieza('virutas', 'piel', { resolucion: res(0.003) }).pincel({ color: '#fff', tex: 'liso', k: 0.002 });
  const cols = ['#ff6f9a', '#5aa0ff', '#ffd23f', '#3fb6a8'];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 0.67 + (i % 3) * 0.06, rr = 0.17 - (i % 3) * 0.045; vir.cono([Math.cos(a) * rr, y, Math.sin(a) * rr], [Math.cos(a) * rr + 0.014, y + 0.008, Math.sin(a) * rr], 0.005, 0.005, { color: cols[i % 4] }); }
  const F = cara([0, 0.52, 0], [0.22, 0.15, 0.21]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.0, ancho: 0.028, alto: 0.038 });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.075, alza: 0.006, grosor: 0.007, color: '#7a4a1a' });
  boca(P.boca, F, { y: -0.07, tipo: 'sonrisa', ancho: 0.03 });
  mofletes(B.piel, F, { sep: 0.12, y: -0.035, color: '#ff8f8f' });
  // lápiz detrás de la oreja… o de donde sería la oreja
  const lap = E.pieza('lapiz', 'madera', { resolucion: res(0.003) }).pincel({ color: '#f2c230', tex: 'liso', k: 0.002 });
  lap.cono([0.19, 0.6, -0.05], [0.24, 0.48, 0.02], 0.009, 0.009, {});
  lap.cono([0.24, 0.48, 0.02], [0.25, 0.46, 0.03], 0.009, 0.002, { color: '#e8d0a0' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['nata', 'cereza', 'virutas', 'lapiz'] });
  return E;
}
