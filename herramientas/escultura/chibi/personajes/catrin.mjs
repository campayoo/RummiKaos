// catrin.mjs — El Catrín: una calavera elegante con sombrero de ala ancha y traje de charro negro con botonadura de plata.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'catrin', nombre: 'El Catrín', bio: 'Lleva jugando desde antes de que existiera el juego. Y no piensa irse.', altura: 1.15 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const HUESO = '#ece4d2', NEGRO = '#16141a', PLATA = '#c9ccd2';
  const B = cuerpo(E, { piel: HUESO, ropa: NEGRO, pantalon: NEGRO, zapato: '#0e0d10', suela: '#2a2830', cordones: '#0e0d10', guantes: '#f4f0e8', matGuantes: 'tela', sinCuello: true, puno: PLATA });
  // chaqueta corta de charro con botonadura y bordados de plata
  B.ropa.elipsoide([0, 0.32, 0], [0.14, 0.15, 0.12], { k: 0.04 });
  const plata = E.pieza('plata', 'metal', { resolucion: res(0.003) }).pincel({ color: PLATA, tex: 'liso', k: 0.002 });
  for (const s of [-1, 1]) for (const y of [0.27, 0.32, 0.37, 0.42]) plata.esfera([s * 0.06, y, 0.115 - Math.abs(y - 0.34) * 0.2], 0.008, {});
  for (const y of [0.25, 0.22, 0.19]) for (const s of [-1, 1]) plata.esfera([s * 0.06, y - 0.02, 0.1], 0.006, {}); // pantalón
  // moño rojo
  const mono = E.pieza('mono', 'tela', { resolucion: res(0.004) }).pincel({ color: '#9a1c24', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) mono.elipsoide([s * 0.035, 0.45, 0.1], [0.035, 0.02, 0.012], {});
  mono.esfera([0, 0.45, 0.106], 0.012, {});
  // cuello (vértebras) y calavera: cráneo, pómulos, mandíbula estrecha
  for (let i = 0; i < 3; i++) B.piel.esfera([0, 0.47 + i * 0.03, -0.01], 0.03, { k: 0.01 });
  const C = [0, 0.68, 0];
  B.piel.elipsoide(C, [0.2, 0.19, 0.19], { k: 0.03 });
  for (const s of [-1, 1]) B.piel.esfera(suma(C, [s * 0.11, -0.06, 0.12]), 0.06, { k: 0.04 });
  B.piel.elipsoide(suma(C, [0, -0.13, 0.08]), [0.11, 0.07, 0.1], { k: 0.04 });
  const F = cara(C, [0.2, 0.19, 0.19]);
  // cuencas de los ojos (huecas y oscuras) con un brillo tenue
  const P = piezasCara(E);
  for (const s of [-1, 1]) {
    const { p, B: Bs, n } = F.sup(s * 0.075, 0.01, 0);
    B.piel.elipsoide(p, [0.055, 0.05, 0.05], { base: Bs, op: 'resta', k: 0.012 });
    P.ojo.elipsoide(suma(p, por(n, -0.03)), [0.04, 0.036, 0.02], { base: Bs, color: '#0c0b0e', k: 0.003 });
    P.brillo.esfera(suma(suma(p, por(n, -0.008)), [s * -0.01, 0.008, 0]), 0.008, { color: '#f2e6d6', k: 0.001 });
    // flores de calavera alrededor de los ojos (pintadas)
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; P.rasgos.esfera(suma(suma(p, [Math.cos(a) * 0.06, Math.sin(a) * 0.055, 0]), por(n, -0.002)), 0.006, { color: i % 2 ? '#3a8a9a' : '#c23a44', k: 0.001 }); }
  }
  // nariz de corazón al revés y dientes cosidos
  const nz = F.sup(0, -0.065, 0);
  B.piel.elipsoide(nz.p, [0.022, 0.026, 0.03], { base: nz.B, op: 'resta', k: 0.006 });
  P.boca.cadena([F.sup(-0.07, -0.13, -0.002).p, F.sup(0, -0.145, -0.003).p, F.sup(0.07, -0.13, -0.002).p], 0.004, 0.004, { color: '#2a2228' });
  for (let i = -3; i <= 3; i++) { const a = F.sup(i * 0.02, -0.115 - Math.abs(i) * 0.003, -0.002).p, b = F.sup(i * 0.02, -0.16 + Math.abs(i) * 0.003, -0.002).p; P.boca.cono(a, b, 0.0028, 0.0028, { color: '#2a2228' }); }
  // sombrero de ala muy ancha con bordado de plata
  const som = E.pieza('sombrero', 'tela', { resolucion: res(0.007) }).pincel({ color: NEGRO, tex: 'liso', k: 0.02 });
  const t = [0, 0.84, -0.01];
  som.elipsoide(t, [0.36, 0.022, 0.34], {});
  for (const s of [-1, 1]) som.elipsoide(suma(t, [s * 0.3, 0.02, 0]), [0.08, 0.03, 0.24], { k: 0.05 });
  som.cadena([suma(t, [0, 0.01, 0]), suma(t, [0, 0.16, 0]), suma(t, [0, 0.22, 0])], [0.15, 0.11, 0.05], 0, { k: 0.04 });
  plata.toro(suma(t, [0, 0.03, 0]), 0.148, 0.012, {});
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; plata.esfera(suma(t, [Math.cos(a) * 0.29, 0.02, Math.sin(a) * 0.27]), 0.008, {}); }
  esqueleto(E, B.J, B.P, { tope: 1.08, cabezaPiezas: ['sombrero', 'plata'] });
  return E;
}
