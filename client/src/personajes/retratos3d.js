// retratos3d.js — Las fotos de los personajes se hacen en el propio navegador a partir de sus modelos 3D,
// con luz de estudio y un fondo oscuro con un halo de color para cada uno. Se guardan en localStorage para no repetirlas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { acabado } from './acabado.js';

const VERSION = 'v11';
// un color de acento por personaje (el fondo es oscuro, con un halo de ese color detrás)
const ACENTO = {
  platano: '#e3a33b', cactus: '#d9483b', tostada: '#3a9a91', aguacate: '#c98a3a', pato: '#3f8fd6', ficha: '#e3a33b', croqueta: '#7d62c4',
  gelatina: '#c45b7d', brocoli: '#c9a24a', rosco: '#3f8fd6', calcetin: '#55a866', guindilla: '#d9483b',
  gorila: '#8a8e96', cannoli: '#b0303a', cobra: '#3a9a5a', dado: '#c9c2b4', crt: '#4fd08a', chumchum: '#ff7eb6', mapache: '#3a6a52', catrin: '#c9a24a',
  limon: '#c9b830', berenjena: '#9a5ab8', boleto: '#4a8a6a', pizza: '#d8442e', churro: '#5aa0b8', magdalena: '#5aa0d8', buho: '#c9862a', gata: '#3a9a5a', lata: '#c8242e', bombilla: '#e8b04a',
  zanahoria: '#d8702a', tomate: '#c8242e', cebolla: '#9a6ab8', fresa: '#2f6a8a', hamburguesa: '#5aa83a', huevo: '#ffb21e', sushi: '#ff7a5a', queso: '#7a4ad8', helado: '#7ac8e8', piruleta: '#ff5a8a', galleta: '#3a6aa8', palomitas: '#d8242e', tiburon: '#3a6a9a', lobo: '#2fd8c8', zorro: '#c9862a', oso: '#7a2a24', despertador: '#c9a24a', domino: '#5aa0d8', vela: '#ffb23a', bola8: '#3a5a8a', maceta: '#4a9a3a'
};

function fondo(acento) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#120e0c'; g.fillRect(0, 0, 256, 256);
  const gr = g.createRadialGradient(150, 80, 10, 128, 110, 190);
  gr.addColorStop(0, acento); gr.addColorStop(1, 'rgba(18,14,12,0)');
  g.globalAlpha = 0.55; g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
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
  scene.add(new THREE.HemisphereLight('#ffe9d2', '#2a1a12', 0.8));
  const key = new THREE.DirectionalLight('#fff0dc', 1.9); key.position.set(1.5, 2.5, 3); scene.add(key);
  const borde = new THREE.DirectionalLight('#cfe2ff', 1.4); borde.position.set(-2.5, 1.5, -2.5); scene.add(borde);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
  const loader = new GLTFLoader();
  const salida = { ...guardados };
  for (const k of faltan) {
    try {
      const g = await loader.loadAsync(`/models/${catalogo[k].modelo}.glb?v=8`);
      const obj = acabado(g.scene);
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
      scene.background = fondo(ACENTO[k] || '#e3a33b');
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
