// esqueleto.mjs — Esqueleto y pesado automático para los personajes esculpidos, y escritura del .glb con piel.
// Huesos: cadera → columna → pecho → cuello → cabeza; pecho → hombro/codo/mano (D = derecha del personaje, en −X; I = izquierda);
// cadera → muslo/rodilla/pie. Todos con orientación neutra: girar un hueso gira todo lo que cuelga de él alrededor de su articulación.
import { writeFileSync } from 'node:fs';
import { distancia } from './motor.mjs';

const LADOS = [[-1, 'D'], [1, 'I']];

export function construirHuesos(e) {
  const H = [];
  const add = (nombre, padre, pos, seg, r) => { H.push({ nombre, padre: padre == null ? -1 : H.findIndex((h) => h.nombre === padre), pos, seg, r }); };
  const y = (v) => [0, v, 0];
  const m1 = (e.cadera + e.columna) / 2, m2 = (e.columna + e.pecho) / 2;
  add('cadera', null, y(e.cadera), [y(e.cadera - 0.07), y(m1)], 0.12);
  add('columna', 'cadera', y(e.columna), [y(m1), y(m2)], 0.12);
  add('pecho', 'columna', y(e.pecho), [y(m2), y(e.cuello)], 0.13);
  add('cuello', 'pecho', y(e.cuello), [y(e.cuello), y(e.cabeza)], 0.07);
  add('cabeza', 'cuello', y(e.cabeza), [y(e.cabeza), y(e.tope)], 0.17);
  for (const [s, L] of LADOS) {
    const b = e.brazos[s];
    add('hombro_' + L, 'pecho', b.hombro, [b.hombro, b.codo], 0.046);
    add('codo_' + L, 'hombro_' + L, b.codo, [b.codo, b.muneca], 0.042);
    add('mano_' + L, 'codo_' + L, b.muneca, [b.muneca, b.mano || b.muneca], 0.046);
    if (e.piernas) {
      const p = e.piernas[s];
      add('muslo_' + L, 'cadera', p.cadera, [p.cadera, p.rodilla], 0.058);
      add('rodilla_' + L, 'muslo_' + L, p.rodilla, [p.rodilla, p.tobillo], 0.05);
      add('pie_' + L, 'rodilla_' + L, p.tobillo, [p.tobillo, [p.tobillo[0], p.tobillo[1] - 0.06, p.tobillo[2] + 0.07]], 0.05);
    }
  }
  return H;
}

function distSeg(p, a, b) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const l2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2] || 1e-9;
  const t = Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / l2));
  return Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t);
}

/** Pesos por vértice. Cada volumen esculpido sabe a qué hueso pertenece (brazo, antebrazo, mano, muslo…):
 *  un punto de la piel sigue al volumen que lo forma, mezclándose solo donde dos volúmenes se funden (codo, rodilla…).
 *  Lo que no tiene hueso (tronco, ropa, cabeza, sombreros) se reparte por altura: por encima del cuello va con la cabeza. */
