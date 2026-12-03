// limon.mjs — Agrio: un limón con bigote, gorra plana y cara de haber chupado otro limón.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'limon', nombre: 'Agrio', bio: 'Nunca sonríe. Ni cuando gana. Sobre todo cuando gana.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AMA = '#f3d936';
  const B = cuerpo(E, { piel: AMA, ropa: '#3a4a3a', pantalon: '#4a3a2c', zapato: '#2a1c14', suela: '#c9b89a', cordones: '#2a1c14', guantes: AMA, matGuantes: 'piel', sinCuello: true, hombroX: 0.17 });
  // el limón: un óvalo tumbado con sus dos pezones, piel de poros
  const C = [0, 0.56, 0];
  B.piel.elipsoide(C, [0.24, 0.22, 0.2], { k: 0.03 });
  for (const s of [-1, 1]) B.piel.elipsoide(suma(C, [s * 0.25, 0.01, 0]), [0.05, 0.035, 0.035], { k: 0.04 });
  let n = 11; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) { const a = az() * Math.PI * 2, b = (az() - 0.5) * 2.4; B.piel.esfera(suma(C, [Math.cos(a) * Math.cos(b) * 0.235, Math.sin(b) * 0.215, Math.sin(a) * Math.cos(b) * 0.195]), 0.006, { op: 'pinta', color: '#dcbf22', suave: 0.004 }); }
  // tirantes sobre una camisa verde oliva
  B.ropa.elipsoide([0, 0.28, 0], [0.14, 0.12, 0.12], { k: 0.04 });
  for (const s of [-1, 1]) B.ropa.cono([s * 0.06, 0.37, 0.1], [s * 0.06, 0.2, 0.12], 0.009, 0.009, { color: '#7a2a20', k: 0.004 });
  // gorra plana de cuadros
  const gorra = E.pieza('gorra', 'tela', { resolucion: res(0.005) }).pincel({ color: '#5a5048', tex: 'liso', k: 0.01 });
  gorra.elipsoide(suma(C, [0, 0.17, -0.01]), [0.205, 0.065, 0.195], { k: 0.02 });
  gorra.elipsoide(suma(C, [0, 0.145, 0.17]), [0.15, 0.018, 0.07], { k: 0.02 });
  for (let i = -3; i <= 3; i++) gorra.cono(suma(C, [i * 0.05, 0.23, -0.2]), suma(C, [i * 0.05, 0.23, 0.2]), 0.004, 0.004, { op: 'pinta', color: '#3a342e', suave: 0.003 });
  const F = cara(C, [0.24, 0.22, 0.2]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.03, ancho: 0.03, alto: 0.03 });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.08, alza: -0.018, grosor: 0.009, color: '#5a4a10' });
  // bigote de manillar
  const big = E.pieza('bigote', 'pelo', { resolucion: res(0.003) }).pincel({ color: '#3a2a14', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) big.cadena([F.sup(s * 0.01, -0.04, -0.008).p, F.sup(s * 0.06, -0.05, -0.012).p, F.sup(s * 0.1, -0.03, -0.01).p, F.sup(s * 0.11, -0.005, -0.006).p], 0.013, 0.005, {});
  boca(P.boca, F, { y: -0.1, tipo: 'sonrisa', ancho: 0.025, color: '#4a2a10' });
  P.boca.cadena([F.sup(-0.025, -0.1, -0.001).p, F.sup(0, -0.09, -0.001).p, F.sup(0.025, -0.1, -0.001).p], 0.006, 0.006, { color: '#4a2a10' }); // boca torcida hacia abajo
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['gorra', 'bigote'] });
  return E;
}
