// conejo.mjs — Saltarín: un conejo crupier nervioso, con pajarita y una oreja doblada.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, cejas, mofletes, esqueleto, res, suma } from '../base.mjs';
export const ficha = { id: 'conejo', nombre: 'Saltarín', bio: 'Reparte las fichas a toda velocidad. Si le miras fijo, se le cae una.', altura: 1.15 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const BL = '#efe8de', ROSA = '#f0a8b4';
  const B = cuerpo(E, { piel: BL, ropa: '#2a2a34', pantalon: '#2a2a34', zapato: '#1a1a20', suela: '#3a3a44', cordones: '#1a1a20', guantes: '#ffffff', sinCuello: true });
  B.ropa.elipsoide([0, 0.3, 0], [0.135, 0.15, 0.12], { k: 0.04 });
  B.ropa.cono([0, 0.44, 0.1], [0, 0.26, 0.13], 0.035, 0.012, { op: 'pinta', color: '#f4f0ea', suave: 0.004 }); // pechera
  const paj = E.pieza('pajarita', 'tela', { resolucion: res(0.003) }).pincel({ color: '#b8222e', tex: 'tela', k: 0.004 });
  for (const s of [-1, 1]) paj.cono([0, 0.435, 0.11], [s * 0.045, 0.435, 0.1], 0.008, 0.022, {});
  paj.esfera([0, 0.435, 0.115], 0.012, {});
  const F = cabeza(E, B.piel, { y: 0.64, R: [0.2, 0.18, 0.18], nariz: 0.016, narizY: -0.04, colorNariz: ROSA });
  const C = F.c;
  B.piel.elipsoide(suma(C, [0, -0.08, 0.12]), [0.09, 0.06, 0.07], { color: '#fbf8f3', k: 0.03 });
  const or = E.pieza('orejas', 'pelo', { resolucion: res(0.005) }).pincel({ color: BL, tex: 'liso', k: 0.02 });
  or.cadena([suma(C, [-0.07, 0.14, -0.02]), suma(C, [-0.09, 0.3, -0.03]), suma(C, [-0.08, 0.42, -0.02])], 0.04, 0.035, {});
  or.cadena([suma(C, [0.07, 0.14, -0.02]), suma(C, [0.1, 0.28, -0.03]), suma(C, [0.2, 0.3, 0.0])], 0.04, 0.032, {}); // la doblada
  or.cadena([suma(C, [-0.085, 0.2, 0.012]), suma(C, [-0.085, 0.38, 0.008])], 0.02, 0.016, { op: 'pinta', color: ROSA, suave: 0.006 });
  const cola = E.pieza('cola', 'pelo', { resolucion: res(0.006) }).pincel({ color: '#ffffff', tex: 'liso', k: 0.02 });
  cola.esfera([0, 0.22, -0.14], 0.05, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: 0.03, ancho: 0.03, alto: 0.038, iris: '#c23a5a' });
  cejas(P.rasgos, F, { y: 0.085, sep: 0.08, alza: 0.018, grosor: 0.006, color: '#c8b8a8' });
  boca(P.boca, F, { y: -0.085, tipo: 'o', ancho: 0.022 });
  P.boca.caja(F.sup(0, -0.065, 0.004).p, [0.012, 0.012, 0.004], { color: '#ffffff', base: F.sup(0, -0.065).B }); // paletas
  mofletes(B.piel, F, { sep: 0.12, y: -0.04, color: '#f6b8c2' });
  esqueleto(E, B.J, B.P, { tope: 1.1, cabezaPiezas: ['orejas'] });
  return E;
}
