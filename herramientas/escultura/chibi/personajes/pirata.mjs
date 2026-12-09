// pirata.mjs — Capitana Ancla: una pirata de parche y sombrero que llama "tesoro" a cada ficha.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'pirata', nombre: 'Capitana Ancla', bio: 'Llama «tesoro» a cada ficha. Y entierra las que no usa.', altura: 1.05 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#e0a878';
  const B = cuerpo(E, { piel: PIEL, ropa: '#f2ece2', pantalon: '#2a2a3a', zapato: '#2a1a12', suela: '#4a3020', cordones: '#2a1a12', guantes: PIEL, matGuantes: 'piel', manga: 'corta' });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.125], { k: 0.04 });
  for (let i = 0; i < 5; i++) B.ropa.toro([0, 0.19 + i * 0.055, 0], 0.14, 0.01, { op: 'pinta', color: '#c8242e', suave: 0.003 });
  B.ropa.toro([0, 0.22, 0], 0.145, 0.018, { color: '#2a1a12', tex: 'cuero' });
  const F = cabeza(E, B.piel, { y: 0.65, R: [0.2, 0.19, 0.18], nariz: 0.018 });
  const C = F.c;
  const pe = E.pieza('pelo', 'pelo', { resolucion: res(0.005) }).pincel({ color: '#6a2a14', tex: 'pelo', k: 0.02 });
  pe.elipsoide(suma(C, [0, 0.03, -0.04]), [0.21, 0.19, 0.17], {});
  for (const s of [-1, 1]) pe.cadena([suma(C, [s * 0.18, 0.0, -0.04]), suma(C, [s * 0.2, -0.12, -0.06]), suma(C, [s * 0.17, -0.22, -0.04])], 0.06, 0.03, {});
  const so = E.pieza('sombrero', 'cuero', { resolucion: res(0.005) }).pincel({ color: '#1e1a1c', tex: 'liso', k: 0.02 });
  so.elipsoide(suma(C, [0, 0.16, -0.01]), [0.33, 0.03, 0.2], {});
  so.elipsoide(suma(C, [0, 0.21, -0.02]), [0.18, 0.08, 0.16], {});
  for (const s of [-1, 1]) so.elipsoide(suma(C, [s * 0.27, 0.22, -0.01]), [0.07, 0.08, 0.04], {});
  so.esfera(suma(C, [0, 0.22, 0.15]), 0.02, { color: '#f2ece2' });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.03, ancho: 0.024, alto: 0.03, iris: '#3a8a6a' });
  const pa = E.pieza('parche', 'cuero', { resolucion: res(0.003) }).pincel({ color: '#141214', tex: 'liso', k: 0.004 });
  pa.elipsoide(F.sup(-0.075, 0.03, -0.006).p, [0.04, 0.035, 0.012], { base: F.sup(-0.075, 0.03).B });
  pa.cadena([F.sup(-0.2, 0.09, -0.01).p, F.sup(-0.075, 0.06, -0.012).p, F.sup(0.18, 0.12, -0.01).p], 0.004, 0.004, {});
  cejas(P.rasgos, F, { y: 0.085, sep: 0.075, alza: -0.01, grosor: 0.008, color: '#4a1a0a' });
  boca(P.boca, F, { y: -0.1, tipo: 'dientes', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['pelo', 'sombrero', 'parche'] });
  return E;
}
