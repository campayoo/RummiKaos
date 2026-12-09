// cereza.mjs — Gemelas: dos cerezas unidas por el rabito. Hablan a la vez y nunca se ponen de acuerdo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'cereza', nombre: 'Gemelas', bio: 'Dos cabezas, un turno. Discuten cada jugada entre ellas.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#b8182a';
  const B = cuerpo(E, { piel: ROJO, ropa: '#f2a0b0', pantalon: '#3a2a3a', zapato: '#f2ece2', suela: '#b8182a', cordones: '#b8182a', guantes: '#f2ece2', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  for (let i = 0; i < 4; i++) B.ropa.toro([0, 0.2 + i * 0.065, 0], 0.14, 0.006, { op: 'pinta', color: '#ffffff', suave: 0.003 });
  const P = piezasCara(E);
  for (const s of [-1, 1]) {
    const C = [s * 0.12, 0.6 + (s > 0 ? 0.02 : 0), 0], R = [0.14, 0.13, 0.13];
    B.piel.elipsoide(C, R, { k: 0.02 });
    B.piel.esfera(suma(C, [-0.05, 0.05, 0.08]), 0.03, { op: 'pinta', color: '#e86070', suave: 0.02 });
    const F = cara(C, R);
    ojos(P.ojo, P.brillo, F, { sep: 0.045, y: 0.01, ancho: 0.02, alto: 0.026, iris: '#4a1018' });
    cejas(P.rasgos, F, { y: 0.05, sep: 0.045, alza: s * 0.014, grosor: 0.006, color: '#4a0a12' });
    boca(P.boca, F, { y: -0.055, tipo: s < 0 ? 'risa' : 'o', ancho: 0.025 });
  }
  const r = E.pieza('rabito', 'madera', { resolucion: res(0.004) }).pincel({ color: '#5a7a2a', tex: 'liso', k: 0.006 });
  r.cadena([[-0.12, 0.72, 0], [-0.06, 0.88, -0.01], [0, 0.95, -0.02]], 0.01, 0.008, {});
  r.cadena([[0.12, 0.74, 0], [0.06, 0.88, -0.01], [0, 0.95, -0.02]], 0.01, 0.008, {});
  r.elipsoide([0.06, 0.96, -0.02], [0.06, 0.02, 0.03], { color: '#4a9a3a' });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['rabito'] });
  return E;
}
