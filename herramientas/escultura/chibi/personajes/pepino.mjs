// pepino.mjs — Fresquito: un pepino de spa con albornoz, toalla en la cabeza y rodajas en los ojos.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'pepino', nombre: 'Fresquito', bio: 'Nada le altera. Ni perder. Ni ganar. Ni que le roben fichas.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VER = '#3a7a3a';
  const B = cuerpo(E, { piel: VER, ropa: '#f2ece8', pantalon: '#f2ece8', zapato: '#f2ece8', suela: '#d8d0c8', cordones: '#f2ece8', guantes: VER, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.15 });
  const C = [0, 0.55, 0];
  B.piel.cadena([[0, 0.24, 0], [0, 0.55, 0.0], [0, 0.82, 0]], [0.13, 0.15, 0.12], 0, { k: 0.04 });
  let n = 9; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 30; i++) { const a = az() * 6.28, y = 0.3 + az() * 0.5; B.piel.esfera([Math.sin(a) * 0.15, y, Math.cos(a) * 0.15], 0.006, { color: '#5a9a4a', k: 0.004 }); }
  B.piel.cadena([[0, 0.24, 0], [0, 0.45, 0]], 0.155, 0.16, { color: '#f2ece8', tex: 'tela', k: 0.03 }); // albornoz
  B.piel.cono([0.0, 0.46, 0.13], [0.0, 0.28, 0.16], 0.01, 0.01, { op: 'pinta', color: '#d8d0c8', suave: 0.004 });
  const toa = E.pieza('toalla', 'tela', { resolucion: res(0.005) }).pincel({ color: '#f0d0d8', tex: 'tela', k: 0.03 });
  toa.elipsoide([0, 0.84, -0.01], [0.15, 0.08, 0.14], {}); toa.elipsoide([0.02, 0.91, -0.01], [0.11, 0.06, 0.1], {});
  const F = caraCilindro([0, 0.66, 0], 0.15);
  const P = piezasCara(E);
  const ro = E.pieza('rodajas', 'piel', { resolucion: res(0.003) }).pincel({ color: '#c8e0a0', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) { const q = F.sup(s * 0.06, 0.02); ro.cilindro(q.p, 0.035, 0.005, { base: [q.X, q.n, q.Y] }); ro.toro(q.p, 0.033, 0.005, { color: VER, base: [q.X, q.n, q.Y] }); ro.esfera(F.sup(s * 0.06, 0.02, -0.006).p, 0.008, { op: 'pinta', color: '#e8f0c8', suave: 0.004 }); }
  boca(P.boca, F, { y: -0.07, tipo: 'sonrisa', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['toalla', 'rodajas'] });
  return E;
}