export function pesar(mallas, H, e, piezas) {
  const idx = Object.fromEntries(H.map((h, i) => [h.nombre, i]));
  const iCab = idx.cabeza;
  const tronco = (y, acc, w) => { // reparto por altura entre cadera, columna, pecho y cabeza
    const c = e.cuello;
    if (y >= c + 0.035) { acc[iCab] = (acc[iCab] || 0) + w; return; }
    if (y >= c - 0.035) { const t = (y - (c - 0.035)) / 0.07; acc[iCab] = (acc[iCab] || 0) + w * t; acc[idx.pecho] = (acc[idx.pecho] || 0) + w * (1 - t); return; }
    const nudos = [[e.cadera, idx.cadera], [e.columna, idx.columna], [e.pecho, idx.pecho]];
    if (y <= nudos[0][0]) { acc[nudos[0][1]] = (acc[nudos[0][1]] || 0) + w; return; }
    for (let k = 0; k < 2; k++) {
      const [y0, b0] = nudos[k], [y1, b1] = nudos[k + 1];
      if (y <= y1) { const t = (y - y0) / (y1 - y0); acc[b0] = (acc[b0] || 0) + w * (1 - t); acc[b1] = (acc[b1] || 0) + w * t; return; }
    }
    acc[idx.pecho] = (acc[idx.pecho] || 0) + w;
  };
  for (const m of mallas) {
    const nv = m.pos.length / 3, J = new Uint8Array(nv * 4), W = new Float32Array(nv * 4);
    const rigida = (e.cabezaPiezas || []).includes(m.nombre);
    const pieza = piezas.find((p) => p.nombre === m.nombre);
    const prims = pieza ? pieza.prims.filter((q) => q.op === 'suma') : [];
    for (let v = 0; v < nv; v++) {
      const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2];
      const acc = {};
      if (rigida) acc[iCab] = 1;
      else {
        const ds = [];
        let dmin = 1e9;
        for (const q of prims) {
          if (Math.hypot(x - q.cxb, y - q.cyb, z - q.czb) - q.rb > 0.06) continue;
          const d = distancia(q, x, y, z); ds.push([d, q]); if (d < dmin) dmin = d;
        }
        for (const [d, q] of ds) {
          if (d > dmin + 0.02) continue;
          const w = Math.exp(-(d - dmin) / 0.005);
          if (q.hueso && idx[q.hueso] != null) acc[idx[q.hueso]] = (acc[idx[q.hueso]] || 0) + w;
          else tronco(y, acc, w);
        }
        if (!ds.length) tronco(y, acc, 1);
      }
      const top = Object.entries(acc).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const tot = top.reduce((a, [, w]) => a + w, 0) || 1;
      top.forEach(([b, w], k) => { J[v * 4 + k] = +b; W[v * 4 + k] = w / tot; });
    }
    m.joints = J; m.weights = W;
  }
}

