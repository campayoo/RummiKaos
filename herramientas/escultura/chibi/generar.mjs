// generar.mjs — Esculpe los personajes chibi y deja los .glb (con esqueleto) en la carpeta de salida.
//   npm run personajes                     → todos, en client/public/models
//   npm run personajes -- rosco guindilla  → solo esos
//   node herramientas/escultura/chibi/generar.mjs [salida] [nombres…]
import { mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname, resolve } from 'node:path';
process.env.ESC_LIMPIO ??= '1';
process.env.ESC_RES ??= '1.25'; // resolución de las mallas que usa el juego (más alto = más ligero)
const { mallar } = await import('../motor.mjs');
const { construirHuesos, pesar, escribirGLBconPiel } = await import('../esqueleto.mjs');
const { fijarAjustes } = await import('./base.mjs');
const { AJUSTES } = await import('./ajustes.mjs');
const aqui = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const salida = resolve(args[0] && !/^[a-z_]+$/.test(args[0]) ? args.shift() : join(aqui, '..', '..', '..', 'client', 'public', 'models'));
mkdirSync(salida, { recursive: true });
const archivos = readdirSync(join(aqui, 'personajes')).filter((f) => f.endsWith('.mjs')).filter((f) => !args.length || args.includes(f.replace('.mjs', '')));
for (const f of archivos) {
  const mod = await import(pathToFileURL(join(aqui, 'personajes', f)).href);
  const t0 = Date.now();
  const aj = AJUSTES[mod.ficha.id] || {};
  fijarAjustes(aj);
  const E = mod.esculpir();
  fijarAjustes({});
  const mallas = mallar(E);
  const tris = mallas.reduce((s, m) => s + m.indice.length / 3, 0);
  const H = construirHuesos(E.esqueleto);
  pesar(mallas, H, E.esqueleto, E.piezas);
  if (aj.escala) escalar(mallas, H, aj.escala); // proporciones propias: malla y huesos a la vez, después de pesar
  // menos llamadas de dibujo: las piezas con el mismo material se juntan en una sola malla
  const juntas = juntar(mallas);
  const ruta = join(salida, f.replace('.mjs', '.glb'));
  const bytes = escribirGLBconPiel(ruta, juntas, H, { nombre: mod.ficha.id, extras: { ...mod.ficha, huesos: H.map((h) => h.nombre) } });
  console.log(`${mod.ficha.nombre}: ${(bytes / 1048576).toFixed(2)} MB, ${tris} triángulos, ${((Date.now() - t0) / 1000).toFixed(1)} s · ${juntas.length} mallas (${juntas.map((m) => m.nombre).join(', ')})`);
}

function juntar(mallas) {
  const grupos = new Map();
  for (const m of mallas) {
    const k = JSON.stringify(m.material);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(m);
  }
  return [...grupos.values()].map((g) => {
    if (g.length === 1) return g[0];
    const nv = g.reduce((s, m) => s + m.pos.length / 3, 0), ni = g.reduce((s, m) => s + m.indice.length, 0);
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new g[0].col.constructor(nv * 4);
    const joints = new g[0].joints.constructor(nv * 4), weights = new Float32Array(nv * 4), indice = new Uint32Array(ni);
    let ov = 0, oi = 0;
    for (const m of g) {
      const n = m.pos.length / 3;
      pos.set(m.pos, ov * 3); nor.set(m.nor, ov * 3); col.set(m.col, ov * 4); joints.set(m.joints, ov * 4); weights.set(m.weights, ov * 4);
      for (let i = 0; i < m.indice.length; i++) indice[oi + i] = m.indice[i] + ov;
      ov += n; oi += m.indice.length;
    }
    return { ...g[0], nombre: g[0].material.nombre || g.map((m) => m.nombre).join('+'), pos, nor, col, joints, weights, indice };
  });
}

// Estira el personaje: ancho (x), alto (y) y fondo (z). Los pies se quedan en el suelo (y = 0).
function escalar(mallas, H, [sx, sy, sz]) {
  const e = (p) => [p[0] * sx, p[1] * sy, p[2] * sz];
  for (const m of mallas) {
    for (let i = 0; i < m.pos.length; i += 3) {
      m.pos[i] *= sx; m.pos[i + 1] *= sy; m.pos[i + 2] *= sz;
      let nx = m.nor[i] / sx, ny = m.nor[i + 1] / sy, nz = m.nor[i + 2] / sz; const l = Math.hypot(nx, ny, nz) || 1;
      m.nor[i] = nx / l; m.nor[i + 1] = ny / l; m.nor[i + 2] = nz / l;
    }
  }
  for (const h of H) { h.pos = e(h.pos); if (h.seg) h.seg = h.seg.map(e); h.r *= (sx + sz) / 2; }
}
