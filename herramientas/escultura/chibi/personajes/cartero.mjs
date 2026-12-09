// cartero.mjs — Certificado: una cartera con gorra y bolsa llena de cartas. Siempre trae noticias (malas).
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'cartero', nombre: 'Certificada', bio: 'Siempre trae noticias. Normalmente que te toca robar ficha.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#8a5a3a', AZ = '#2a4a8a';
  const B = cuerpo(E, { piel: PIEL, ropa: AZ, pantalon: AZ, zapato: '#1a1a1e', suela: '#3a3a40', cordones: '#1a1a1e', guantes: PIEL, matGuantes: 'piel', manga: 'corta' });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.125], { k: 0.04 });
  const bo = E.pieza('bolsa', 'cuero', { resolucion: res(0.004) }).pincel({ color: '#8a5a2a', tex: 'cuero', k: 0.01 });
  bo.cadena([[-0.12, 0.44, 0.02], [0.0, 0.32, 0.14], [0.14, 0.2, 0.08]], 0.008, 0.008, {});
  bo.caja([0.16, 0.18, 0.04], [0.04, 0.07, 0.09], { k: 0.02 });
  bo.caja([0.17, 0.27, 0.04], [0.004, 0.03, 0.05], { color: '#f8f4ea', tex: 'liso' });
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.2, 0.19, 0.18], nariz: 0.018 });
  const C = F.c;
  const pe = E.pieza('pelo', 'pelo', { resolucion: res(0.005) }).pincel({ color: '#1a1214', tex: 'pelo', k: 0.03 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; pe.esfera(suma(C, [Math.cos(a) * 0.15, 0.06 + Math.sin(a) * 0.1, -0.08 + Math.sin(a) * 0.02]), 0.09, {}); }
  const go = E.pieza('gorra', 'tela', { resolucion: res(0.005) }).pincel({ color: AZ, tex: 'tela', k: 0.02 });
  go.cilindro(suma(C, [0, 0.17, -0.01]), 0.17, 0.04, {});
  go.elipsoide(suma(C, [0, 0.14, 0.17]), [0.12, 0.012, 0.06], {});
  go.caja(suma(C, [0, 0.18, 0.16]), [0.03, 0.02, 0.005], { color: '#e0b040', base: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.02, ancho: 0.024, alto: 0.03, iris: '#3a2214' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.075, alza: 0.01, grosor: 0.008, color: '#1a1214' });
  boca(P.boca, F, { y: -0.1, tipo: 'sonrisa', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['pelo', 'gorra'] });
  return E;
}
