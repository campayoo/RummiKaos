// pina.mjs — Tropi: una piña con camisa hawaiana y corona de hojas. La reina de la fiesta, según ella.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, cara } from '../base.mjs';
export const ficha = { id: 'pina', nombre: 'Tropi', bio: 'Se cree la reina de la mesa por llevar corona. Pincha si la tocas.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AM = '#e0a830', OSC = '#a8701a', VER = '#3a8a3a';
  const B = cuerpo(E, { piel: AM, ropa: '#2a9ab0', pantalon: '#f2ece2', zapato: '#8a5a2a', suela: '#5a3a1a', cordones: '#8a5a2a', guantes: AM, matGuantes: 'piel', sinCuello: true, manga: 'corta' });
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.15, 0.125], { k: 0.04 });
  let n = 3; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) { const a = (az() - 0.5) * 2.8, y = 0.17 + az() * 0.25; for (let k = 0; k < 5; k++) { const b = a + Math.cos(k * 1.256) * 0.12, yy = y + Math.sin(k * 1.256) * 0.018; B.ropa.esfera([Math.sin(b) * 0.14, yy, Math.cos(b) * 0.125], 0.009, { op: 'pinta', color: i % 2 ? '#f2e8d0' : '#f07a6a', suave: 0.003 }); } }
  const C = [0, 0.6, 0], R = [0.19, 0.22, 0.18];
  B.piel.elipsoide(C, R, { k: 0.03 });
  for (let i = -5; i <= 5; i++) for (const d of [-1, 1]) B.piel.cadena([suma(C, [-0.22, i * 0.05 - d * 0.22, 0.0]), suma(C, [0.22, i * 0.05 + d * 0.22, 0.0])].map((p, k) => { const x = p[0], y = p[1] - C[1]; return [x, p[1], Math.sqrt(Math.max(0, 1 - (x / 0.19) ** 2 - (y / 0.22) ** 2)) * 0.181]; }), 0.003, 0.003, { op: 'pinta', color: OSC, suave: 0.003 });
  const ho = E.pieza('hojas', 'piel', { resolucion: res(0.004) }).pincel({ color: VER, tex: 'liso', k: 0.01 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, l = 0.12 + (i % 3) * 0.04; ho.cono(suma(C, [0, 0.2, 0]), suma(C, [Math.cos(a) * l * 0.5, 0.22 + l, Math.sin(a) * l * 0.5]), 0.03, 0.004, {}); }
  const F = cara(C, R);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.02, ancho: 0.026, alto: 0.032, iris: '#3a7a3a' });
  cejas(P.rasgos, F, { y: 0.075, sep: 0.075, alza: 0.01, grosor: 0.007, color: '#6a4010' });
  boca(P.boca, F, { y: -0.08, tipo: 'chula', ancho: 0.035 });
  mofletes(B.piel, F, { sep: 0.12, y: -0.04, color: '#f08a6a' });
  esqueleto(E, B.J, B.P, { tope: 1.08, cabezaPiezas: ['hojas'] });
  return E;
}
