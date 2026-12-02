// cobra.mjs — La Cobra: serpiente crupier de casino. Capucha de cobra, chaleco rojo, pajarita y visera verde.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, boca, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'cobra', nombre: 'La Cobra', bio: 'Crupier de toda la vida. Nunca parpadea. Nunca pierde.', altura: 1.1 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const VERDE = '#3f7a52', VIENTRE = '#d9c98a';
  const B = cuerpo(E, { piel: VERDE, ropa: '#8a1f24', pantalon: VERDE, matPantalon: 'piel', zapato: VERDE, guantes: '#f2ece0', matGuantes: 'tela',
    sinCuello: true, colorBrazos: '#ece6da', puno: '#8a1f24', sinPiernas: true });
  // cola enroscada en el suelo (en vez de piernas)
  const cola = E.pieza('cola', 'piel', { resolucion: res(0.008) }).pincel({ color: VERDE, tex: 'liso', k: 0.03 });
  const ptsC = []; for (let i = 0; i <= 24; i++) { const a = i * 0.32, r = 0.2 - i * 0.004; ptsC.push([Math.sin(a) * r, 0.06 + i * 0.006, Math.cos(a) * r - 0.02]); }
  cola.cadena(ptsC, 0.075, 0.03, { k: 0.04 });
  cola.cadena([[0, 0.08, 0.05], [0, 0.22, 0.02]], 0.1, 0.11, { k: 0.05 });
  // chaleco rojo de crupier con botones dorados y pajarita
  B.ropa.elipsoide([0, 0.33, 0], [0.13, 0.15, 0.11], { k: 0.04 });
  for (const y of [0.27, 0.32, 0.37]) B.ropa.esfera([0, y, 0.112], 0.008, { color: '#d9b45a' });
  const paj = E.pieza('pajarita', 'tela', { resolucion: res(0.004) }).pincel({ color: '#0e0e10', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) paj.elipsoide([s * 0.025, 0.45, 0.1], [0.024, 0.016, 0.01], {});
  paj.esfera([0, 0.45, 0.104], 0.01, {});
  // cuello largo y cabeza de serpiente con capucha abierta
  const piel = B.piel;
  piel.cadena([[0, 0.4, 0], [0, 0.52, 0.01], [0, 0.6, 0.02]], 0.075, 0.07, { k: 0.04 });
  piel.elipsoide([0, 0.6, -0.04], [0.24, 0.2, 0.05], { k: 0.04 }); // capucha
  piel.elipsoide([0, 0.6, -0.02], [0.2, 0.17, 0.03], { op: 'pinta', color: '#2b5a3a', suave: 0.02 });
  for (const s of [-1, 1]) piel.elipsoide([s * 0.1, 0.62, 0.0], [0.035, 0.05, 0.03], { op: 'pinta', color: VIENTRE, suave: 0.012 }); // ocelos de la capucha
  const C = [0, 0.67, 0.06];
  piel.elipsoide(C, [0.14, 0.1, 0.15], { k: 0.03 });
  piel.elipsoide(suma(C, [0, -0.05, 0.05]), [0.1, 0.04, 0.09], { color: VIENTRE, op: 'pinta', suave: 0.015 });
  for (let y = 0.42; y < 0.6; y += 0.035) piel.elipsoide([0, y, 0.07], [0.045, 0.012, 0.02], { op: 'pinta', color: VIENTRE, suave: 0.006 }); // escamas del vientre
  const F = cara(C, [0.14, 0.1, 0.15]);
  // ojos de reptil: amarillos con pupila de rendija
  const P = piezasCara(E);
  for (const s of [-1, 1]) {
    const { p, B: Bs } = F.sup(s * 0.065, 0.02, 0.004);
    P.ojo.elipsoide(p, [0.026, 0.024, 0.012], { base: Bs, color: '#e8c23a', k: 0.002 });
    P.brillo.elipsoide(suma(p, por(Bs[2], 0.01)), [0.005, 0.02, 0.004], { base: Bs, color: '#0b0b0d', k: 0.001 });
  }
  // lengua bífida
  const len = E.pieza('lengua', 'piel', { resolucion: res(0.0025) }).pincel({ color: '#b02838', tex: 'liso', k: 0.002 });
  const bp = F.sup(0, -0.065, 0).p;
  len.cono(bp, suma(bp, [0, -0.01, 0.04]), 0.006, 0.005, {});
  for (const s of [-1, 1]) len.cono(suma(bp, [0, -0.01, 0.04]), suma(bp, [s * 0.012, -0.018, 0.06]), 0.004, 0.002, {});
  boca(P.boca, F, { y: -0.05, tipo: 'chula', ancho: 0.05, color: '#1a2a1e' });
  // visera verde de crupier
  const vis = E.pieza('visera', 'vidrio', { resolucion: res(0.004) }).pincel({ color: '#2fa05a', tex: 'liso', k: 0.004 });
  vis.elipsoide(suma(C, [0, 0.07, 0.11]), [0.13, 0.008, 0.08], {});
  const banda = E.pieza('banda', 'tela', { resolucion: res(0.004) }).pincel({ color: '#1a1a1e', tex: 'liso', k: 0.003 });
  banda.toro(suma(C, [0, 0.065, 0]), 0.138, 0.009, {});
  esqueleto(E, B.J, null, { tope: 0.86, cabezaPiezas: ['visera', 'banda', 'lengua'] });
  return E;
}
