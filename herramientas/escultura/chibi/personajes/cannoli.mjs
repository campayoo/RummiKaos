// cannoli.mjs — Don Cannoli: un cannoli siciliano con traje de raya diplomática, sombrero y palillo en la boca.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'cannoli', nombre: 'Don Cannoli', bio: 'Te hace una oferta que no puedes rechazar: robar dos fichas.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MASA = '#c98a45', RAYA = '#2a2630';
  const B = cuerpo(E, { piel: MASA, ropa: RAYA, pantalon: RAYA, zapato: '#3a2218', suela: '#1a100a', cordones: '#1a100a', guantes: '#f2ece0', matGuantes: 'cuero', sinCuello: true, puno: '#f2ece0' });
  // el cuerpo es el tubo de masa frita (con burbujitas)
  const tubo = E.pieza('masa', 'piel', { resolucion: res(0.0085) }).pincel({ color: MASA, tex: 'liso', k: 0.03 });
  tubo.cadena([[0, 0.3, 0], [0, 0.55, 0.005], [0, 0.8, 0]], [0.16, 0.165, 0.155], 0, { k: 0.03 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.48 + ((i * 37) % 30) / 100; tubo.esfera([Math.sin(a) * 0.165, y, Math.cos(a) * 0.165], 0.012, { op: 'pinta', color: '#a86a2e', suave: 0.01 }); }
  // la crema de ricotta arriba, con pepitas de chocolate (le hace de pelo)
  const crema = E.pieza('crema', 'piel', { resolucion: res(0.006) }).pincel({ color: '#f4efe4', tex: 'liso', k: 0.02 });
  crema.elipsoide([0, 0.83, 0], [0.15, 0.06, 0.15], {});
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; crema.esfera([Math.sin(a) * 0.11, 0.86, Math.cos(a) * 0.11], 0.05, {}); }
  for (let i = 0; i < 10; i++) { const a = i * 1.9; crema.esfera([Math.sin(a) * 0.12, 0.885, Math.cos(a) * 0.12], 0.012, { color: '#3a2014' }); }
  // chaleco de raya diplomática sobre el tubo
  const chaleco = B.ropa;
  chaleco.cadena([[0, 0.24, 0], [0, 0.44, 0.005]], [0.172, 0.172], 0, { k: 0.02 });
  for (let i = -5; i <= 5; i++) chaleco.cono([i * 0.03, 0.25, 0.17 - Math.abs(i) * 0.008], [i * 0.03, 0.44, 0.172 - Math.abs(i) * 0.008], 0.0025, 0.0025, { op: 'pinta', color: '#8a8494', suave: 0.002 });
  for (const y of [0.29, 0.34, 0.39]) chaleco.esfera([0, y, 0.176], 0.009, { color: '#d9c48a' });
  // sombrero fedora negro con banda
  const som = E.pieza('sombrero', 'tela', { resolucion: res(0.007) }).pincel({ color: '#151418', tex: 'liso', k: 0.015 });
  const t = [0, 0.9, 0];
  som.elipsoide(t, [0.25, 0.018, 0.23], {});
  som.cadena([suma(t, [0, 0.01, 0]), suma(t, [0, 0.1, 0])], 0.135, 0.12, { k: 0.03 });
  som.elipsoide(suma(t, [0, 0.105, 0]), [0.11, 0.02, 0.06], { op: 'resta', k: 0.02 }); // pellizco de la copa
  som.toro(suma(t, [0, 0.03, 0]), 0.134, 0.016, { color: '#8a1f24', k: 0.006 });
  const F = cara([0, 0.6, 0.0], [0.165, 0.3, 0.17]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.03, ancho: 0.028, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.065, alza: -0.012, grosor: 0.008, color: '#2a1810' });
  // bigote fino y media sonrisa con palillo
  P.rasgos.cadena([F.sup(-0.05, -0.04, -0.002).p, F.sup(-0.015, -0.032, -0.004).p, F.sup(0.015, -0.032, -0.004).p, F.sup(0.05, -0.04, -0.002).p], 0.007, 0.004, { color: '#2a1810' });
  boca(P.boca, F, { y: -0.075, tipo: 'chula', ancho: 0.035, color: '#4a1a1e' });
  const pal = E.pieza('palillo', 'madera', { resolucion: res(0.0022) }).pincel({ color: '#d8b880', tex: 'liso', k: 0.001 });
  const comisura = F.sup(0.038, -0.07, -0.004).p;
  pal.cono(comisura, suma(comisura, [0.06, -0.012, 0.03]), 0.0035, 0.002, {});
  esqueleto(E, B.J, B.P, { tope: 1.02, cabezaPiezas: ['sombrero', 'crema', 'palillo'] });
  return E;
}
