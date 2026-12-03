// boleto.mjs — Boleto: una seta del bosque, sombrero marrón de terciopelo y bufanda de lana. Sale poco, pero cuando sale, gana.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'boleto', nombre: 'Boleto', bio: 'Vive en la humedad del sótano. Conoce todos los escondites.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIE = '#efe2c8';
  const B = cuerpo(E, { piel: PIE, ropa: PIE, matRopa: 'piel', pantalon: '#6a5a44', zapato: '#3a2a1c', suela: '#8a7a5c', cordones: '#3a2a1c', guantes: PIE, matGuantes: 'piel', sinCuello: true, sinTronco: true });
  // pie gordo de seta, con redecilla pintada abajo
  B.ropa.cadena([[0, 0.2, 0], [0, 0.36, 0], [0, 0.56, 0]], [0.13, 0.16, 0.15], 0, { k: 0.04 });
  for (let i = 0; i < 6; i++) B.ropa.toro([0, 0.24 + i * 0.03, 0], 0.15 - i * 0.002, 0.0035, { op: 'pinta', color: '#d6c4a2', suave: 0.004 });
  // sombrero ancho y abombado, marrón castaña
  const som = E.pieza('sombrero', 'piel', { resolucion: res(0.006) }).pincel({ color: '#7a4a24', tex: 'liso', k: 0.02 });
  som.elipsoide([0, 0.68, -0.01], [0.3, 0.16, 0.28], { k: 0.03 });
  som.elipsoide([0, 0.6, -0.01], [0.29, 0.05, 0.27], { color: '#c9b48a', k: 0.03 }); // láminas de debajo
  som.elipsoide([0, 0.78, 0.0], [0.15, 0.06, 0.14], { op: 'pinta', color: '#946034', suave: 0.05 });
  // bufanda de lana de rayas
  const buf = E.pieza('bufanda', 'tela', { resolucion: res(0.005) }).pincel({ color: '#2f6a5a', tex: 'liso', k: 0.015 });
  buf.toro([0, 0.4, 0], 0.15, 0.03, {});
  buf.cono([0.08, 0.39, 0.13], [0.11, 0.24, 0.16], 0.035, 0.03, {});
  for (const y of [0.34, 0.29]) buf.esfera([0.098, y, 0.15], 0.034, { op: 'pinta', color: '#e8c24a', suave: 0.006 });
  const F = cara([0, 0.5, 0], [0.15, 0.12, 0.155]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.0, ancho: 0.028, alto: 0.036 });
  cejas(P.rasgos, F, { y: 0.055, sep: 0.065, alza: 0.008, grosor: 0.007, color: '#5a3a1c' });
  boca(P.boca, F, { y: -0.065, tipo: 'gato', ancho: 0.022, color: '#5a3a24' });
  mofletes(B.ropa, F, { sep: 0.1, y: -0.035, color: '#f0a08a' });
  esqueleto(E, B.J, B.P, { tope: 0.84, cabezaPiezas: ['sombrero'] });
  return E;
}
