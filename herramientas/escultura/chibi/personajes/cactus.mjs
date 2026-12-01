// cactus.mjs — Pincho: cactus vaquero con sombrero, pañuelo rojo, florecilla y vaqueros.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, esqueleto, res, suma } from '../base.mjs';

export const ficha = { id: 'cactus', nombre: 'Pincho', bio: 'Abrazos no, gracias. Fichas sí.', altura: 1.1 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VERDE = '#5cbf5a';
  const B = cuerpo(E, { piel: VERDE, ropa: VERDE, matRopa: 'piel', pantalon: '#4a74b8', zapato: '#8a5230', suela: '#5a341e', sinCuello: true });
  // cuerpo-cabeza: una columna redondeada
  B.ropa.cadena([[0, 0.2, 0], [0, 0.42, 0.01], [0, 0.62, 0.01], [0, 0.78, -0.01]], [0.15, 0.165, 0.17, 0.15], 0, { k: 0.04 });
  B.ropa.esfera([0, 0.8, -0.01], 0.15, { k: 0.04 });
  const pinchos = E.pieza('pinchos', 'piel', { resolucion: res(0.0022) }).pincel({ color: '#fff3c8', tex: 'liso', k: 0.002 });
  // costillas de cactus (pintadas) y pinchitos claros
  for (const a of [-2.4, -1.5, -0.62, 0.62, 1.5, 2.4, Math.PI]) {
    const pts = [0.26, 0.42, 0.6, 0.78].map((y) => { const r = y > 0.7 ? 0.16 : 0.172; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
    B.ropa.cadena(pts, 0.007, 0.007, { resta: true, k: 0.012 });
  }
  [[0.12, 0.35], [-0.13, 0.5], [0.15, 0.72], [-0.1, 0.8], [0.05, 0.3], [-0.15, 0.3], [0.16, 0.5]].forEach(([x, y]) => {
    const z = Math.sqrt(Math.max(0, 0.168 ** 2 - x * x));
    for (const [px, py, pz] of [[x, y, z], [x * 0.9, y + 0.05, -z]]) {
      const n = [px / 0.17, 0, pz / 0.17];
      pinchos.cono([px, py, pz], [px + n[0] * 0.022, py + 0.006, pz + n[2] * 0.022], 0.005, 0.0015, {});
    }
  });
  const F = cara([0, 0.62, 0.012], [0.172, 0.42, 0.178]);
  // pañuelo
  const pan = E.pieza('panuelo', 'tela', { resolucion: res(0.008) }).pincel({ color: '#e0413e', tex: 'liso', k: 0.02 });
  pan.toro([0, 0.46, 0.005], 0.168, 0.025, {});
  pan.cono([0, 0.45, 0.17], [0, 0.39, 0.175], 0.04, 0.012, {});
  for (const [x, y] of [[-0.06, 0.46], [0.05, 0.43], [0, 0.4]]) pan.esfera([x, y, 0.19], 0.008, { op: 'pinta', color: '#ffffff', suave: 0.004 });
  // sombrero vaquero con florecilla
  const som = E.pieza('sombrero', 'cuero', { resolucion: res(0.0095) }).pincel({ color: '#a8683a', tex: 'liso', k: 0.02 });
  const t = [0, 0.872, -0.02];
  som.elipsoide(t, [0.3, 0.025, 0.27], {});
  for (const s of [-1, 1]) som.elipsoide(suma(t, [s * 0.25, 0.03, 0]), [0.07, 0.035, 0.2], { k: 0.05 });
  som.cadena([suma(t, [0, 0.02, 0]), suma(t, [0, 0.11, 0])], 0.15, 0.13, { k: 0.03 });
  som.toro(suma(t, [0, 0.04, 0]), 0.148, 0.018, { color: '#5a3420', k: 0.008 });
  const flor = E.pieza('flor', 'piel', { resolucion: res(0.004) }).pincel({ color: '#ff7ab0', tex: 'liso', k: 0.008 });
  const fc = suma(t, [0.11, 0.06, 0.1]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; flor.esfera(suma(fc, [Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.01]), 0.019, {}); }
  flor.esfera(suma(fc, [0, 0, 0.02]), 0.014, { color: '#ffd84a' });
  // cara
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: -0.01 });
  boca(P.boca, F, { y: -0.095, tipo: 'abierta', ancho: 0.04 });
  mofletes(B.ropa, F, { sep: 0.12, y: -0.06, color: '#ff8fa0' });
  esqueleto(E, B.J, B.P, { tope: 1.05, cabezaPiezas: ['sombrero', 'flor'] });
  return E;
}
