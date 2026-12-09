// rana.mjs — Croac: una rana cantante de bar, con micrófono y chaqueta de lentejuelas.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, cara, hueso } from '../base.mjs';
export const ficha = { id: 'rana', nombre: 'Croac', bio: 'Canta boleros entre ronda y ronda. Nadie se lo ha pedido nunca.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VER = '#6ab04a', CLARO = '#d8e8a0';
  const B = cuerpo(E, { piel: VER, ropa: '#6a2a7a', pantalon: '#2a2440', zapato: '#f2ece2', suela: '#6a2a7a', cordones: '#6a2a7a', guantes: VER, matGuantes: 'piel', sinCuello: true, ancho: 1.1 });
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.15, 0.13], { k: 0.04 });
  let n = 7; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i++) { const a = (az() - 0.5) * 2.6, y = 0.18 + az() * 0.24; B.ropa.esfera([Math.sin(a) * 0.15, y, Math.cos(a) * 0.13], 0.007, { op: 'pinta', color: '#c89ad8', suave: 0.003 }); }
  const C = [0, 0.58, 0.01], R = [0.26, 0.16, 0.2];
  B.piel.elipsoide(C, R, { k: 0.04 });
  B.piel.elipsoide(suma(C, [0, -0.05, 0.08]), [0.2, 0.09, 0.13], { op: 'pinta', color: CLARO, suave: 0.02 });
  for (const s of [-1, 1]) B.piel.esfera(suma(C, [s * 0.11, 0.13, 0.04]), 0.075, { k: 0.04 });
  const F = cara(C, R);
  const ojosF = { c: suma(C, [0, 0.13, 0.11]), sup: (x, y, h = 0) => { const c = suma(C, [Math.sign(x) * 0.11, 0.13, 0.04]); const d = [x - Math.sign(x) * 0.11, y, 0.0]; const z = Math.sqrt(Math.max(0.0001, 0.075 ** 2 - d[0] ** 2 - d[1] ** 2)); const p = suma(c, [d[0], d[1], z - h + 0.002]); const nn = [d[0] / 0.075, d[1] / 0.075, z / 0.075]; return { p, n: nn, B: [[1, 0, 0], [0, 1, 0], nn], X: [1, 0, 0], Y: [0, 1, 0] }; } };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, ojosF, { sep: 0.11, y: 0.0, ancho: 0.034, alto: 0.04, iris: '#c8a01a' });
  boca(P.boca, F, { y: -0.06, tipo: 'risa', ancho: 0.06 });
  mofletes(B.piel, F, { sep: 0.17, y: -0.03, color: '#e88a8a' });
  const mic = E.pieza('micro', 'metal', { resolucion: res(0.003) }).pincel({ color: '#2a2a30', k: 0.004 });
  const m = B.J[1].mano; const h0 = hueso('mano_I');
  mic.cono(suma(m, [0, -0.04, 0.0]), suma(m, [0, 0.06, 0.03]), 0.012, 0.016, {});
  mic.esfera(suma(m, [0, 0.085, 0.04]), 0.03, { color: '#9aa0a8', tex: 'metal' });
  hueso(h0);
  esqueleto(E, B.J, B.P, { tope: 0.82, cabezaPiezas: [] });
  return E;
}
