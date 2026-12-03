// huevo.mjs — Yema: un huevo frito con delantal de cocinero; la yema es la cara y la clara, una capa que arrastra.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'huevo', nombre: 'Yema', bio: 'Sale de la sartén cada mañana. Se rompe con facilidad, pero no pierde.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const YEMA = '#ffb21e';
  const B = cuerpo(E, { piel: YEMA, ropa: '#f2ece2', pantalon: '#3a3e46', zapato: '#1c1c20', suela: '#f2ece2', cordones: '#1c1c20', guantes: '#f2ece2', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  // delantal con bolsillo
  B.ropa.caja([0, 0.27, 0.1], [0.11, 0.13, 0.03], { color: '#e8e2d6', k: 0.02 });
  B.ropa.caja([0, 0.24, 0.13], [0.05, 0.03, 0.005], { op: 'pinta', color: '#c8242e', suave: 0.004 });
  // la clara: una lámina ondulada por detrás de la cabeza, como un plato
  const cla = E.pieza('clara', 'piel', { resolucion: res(0.006) }).pincel({ color: '#fbf6ee', tex: 'liso', k: 0.03 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; cla.elipsoide([Math.cos(a) * 0.17, 0.66 + Math.sin(a) * 0.17, -0.06], [0.11, 0.11, 0.035], { k: 0.04 }); }
  cla.elipsoide([0, 0.66, -0.06], [0.2, 0.2, 0.035], { k: 0.04 });
  for (const [x, y] of [[0.2, 0.78], [-0.24, 0.6]]) cla.esfera([x, y, -0.04], 0.02, { op: 'pinta', color: '#d8a04a', suave: 0.02 }); // tostadito
  // la yema
  const F = (() => { const R = [0.17, 0.16, 0.13]; B.piel.elipsoide([0, 0.66, 0], R, { k: 0.02 }); return cara([0, 0.66, 0], R); })();
  B.piel.elipsoide(F.sup(-0.06, 0.07, 0).p, [0.035, 0.02, 0.02], { op: 'pinta', color: '#ffe08a', suave: 0.02 });
  // gorro de cocinero pequeño, ladeado
  const gor = E.pieza('gorro', 'tela', { resolucion: res(0.005) }).pincel({ color: '#ffffff', tex: 'liso', k: 0.02 });
  gor.cilindro([0.06, 0.82, -0.01], 0.07, 0.03, {});
  for (const [x, z] of [[0.03, 0], [0.09, 0], [0.06, 0.03], [0.06, -0.04]]) gor.esfera([x, 0.88, z - 0.01], 0.05, { k: 0.03 });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.06, y: 0.01, ancho: 0.026, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.06, sep: 0.06, alza: 0.006, grosor: 0.006, color: '#8a4a0a' });
  boca(P.boca, F, { y: -0.06, tipo: 'sonrisa', ancho: 0.028 });
  mofletes(B.piel, F, { sep: 0.1, y: -0.03, color: '#ff8a3a' });
  esqueleto(E, B.J, B.P, { tope: 0.95, cabezaPiezas: ['clara', 'gorro'] });
  return E;
}
