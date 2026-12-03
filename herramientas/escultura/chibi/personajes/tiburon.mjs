// tiburon.mjs — El Tiburón: prestamista de la taberna. Traje de raya diplomática, aleta de punta y sonrisa de dientes.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, piezasCara, ojos, cejas, esqueleto, res, suma, por } from '../base.mjs';
export const ficha = { id: 'tiburon', nombre: 'El Tiburón', bio: 'Te presta una ficha. Te pide tres. Siempre sonríe.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AZUL = '#6a7f96', VIENTRE = '#e8e4dc', TRAJE = '#2a2f3a';
  const B = cuerpo(E, { piel: AZUL, ropa: TRAJE, pantalon: TRAJE, zapato: '#1a1414', suela: '#3a2a20', cordones: '#1a1414', guantes: AZUL, matGuantes: 'piel', sinCuello: true, ancho: 1.15 });
  B.ropa.elipsoide([0, 0.31, 0], [0.16, 0.16, 0.13], { k: 0.04 });
  for (let i = -3; i <= 3; i++) B.ropa.cono([i * 0.04, 0.17, 0.1], [i * 0.04, 0.45, 0.1], 0.003, 0.003, { op: 'pinta', color: '#8a90a0', suave: 0.002 });
  B.ropa.cono([0, 0.45, 0.11], [0, 0.32, 0.14], 0.045, 0.01, { op: 'pinta', color: '#e8e4dc', suave: 0.004 });
  const cor = E.pieza('corbata', 'tela', { resolucion: res(0.003) }).pincel({ color: '#c8242e', tex: 'liso', k: 0.003 });
  cor.cono([0, 0.43, 0.135], [0, 0.32, 0.15], 0.012, 0.018, {});
  // cabeza de tiburón: alargada hacia delante, vientre claro, aleta arriba
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.22], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, 0.02, 0.09]), [0.17, 0.15, 0.16], { k: 0.04 });
  B.piel.elipsoide(suma(C, [0, -0.08, 0.1]), [0.15, 0.08, 0.13], { op: 'pinta', color: VIENTRE, suave: 0.02 });
  B.piel.cono(suma(C, [0, 0.16, -0.04]), suma(C, [0, 0.33, -0.13]), 0.06, 0.008, { k: 0.03 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.piel.cono(suma(C, [s * 0.19, 0.02 - i * 0.03, -0.02 - i * 0.01]), suma(C, [s * 0.195, -0.02 - i * 0.03, 0.01 - i * 0.01]), 0.004, 0.004, { op: 'resta', k: 0.002 }); // agallas
  // sonrisa de dientes
  const G = cara(suma(C, [0, 0.02, 0.09]), [0.17, 0.15, 0.16]);
  const P = piezasCara(E);
  const boca = G.sup(0, -0.08, 0.004);
  P.boca.elipsoide(boca.p, [0.1, 0.035, 0.03], { base: boca.B, color: '#3a1018', k: 0.004 });
  const dien = E.pieza('dientes', 'hueso', { resolucion: res(0.0025) }).pincel({ color: '#fbfaf6', tex: 'liso', k: 0.001 });
  for (let i = -4; i <= 4; i++) { const q = G.sup(i * 0.022, -0.06, -0.004); dien.cono(q.p, suma(q.p, [0, -0.022, 0.004]), 0.009, 0.002, {}); const q2 = G.sup(i * 0.02, -0.11, -0.004); dien.cono(q2.p, suma(q2.p, [0, 0.016, 0.004]), 0.008, 0.002, {}); }
  ojos(P.ojo, P.brillo, G, { sep: 0.1, y: 0.04, ancho: 0.022, alto: 0.028 });
  cejas(P.rasgos, G, { y: 0.085, sep: 0.1, alza: -0.014, grosor: 0.007, color: '#2a3442' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['dientes'] });
  return E;
}
