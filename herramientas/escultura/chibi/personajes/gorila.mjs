// gorila.mjs — El Gorila: portero de discoteca. Traje negro, camisa blanca, corbata, gafas de sol y pinganillo.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'gorila', nombre: 'El Gorila', bio: 'Portero de la taberna. Si no estás en la lista, no juegas.', altura: 1.15 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PELO = '#3a383d', CARA = '#8a7e84', TRAJE = '#141418';
  const B = cuerpo(E, { piel: PELO, ropa: TRAJE, pantalon: TRAJE, zapato: '#0d0d0f', suela: '#26262a', cordones: '#0d0d0f',
    guantes: '#3a363c', matGuantes: 'piel', ancho: 1.45, hombroX: 0.19, grosorBrazo: 1.45, grosorPierna: 1.2, caderaX: 0.075, sinCuello: true });
  // torso ancho de portero y chaqueta con solapas
  B.ropa.elipsoide([0, 0.33, 0], [0.21, 0.17, 0.15], { k: 0.05 });
  B.ropa.elipsoide([0, 0.44, -0.01], [0.2, 0.07, 0.12], { k: 0.05 });
  const camisa = E.pieza('camisa', 'tela', { resolucion: res(0.005) }).pincel({ color: '#ece8e0', tex: 'liso', k: 0.004 });
  camisa.cono([0, 0.47, 0.11], [0, 0.3, 0.145], 0.055, 0.012, {}); // la V de la camisa
  const corbata = E.pieza('corbata', 'tela', { resolucion: res(0.004) }).pincel({ color: '#0b0b0d', tex: 'liso', k: 0.003 });
  corbata.elipsoide([0, 0.455, 0.12], [0.018, 0.016, 0.012], {});
  corbata.cono([0, 0.44, 0.128], [0, 0.31, 0.15], 0.016, 0.024, {});
  for (const s of [-1, 1]) B.ropa.cono([s * 0.05, 0.47, 0.115], [s * 0.035, 0.32, 0.15], 0.018, 0.01, { k: 0.01, color: '#1d1d22' }); // solapas
  // cabeza: cráneo con cresta, frente prominente y hocico claro
  const piel = B.piel;
  const C = [0, 0.66, 0.0];
  piel.elipsoide(C, [0.2, 0.2, 0.19], { k: 0.03 });
  piel.elipsoide(suma(C, [0, 0.12, -0.03]), [0.14, 0.08, 0.13], { k: 0.04 }); // cresta
  piel.elipsoide(suma(C, [0, 0.055, 0.12]), [0.17, 0.035, 0.07], { color: '#1e1d21', k: 0.02 }); // ceja ósea
  piel.elipsoide(suma(C, [0, -0.055, 0.11]), [0.16, 0.13, 0.11], { color: CARA, k: 0.03 }); // hocico
  for (const s of [-1, 1]) piel.esfera(suma(C, [s * 0.205, 0.0, -0.01]), 0.04, { color: CARA, k: 0.02 }); // orejas
  for (const s of [-1, 1]) piel.esfera(suma(C, [s * 0.035, -0.02, 0.215]), 0.016, { op: 'resta', k: 0.004 }); // fosas nasales
  const F = cara(suma(C, [0, -0.03, 0.03]), [0.17, 0.14, 0.19]);
  // gafas de sol rectangulares
  const gafas = E.pieza('gafas', 'ojo', { resolucion: res(0.0032) }).pincel({ color: '#0e0e12', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) {
    const { p, B: Bs, X, Y, n } = F.sup(s * 0.07, 0.065, 0.0);
    gafas.caja(p, [0.06, 0.03, 0.012], { base: Bs, k: 0.008 });
    gafas.elipsoide(suma(suma(suma(p, por(X, -0.02)), por(Y, 0.012)), por(n, 0.012)), [0.02, 0.006, 0.006], { base: Bs, op: 'pinta', color: '#6a6a80', suave: 0.004 });
    gafas.cono(F.sup(s * 0.135, 0.07, 0).p, suma(C, [s * 0.19, 0.06, -0.06]), 0.006, 0.006);
  }
  gafas.cono(F.sup(-0.015, 0.07, 0).p, F.sup(0.015, 0.07, 0).p, 0.007, 0.007);
  // pinganillo con cable rizado hasta el cuello de la chaqueta
  const auri = E.pieza('pinganillo', 'piel', { resolucion: res(0.003) }).pincel({ color: '#c9c4bc', tex: 'liso', k: 0.002 });
  const oreja = suma(C, [-0.225, -0.005, 0.01]);
  auri.esfera(oreja, 0.014, {});
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([-0.215 + Math.sin(t * 26) * 0.008, 0.64 - t * 0.17, 0.01 + Math.cos(t * 26) * 0.008]); }
  auri.cadena(pts, 0.0035, 0.0035, {});
  const P = piezasCara(E);
  boca(P.boca, F, { y: -0.075, tipo: 'chula', ancho: 0.04, color: '#1a1214' });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['gafas', 'pinganillo'] });
  return E;
}
