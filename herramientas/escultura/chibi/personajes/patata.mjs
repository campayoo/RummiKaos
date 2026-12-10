// patata.mjs — Brava: una patata con delantal de cocina y mala leche picante.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'patata', nombre: 'Brava', bio: 'Parece tranquila hasta que pica. Y siempre acaba picando.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PIEL = '#c89a5a';
  const B = cuerpo(E, { piel: PIEL, ropa: PIEL, colorBrazos: PIEL, matBrazos: 'piel', pantalon: '#3a3a44', zapato: '#2a1c14', suela: '#4a3020', cordones: '#2a1c14', guantes: PIEL, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.17 });
  const C = [0, 0.48, 0], R = [0.2, 0.27, 0.18];
  B.piel.elipsoide(C, R, { k: 0.04 });
  B.piel.esfera([0.12, 0.62, 0.05], 0.09, { k: 0.06 });
  let n = 5; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) { const a = az() * 6.28, b = (az() - 0.5) * 2.2; B.piel.esfera(suma(C, [Math.cos(a) * Math.cos(b) * 0.2, Math.sin(b) * 0.26, Math.sin(a) * Math.cos(b) * 0.18]), 0.012, { op: 'pinta', color: '#8a6030', suave: 0.006 }); }
  B.piel.esfera([-0.13, 0.36, -0.04], 0.08, { k: 0.06 }); // bultitos de patata
  B.piel.esfera([0.05, 0.27, -0.12], 0.07, { k: 0.06 });
  // salsa brava por encima, chorreando, y un poco de alioli
  const sal = E.pieza('salsa', 'piel', { resolucion: res(0.004) }).pincel({ color: '#d2401e', tex: 'liso', k: 0.02 });
  sal.elipsoide(suma(C, [0.01, 0.2, -0.01]), [0.16, 0.08, 0.15], { k: 0.03 });
  // chorretones que bajan pegados a la patata
  const sobre = (a, dy, fuera = 0.006) => { const k = Math.sqrt(Math.max(0, 1 - (dy / R[1]) ** 2)); return suma(C, [Math.cos(a) * (R[0] * k + fuera), dy, Math.sin(a) * (R[2] * k + fuera)]); };
  for (const [a, l] of [[0.3, 0.1], [0.85, 0.07], [2.4, 0.09], [3.1, 0.12], [3.9, 0.08], [4.7, 0.11], [5.5, 0.09]]) {
    const pts = [0, 0.33, 0.66, 1].map((u) => sobre(a, 0.17 - u * l));
    sal.cadena(pts, 0.022, 0.014, { k: 0.015 }); sal.esfera(pts[3], 0.019, { k: 0.01 });
  }
  const ali = E.pieza('alioli', 'piel', { resolucion: res(0.0035) }).pincel({ color: '#fbf4dc', tex: 'liso', k: 0.012 });
  ali.esfera(suma(C, [-0.03, 0.28, 0.02]), 0.04, {}); ali.esfera(suma(C, [-0.025, 0.31, 0.025]), 0.026, {}); ali.cono(suma(C, [-0.02, 0.32, 0.03]), suma(C, [-0.015, 0.345, 0.035]), 0.012, 0.002, {});
  const pa = E.pieza('palillo', 'madera', { resolucion: res(0.003) }).pincel({ color: '#e0c890', tex: 'liso', k: 0.002 });
  pa.cono(suma(C, [0.06, 0.2, 0.02]), suma(C, [0.1, 0.38, 0.0]), 0.006, 0.004, {});
  const F = cara(C, R);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.08, ancho: 0.025, alto: 0.03, iris: '#6a3a1a' });
  cejas(P.rasgos, F, { y: 0.13, sep: 0.07, alza: -0.02, grosor: 0.009, color: '#5a3a1a' });
  boca(P.boca, F, { y: 0.0, tipo: 'dientes', ancho: 0.04 });
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['salsa', 'alioli', 'palillo'] });
  return E;
}
