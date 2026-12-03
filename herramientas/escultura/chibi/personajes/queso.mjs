// queso.mjs — Gruyère: una cuña de queso con agujeros, monóculo y bastón. Se cree muy refinado.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'queso', nombre: 'Gruyère', bio: 'Muy refinado. Tiene más agujeros en la estrategia que en el cuerpo.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const QUE = '#f6c84a';
  const B = cuerpo(E, { piel: QUE, ropa: QUE, matRopa: 'piel', pantalon: '#3a2a4a', zapato: '#1c1a1e', suela: '#3a3a40', cordones: '#1c1a1e', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.38, hombroX: 0.17 });
  // cuña: un prisma triangular visto de frente (alto delante, se va afilando hacia atrás)
  const Q = B.ropa, N = 16;
  for (let i = 0; i <= N; i++) { const z = 0.13 - (i / N) * 0.34, h = 0.24 * (1 - i / N) + 0.03; Q.caja([0, 0.2 + h, z], [0.17, h, 0.012], { k: 0.025 }); }
  for (const [x, y, z, rr] of [[0.09, 0.48, 0.13, 0.03], [-0.17, 0.35, 0.0, 0.035], [0.17, 0.3, -0.05, 0.03], [0.17, 0.5, 0.08, 0.022], [-0.1, 0.28, 0.13, 0.022], [0.0, 0.52, -0.05, 0.03]]) Q.esfera([x, y, z], rr, { op: 'resta', k: 0.008 });
  // monóculo con cadena
  const mon = E.pieza('monoculo', 'oro', { resolucion: res(0.003) }).pincel({ color: '#c9a24a', tex: 'liso', k: 0.002 });
  const Cf = [0, 0.4, 0.14];
  mon.toro(suma(Cf, [0.06, 0.03, 0.005]), 0.033, 0.005, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  mon.cadena([suma(Cf, [0.09, 0.0, 0.006]), suma(Cf, [0.12, -0.08, 0.01]), suma(Cf, [0.09, -0.15, 0.01])], 0.002, 0.002, {});
  // bastón en la mano izquierda
  const bas = E.pieza('baston', 'madera', { resolucion: res(0.004) }).pincel({ color: '#2a1a14', tex: 'liso', k: 0.003 });
  const m = B.J[1].mano;
  bas.cono(suma(m, [0, 0.03, 0.02]), [m[0] + 0.01, 0.0, m[2] + 0.04], 0.008, 0.008, {});
  bas.esfera(suma(m, [0, 0.045, 0.02]), 0.018, { color: '#c9a24a' });
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.004]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.03, ancho: 0.025, alto: 0.032 });
  cejas(P.rasgos, F, { y: 0.08, sep: 0.06, alza: 0.014, grosor: 0.007, color: '#8a5a1a' });
  const big = E.pieza('bigote', 'pelo', { resolucion: res(0.003) }).pincel({ color: '#5a3a1a', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) big.cadena([suma(Cf, [s * 0.005, -0.03, 0.006]), suma(Cf, [s * 0.04, -0.04, 0.008]), suma(Cf, [s * 0.07, -0.015, 0.006])], 0.009, 0.003, {});
  boca(P.boca, F, { y: -0.07, tipo: 'chula', ancho: 0.025 });
  esqueleto(E, B.J, B.P, { tope: 0.72, cabezaPiezas: ['monoculo', 'bigote'] });
  return E;
}
