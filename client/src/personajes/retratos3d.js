// retratos3d.js — Las fotos de los personajes se hacen en el propio navegador a partir de sus modelos 3D,
// con luz de estudio y un fondo de color para cada uno. Se guardan en localStorage para no repetirlas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const VERSION = 'v7';
const FONDOS = {
  platano: ['#9fdcff', '#3d8fe0'], cactus: ['#ffd0c2', '#f0705a'], tostada: ['#c6f5dd', '#3fb68a'], aguacate: ['#ffe2b8', '#f09a3a'],
  pato: ['#c9d6ff', '#5a78f0'], ficha: ['#fff1b0', '#f0b420'], croqueta: ['#e0d0ff', '#8a5ae0'],
  gelatina: ['#ffd6e8', '#ff6fa8'], brocoli: ['#fff3b0', '#e8b820'], rosco: ['#c8f0ff', '#3fb6e8'], calcetin: ['#d8f5c8', '#6cc04a'], guindilla: ['#ffe9c2', '#ff9a3a']
};

function fondo([a, b]) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 90, 10, 128, 128, 200);
  gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  // confeti suave
  g.globalAlpha = 0.18; g.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((i * 97) % 256, (i * 61) % 256, 3 + (i % 4) * 2, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function generarRetratos(catalogo) {
  const clave = 'rummikaos-retratos-' + VERSION;
  let guardados = {};
  try { guardados = JSON.parse(localStorage.getItem(clave)) || {}; } catch { guardados = {}; }
  const faltan = Object.keys(catalogo).filter((k) => catalogo[k].modelo && !guardados[k]);
  if (!faltan.length) return guardados;

  const T = 320;
  const canvas = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(T, T, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight('#fff6e8', '#6a4a3a', 0.9));
  const key = new THREE.DirectionalLight('#fff0dc', 1.9); key.position.set(1.5, 2.5, 3); scene.add(key);
  const borde = new THREE.DirectionalLight('#cfe2ff', 1.4); borde.position.set(-2.5, 1.5, -2.5); scene.add(borde);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
  const loader = new GLTFLoader();
  const salida = { ...guardados };
  for (const k of faltan) {
    try {
      const g = await loader.loadAsync(`/models/${catalogo[k].modelo}.glb?v=7`);
      const obj = g.scene;
      obj.rotation.y = -0.32; // tres cuartos
      scene.add(obj);
      obj.updateMatrixWorld(true);
      const caja = new THREE.Box3().setFromObject(obj);
      const alto = caja.max.y - caja.min.y;
      const mira = new THREE.Vector3((caja.min.x + caja.max.x) / 2, caja.max.y - alto * 0.36, (caja.min.z + caja.max.z) / 2);
      const vista = alto * 0.82; // cuánto del personaje sale en la foto (de la cabeza a la barriga)
      const d = vista / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      cam.position.set(mira.x + d * 0.12, mira.y + alto * 0.06, mira.z + d);
      cam.lookAt(mira);
      scene.background = fondo(FONDOS[k] || ['#ffe9c2', '#f0a050']);
      r.render(scene, cam);
      salida[k] = canvas.toDataURL('image/jpeg', 0.9);
      scene.remove(obj);
      scene.background.dispose();
    } catch (e) { console.warn('Retrato', k, e); }
  }
  pm.dispose(); r.dispose();
  try { localStorage.setItem(clave, JSON.stringify(salida)); } catch { /* sin sitio: se rehacen la próxima vez */ }
  return salida;
}
