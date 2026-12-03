// bola8.mjs — Ocho: una bola de billar negra con chaleco de jugador de billar. Siempre se queda para el final.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'bola8', nombre: 'Ocho', bio: 'Siempre se queda para el final. Y entonces gana.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const NEG = '#121216';
  const B = cuerpo(E, { piel: NEG, ropa: '#3a5a8a', pantalon: '#1c1c22', zapato: '#f2ece2', suela: '#1c1c22', cordones: '#1c1c22', guantes: '#f2ece2', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  B.ropa.cono([0, 0.45, 0.11], [0, 0.3, 0.14], 0.045, 0.006, { op: 'pinta', color: '#f2ece2', suave: 0.004 });
  for (let i = 0; i < 3; i++) B.ropa.esfera([0.03, 0.36 - i * 0.04, 0.135], 0.007, { color: '#c9a24a' });
  const C = [0, 0.66, 0];
  B.piel.esfera(C, 0.21, { k: 0.02 });
  // el círculo blanco con el 8, ladeado arriba
  const ci = E.pieza('circulo', 'ojo', { resolucion: res(0.003) }).pincel({ color: '#fbfaf6', tex: 'liso', k: 0.002 });
  const n = [0.35, 0.55, 0.76], up = [0, 1, 0];
  const p = suma(C, [n[0] * 0.205, n[1] * 0.205, n[2] * 0.205]);
  ci.elipsoide(p, [0.06, 0.06, 0.012], { base: [[0.9, 0, -0.42], [-0.26, 0.82, -0.48], n] });
  const ocho = E.pieza('ocho', 'piel', { resolucion: res(0.0022) }).pincel({ color: NEG, tex: 'liso', k: 0.001 });
  const q = suma(p, [n[0] * 0.012, n[1] * 0.012, n[2] * 0.012]);
  const Bc = [[0.9, 0, -0.42], [-0.26, 0.82, -0.48], n];
  for (const dy of [0.017, -0.015]) ocho.toro(suma(q, [Bc[1][0] * dy, Bc[1][1] * dy, Bc[1][2] * dy]), dy > 0 ? 0.012 : 0.014, 0.0042, { base: [Bc[0], n, Bc[1]] });
  const F = cara(C, [0.21, 0.21, 0.21]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: -0.02, ancho: 0.03, alto: 0.036, color: '#fbfaf6', iris: '#c8242e' });
  cejas(P.rasgos, F, { y: 0.04, sep: 0.075, alza: -0.014, grosor: 0.008, color: '#5a5a66' });
  boca(P.boca, F, { y: -0.11, tipo: 'chula', ancho: 0.035, color: '#fbfaf6' });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['circulo', 'ocho'] });
  return E;
}
