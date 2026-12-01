// rosco.mjs — Rosco: un dónut glaseado de fresa con virutas y un mordisco. Ha perdido algo y no sabe qué.
import { Escultura } from '../../motor.mjs';
import { cuerpo, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, norma, cruz, suma, por } from '../base.mjs';
export const ficha = { id: 'rosco', nombre: 'Rosco', bio: 'Le falta un trozo y culpa a todo el mundo.', altura: 1.0 };
const C = [0, 0.5, 0], RR = 0.2, rr = 0.115;
// marco de cara sobre la parte de delante del aro
function caraAro() {
  const sup = (x, y, hundir = 0) => {
    const d = Math.hypot(x, y) || 1e-6, ux = x / d, uy = y / d;
    const nucleo = [C[0] + ux * RR, C[1] + uy * RR, 0];
    const dd = d - RR, z = Math.sqrt(Math.max(0.0001, rr * rr - dd * dd));
    const n = norma([ux * dd, uy * dd, z]);
    const p = suma(suma(nucleo, por(n, rr)), por(n, -hundir));
    const X = norma(cruz([0, 1, 0], n)), Y = cruz(n, X);
    return { p, n, B: [X, Y, n], X, Y };
  };
  return { c: C, sup };
}
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MASA = '#e0a35c', ROSA = '#ff8fc0';
  const B = cuerpo(E, { piel: MASA, ropa: MASA, matRopa: 'piel', pantalon: MASA, matPantalon: 'piel', colorBrazos: MASA, matBrazos: 'piel',
    zapato: '#6a4ad6', suela: '#ffffff', sinCuello: true, sinTronco: true, hombroX: 0.27, hombroY: 0.45, grosorBrazo: 0.8, grosorPierna: 0.75, caderaX: 0.07 });
  const d = B.ropa;
  const eje = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
  d.toro(C, RR, rr, { base: eje, k: 0.02 });
  // glaseado de fresa por delante y por detrás, con goterones
  for (const z of [1, -1]) d.toro([0, 0.5, z * 0.035], RR, rr * 0.93, { base: eje, op: 'pinta', color: ROSA, suave: 0.012 });
  for (const [x, y] of [[-0.24, 0.36], [0.05, 0.27], [0.26, 0.4]]) d.esfera([x, y, 0.09], 0.03, { op: 'pinta', color: ROSA, suave: 0.01 });
  // mordisco arriba a la derecha (desde el personaje: −X)
  for (const [x, y] of [[-0.17, 0.69], [-0.22, 0.63], [-0.11, 0.73]]) d.esfera([x, y, 0], 0.065, { op: 'resta', k: 0.008 });
  // virutas de colores
  const vir = E.pieza('virutas', 'piel', { resolucion: res(0.0032) }).pincel({ color: '#ffffff', tex: 'liso', k: 0.002 });
  const F = caraAro();
  let s = 5; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cols = ['#ffffff', '#ffd23f', '#3fb6a8', '#5aa0ff', '#7c4dbe'];
  for (let i = 0; i < 34; i++) {
    const a = az() * Math.PI * 2, rad = RR + (az() - 0.5) * 0.12;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    if (y > -0.02 && Math.abs(x) < 0.15) continue; // deja sitio a la cara
    if (y < -0.08 && Math.abs(x) < 0.1) continue;
    const q = F.sup(x, y, 0.002), dir = norma(suma(q.X, por(q.Y, az() - 0.5)));
    vir.cono(suma(q.p, por(dir, -0.013)), suma(q.p, por(dir, 0.013)), 0.0055, 0.0055, { color: cols[i % cols.length] });
  }
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.075, y: 0.185, ancho: 0.034, alto: 0.046 });
  cejas(P.rasgos, F, { y: 0.255, sep: 0.075, alza: -0.01, grosor: 0.008, color: '#7a3a2a' });
  boca(P.boca, F, { y: -0.2, tipo: 'abierta', ancho: 0.055 });
  mofletes(d, F, { sep: 0.14, y: 0.13, color: '#ff6f9a' });
  esqueleto(E, B.J, B.P, { tope: 0.84, cabezaPiezas: ['virutas'] });
  return E;
}
