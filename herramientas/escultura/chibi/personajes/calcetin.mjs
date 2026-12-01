// calcetin.mjs — Tufo: un calcetín desparejado con un agujero y moscas dando vueltas. Huele a victoria.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res } from '../base.mjs';
export const ficha = { id: 'calcetin', nombre: 'Tufo', bio: 'Perdió a su pareja en la lavadora. Desde entonces, hace trampas.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BLANCO = '#f4f1ea', ROJO = '#e8413a', AZUL = '#3a6fd6';
  const B = cuerpo(E, { piel: BLANCO, ropa: BLANCO, matRopa: 'tela', pantalon: BLANCO, matPantalon: 'tela', colorBrazos: BLANCO, matBrazos: 'tela',
    zapato: '#2b2b38', suela: '#ffd23f', sinCuello: true, sinTronco: true, hombroX: 0.15, hombroY: 0.42, grosorBrazo: 0.8, grosorPierna: 0.75, caderaX: 0.07 });
  const c = B.ropa;
  c.cono([0, 0.27, 0], [0, 0.8, 0], 0.16, 0.15, { k: 0.02 });
  // puño elástico a rayas arriba
  for (const [y, col] of [[0.86, ROJO], [0.81, AZUL], [0.76, ROJO]]) c.toro([0, y, 0], 0.148, 0.03, { color: col, k: 0.012 });
  c.elipsoide([0, 0.885, 0], [0.13, 0.02, 0.13], { op: 'resta', k: 0.01 });
  // talón y punta grises
  c.elipsoide([0, 0.28, -0.15], [0.12, 0.1, 0.04], { op: 'pinta', color: '#b8b3a8', suave: 0.02 });
  // agujero en la barriga con un pelito
  c.elipsoide([0.06, 0.33, 0.16], [0.035, 0.028, 0.03], { op: 'resta', k: 0.006 });
  c.elipsoide([0.06, 0.33, 0.14], [0.03, 0.022, 0.02], { color: '#e9c4a0', k: 0.006 });
  // remiendo
  c.caja([-0.09, 0.4, 0.15], [0.04, 0.035, 0.012], { color: '#9ad36a', redondeo: 0.01, k: 0.004 });
  // moscas y rayitas de peste
  const ext = E.pieza('moscas', 'piel', { resolucion: res(0.0035) }).pincel({ color: '#1b1720', tex: 'liso', k: 0.003 });
  for (const [x, y, z] of [[0.2, 0.98, 0.05], [-0.18, 1.02, -0.04], [0.02, 1.07, 0.12]]) {
    ext.esfera([x, y, z], 0.016, {});
    ext.elipsoide([x - 0.012, y + 0.016, z], [0.012, 0.007, 0.004], { color: '#dff4ff' });
    ext.elipsoide([x + 0.012, y + 0.016, z], [0.012, 0.007, 0.004], { color: '#dff4ff' });
  }
  for (const x of [-0.08, 0.06]) ext.cadena([[x, 0.92, 0], [x + 0.025, 0.96, 0], [x - 0.01, 1.0, 0], [x + 0.02, 1.04, 0]], 0.007, 0.005, { color: '#8fd14a' });
  const F = cara([0, 0.58, 0.01], [0.155, 0.32, 0.162]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.03, ancho: 0.034, alto: 0.04 });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.065, alza: -0.004, color: '#6a6a6a' });
  boca(P.boca, F, { y: -0.06, tipo: 'abierta', ancho: 0.045 });
  mofletes(c, F, { sep: 0.1, y: -0.035, color: '#ffb0a0' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['moscas'] });
  return E;
}
