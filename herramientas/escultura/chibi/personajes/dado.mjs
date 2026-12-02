// dado.mjs — Seis: un dado veterano de mil partidas, con parche en el ojo, cicatriz y una esquina mellada.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'dado', nombre: 'Seis', bio: 'Lleva mil partidas encima. Siempre dice que le ha salido un seis.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const MARFIL = '#efe8da';
  const B = cuerpo(E, { piel: MARFIL, ropa: '#3a3e46', pantalon: '#2a2c30', zapato: '#4a2e22', suela: '#2a1810', cordones: '#c9c0b0', sinCuello: true, guantes: '#efe8da', matGuantes: 'piel' });
  // el cuerpo es el dado: un cubo de cantos redondeados, algo ladeado
  const d = E.pieza('dado', 'piel', { resolucion: res(0.007) }).pincel({ color: MARFIL, tex: 'liso', k: 0.04 });
  const C = [0, 0.6, 0];
  d.caja(C, [0.2, 0.2, 0.2], { k: 0.05 });
  d.esfera(suma(C, [0.2, 0.2, 0.18]), 0.06, { op: 'resta', k: 0.01 }); // esquina mellada
  // puntos: un 5 en un lado, un 3 en el otro y un 2 arriba (la cara queda en el frente)
  const punto = (p, n) => d.esfera(p, 0.025, { op: 'resta', k: 0.004 }) && 0;
  for (const [y, z] of [[0.08, 0.08], [-0.08, -0.08], [0, 0], [0.08, -0.08], [-0.08, 0.08]]) punto(suma(C, [0.2, y, z]));
  for (const [y, z] of [[0.08, 0.08], [0, 0], [-0.08, -0.08]]) punto(suma(C, [-0.2, y, z]));
  for (const [x, z] of [[-0.08, -0.08], [0.08, 0.08]]) punto(suma(C, [x, 0.2, z]));
  // pañuelo al cuello
  const pan = E.pieza('panuelo', 'tela', { resolucion: res(0.007) }).pincel({ color: '#7a1f24', tex: 'liso', k: 0.02 });
  pan.toro([0, 0.41, 0], 0.13, 0.024, {});
  pan.cono([0.05, 0.39, 0.12], [0.08, 0.32, 0.14], 0.03, 0.01, {});
  B.ropa.elipsoide([0, 0.3, 0], [0.14, 0.13, 0.12], { k: 0.04 });
  const F = { c: C, sup: (x, y, hundir = 0) => ({ p: suma(C, [x, y, 0.2 - hundir]), n: [0, 0, 1], B: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], X: [1, 0, 0], Y: [0, 1, 0] }) };
  const P = piezasCara(E);
  // un ojo (el izquierdo del personaje, +X) y el parche en el otro
  const { p: pOjo } = F.sup(0.07, 0.02, 0.004);
  P.ojo.elipsoide(pOjo, [0.03, 0.04, 0.014], { color: '#17121a', k: 0.002 });
  P.brillo.elipsoide(suma(pOjo, [-0.008, 0.014, 0.012]), [0.011, 0.012, 0.005], { color: '#ffffff', k: 0.001 });
  const par = E.pieza('parche', 'cuero', { resolucion: res(0.003) }).pincel({ color: '#141216', tex: 'liso', k: 0.003 });
  par.elipsoide(suma(C, [-0.07, 0.02, 0.205]), [0.045, 0.038, 0.012], {});
  par.cono(suma(C, [-0.2, 0.09, 0.15]), suma(C, [0.2, -0.02, 0.17]), 0.006, 0.006, {}); // cinta en diagonal
  par.cono(suma(C, [-0.21, 0.09, 0.15]), suma(C, [-0.21, 0.1, -0.15]), 0.006, 0.006, {});
  // cicatriz que cruza la mejilla
  P.rasgos.cadena([F.sup(0.03, -0.03, -0.001).p, F.sup(0.07, -0.07, -0.002).p, F.sup(0.11, -0.1, -0.001).p], 0.004, 0.004, { color: '#b8a89a' });
  for (const t of [0.3, 0.6]) { const a = F.sup(0.03 + t * 0.08 - 0.01, -0.03 - t * 0.07 - 0.012, -0.002).p; P.rasgos.cono(a, suma(a, [0.018, 0.02, 0]), 0.002, 0.002, { color: '#b8a89a' }); }
  cejas(P.rasgos, F, { y: 0.085, sep: 0.07, alza: -0.014, grosor: 0.009, color: '#3a3028' });
  boca(P.boca, F, { y: -0.09, tipo: 'chula', ancho: 0.045, color: '#4a2228' });
  esqueleto(E, B.J, B.P, { tope: 0.83, cabezaPiezas: ['dado', 'parche'] });
  return E;
}
