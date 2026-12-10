// tortilla.mjs — La Cuajada: un pincho de tortilla de patatas con cebolla. Y no hay más que hablar.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, cara, caraPlana, caraCilindro, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma, hueso } from '../base.mjs';
export const ficha = { id: 'tortilla', nombre: 'La Cuajada', bio: 'Con cebolla. No se discute. Ni en la mesa ni fuera de ella.', altura: 0.95 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  // una tortilla de patatas entera, de pie como una rueda, a la que le falta una porción (se ve el interior jugoso)
  const AM = '#f6d877', DOR = '#e2a640', TOST = '#b8742a';
  const B = cuerpo(E, { piel: DOR, ropa: DOR, pantalon: '#3a2a1a', zapato: '#2a1a12', suela: '#5a3a24', cordones: '#2a1a12', guantes: '#f2ece2', sinCuello: true, sinTronco: true, hombroY: 0.36, hombroX: 0.2 });
  const t = E.pieza('pincho', 'piel', { resolucion: res(0.004) }).pincel({ color: DOR, tex: 'liso', k: 0.02 });
  const C = [0, 0.47, 0], R = 0.25, G = 0.085, EJE = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  t.cilindro(C, R, G, { base: EJE, redondeo: 0.06 });
  // tostado por fuera: manchas doradas oscuras en las dos caras y el canto
  let n = 13; const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) { const a = az() * 6.28, r = Math.sqrt(az()) * R * 0.95; for (const z of [G + 0.005, -G - 0.005]) t.esfera(suma(C, [Math.cos(a) * r, Math.sin(a) * r, z]), 0.016 + az() * 0.02, { op: 'pinta', color: az() < 0.5 ? TOST : '#cc8a34', suave: 0.014 }); }
  // la porción que falta (arriba a la derecha) y el interior: huevo cuajado con trocitos de patata y cebolla
  t.caja(suma(C, [0.16, 0.16, 0]), [0.16, 0.16, 0.2], { op: 'resta', k: 0.012, color: AM, redondeo: 0.004 });
  for (let i = 0; i < 22; i++) {
    const enX = az() < 0.5, d = 0.02 + az() * (R - 0.05), z = (az() - 0.5) * G * 1.6;
    t.esfera(suma(C, enX ? [0.004, d, z] : [d, 0.004, z]), 0.012 + az() * 0.01, { op: 'pinta', color: az() < 0.7 ? '#fbeec0' : '#f2f0dc', suave: 0.004 });
  }
  // palillo de pincho clavado arriba
  const pa = E.pieza('palillo', 'madera', { resolucion: res(0.003) }).pincel({ color: '#e0c890', tex: 'liso', k: 0.002 });
  pa.cono(suma(C, [-0.06, 0.2, 0]), suma(C, [-0.09, 0.4, 0.01]), 0.006, 0.004, {});
  pa.esfera(suma(C, [-0.09, 0.41, 0.01]), 0.013, { color: '#c8242e' });
  const F = caraPlana(suma(C, [-0.05, -0.05, G + 0.012]));
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.065, y: 0.04, ancho: 0.028, alto: 0.036, iris: '#8a5a1a' });
  cejas(P.rasgos, F, { y: 0.1, sep: 0.068, alza: -0.004, grosor: 0.008, color: '#7a4a10' });
  boca(P.boca, F, { y: -0.055, tipo: 'sonrisa', ancho: 0.034 });
  mofletes(t, F, { sep: 0.12, y: -0.02, color: '#f08a5a' });
  esqueleto(E, B.J, B.P, { tope: 0.86, cabezaPiezas: ['pincho', 'palillo'] });
  return E;
}
