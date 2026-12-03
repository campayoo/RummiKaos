// fresa.mjs — Fresi: una fresa con gorro de lana y auriculares de cable. Escucha música mientras os gana.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'fresa', nombre: 'Fresi', bio: 'Con los cascos puestos no oye las acusaciones. Qué casualidad.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const ROJO = '#e8343e';
  const B = cuerpo(E, { piel: ROJO, ropa: ROJO, matRopa: 'piel', pantalon: '#3a4a6a', zapato: '#f2ece2', suela: '#5ab8a8', cordones: '#5ab8a8', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.4 });
  // fresa: corazón invertido redondeado
  B.ropa.cadena([[0, 0.2, 0.0], [0, 0.4, 0], [0, 0.58, 0]], [0.07, 0.19, 0.21], 0, { k: 0.05 });
  let n = 3; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const pip = E.pieza('pepitas', 'piel', { resolucion: res(0.003) }).pincel({ color: '#ffe08a', tex: 'liso', k: 0.001 });
  for (let i = 0; i < 45; i++) { const a = r() * Math.PI * 2, y = 0.24 + r() * 0.36; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) < 0.6 && y > 0.4) continue; const rr = 0.07 + (y - 0.2) / 0.38 * 0.14; pip.elipsoide([Math.cos(a) * rr, y, Math.sin(a) * rr], [0.006, 0.01, 0.006], {}); }
  // gorro de lana con pompón, saliendo las hojas
  const gor = E.pieza('gorro', 'tela', { resolucion: res(0.005) }).pincel({ color: '#2f6a8a', tex: 'liso', k: 0.01 });
  gor.elipsoide([0, 0.72, -0.01], [0.175, 0.11, 0.17], { k: 0.02 });
  gor.toro([0, 0.68, -0.01], 0.172, 0.028, { color: '#f2ece2' });
  gor.esfera([0, 0.85, -0.02], 0.045, { color: '#f2ece2' });
  const hoja = E.pieza('hojas', 'piel', { resolucion: res(0.004) }).pincel({ color: '#3a9a3a', tex: 'liso', k: 0.01 });
  for (const s of [-1, 1]) hoja.cono([s * 0.13, 0.66, 0.03], [s * 0.23, 0.63, 0.07], 0.03, 0.006, {});
  // auriculares de cable
  const cas = E.pieza('cascos', 'piel', { resolucion: res(0.003) }).pincel({ color: '#f2ece2', tex: 'liso', k: 0.002 });
  for (const s of [-1, 1]) { cas.esfera([s * 0.19, 0.47, 0.03], 0.02, {}); cas.cadena([[s * 0.19, 0.45, 0.03], [s * 0.15, 0.36, 0.1], [0, 0.3, 0.16]], 0.003, 0.003, {}); }
  const F = cara([0, 0.47, 0], [0.2, 0.17, 0.215]);
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.07, y: 0.03, ancho: 0.028, alto: 0.036 });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.07, alza: 0.006, grosor: 0.006, color: '#7a1a1a' });
  boca(P.boca, F, { y: -0.05, tipo: 'gato', ancho: 0.022 });
  mofletes(B.ropa, F, { sep: 0.11, y: -0.02, color: '#ff8a9a' });
  esqueleto(E, B.J, B.P, { tope: 0.84, cabezaPiezas: ['pepitas', 'gorro', 'hojas', 'cascos'] });
  return E;
}
