// mapache.mjs — Rata de Bar: un mapache carterista con sudadera, capucha bajada y el antifaz de serie.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'mapache', nombre: 'Rata de Bar', bio: 'Si te falta una ficha, mírale las manos. Y la manga. Y la capucha.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const GRIS = '#a8a29a', OSCURO = '#1e1a1c', BLANCO = '#f2ece2';
  const B = cuerpo(E, { piel: GRIS, ropa: '#2f4a3a', pantalon: '#24262c', zapato: '#e9e4da', suela: '#c9c2b4', cordones: '#24262c', guantes: OSCURO, matGuantes: 'piel', puno: '#2f4a3a' });
  // sudadera con bolsillo canguro y capucha caída
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.16, 0.13], { k: 0.04 });
  B.ropa.elipsoide([0, 0.27, 0.11], [0.09, 0.045, 0.03], { color: '#284234', k: 0.01 });
  B.ropa.toro([0, 0.47, -0.03], 0.12, 0.045, { k: 0.03 });
  for (const s of [-1, 1]) B.ropa.cono([s * 0.03, 0.46, 0.11], [s * 0.035, 0.36, 0.14], 0.005, 0.005, { color: '#e9e4da', k: 0.003 }); // cordones
  // cabeza de mapache: hocico blanco, antifaz negro, orejas redondas
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.23, 0.2, 0.19], nariz: 0.024, narizY: -0.06, colorNariz: '#151214' });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.075, 0.13]), [0.12, 0.08, 0.08], { color: BLANCO, k: 0.03 });
  for (const s of [-1, 1]) {
    B.piel.elipsoide(suma(C, [s * 0.15, 0.17, -0.03]), [0.06, 0.07, 0.03], { k: 0.02 });
    B.piel.elipsoide(suma(C, [s * 0.15, 0.17, -0.005]), [0.035, 0.045, 0.012], { op: 'pinta', color: OSCURO, suave: 0.01 });
    B.piel.elipsoide(F.sup(s * 0.095, 0.005, 0).p, [0.085, 0.055, 0.07], { op: 'pinta', color: OSCURO, suave: 0.008 }); // antifaz
    B.piel.elipsoide(F.sup(s * 0.1, 0.07, 0).p, [0.05, 0.02, 0.04], { op: 'pinta', color: BLANCO, suave: 0.012 }); // cejas blancas
  }
  // cola rayada que asoma por detrás
  const cola = E.pieza('cola', 'pelo', { resolucion: res(0.008) }).pincel({ color: GRIS, tex: 'liso', k: 0.03 });
  const pts = [[0, 0.22, -0.1], [0.06, 0.18, -0.22], [0.14, 0.2, -0.3], [0.2, 0.3, -0.34]];
  cola.cadena(pts, 0.05, 0.04, { k: 0.04 });
  for (let i = 0; i < 4; i++) cola.esfera(suma(pts[0], por([0.2, 0.08, -0.24], (i + 0.6) / 4)), 0.055, { op: 'pinta', color: OSCURO, suave: 0.01 });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.095, y: 0.0, ancho: 0.03, alto: 0.036, iris: '#3a2a20' });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.095, alza: -0.01, grosor: 0.007, color: '#151214' });
  boca(P.boca, F, { y: -0.11, tipo: 'chula', ancho: 0.035, color: '#3a1a1e' });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: [] });
  return E;
}
