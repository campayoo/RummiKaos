// mago.mjs — Abracadabra: un mago de feria que hace desaparecer fichas. Las tuyas, sobre todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'mago', nombre: 'Abracadabra', bio: 'Hace desaparecer fichas. Luego no sabe hacerlas volver.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#f0d0b0', MOR = '#3a2a6a';
  const B = cuerpo(E, { piel: PIEL, ropa: MOR, pantalon: '#1e1a2a', zapato: '#1e1a2a', suela: '#e0b040', cordones: '#e0b040', guantes: '#f6f3ee' });
  B.ropa.elipsoide([0, 0.29, 0], [0.15, 0.165, 0.13], { k: 0.04 });
  for (const [x, y] of [[-0.08, 0.25], [0.06, 0.33], [0.1, 0.2], [-0.04, 0.38]]) B.ropa.esfera([x, y, 0.13], 0.012, { op: 'pinta', color: '#e0b040', suave: 0.003 });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.18], nariz: 0.02 });
  const C = F.c;
  const ba = E.pieza('barba', 'pelo', { resolucion: res(0.005) }).pincel({ color: '#e8e4e0', tex: 'pelo', k: 0.03 });
  ba.cono(F.sup(0, -0.12, 0).p, suma(C, [0, -0.36, 0.14]), 0.12, 0.02, {});
  for (const s of [-1, 1]) ba.cadena([F.sup(s * 0.01, -0.05, -0.008).p, F.sup(s * 0.08, -0.06, -0.008).p], 0.018, 0.008, {});
  const so = E.pieza('sombrero', 'tela', { resolucion: res(0.005) }).pincel({ color: MOR, tex: 'tela', k: 0.02 });
  so.elipsoide(suma(C, [0, 0.14, 0]), [0.3, 0.02, 0.28], {});
  so.cadena([suma(C, [0, 0.14, 0]), suma(C, [0.02, 0.32, -0.02]), suma(C, [0.1, 0.44, -0.06])], 0.17, 0.02, {});
  so.esfera(suma(C, [0.1, 0.45, -0.06]), 0.025, { color: '#e0b040' });
  const va = E.pieza('varita', 'madera', { resolucion: res(0.003) }).pincel({ color: '#1a1214', tex: 'liso', k: 0.002 });
  const m = B.J[1].mano; const h0 = hueso('mano_I');
  va.cono(suma(m, [0, -0.02, 0]), suma(m, [0.04, 0.14, 0.06]), 0.007, 0.006, {});
  va.cono(suma(m, [0.035, 0.12, 0.055]), suma(m, [0.04, 0.14, 0.06]), 0.0075, 0.0075, { color: '#f6f3ee' });
  hueso(h0);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.03, ancho: 0.022, alto: 0.026, iris: '#5a3a9a' });
  cejas(P.rasgos, F, { y: 0.08, sep: 0.075, alza: 0.006, grosor: 0.012, color: '#e8e4e0' });
  esqueleto(E, B.J, B.P, { tope: 1.12, cabezaPiezas: ['barba', 'sombrero'] });
  return E;
}
