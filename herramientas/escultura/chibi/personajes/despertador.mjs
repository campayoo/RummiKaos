// despertador.mjs — Tictac: un despertador de campanas con bigote. Cuenta los segundos de tu turno en voz alta.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'despertador', nombre: 'Tictac', bio: 'Te cuenta los segundos del turno en voz alta. Tic. Tac. Tic.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#c8242e', ropa: '#c8242e', matRopa: 'metal', pantalon: '#2a2a30', zapato: '#1c1c20', suela: '#c9a24a', cordones: '#1c1c20', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.2, colorBrazos: '#2a2a30' });
  const C = [0, 0.5, 0], EJE = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  const caja = E.pieza('reloj', 'piel', { resolucion: res(0.005) }).pincel({ color: '#c8242e', tex: 'liso', k: 0.01 });
  caja.cilindro(C, 0.22, 0.08, { base: EJE, redondeo: 0.04 });
  caja.cilindro(suma(C, [0, 0, 0.07]), 0.185, 0.02, { base: EJE, color: '#fbf6ea', redondeo: 0.01 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; caja.esfera(suma(C, [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.09]), i % 3 ? 0.006 : 0.011, { op: 'pinta', color: '#1c1c20', suave: 0.003 }); }
  const met = E.pieza('campanas', 'oro', { resolucion: res(0.004) }).pincel({ color: '#c9a24a', tex: 'liso', k: 0.005 });
  for (const s of [-1, 1]) { met.esfera(suma(C, [s * 0.13, 0.22, -0.01]), 0.075, {}); met.esfera(suma(C, [s * 0.13, 0.17, -0.01]), 0.07, { op: 'resta' }); met.cono(suma(C, [s * 0.05, 0.2, -0.01]), suma(C, [s * 0.11, 0.28, -0.01]), 0.008, 0.008, {}); }
  met.cono(suma(C, [-0.05, 0.27, -0.01]), suma(C, [0.05, 0.27, -0.01]), 0.008, 0.008, {});
  met.esfera(suma(C, [0, 0.3, -0.01]), 0.02, {});
  // agujas como cejas en V
  const ag = E.pieza('agujas', 'metal', { resolucion: res(0.003) }).pincel({ color: '#1c1c20', tex: 'liso', k: 0.002 });
  ag.cono(suma(C, [0, 0, 0.095]), suma(C, [0.0, 0.11, 0.095]), 0.006, 0.003, {});
  ag.esfera(suma(C, [0, 0, 0.097]), 0.012, {});
  const Cf = suma(C, [0, -0.03, 0.093]);
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.002]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.03, ancho: 0.025, alto: 0.032 });
  const big = E.pieza('bigote', 'pelo', { resolucion: res(0.003) }).pincel({ color: '#3a2a20', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) big.cadena([suma(Cf, [s * 0.008, -0.035, 0.006]), suma(Cf, [s * 0.05, -0.045, 0.008]), suma(Cf, [s * 0.08, -0.02, 0.006])], 0.011, 0.004, {});
  boca(P.boca, F, { y: -0.08, tipo: 'sonrisa', ancho: 0.022 });
  esqueleto(E, B.J, B.P, { tope: 0.85, cabezaPiezas: ['reloj', 'campanas', 'agujas', 'bigote'] });
  return E;
}
