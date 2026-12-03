// oso.mjs — Don Oso: el dueño de la taberna. Delantal, trapo al hombro y una paciencia que se acaba.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'oso', nombre: 'Don Oso', bio: 'El dueño de la taberna. Si rompes algo, lo pagas. Si haces trampa, también.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MAR = '#6a4a30', CLARO = '#c9a07a';
  const B = cuerpo(E, { piel: MAR, ropa: '#e8e0d0', pantalon: '#3a3040', zapato: '#2a1a12', suela: '#5a3a24', cordones: '#2a1a12', guantes: MAR, matGuantes: 'pelo', colorBrazos: MAR, matBrazos: 'pelo', sinCuello: true, ancho: 1.3, grosorBrazo: 1.3, hombroX: 0.17 });
  B.ropa.elipsoide([0, 0.31, 0], [0.18, 0.17, 0.15], { k: 0.04 });
  B.ropa.caja([0, 0.25, 0.12], [0.13, 0.12, 0.08], { op: 'pinta', color: '#7a2a24', suave: 0.006 }); // delantal
  B.ropa.toro([0, 0.36, 0], 0.172, 0.007, { op: 'pinta', color: '#5a1a14', suave: 0.004 });
  const F = cabeza(E, B.piel, { y: 0.68, R: [0.22, 0.2, 0.19], nariz: false });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.06, 0.15]), [0.1, 0.075, 0.08], { color: CLARO, k: 0.03 });
  B.piel.elipsoide(suma(C, [0, -0.03, 0.22]), [0.035, 0.025, 0.025], { color: '#1a1214', k: 0.01 });
  for (const s of [-1, 1]) { B.piel.esfera(suma(C, [s * 0.16, 0.15, -0.02]), 0.06, { k: 0.03 }); B.piel.esfera(suma(C, [s * 0.165, 0.155, 0.02]), 0.03, { op: 'pinta', color: CLARO, suave: 0.01 }); }
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.04, ancho: 0.024, alto: 0.028 });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.08, alza: -0.012, grosor: 0.01, color: '#2a1a12' });
  boca(P.boca, F, { y: -0.11, tipo: 'sonrisa', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: [] });
  return E;
}
