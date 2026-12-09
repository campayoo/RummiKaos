// pinguino.mjs — Frac: un pingüino camarero que ya viene vestido de casa. Bandeja siempre en equilibrio.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'pinguino', nombre: 'Frac', bio: 'Camarero de etiqueta. No derrama una gota. Tampoco deja propina.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const NEG = '#1e2028', BL = '#f4f0e8', NAR = '#f0a030';
  const B = cuerpo(E, { piel: NEG, ropa: NEG, matRopa: 'piel', pantalon: NEG, matPantalon: 'piel', zapato: NAR, suela: '#d8801a', cordones: NAR, matZapato: 'piel', aletas: true, guantes: NEG, matGuantes: 'piel', sinCuello: true, ancho: 1.2, hombroX: 0.16 });
  B.ropa.elipsoide([0, 0.33, 0], [0.165, 0.2, 0.14], { k: 0.05 });
  B.ropa.elipsoide([0, 0.31, 0.06], [0.12, 0.17, 0.09], { op: 'pinta', color: BL, suave: 0.008 });
  const paj = E.pieza('pajarita', 'tela', { resolucion: res(0.003) }).pincel({ color: '#b8222e', tex: 'tela', k: 0.004 });
  for (const s of [-1, 1]) paj.cono([0, 0.47, 0.125], [s * 0.04, 0.47, 0.115], 0.007, 0.02, {});
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.18, 0.18], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.02, 0.09]), [0.15, 0.13, 0.11], { op: 'pinta', color: BL, suave: 0.012 });
  B.piel.cono(suma(C, [0, -0.04, 0.16]), suma(C, [0, -0.06, 0.25]), 0.03, 0.008, { color: NAR, k: 0.01 });
  const ban = E.pieza('bandeja', 'metal', { resolucion: res(0.003) }).pincel({ color: '#c9ccd2', k: 0.003 });
  const m = B.J[1].mano; const h0 = hueso('mano_I');
  ban.cilindro(suma(m, [0.0, 0.05, 0.0]), 0.09, 0.004, {});
  ban.cono(suma(m, [0.03, 0.055, 0.01]), suma(m, [0.03, 0.12, 0.01]), 0.016, 0.02, { color: '#e8c060', tex: 'liso' });
  ban.toro(suma(m, [0.03, 0.12, 0.01]), 0.018, 0.004, { color: '#ffffff', tex: 'liso' });
  hueso(h0);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.04, ancho: 0.024, alto: 0.03, iris: '#2a3a5a' });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.075, alza: 0.002, grosor: 0.006, color: '#1e2028' });
  boca(P.boca, F, { y: -0.12, tipo: 'chula', ancho: 0.02 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: [] });
  return E;
}
