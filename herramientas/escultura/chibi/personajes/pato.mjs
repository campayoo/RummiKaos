// pato.mjs — Cuac: un pato de goma con flotador a rayas y gafas de bucear en la frente.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, mofletes, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'pato', nombre: 'Cuac', bio: 'Se cree el rey de la bañera. Y de la mesa.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AMA = '#ffd23f', NAR = '#ff8a1f';
  const B = cuerpo(E, { piel: AMA, ropa: AMA, matRopa: 'piel', pantalon: NAR, matPantalon: 'piel', zapato: NAR, matZapato: 'piel', aletas: true,
    sinTronco: true, hombroX: 0.16, hombroY: 0.4, grosorPierna: 0.6, caderaX: 0.075 });
  // cuerpo de pato con colita
  B.ropa.elipsoide([0, 0.34, -0.01], [0.2, 0.165, 0.21], { k: 0.04 });
  B.ropa.cono([0, 0.38, -0.17], [0, 0.47, -0.27], 0.07, 0.02, { k: 0.06 });
  const F = cabeza(E, B.piel, { y: 0.64, R: [0.175, 0.165, 0.165], nariz: false });
  // pico
  const pico = E.pieza('pico', 'piel', { resolucion: res(0.005) }).pincel({ color: NAR, tex: 'liso', k: 0.02 });
  const { p, n } = F.sup(0, -0.055, 0);
  pico.elipsoide(suma(p, por(n, 0.03)), [0.085, 0.026, 0.07], { k: 0.02 });
  pico.elipsoide(suma(suma(p, por(n, 0.025)), [0, -0.03, 0]), [0.07, 0.018, 0.055], { k: 0.02 });
  pico.cadena([suma(suma(p, por(n, 0.06)), [-0.07, -0.012, -0.02]), suma(suma(p, por(n, 0.1)), [0, -0.016, 0]), suma(suma(p, por(n, 0.06)), [0.07, -0.012, -0.02])], 0.005, 0.005, { resta: true, k: 0.006 });
  // flotador a rayas
  const flo = E.pieza('flotador', 'piel', { resolucion: res(0.007) }).pincel({ color: '#ff4a4a', tex: 'liso', k: 0.01 });
  flo.toro([0, 0.32, -0.005], 0.215, 0.058, {});
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; flo.esfera([Math.cos(a) * 0.215, 0.32, Math.sin(a) * 0.215 - 0.005], 0.075, { op: 'pinta', color: '#ffffff', suave: 0.01 }); }
  // gafas de bucear en la frente
  const gaf = E.pieza('gafas', 'ojo', { resolucion: res(0.004) }).pincel({ color: '#2fb5e8', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) {
    const q = F.sup(s * 0.058, 0.1, 0.002);
    gaf.elipsoide(suma(q.p, por(q.n, 0.01)), [0.045, 0.034, 0.02], { base: q.B, color: '#9fe6ff' });
    gaf.toro(suma(q.p, por(q.n, 0.012)), 0.045, 0.01, { base: [q.X, q.n, q.Y] });
  }
  gaf.toro(suma(F.c, [0, 0.1, -0.005]), 0.132, 0.009, { color: '#2b2b38' });
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.012, ancho: 0.032, alto: 0.044 });
  mofletes(B.piel, F, { sep: 0.115, y: -0.04, color: '#ff9a6a' });
  esqueleto(E, B.J, B.P, { tope: 0.82, cabezaPiezas: ['pico', 'gafas'] });
  return E;
}
