// fichas3d.js — Fichas de Rummikub en 3D: las jugadas de la mesa y tu atril.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MESA } from './taberna.js';

export const TINTA = { r: '#d7262d', b: '#1f5fc4', o: '#e8841a', k: '#1b1720', j: '#d7262d' };
const caras = new Map();
const W = 0.068, H = 0.092, G = 0.016;

function cara(n, c) {
  const k = n + c;
  if (caras.has(k)) return caras.get(k);
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 174;
  const g = cv.getContext('2d');
  g.fillStyle = '#f6eedd'; g.fillRect(0, 0, 128, 174);
  g.fillStyle = TINTA[c]; g.strokeStyle = TINTA[c];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (n === 0) {
    g.lineWidth = 8;
    g.beginPath(); g.arc(64, 80, 36, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(50, 70, 7, 0, Math.PI * 2); g.arc(78, 70, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(64, 86, 18, 0.2, Math.PI - 0.2); g.stroke();
  } else {
    g.font = `bold ${n > 9 ? 72 : 90}px Arial, sans-serif`;
    g.fillText(String(n), 64, 76);
    g.beginPath(); g.arc(64, 142, 9, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  caras.set(k, t);
  return t;
}

const geo = new RoundedBoxGeometry(W, H, G, 3, 0.008);
const matLado = new THREE.MeshPhysicalMaterial({ color: '#efe5cf', roughness: 0.35, clearcoat: 0.4 });
const matCara = new Map();
function materialCara(n, c) {
  const k = n + c;
  if (!matCara.has(k)) matCara.set(k, new THREE.MeshPhysicalMaterial({ map: cara(n, c), roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 }));
  return matCara.get(k);
}
function ficha(f) {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(geo, matLado);
  cuerpo.castShadow = true; cuerpo.receiveShadow = true;
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.92, H * 0.92), materialCara(f.n, f.c));
  frente.position.z = G / 2 + 0.0005;
  grupo.add(cuerpo, frente);
  grupo.userData.ficha = f.id;
  cuerpo.userData.ficha = f.id; frente.userData.ficha = f.id;
  return grupo;
}

export class Fichas3D {
  constructor(scene) {
    this.scene = scene;
    this.mesa = new THREE.Group();
    this.atril = new THREE.Group();
    this.pozo = new THREE.Group();
    this.cache = new Map();
    scene.add(this.mesa, this.atril, this.pozo);
    // pozo boca abajo en el centro
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(geo, matLado);
      m.rotation.set(-Math.PI / 2, 0, Math.random() * 3);
      m.position.set((Math.random() - 0.5) * 0.25, MESA.alto + 0.01 + (i % 3) * 0.016, (Math.random() - 0.5) * 0.25);
      m.castShadow = true;
      this.pozo.add(m);
    }
    // atril de madera
    const madera = new THREE.MeshStandardMaterial({ color: '#6b3f22', roughness: 0.7 });
    this.base = new THREE.Group();
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.16), madera);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.025), madera);
    respaldo.position.set(0, 0.05, -0.07); respaldo.rotation.x = -0.25;
    [tabla, respaldo].forEach((m) => { m.castShadow = true; m.receiveShadow = true; this.base.add(m); });
    this.atril.add(this.base);
  }

  obtener(f) {
    if (!this.cache.has(f.id)) this.cache.set(f.id, ficha(f));
    return this.cache.get(f.id);
  }

  // Coloca el atril delante del asiento propio
  colocarAtril(asiento) {
    const dir = asiento.pos.clone().normalize();
    this.atril.position.copy(dir.multiplyScalar(MESA.radio - 0.2)).setY(MESA.alto + 0.015);
    this.atril.rotation.y = asiento.rotY + Math.PI; // su +Z mira hacia el jugador
    this.mesa.rotation.y = asiento.rotY + Math.PI; // las jugadas se leen desde tu sitio
  }

  pintarMano(mano, seleccion = new Set()) {
    [...this.atril.children].forEach((c) => { if (c !== this.base) this.atril.remove(c); });
    const porFila = mano.length > 30 ? Math.ceil(mano.length / 3) : (mano.length > 15 ? Math.ceil(mano.length / 2) : 15);
    mano.forEach((f, i) => {
      const m = this.obtener(f);
      m.scale.setScalar(1);
      const fila = Math.floor(i / porFila), col = i % porFila;
      const enFila = Math.min(porFila, mano.length - fila * porFila);
      m.position.set((col - (enFila - 1) / 2) * (W + 0.006), 0.062 + fila * 0.1 + (seleccion.has(f.id) ? 0.03 : 0), -0.02 - fila * 0.045);
      m.rotation.set(-0.25, 0, 0); // la cara mira hacia ti, un poco tumbada
      this.atril.add(m);
    });
  }

  pintarMesa(jugadas, pozo) {
    this.mesa.clear();
    // en la mesa se ven más grandes para poder leerlas desde la silla
    const E = jugadas.flat().length > 60 ? 1.15 : 1.4;
    const anchoMax = 1.75;
    let x = -anchoMax / 2, z = -0.5;
    jugadas.forEach((j) => {
      const ancho = j.length * (W + 0.004) * E;
      if (x + ancho > anchoMax / 2) { x = -anchoMax / 2; z += (H + 0.03) * E; }
      j.forEach((f, i) => {
        const m = this.obtener(f);
        m.scale.setScalar(E);
        m.position.set(x + (i * (W + 0.004) + W / 2) * E, MESA.alto + 0.012 * E, z);
        m.rotation.set(-Math.PI / 2, 0, 0);
        this.mesa.add(m);
      });
      x += ancho + 0.06;
    });
    this.pozo.children.forEach((c, i) => { c.visible = i < Math.ceil(pozo / 4); });
  }
}
