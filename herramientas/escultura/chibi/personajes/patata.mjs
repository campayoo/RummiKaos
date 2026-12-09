// patata.mjs — Brava: una patata con delantal de cocina y mala leche picante.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'patata', nombre: 'Brava', bio: 'Parece tranquila hasta que pica. Y siempre acaba picando.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#c89a5a';
  const B = cuerpo(E, { piel: PIEL, ropa: '#f2ece2', pantalon: '#3a3a44', zapato: '#2a1c14', suela: '#4a3020', cordones: '#2a1c14', guantes: PIEL, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  const C = [0, 0.48, 0], R = [0.2, 0.27, 0.18];
  B.piel.elipsoide(C, R, { k: 0.04 });
  B.piel.esfera([0.12, 0.62, 0.05], 0.09, { k: 0.06 });
  let n = 5; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) { const a = az() * 6.28, b = (az() - 0.5) * 2.2; B.piel.esfera(suma(C, [Math.cos(a) * Math.cos(b) * 0.2, Math.sin(b) * 0.26, Math.sin(a) * Math.cos(b) * 0.18]), 0.012, { op: 'pinta', color: '#8a6030', suave: 0.006 }); }
  B.piel.elipsoide([0, 0.33, 0.12], [0.13, 0.1, 0.08], { op: 'pinta', color: '#c8242e', suave: 0.004 }); // delantal
  B.piel.toro([0, 0.43, 0], 0.19, 0.008, { color: '#c8242e' });
  const F = cara(C, R);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.08, ancho: 0.025, alto: 0.03, iris: '#6a3a1a' });
  cejas(P.rasgos, F, { y: 0.13, sep: 0.07, alza: -0.02, grosor: 0.009, color: '#5a3a1a' });
  boca(P.boca, F, { y: 0.0, tipo: 'dientes', ancho: 0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.78, cabezaPiezas: [] });
  return E;
}
