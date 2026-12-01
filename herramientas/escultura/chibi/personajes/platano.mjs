// platano.mjs — Don Plátano: un plátano chulo con gafas de sol, guantes blancos de dibujo animado y zapatillas rojas.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, boca, mofletes, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'platano', nombre: 'Don Plátano', bio: 'Nunca se quita las gafas. Ni de noche.', altura: 1.05 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const AMA = '#f6d23c';
  const B = cuerpo(E, { piel: AMA, ropa: AMA, matRopa: 'piel', pantalon: AMA, matPantalon: 'piel', zapato: '#e2463e', suela: '#ffffff',
    guantes: '#ffffff', sinCuello: true, puno: '#ffffff' });
  // el cuerpo es el plátano entero, algo curvado hacia atrás
  const eje = [[0, 0.17, 0.0], [0, 0.32, 0.015], [0, 0.5, 0.02], [0, 0.66, 0.0], [0, 0.8, -0.04], [0, 0.9, -0.09]];
  B.ropa.cadena(eje, [0.12, 0.155, 0.168, 0.16, 0.12, 0.05], 0, { k: 0.04 });
  B.ropa.cono(eje[5], [0, 0.97, -0.13], 0.03, 0.026, { color: '#7a5a2c', k: 0.015 });
  B.ropa.esfera([0, 0.975, -0.132], 0.03, { color: '#4a3418', k: 0.01 });
  // aristas suaves pintadas un poco más oscuras
  for (const x of [-0.1, 0.1]) B.ropa.cadena(eje.slice(1, 5).map((p, i) => suma(p, [x * (1 - i * 0.12), 0, 0.12 - i * 0.02])), 0.012, 0.01, { op: 'pinta', color: '#e8bd2a', suave: 0.02 });
  // motitas marrones y la puntita de abajo
  [[0.1, 0.36, 0.1], [-0.11, 0.44, 0.09], [0.08, 0.72, -0.08], [-0.06, 0.3, -0.13], [0.13, 0.55, -0.04], [-0.12, 0.62, -0.06]]
    .forEach(([x, y, z], i) => B.ropa.esfera([x, y, z], 0.011 + (i % 2) * 0.006, { op: 'pinta', color: '#a7782c', suave: 0.008 }));
  B.ropa.esfera([0, 0.13, 0], 0.05, { op: 'pinta', color: '#6a4a20', suave: 0.02 });
  const F = cara([0, 0.6, 0.012], [0.165, 0.42, 0.19]);
  // gafas de sol
  const gafas = E.pieza('gafas', 'ojo', { resolucion: res(0.0035) }).pincel({ color: '#151518', tex: 'liso', k: 0.004 });
  for (const s of [-1, 1]) {
    const { p, B: Bs, X, Y, n } = F.sup(s * 0.066, 0.0, 0.004);
    gafas.elipsoide(p, [0.066, 0.05, 0.02], { base: Bs });
    gafas.elipsoide(suma(suma(suma(p, por(X, -0.018)), por(Y, 0.018)), por(n, 0.01)), [0.022, 0.009, 0.01], { base: Bs, op: 'pinta', color: '#8c8ca8', suave: 0.006 });
    gafas.cono(F.sup(s * 0.125, 0.012, 0.004).p, suma(F.c, [s * 0.15, 0.02, -0.08]), 0.008, 0.007);
  }
  gafas.cono(F.sup(-0.02, 0.018, 0.0).p, F.sup(0.02, 0.018, 0.0).p, 0.009, 0.009);
  const P = piezasCara(E);
  boca(P.boca, F, { y: -0.1, tipo: 'abierta', ancho: 0.042 });
  cejas(P.rasgos, F, { y: 0.07, sep: 0.07, color: '#6a4a1c', alza: -0.004, grosor: 0.008 });
  mofletes(B.ropa, F, { sep: 0.115, y: -0.065, color: '#ffa86a' });
  esqueleto(E, B.J, B.P, { tope: 0.99, cabezaPiezas: ['gafas'] });
  return E;
}
