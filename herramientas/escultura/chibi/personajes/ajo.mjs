// ajo.mjs — Don Ajo: un diente de ajo vampírico... al revés: es él quien espanta a los vampiros. Capa y todo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'ajo', nombre: 'Don Ajo', bio: 'Nadie quiere sentarse a su lado. A él le parece perfecto.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#efe6d8';
  const B = cuerpo(E, { piel: BL, ropa: '#2a1a2a', pantalon: '#2a1a2a', zapato: '#1a1214', suela: '#3a2a30', cordones: '#1a1214', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.16 });
  const C = [0, 0.5, 0];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; B.piel.elipsoide(suma(C, [Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08]), [0.12, 0.25, 0.12], { k: 0.05 }); B.piel.cono(suma(C, [Math.cos(a) * 0.19, -0.18, Math.sin(a) * 0.19]), suma(C, [Math.cos(a) * 0.19, 0.18, Math.sin(a) * 0.19]), 0.004, 0.004, { op: 'pinta', color: '#d8c8b0', suave: 0.006 }); }
  B.piel.cono(suma(C, [0, 0.2, 0]), suma(C, [0.02, 0.38, -0.02]), 0.09, 0.012, { k: 0.05 });
  const capa = E.pieza('capa', 'tela', { resolucion: res(0.005) }).pincel({ color: '#5a0a1a', tex: 'tela', k: 0.02 });
  capa.cascara([0, 0.38, -0.02], [0.24, 0.24, 0.2], 0.01, {});
  capa.caja([0, 0.38, 0.2], [0.3, 0.3, 0.12], { op: 'corta', k: 0.01 });
  capa.esfera([0, 0.12, 0], 0.3, { op: 'resta', k: 0.02 });
  for (const s of [-1, 1]) capa.cono([s * 0.12, 0.42, 0.05], [s * 0.2, 0.55, 0.02], 0.02, 0.008, { color: '#2a0a12' });
  const F = cara(suma(C, [0, 0, 0.05]), [0.2, 0.25, 0.16]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.05, ancho: 0.024, alto: 0.03, iris: '#7a1a2a' });
  cejas(P.rasgos, F, { y: 0.1, sep: 0.07, alza: -0.016, grosor: 0.008, color: '#3a2a20' });
  boca(P.boca, F, { y: -0.04, tipo: 'chula', ancho: 0.035 });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: [] });
  return E;
}
