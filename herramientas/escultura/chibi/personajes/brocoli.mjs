// brocoli.mjs — Brocolino: un brócoli chulito con gafas de sol y cadena de oro. Odia que lo hiervan.
import { Escultura } from '../../motor.mjs';
import { cuerpo, cara, piezasCara, boca, mofletes, esqueleto, res, suma, por } from '../base.mjs';
export const ficha = { id: 'brocoli', nombre: 'Brocolino', bio: 'Va de duro, pero llora con la cebolla.', altura: 1.0 };
export function esculpir() {
  const E = new Escultura(ficha.id, ficha);
  const TALLO = '#9fd36a', FLOR = '#3f9a3a';
  const B = cuerpo(E, { piel: TALLO, ropa: TALLO, matRopa: 'piel', pantalon: '#2b3550', zapato: '#ffffff', suela: '#e8413a', colorBrazos: TALLO, matBrazos: 'piel',
    sinCuello: true, sinTronco: true, hombroX: 0.15, hombroY: 0.4, grosorBrazo: 0.85, caderaX: 0.07 });
  const t = B.ropa;
  t.elipsoide([0, 0.38, 0], [0.15, 0.22, 0.14], { k: 0.03 });
  // ramilletes: un montón de bolitas
  const fl = E.pieza('ramillete', 'piel', { resolucion: res(0.007) }).pincel({ color: FLOR, tex: 'liso', k: 0.025 });
  let s = 11; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  fl.elipsoide([0, 0.7, -0.01], [0.24, 0.15, 0.21], {});
  for (let i = 0; i < 34; i++) {
    const a = az() * Math.PI * 2, b = az() * 0.9;
    const p = [Math.cos(a) * Math.sin(b + 0.5) * 0.22, 0.7 + Math.cos(b + 0.5) * 0.15, Math.sin(a) * Math.sin(b + 0.5) * 0.2 - 0.01];
    fl.esfera(p, 0.055 + az() * 0.03, { color: az() < 0.3 ? '#4fb348' : FLOR });
  }
  // gafas de sol
  const gaf = E.pieza('gafas', 'ojo', { resolucion: res(0.0035) }).pincel({ color: '#151520', tex: 'liso', k: 0.004 });
  const F = cara([0, 0.4, 0], [0.15, 0.22, 0.14]);
  for (const sx of [-1, 1]) {
    const q = F.sup(sx * 0.058, 0.06, -0.004);
    gaf.lamina(q.p, 0.05, 0.034, 0.008, { base: q.B, punta: 1.0 });
    const r = F.sup(sx * 0.07, 0.075, -0.012);
    gaf.esfera(r.p, 0.008, { color: '#ffffff', k: 0.002 });
  }
  gaf.cono(F.sup(-0.02, 0.068, -0.006).p, F.sup(0.02, 0.068, -0.006).p, 0.006, 0.006, {});
  for (const sx of [-1, 1]) gaf.cono(F.sup(sx * 0.105, 0.07, -0.006).p, [sx * 0.15, 0.48, -0.02], 0.006, 0.006, {});
  // cadena de oro con una B
  const oro = E.pieza('cadena', { rugosidad: 0.25, metal: 0.6, nombre: 'oro' }, { resolucion: res(0.004) }).pincel({ color: '#ffc83a', tex: 'liso', k: 0.004 });
  oro.toro([0, 0.27, 0.01], 0.13, 0.009, { base: [[1, 0, 0], [0, 0.9, 0.44], [0, -0.44, 0.9]] });
  oro.elipsoide([0, 0.21, 0.13], [0.035, 0.035, 0.012], {});
  const P = piezasCara(E);
  boca(P.boca, F, { y: -0.035, tipo: 'chula', ancho: 0.05 });
  mofletes(t, F, { sep: 0.1, y: -0.01, color: '#ff9a8a' });
  esqueleto(E, B.J, B.P, { tope: 0.92, cabezaPiezas: ['ramillete', 'gafas'] });
  return E;
}
