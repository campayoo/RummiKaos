// detective.mjs — Sabueso: un detective de gabardina y lupa que acusa a todo el mundo de hacer trampa.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'detective', nombre: 'Sabueso', bio: 'Acusa de trampa a todo el mundo. Acierta una de cada diez.', altura: 1.1 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#f0c8a0', GAB = '#a8885a';
  const B = cuerpo(E, { piel: PIEL, ropa: GAB, pantalon: '#3a3430', zapato: '#2a1a12', suela: '#4a3020', cordones: '#2a1a12', guantes: '#3a2a20', matGuantes: 'cuero' });
  B.ropa.elipsoide([0, 0.29, 0], [0.155, 0.17, 0.135], { k: 0.04 });
  B.ropa.cono([0, 0.18, 0], [0, 0.1, 0], 0.15, 0.16, { k: 0.03 }); // faldón de gabardina
  B.ropa.toro([0, 0.25, 0], 0.152, 0.012, { color: '#7a5a3a' });
  for (const s of [-1, 1]) B.ropa.cono([s * 0.02, 0.44, 0.1], [s * 0.09, 0.36, 0.13], 0.03, 0.01, { color: '#b8986a' }); // solapas
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.18], nariz: 0.024 });
  const C = F.c;
  const so = E.pieza('sombrero', 'tela', { resolucion: res(0.005) }).pincel({ color: '#6a5a4a', tex: 'tela', k: 0.02 });
  so.elipsoide(suma(C, [0, 0.13, 0]), [0.27, 0.02, 0.25], {});
  so.cono(suma(C, [0, 0.13, 0]), suma(C, [0, 0.25, 0]), 0.17, 0.14, {});
  so.toro(suma(C, [0, 0.16, 0]), 0.165, 0.014, { color: '#2a2220' });
  const lu = E.pieza('lupa', 'metal', { resolucion: res(0.003) }).pincel({ color: '#c8a050', k: 0.003 });
  const m = B.J[-1].mano; const h0 = hueso('mano_D');
  lu.cono(m, suma(m, [-0.02, 0.09, 0.04]), 0.008, 0.008, { color: '#3a2214', tex: 'liso' });
  lu.toro(suma(m, [-0.03, 0.15, 0.06]), 0.05, 0.007, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  lu.cilindro(suma(m, [-0.03, 0.15, 0.06]), 0.046, 0.002, { color: '#d8ecf8', tex: 'liso', base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  hueso(h0);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.03, ancho: 0.022, alto: 0.022, iris: '#4a3a2a' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.075, alza: -0.02, grosor: 0.01, color: '#3a2a1a' });
  boca(P.boca, F, { y: -0.1, tipo: 'chula', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['sombrero'] });
  return E;
}
