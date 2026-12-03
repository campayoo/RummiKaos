// buho.mjs — El Búho: camarero del turno de noche. Pajarita, chaleco y una bandeja que nunca se le cae.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cabeza, piezasCara, ojos, boca, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'buho', nombre: 'El Búho', bio: 'Camarero del turno de noche. Lo ve todo y no cuenta nada… por un precio.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const PLUMA = '#8a6a4c', CLARO = '#e8d8bc';
  const B = cuerpo(E, { piel: PLUMA, ropa: '#1a1a1e', pantalon: '#1a1a1e', zapato: '#e8a83a', suela: '#c9862a', cordones: '#e8a83a', guantes: PLUMA, matGuantes: 'pelo', colorBrazos: PLUMA, matBrazos: 'pelo', sinCuello: true });
  // chaleco negro sobre camisa blanca, pajarita roja
  B.ropa.elipsoide([0, 0.3, 0], [0.15, 0.15, 0.13], { k: 0.04 });
  B.ropa.cono([0, 0.44, 0.12], [0, 0.3, 0.14], 0.05, 0.005, { op: 'pinta', color: '#f2ece2', suave: 0.006 }); // la V de la camisa
  const paj = E.pieza('pajarita', 'tela', { resolucion: res(0.003) }).pincel({ color: '#b8222a', tex: 'liso', k: 0.003 });
  for (const s of [-1, 1]) paj.cono([0, 0.43, 0.14], [s * 0.05, 0.43, 0.13], 0.01, 0.026, {});
  paj.esfera([0, 0.43, 0.145], 0.014, {});
  for (let i = 0; i < 3; i++) B.ropa.esfera([0.03, 0.36 - i * 0.04, 0.135], 0.008, { color: '#c9a24a' });
  // cabeza grande de búho con orejas de pluma y el disco facial claro
  const F = cabeza(E, B.piel, { y: 0.66, R: [0.23, 0.2, 0.19], nariz: false });
  const C = F.c;
  for (const s of [-1, 1]) {
    B.piel.cono(suma(C, [s * 0.15, 0.14, -0.02]), suma(C, [s * 0.22, 0.27, -0.04]), 0.05, 0.012, { k: 0.03 }); // penachos
    B.piel.elipsoide(F.sup(s * 0.085, 0.0, 0).p, [0.085, 0.09, 0.05], { op: 'pinta', color: CLARO, suave: 0.012 });
  }
  // plumas pintadas en la frente
  for (let i = 0; i < 5; i++) B.piel.elipsoide(F.sup((i - 2) * 0.04, 0.12, 0).p, [0.016, 0.022, 0.02], { op: 'pinta', color: '#6a4a30', suave: 0.006 });
  const pico = E.pieza('pico', 'hueso', { resolucion: res(0.003) }).pincel({ color: '#e8a83a', tex: 'liso', k: 0.004 });
  const q = F.sup(0, -0.06, 0);
  pico.cono(suma(q.p, [0, 0.025, -0.01]), suma(q.p, [0, -0.012, 0.025]), 0.022, 0.004, {});
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.085, y: 0.0, ancho: 0.045, alto: 0.048, iris: '#d89a1a' });
  // párpados a media asta: lo ha visto todo
  for (const s of [-1, 1]) { const o = F.sup(s * 0.085, 0.03, -0.006); P.rasgos.elipsoide(o.p, [0.05, 0.022, 0.02], { base: o.B, color: PLUMA, k: 0.004 }); }
  // bandeja con una jarra, en la mano derecha
  const ban = E.pieza('bandeja', 'metal', { resolucion: res(0.004) }).pincel({ color: '#b8bcc4', tex: 'liso', k: 0.003 });
  const m = B.J[-1].mano;
  ban.cilindro(suma(m, [0, 0.05, 0.02]), 0.09, 0.008, {});
  const jar = E.pieza('jarra', 'vidrio', { resolucion: res(0.004) }).pincel({ color: '#e8b04a', tex: 'liso', k: 0.004 });
  jar.cilindro(suma(m, [0.02, 0.1, 0.03]), 0.03, 0.045, {});
  jar.cilindro(suma(m, [0.02, 0.15, 0.03]), 0.032, 0.012, { color: '#fff8ea' });
  esqueleto(E, B.J, B.P, { tope: 0.98, cabezaPiezas: ['pico'] });
  return E;
}
