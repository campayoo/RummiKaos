// chef.mjs — Monsieur Gratín: un cocinero de bigote enorme y gorro todavía más enorme.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'chef', nombre: 'Monsieur Gratín', bio: 'Critica cómo colocas las fichas. «¡Sin alma! ¡Sin sabor!»', altura: 1.2 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#f0c8a8', BL = '#f6f3ee';
  const B = cuerpo(E, { piel: PIEL, ropa: BL, pantalon: '#2a2a30', zapato: '#1a1a1e', suela: '#3a3a40', cordones: '#1a1a1e', guantes: PIEL, matGuantes: 'piel', ancho: 1.15 });
  B.ropa.elipsoide([0, 0.3, 0], [0.155, 0.155, 0.13], { k: 0.04 });
  for (const y of [0.24, 0.3, 0.36]) for (const s of [-1, 1]) B.ropa.esfera([s * 0.04, y, 0.13], 0.01, { color: '#d8d0c4' });
  B.ropa.toro([0, 0.45, 0.0], 0.07, 0.02, { color: '#c8242e' });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.18], nariz: 0.03, narizY: -0.03, colorNariz: '#f0a890' });
  const C = F.c;
  const go = E.pieza('gorro', 'tela', { resolucion: res(0.006) }).pincel({ color: BL, tex: 'tela', k: 0.04 });
  go.cilindro(suma(C, [0, 0.16, -0.01]), 0.17, 0.05, {});
  for (const [x, z] of [[-0.08, 0], [0.08, 0], [0, 0.07], [0, -0.07], [0, 0]]) go.esfera(suma(C, [x, 0.3, z - 0.01]), 0.12, {});
  const big = E.pieza('bigote', 'pelo', { resolucion: res(0.003) }).pincel({ color: '#3a2418', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) big.cadena([F.sup(s * 0.01, -0.06, -0.01).p, F.sup(s * 0.07, -0.07, -0.015).p, F.sup(s * 0.13, -0.03, -0.01).p, F.sup(s * 0.14, 0.01, -0.005).p], 0.02, 0.006, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.04, ancho: 0.022, alto: 0.026, iris: '#3a5a8a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.075, alza: 0.014, grosor: 0.01, color: '#3a2418' });
  boca(P.boca, F, { y: -0.12, tipo: 'o', ancho: 0.02 });
  esqueleto(E, B.J, B.P, { tope: 1.12, cabezaPiezas: ['gorro', 'bigote'] });
  return E;
}
