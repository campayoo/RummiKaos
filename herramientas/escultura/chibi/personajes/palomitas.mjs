// palomitas.mjs — Pop: un cubo de palomitas de rayas, rebosando. Está en todas las partidas, mirando.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'palomitas', nombre: 'Pop', bio: 'Viene a mirar el drama. Si hay acusación, aplaude.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#f2ece2', ropa: '#f2ece2', matRopa: 'papel', pantalon: '#2a2a30', zapato: '#c8242e', suela: '#f2ece2', cordones: '#f2ece2', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.4, hombroX: 0.17 });
  // cubo cónico de rayas rojas y blancas
  const N = 14;
  for (let i = 0; i <= N; i++) { const y = 0.18 + (i / N) * 0.5, r = 0.12 + (i / N) * 0.07; B.ropa.cilindro([0, y, 0], r, 0.02, { k: 0.02 }); }
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; B.ropa.cono([Math.cos(a) * 0.125, 0.18, Math.sin(a) * 0.125], [Math.cos(a) * 0.195, 0.68, Math.sin(a) * 0.195], 0.03, 0.045, { op: 'pinta', color: '#d8242e', suave: 0.003 }); }
  // las palomitas encima
  let n = 17; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const pop = E.pieza('palomitas', 'piel', { resolucion: res(0.004) }).pincel({ color: '#fff4d8', tex: 'liso', k: 0.02 });
  for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.19, y = 0.7 + (0.19 - rr) * 0.6 + r() * 0.04; pop.esfera([Math.cos(a) * rr, y, Math.sin(a) * rr], 0.035 + r() * 0.015, { color: r() > 0.8 ? '#ffd86a' : '#fff4d8' }); }
  const Cf = [0, 0.47, 0.172];
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.004]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  P.rasgos.elipsoide(suma(Cf, [0, -0.01, -0.004]), [0.1, 0.08, 0.008], { color: '#f2ece2', k: 0.01 });
  ojos(P.ojo, P.brillo, F, { sep: 0.05, y: 0.01, ancho: 0.024, alto: 0.032 });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.05, alza: 0.014, grosor: 0.006, color: '#3a2a20' });
  boca(P.boca, F, { y: -0.045, tipo: 'abierta', ancho: 0.028 });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['palomitas'] });
  return E;
}