/** .glb con esqueleto (skin), colores por vértice y materiales PBR. */
export function escribirGLBconPiel(ruta, mallas, H, { nombre = 'modelo', extras = {} } = {}) {
  const trozos = []; let largo = 0;
  const bufferViews = [], accessors = [], meshes = [], nodes = [], materials = [];
  const meter = (arr, target, stride) => {
    const buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
    const pad = (4 - (largo % 4)) % 4; if (pad) { trozos.push(Buffer.alloc(pad)); largo += pad; }
    bufferViews.push({ buffer: 0, byteOffset: largo, byteLength: buf.length, ...(target ? { target } : {}), ...(stride ? { byteStride: stride } : {}) });
    trozos.push(buf); largo += buf.length; return bufferViews.length - 1;
  };
  // huesos: nodos 0..n-1 con traslación relativa a su padre
  H.forEach((h, i) => {
    const pp = h.padre >= 0 ? H[h.padre].pos : [0, 0, 0];
    nodes.push({ name: h.nombre, translation: [h.pos[0] - pp[0], h.pos[1] - pp[1], h.pos[2] - pp[2]], children: H.map((x, k) => (x.padre === i ? k : -1)).filter((k) => k >= 0) });
  });
  for (const n of nodes) if (!n.children.length) delete n.children;
  const ibm = new Float32Array(H.length * 16);
  H.forEach((h, i) => { const o = i * 16; ibm[o] = ibm[o + 5] = ibm[o + 10] = ibm[o + 15] = 1; ibm[o + 12] = -h.pos[0]; ibm[o + 13] = -h.pos[1]; ibm[o + 14] = -h.pos[2]; });
  const aIbm = accessors.push({ bufferView: meter(ibm), componentType: 5126, count: H.length, type: 'MAT4' }) - 1;
  const skin = { joints: H.map((_, i) => i), inverseBindMatrices: aIbm, skeleton: 0 };
  const mallasNodos = [];
  for (const m of mallas) {
    const nv = m.pos.length / 3;
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) { const v = m.pos[i * 3 + c]; if (v < mn[c]) mn[c] = v; if (v > mx[c]) mx[c] = v; }
    const aPos = accessors.push({ bufferView: meter(m.pos, 34962), componentType: 5126, count: nv, type: 'VEC3', min: mn, max: mx }) - 1;
    const n8 = new Int8Array(nv * 4);
    for (let i = 0; i < nv; i++) for (let c = 0; c < 3; c++) n8[i * 4 + c] = Math.round(Math.max(-1, Math.min(1, m.nor[i * 3 + c])) * 127);
    const aNor = accessors.push({ bufferView: meter(n8, 34962, 4), componentType: 5120, normalized: true, count: nv, type: 'VEC3' }) - 1;
    const aCol = accessors.push({ bufferView: meter(m.col, 34962), componentType: 5123, normalized: true, count: nv, type: 'VEC4' }) - 1;
    const aJ = accessors.push({ bufferView: meter(m.joints, 34962), componentType: 5121, count: nv, type: 'VEC4' }) - 1;
    const aW = accessors.push({ bufferView: meter(m.weights, 34962), componentType: 5126, count: nv, type: 'VEC4' }) - 1;
    const aIdx = accessors.push({ bufferView: meter(m.indice, 34963), componentType: 5125, count: m.indice.length, type: 'SCALAR' }) - 1;
    const mat = m.material;
    const material = { name: mat.nombre || m.nombre, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, mat.alfa ?? 1], metallicFactor: mat.metal ?? 0, roughnessFactor: mat.rugosidad ?? 0.7 }, doubleSided: true };
    if (mat.alfa !== undefined && mat.alfa < 1) material.alphaMode = 'BLEND';
    if (mat.emisivo) { material.emissiveFactor = mat.emisivo.map((c) => Math.min(1, c)); if (mat.fuerzaEmisiva) material.extensions = { KHR_materials_emissive_strength: { emissiveStrength: mat.fuerzaEmisiva } }; }
    const iMat = materials.push(material) - 1;
    meshes.push({ name: m.nombre, primitives: [{ attributes: { POSITION: aPos, NORMAL: aNor, COLOR_0: aCol, JOINTS_0: aJ, WEIGHTS_0: aW }, indices: aIdx, material: iMat }] });
    mallasNodos.push(nodes.push({ name: m.nombre, mesh: meshes.length - 1, skin: 0 }) - 1);
  }
  const usaEm = materials.some((m) => m.extensions);
  const gltf = {
    asset: { version: '2.0', generator: 'RummiKaos · escultor SDF + esqueleto' }, scene: 0,
    scenes: [{ name: nombre, nodes: [nodes.push({ name: nombre, children: [0, ...mallasNodos], extras }) - 1] }],
    nodes, meshes, materials, accessors, bufferViews, skins: [skin], buffers: [{ byteLength: largo }],
    extensionsUsed: ['KHR_mesh_quantization', ...(usaEm ? ['KHR_materials_emissive_strength'] : [])], extensionsRequired: ['KHR_mesh_quantization']
  };
  let json = Buffer.from(JSON.stringify(gltf)); json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  let bin = Buffer.concat(trozos); bin = Buffer.concat([bin, Buffer.alloc((4 - (bin.length % 4)) % 4)]);
  const cab = Buffer.alloc(12); cab.writeUInt32LE(0x46546c67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
  const cj = Buffer.alloc(8); cj.writeUInt32LE(json.length, 0); cj.writeUInt32LE(0x4e4f534a, 4);
  const cb = Buffer.alloc(8); cb.writeUInt32LE(bin.length, 0); cb.writeUInt32LE(0x004e4942, 4);
  const todo = Buffer.concat([cab, cj, json, cb, bin]);
  writeFileSync(ruta, todo);
  return todo.length;
}
