// escultor.js — "Esculpe" un personaje como si fuera plastilina: se juntan volúmenes (esferas, elipsoides,
// conos redondeados) que se FUNDEN entre sí con una unión suave (y algunos que se RESTAN, como las cuencas
// de los ojos). De ahí sale UNA sola malla orgánica con esqueleto, colores por zonas, relieve de plastilina
// y sombras horneadas en los huecos. El trabajo pesado (nucleo.js) se hace en un Web Worker.
import * as THREE from 'three';
import { campo, hornear } from './nucleo.js';

export const TIPO = { piel: 0, pelo: 1, tela: 2, brillo: 3, piedra: 4 };
export const RESOLUCION = 0.0095; // tamaño de la celda de escultura (m)

const VERSION_HORNO = 3;
function huella(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + t.length.toString(36); }
// Caché en IndexedDB: la segunda vez que juegas, los personajes salen al instante
let bd = null;
function abrirBD() {
  if (bd) return bd;
  bd = new Promise((ok) => {
    try {
      const r = indexedDB.open('rummikaos-plastilina', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('mallas');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
    } catch { ok(null); }
  });
  return bd;
}
async function leerCache(clave) {
  const db = await abrirBD();
  if (!db) return null;
  return new Promise((ok) => { try { const q = db.transaction('mallas').objectStore('mallas').get(clave); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch { ok(null); } });
}
async function guardarCache(clave, r) {
  const db = await abrirBD();
  if (!db) return;
  try { db.transaction('mallas', 'readwrite').objectStore('mallas').put(r, clave); } catch { /* sin espacio: da igual */ }
}

export class Escultor {
  constructor(huesos) {
    this.prims = [];
    this.huesos = huesos;
    this.indice = new Map(huesos.map((b, i) => [b, i]));
  }

  _p(hueso, v) { return new THREE.Vector3(...v).applyMatrix4(hueso.matrixWorld); }
  _s(hueso) { return new THREE.Vector3().setFromMatrixScale(hueso.matrixWorld).x; }
  _add(prim, hueso, o, cota) {
    const c = new THREE.Color(o.color || '#cccccc');
    Object.assign(prim, { hueso: this.indice.get(hueso) ?? 0, cr: c.r, cg: c.g, cb: c.b, tipo: o.tipo ?? TIPO.piel, k: o.k ?? 0.03, resta: !!o.resta, cota });
    this.prims.push(prim);
    return prim;
  }
  esfera(hueso, c, r, o = {}) {
    const p = this._p(hueso, c), s = this._s(hueso);
    return this._add({ f: 'esfera', x: p.x, y: p.y, z: p.z, r: r * s }, hueso, o, { x: p.x, y: p.y, z: p.z, r: r * s });
  }
  elipsoide(hueso, c, radios, o = {}) {
    const p = this._p(hueso, c), s = this._s(hueso);
    const [rx, ry, rz] = radios.map((r) => r * s);
    return this._add({ f: 'elipsoide', x: p.x, y: p.y, z: p.z, rx, ry, rz }, hueso, o, { x: p.x, y: p.y, z: p.z, r: Math.max(rx, ry, rz) });
  }
  cono(hueso, a, b, r1, r2 = r1, o = {}) {
    const A = this._p(hueso, a), B = this._p(hueso, b), s = this._s(hueso);
    if (A.distanceTo(B) < 1e-4) B.y += 1e-3;
    const c = A.clone().add(B).multiplyScalar(0.5);
    return this._add({ f: 'cono', ax: A.x, ay: A.y, az: A.z, bx: B.x, by: B.y, bz: B.z, r1: r1 * s, r2: r2 * s }, hueso, o,
      { x: c.x, y: c.y, z: c.z, r: A.distanceTo(B) / 2 + Math.max(r1, r2) * s });
  }
  // Cadena de conos que pasa por varios puntos (bigotes, colas, trenzas…)
  cadena(hueso, puntos, r1, r2, o = {}) {
    for (let i = 0; i < puntos.length - 1; i++) {
      const t0 = i / (puntos.length - 1), t1 = (i + 1) / (puntos.length - 1);
      this.cono(hueso, puntos[i], puntos[i + 1], r1 + (r2 - r1) * t0, r1 + (r2 - r1) * t1, o);
    }
  }

  /** Busca la superficie delante (eje +Z del hueso) en el punto local (x, y). Devuelve la z local. */
  superficie(hueso, x, y, desde = 0.8) {
    const m = hueso.matrixWorld, q = new THREE.Vector3();
    const dentro = (z) => { q.set(x, y, z).applyMatrix4(m); return campo(this.prims, q.x, q.y, q.z, false) < 0; };
    let z = desde;
    const paso = 0.008;
    while (z > -0.5) {
      if (dentro(z)) {
        let a = z, b = z + paso;
        for (let k = 0; k < 10; k++) { const c = (a + b) / 2; if (dentro(c)) a = c; else b = c; }
        return a;
      }
      z -= paso;
    }
    return 0;
  }

  _geometria(r) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(r.nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(r.col, 3));
    g.setAttribute('tipo', new THREE.BufferAttribute(r.tipo, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(r.sIdx, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(r.sPeso, 4));
    g.setIndex(new THREE.BufferAttribute(r.indice, 1));
    g.computeBoundingSphere();
    return g;
  }

  /** Hornea aquí mismo (bloquea un momento). */
  construir(h = RESOLUCION) { return this._geometria(hornear(this.prims, this.huesos.length, h)); }

  /** Hornea en segundo plano (Web Worker) y guarda el resultado en el navegador para la próxima vez. */
  async construirEnSegundoPlano(h = RESOLUCION) {
    if (typeof Worker === 'undefined') return this.construir(h);
    const clave = huella(JSON.stringify(this.prims) + '|' + h + '|' + VERSION_HORNO);
    const guardado = await leerCache(clave);
    if (guardado) return this._geometria(guardado);
    const r = await new Promise((ok, mal) => {
      const id = ++Escultor.siguiente;
      Escultor.pendientes.set(id, { ok, mal });
      Escultor.trabajador().postMessage({ id, prims: this.prims, nHuesos: this.huesos.length, h });
    });
    guardarCache(clave, r);
    return this._geometria(r);
  }

  // Varios hornos en paralelo (uno por núcleo libre, máximo 4)
  static trabajador() {
    if (!Escultor.pool.length) {
      const n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1));
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL('./horno.worker.js', import.meta.url), { type: 'module' });
        w.onmessage = (e) => {
          const p = Escultor.pendientes.get(e.data.id);
          Escultor.pendientes.delete(e.data.id);
          if (p) (e.data.error ? p.mal(new Error(e.data.error)) : p.ok(e.data.r));
        };
        Escultor.pool.push(w);
      }
    }
    Escultor.turno = (Escultor.turno + 1) % Escultor.pool.length;
    return Escultor.pool[Escultor.turno];
  }
}
Escultor.siguiente = 0;
Escultor.pendientes = new Map();
Escultor.pool = [];
Escultor.turno = 0;

