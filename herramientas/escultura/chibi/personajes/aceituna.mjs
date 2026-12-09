// aceituna.mjs — Rellena: una aceituna verde con su pimiento en la boca y un palillo de lanza.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'aceituna', nombre: 'Rellena', bio: 'Va de dura, pero por dentro es puro pimiento.', altura: 0.9 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VER = '#7a8a3a';
  const B = cuerpo(E, { piel: VER, ropa: VER, pantalon: '#2a2a30', zapato: '#c8242e', suela: '#f2ece2', cordones: '#f2ece2', guantes: VER, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.15 });
  const C = [0, 0.48, 0], R = [0.17, 0.24, 0.16];
  B.piel.elipsoide(C, R, { k: 0.03 });
  B.piel.elipsoide(suma(C, [-0.06, 0.08, 0.1]), [0.04, 0.08, 0.03], { op: 'pinta', color: '#a8b860', suave: 0.03 });
  const F = cara(C, R);
  const P = piezasCara(E);
  P.boca.esfera(F.sup(0, -0.08, 0.01).p, 0.035, { color: '#d8302a' });
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.05, ancho: 0.024, alto: 0.03, iris: '#4a5a1a' });
  cejas(P.rasgos, F, { y: 0.1, sep: 0.065, alza: -0.01, grosor: 0.008, color: '#3a4010' });
  const pa = E.pieza('palillo', 'madera', { resolucion: res(0.003) }).pincel({ color: '#e0c890', tex: 'liso', k: 0.002 });
  const m = B.J[1].mano; const h0 = hueso('mano_I');
  pa.cono(suma(m, [0, -0.06, 0]), suma(m, [0, 0.22, 0.02]), 0.006, 0.002, {});
  hueso(h0);
  esqueleto(E, B.J, B.P, { tope: 0.74, cabezaPiezas: [] });
  return E;
}
