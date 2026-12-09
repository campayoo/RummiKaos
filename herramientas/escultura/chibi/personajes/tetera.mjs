// tetera.mjs — Doña Infusión: una tetera de porcelana muy educada que pita cuando se enfada.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'tetera', nombre: 'Doña Infusión', bio: 'Muy educada. Hasta que hierve. Entonces pita.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#f2f0f6', AZ = '#3a6ab8';
  const B = cuerpo(E, { piel: BL, ropa: BL, pantalon: '#3a3a5a', zapato: AZ, suela: BL, cordones: BL, guantes: BL, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.18 });
  const t = E.pieza('tetera', 'piel', { resolucion: res(0.005) }).pincel({ color: BL, tex: 'liso', k: 0.02 });
  const C = [0, 0.47, 0], R = [0.22, 0.2, 0.2];
  t.elipsoide(C, R, { k: 0.03 });
  t.cilindro([0, 0.67, 0], 0.11, 0.02, {});
  t.esfera([0, 0.71, 0], 0.03, { color: AZ });
  t.cadena([[0.18, 0.42, 0], [0.28, 0.52, 0], [0.33, 0.6, 0]], 0.04, 0.018, {});
  t.toro([-0.24, 0.48, 0], 0.07, 0.02, { base: [[1, 0, 0], [0, 0, 1], [0, -1, 0]] });
  for (let i = 0; i < 10; i++) { const a = (i / 10 - 0.5) * 2.4; t.esfera([Math.sin(a) * 0.205, 0.33, Math.cos(a) * 0.19], 0.018, { op: 'pinta', color: AZ, suave: 0.004 }); t.esfera([Math.sin(a + 0.12) * 0.215, 0.37, Math.cos(a + 0.12) * 0.2], 0.01, { op: 'pinta', color: AZ, suave: 0.003 }); }
  const F = cara(C, R);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.05, ancho: 0.024, alto: 0.03, iris: AZ });
  cejas(P.rasgos, F, { y: 0.1, sep: 0.075, alza: 0.006, grosor: 0.006, color: '#5a5a7a' });
  boca(P.boca, F, { y: -0.02, tipo: 'o', ancho: 0.02 });
  mofletes(t, F, { sep: 0.12, y: 0.0 });
  esqueleto(E, B.J, B.P, { tope: 0.76, cabezaPiezas: ['tetera'] });
  return E;
}
