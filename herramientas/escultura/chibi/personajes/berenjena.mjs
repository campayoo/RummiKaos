// berenjena.mjs — Doña Berenjena: berenjena de buena familia con collar de perlas y un rizo morado de peluquería.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'berenjena', nombre: 'Doña Berenjena', bio: 'Juega desde 1962. Os ha ganado a vuestras abuelas.', altura: 1.1 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MOR = '#4a2a5c';
  const B = cuerpo(E, { piel: MOR, ropa: MOR, matRopa: 'piel', pantalon: MOR, matPantalon: 'piel', zapato: '#1a1416', suela: '#3a2a30', cordones: '#1a1416', guantes: '#f2ece2', puno: '#f2ece2', sinCuello: true, hombroX: 0.16 });
  // la berenjena: gruesa abajo, estrecha arriba, con su cáliz verde de sombrero
  const eje = [[0, 0.18, 0], [0, 0.34, 0.01], [0, 0.52, 0.0], [0, 0.7, -0.02], [0, 0.82, -0.04]];
  B.ropa.cadena(eje, [0.15, 0.19, 0.18, 0.14, 0.09], 0, { k: 0.04 });
  const caliz = E.pieza('caliz', 'piel', { resolucion: res(0.005) }).pincel({ color: '#4a7a34', tex: 'liso', k: 0.01 });
  caliz.elipsoide([0, 0.86, -0.04], [0.11, 0.04, 0.1], { k: 0.02 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; caliz.cono([0, 0.85, -0.04], [Math.cos(a) * 0.16, 0.72, -0.04 + Math.sin(a) * 0.15], 0.035, 0.01, { k: 0.02 }); }
  caliz.cono([0, 0.88, -0.04], [0.02, 0.98, -0.07], 0.022, 0.016, { color: '#6a8a3a' });
  // brillo de piel tersa
  B.ropa.elipsoide([0.07, 0.5, 0.15], [0.03, 0.08, 0.02], { op: 'pinta', color: '#6a4a80', suave: 0.03 });
  // collar de perlas
  const perlas = E.pieza('perlas', 'ojo', { resolucion: res(0.003) }).pincel({ color: '#f4efe6', tex: 'liso', k: 0.001 });
  for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.05 + (i / 17) * Math.PI * 1.1; perlas.esfera([Math.cos(a) * 0.185, 0.33 - Math.sin(a) * 0.04, Math.sin(a) * 0.175 + 0.02], 0.018, {}); }
  const F = cara([0, 0.56, 0.005], [0.17, 0.2, 0.185]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.03, ancho: 0.03, alto: 0.04, iris: '#5a3a6a' });
  // pestañas
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const a = F.sup(s * (0.07 + k * 0.02), 0.07, -0.002).p; P.rasgos.cono(a, suma(a, [s * 0.012 + k * 0.006, 0.016, 0.004]), 0.003, 0.002, { color: '#1a1018' }); }
  boca(P.boca, F, { y: -0.08, tipo: 'sonrisa', ancho: 0.03, color: '#c2264a' });
  mofletes(B.ropa, F, { sep: 0.11, y: -0.04, color: '#a8507a' });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['caliz', 'perlas'] });
  return E;
}
