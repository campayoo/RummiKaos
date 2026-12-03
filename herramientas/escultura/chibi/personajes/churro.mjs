// churro.mjs — Churro: estriado, rebozado de azúcar y con gafas de aviador. Siempre llega el primero al desayuno.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, ojos, boca, cejas, esqueleto, res, suma, por } from '../base.mjs';

export const ficha = { id: 'churro', nombre: 'Churro', bio: 'Sale de la feria a las seis de la mañana y viene directo a jugar.', altura: 1.1 };

export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const DOR = '#d9973e';
  const B = cuerpo(E, { piel: DOR, ropa: DOR, matRopa: 'piel', pantalon: '#3a2a20', zapato: '#5a3a22', suela: '#e8d8b8', cordones: '#e8d8b8', guantes: DOR, matGuantes: 'piel', sinCuello: true, sinTronco: true, hombroY: 0.42 });
  // el churro: columna con estrías y un poco de curva
  const eje = [[0, 0.18, 0], [0, 0.4, 0.01], [0.01, 0.62, 0.0], [0.03, 0.84, -0.03], [0.06, 0.94, -0.06]];
  B.ropa.cadena(eje, [0.115, 0.125, 0.125, 0.12, 0.09], 0, { k: 0.03 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; B.ropa.cadena(eje.map((p) => suma(p, [Math.cos(a) * 0.124, 0, Math.sin(a) * 0.124])), 0.012, 0.01, { op: 'resta', k: 0.01 }); }
  // azúcar por encima
  const az = E.pieza('azucar', 'piedra', { resolucion: res(0.0028) }).pincel({ color: '#fbf6ec', tex: 'liso', k: 0.001 });
  let n = 7; const r = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const t = r(), a = r() * Math.PI * 2; const p = eje[Math.min(3, Math.floor(t * 4))]; if (Math.abs(Math.sin(a) - 1) < 0.5 && p[1] > 0.5 && p[1] < 0.8) continue; az.caja(suma(p, [Math.cos(a) * 0.12, (r() - 0.5) * 0.2, Math.sin(a) * 0.12]), [0.006, 0.006, 0.006], {}); }
  const F = cara([0.01, 0.62, 0], [0.125, 0.3, 0.125]);
  // gafas de aviador subidas a la frente
  const g = E.pieza('gafas', 'cuero', { resolucion: res(0.004) }).pincel({ color: '#5a3a22', tex: 'liso', k: 0.004 });
  g.toro([0.02, 0.8, -0.02], 0.125, 0.012, {});
  const cr = E.pieza('cristales', 'ojo', { resolucion: res(0.003) }).pincel({ color: '#7ab8c8', tex: 'liso', k: 0.002 });
  for (const s of [-1, 1]) { const q = F.sup(s * 0.05, 0.17, -0.02); g.toro(q.p, 0.03, 0.009, { base: q.B }); cr.elipsoide(q.p, [0.027, 0.027, 0.01], { base: q.B }); }
  const P = piezasCara(E);
  ojos(P.ojo, P.brillo, F, { sep: 0.05, y: 0.04, ancho: 0.025, alto: 0.034 });
  cejas(P.rasgos, F, { y: 0.09, sep: 0.05, alza: 0.008, grosor: 0.006, color: '#6a3a14' });
  boca(P.boca, F, { y: -0.035, tipo: 'abierta', ancho: 0.03 });
  esqueleto(E, B.J, B.P, { tope: 1.0, cabezaPiezas: ['azucar', 'gafas', 'cristales'] });
  return E;
}
