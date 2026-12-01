// croqueta.mjs — Capitán Croqueta: una croqueta superhéroe con capa, antifaz y un rayo en la barriga.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, mofletes, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'croqueta', nombre: 'Capitán Croqueta', bio: 'Rebozado y valiente. Su superpoder: estar siempre crujiente.', altura: 1.0 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const DORADO = '#d99640', AZUL = '#2f6fe0', ROJO = '#e23b3b';
  const B = cuerpo(E, { piel: DORADO, ropa: DORADO, matRopa: 'piel', pantalon: DORADO, matPantalon: 'piel', colorBrazos: DORADO, matBrazos: 'piel',
    zapato: ROJO, suela: '#ffd23f', cordones: '#ffd23f', guantes: AZUL, sinCuello: true, sinTronco: true, hombroX: 0.15, hombroY: 0.44, grosorBrazo: 0.85, grosorPierna: 0.8, caderaX: 0.07 });
  // la croqueta: una cápsula rebozada
  const cq = B.ropa;
  cq.cono([0, 0.27, 0], [0, 0.72, 0], 0.165, 0.158, { k: 0.02 });
  // pan rallado: motitas claras y tostadas por todo el cuerpo
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const a = azar() * Math.PI * 2, y = 0.14 + azar() * 0.74;
    const r = y < 0.27 ? 0.165 * Math.sqrt(Math.max(0, 1 - ((0.27 - y) / 0.165) ** 2)) : y > 0.72 ? 0.158 * Math.sqrt(Math.max(0, 1 - ((y - 0.72) / 0.158) ** 2)) : 0.162;
    cq.esfera([Math.sin(a) * r, y, Math.cos(a) * r], 0.006 + azar() * 0.007, { op: 'pinta', color: azar() < 0.5 ? '#f2c46a' : '#a65f26', suave: 0.005 });
  }
  // capa roja con cuello
  const capa = E.pieza('capa', 'tela', { resolucion: res(0.0062) }).pincel({ color: ROJO, tex: 'liso', k: 0.02 });
  capa.elipsoide([0, 0.3, -0.205], [0.17, 0.2, 0.02], { base: [[1, 0, 0], [0, 0.97, 0.24], [0, -0.24, 0.97]], k: 0.02 });
  for (const s of [-1, 1]) capa.elipsoide([s * 0.1, 0.32, -0.19], [0.09, 0.19, 0.02], { base: [[0.9, 0, 0.44 * s], [0, 0.97, 0.24], [-0.44 * s, -0.24, 0.9]], k: 0.03 });
  capa.toro([0, 0.43, 0], 0.168, 0.015, { k: 0.01 });
  capa.esfera([0, 0.425, 0.17], 0.022, { color: '#ffd23f', k: 0.006 });
  // emblema: círculo amarillo con un rayo rojo
  const emb = E.pieza('emblema', 'piel', { resolucion: res(0.0035) }).pincel({ color: '#ffd23f', tex: 'liso', k: 0.004 });
  emb.elipsoide([0, 0.355, 0.157], [0.055, 0.055, 0.012], { k: 0.004 });
  emb.cadena([[0.018, 0.393, 0.169], [-0.012, 0.357, 0.17], [0.012, 0.355, 0.17], [-0.02, 0.317, 0.169]], 0.009, 0.006, { color: ROJO, k: 0.003 });
  // cinturón
  cq.toro([0, 0.27, 0], 0.166, 0.014, { color: AZUL, k: 0.008 });
  const F = cara([0, 0.6, 0], [0.18, 0.42, 0.172]);
  // antifaz azul con lazo atrás
  const anti = E.pieza('antifaz', 'piel', { resolucion: res(0.0045) }).pincel({ color: AZUL, tex: 'liso', k: 0.012 });
  for (const s of [-1, 1]) {
    const q = F.sup(s * 0.08, -0.03, -0.001);
    anti.lamina(q.p, 0.07, 0.054, 0.004, { base: q.B, punta: 1.6 });
    anti.cono(suma(F.c, [s * 0.15, -0.03, -0.07]), suma(F.c, [s * 0.13, -0.07, -0.13]), 0.012, 0.018, {});
  }
  anti.cono(F.sup(-0.02, -0.02, -0.001).p, F.sup(0.02, -0.02, -0.001).p, 0.012, 0.012, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.08, y: -0.03, ancho: 0.034, alto: 0.044 });
  boca(P.boca, F, { y: -0.115, tipo: 'abierta', ancho: 0.042 });
  cejas(P.rasgos, F, { y: 0.045, sep: 0.08, alza: -0.008, grosor: 0.009, color: '#6a3a14' });
  mofletes(cq, F, { sep: 0.125, y: -0.095, color: '#ff8a6a' });
  esqueleto(E, B.J, B.P, { tope: 0.9, cabezaPiezas: ['antifaz'] });
  return E;
}