// ---------------- Material: plastilina con textura (piel / pelo / tela / brillo / piedra) ----------------
let materialBase = null;
export function materialPlastilina() {
  if (materialBase) return materialBase;
  const m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, vertexColors: true, roughness: 0.72, sheen: 0.12, sheenRoughness: 0.6, sheenColor: new THREE.Color('#fff2e0'), clearcoat: 0.0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tipo;\nvarying float vTipo;\nvarying vec3 vReposo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTipo = tipo;\nvReposo = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vTipo;
varying vec3 vReposo;
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ruido(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return 0.5 * ruido(p) + 0.25 * ruido(p * 2.03) + 0.125 * ruido(p * 4.01); }
// capa de detalle que se apaga sola cuando es más fina que un píxel (así no hace "ruido" de lejos)
float capa(vec3 p, float f){ float px = length(fwidth(p)) * f; return mix(ruido(p * f), 0.5, clamp(px * 1.5 - 0.5, 0.0, 1.0)); }
float relieveTextura(vec3 p, float t){
  if (t < 0.5) return 0.6 * capa(p, 35.0) + 0.4 * capa(p, 140.0);                     // piel: huellas de dedo y poros
  if (t < 1.5) { vec3 q = vec3(p.x * 4.0, p.y * 0.6, p.z * 4.0);                       // pelo: mechones alargados
    return 0.55 * capa(q, 40.0) + 0.3 * capa(q, 110.0) + 0.15 * capa(p, 30.0); }
  if (t < 2.5) return 0.5 * capa(p, 45.0) + 0.5 * capa(vec3(p.x + p.y, p.y - p.z, p.z + p.x), 220.0); // tela
  if (t < 3.5) return capa(p, 18.0) * 0.4 + 0.3;                                       // brillo
  return 0.6 * capa(p, 14.0) + 0.4 * capa(p, 50.0);                                    // piedra
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float tx = relieveTextura(vReposo, vTipo);
float var_ = vTipo < 0.5 ? 0.10 : (vTipo < 1.5 ? 0.32 : (vTipo < 2.5 ? 0.16 : (vTipo < 3.5 ? 0.04 : 0.4)));
diffuseColor.rgb *= 1.0 + var_ * (tx - 0.5) * 2.0;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = vTipo < 0.5 ? 0.62 : (vTipo < 1.5 ? 0.88 : (vTipo < 2.5 ? 0.85 : (vTipo < 3.5 ? 0.35 : 0.95)));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ // relieve real (en metros): la textura también mueve la luz
  float alto = tx * (vTipo < 0.5 ? 0.0012 : (vTipo < 1.5 ? 0.004 : (vTipo < 2.5 ? 0.0018 : (vTipo < 3.5 ? 0.0003 : 0.006))));
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  float hx = dFdx(alto), hy = dFdy(alto);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  float det = dot(dpx, r1);
  vec3 grad = sign(det) * (hx * r1 + hy * r2);
  normal = normalize(abs(det) * normal - grad);
}`)
      .replace('#include <lights_fragment_begin>', `material.sheenRoughness = vTipo > 0.5 && vTipo < 1.5 ? 0.35 : 0.75;
#include <lights_fragment_begin>`);
  };
  materialBase = m;
  return m;
}
