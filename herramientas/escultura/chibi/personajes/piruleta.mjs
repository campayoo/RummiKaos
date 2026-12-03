// piruleta.mjs — Remolino: una piruleta de espiral con palo de bastón. Te hipnotiza mientras te roba fichas.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'piruleta', nombre: 'Remolino', bio: 'Mírale la espiral. Más. Más. Ya te ha cambiado las fichas.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const B = cuerpo(E, { piel: '#f2ece2', ropa: '#f2ece2', matRopa: 'piel', pantalon: '#3a2a5a', zapato: '#ff4a8a', suela: '#ffffff', cordones: '#ffffff', guantes: '#ffffff', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.1 });
  // palo como tronco
  B.ropa.cilindro([0, 0.3, 0], 0.045, 0.12, {});
  const C = [0, 0.62, 0], EJE = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  const cara_ = E.pieza('dulce', 'ojo', { resolucion: res(0.005) }).pincel({ color: '#ff5a8a', tex: 'liso', k: 0.01 });
  cara_.cilindro(C, 0.22, 0.05, { base: EJE, redondeo: 0.045 });
  const cols = ['#ffffff', '#ffd23f', '#5ab8e8', '#ff5a8a'];
  for (let i = 0; i < 120; i++) { const t = i / 120, a = t * Math.PI * 7, r = 0.02 + t * 0.19; for (const z of [0.05, -0.05]) cara_.esfera(suma(C, [Math.cos(a) * r, Math.sin(a) * r, z]), 0.014, { op: 'pinta', color: cols[Math.floor(i / 30) % 4], suave: 0.006 }); }
  // lazo
  const lazo = E.pieza('lazo', 'tela', { resolucion: res(0.004) }).pincel({ color: '#7a4ad8', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) lazo.cono([0, 0.41, 0.03], [s * 0.07, 0.43, 0.02], 0.012, 0.03, {});
  lazo.esfera([0, 0.41, 0.04], 0.016, {});
  const Cf = suma(C, [0, 0, 0.055]);
  const F = { c: Cf, sup: (x, y, h = 0) => ({ p: suma(Cf, [x, y, -h + 0.004]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  // un fondo liso detrás de la cara para que se lea
  P.rasgos.elipsoide(suma(Cf, [0, -0.01, 0]), [0.11, 0.08, 0.004], { color: '#fff4f8', k: 0.01 });
  ojos(P.ojo, P.brillo, F, { sep: 0.05, y: 0.01, ancho: 0.025, alto: 0.032 });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.05, alza: -0.01, grosor: 0.006, color: '#7a2a4a' });
  boca(P.boca, F, { y: -0.045, tipo: 'chula', ancho: 0.025 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['dulce', 'lazo'] });
  return E;
}
