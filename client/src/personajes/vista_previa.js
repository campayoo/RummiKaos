// vista_previa.js — El escaparate del catálogo: el personaje en 3D sobre una peana, bajo un foco, girando poco a poco.
// Se puede girar arrastrando, probarle acabados y pedirle gestos (saludar, bailar, celebrar). Solo se dibuja mientras se ve.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { clone as clonar } from 'three/addons/utils/SkeletonUtils.js';
import { acabado } from './acabado.js';

const cargador = new GLTFLoader();
const modelos = new Map();
const cargar = (id) => { if (!modelos.has(id)) modelos.set(id, cargador.loadAsync(`/models/${id}.glb?v=8`)); return modelos.get(id); };

export class VistaPrevia {
  constructor(contenedor) {
    this.contenedor = contenedor;
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.1;
    contenedor.prepend(this.r.domElement);
    this.scene = new THREE.Scene();
    this.scene.environment = new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.45;
    this.scene.add(new THREE.HemisphereLight('#ffe9d2', '#1a120c', 0.7));
    // un foco cálido desde arriba (con sombra) y un contraluz frío
    const foco = new THREE.SpotLight('#ffd9b0', 40, 8, 0.5, 0.6, 1.2); foco.position.set(0.6, 3.4, 1.6); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -0.0005; this.scene.add(foco, foco.target);
    const borde = new THREE.DirectionalLight('#9fb6ff', 1.6); borde.position.set(-2.5, 1.5, -2.5); this.scene.add(borde);
    // peana de madera oscura con aro de latón
    const peana = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.12, 64), new THREE.MeshStandardMaterial({ color: '#241812', roughness: 0.45 }));
    peana.position.y = -0.06; peana.receiveShadow = true; this.scene.add(peana);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 8, 80), new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: 0.9, roughness: 0.3 }));
    aro.rotation.x = Math.PI / 2; this.scene.add(aro);
    // sombra redonda en el suelo
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2; this.scene.add(this.sombra);
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
    this.base = new THREE.Group(); this.scene.add(this.base);
    this.giro = 0.4; this.vel = 0; this.arrastre = null; this.saludo = -9; this.actual = null; this.reloj = new THREE.Clock();
    const lienzo = this.r.domElement;
    lienzo.addEventListener('pointerdown', (e) => { this.arrastre = e.clientX; this.vel = 0; lienzo.setPointerCapture(e.pointerId); });
    lienzo.addEventListener('pointermove', (e) => { if (this.arrastre == null) return; const d = (e.clientX - this.arrastre) * 0.012; this.giro += d; this.vel = d; this.arrastre = e.clientX; });
    const soltar = () => { this.arrastre = null; };
    lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
    new ResizeObserver(() => this.ajustar()).observe(contenedor);
    this.ajustar();
    this.r.setAnimationLoop(() => this.tic());
    this.activa = false;
  }

  ajustar() {
    const w = this.contenedor.clientWidth || 1, h = this.contenedor.clientHeight || 1;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.caja) this.encuadrar();
  }

  encuadrar() {
    const alto = this.caja.max.y - this.caja.min.y, centro = (this.caja.max.y + this.caja.min.y) / 2;
    const dist = (alto * 0.62) / Math.tan(THREE.MathUtils.degToRad(this.cam.fov / 2)) / Math.min(1, this.cam.aspect * 1.1);
    this.cam.position.set(0, centro + alto * 0.05, dist); this.cam.lookAt(0, centro - alto * 0.04, 0);
  }

  /** Enseña un personaje (clave del catálogo y su modelo). */
  async mostrar(clave, modelo, variante = 'original') {
    this.actual = clave + variante;
    this.contenedor.querySelector('.cargando-pj')?.removeAttribute('hidden');
    let g;
    try { g = await cargar(modelo); } catch (e) { console.warn('Vista previa:', e); return; }
    if (this.actual !== clave + variante) return; // ya han elegido otro
    this.contenedor.querySelector('.cargando-pj')?.setAttribute('hidden', '');
    this.base.clear();
    const obj = acabado(clonar(g.scene), { variante });
    obj.traverse((m) => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; } });
    this.base.add(obj);
    obj.updateMatrixWorld(true);
    this.caja = new THREE.Box3().setFromObject(obj);
    this.suelo = -this.caja.min.y; obj.position.y = this.suelo; this.caja.translate(new THREE.Vector3(0, -this.caja.min.y, 0));
    const h = (n) => obj.getObjectByName(n);
    this.huesos = { cabeza: h('cabeza'), pecho: h('pecho'), hd: h('hombro_D'), hi: h('hombro_I'), cd: h('codo_D'), raiz: obj };
    for (const [k, v] of Object.entries(this.huesos)) if (v) v.userData.base = v.rotation.clone();
    this.gesto('saludar'); // al aparecer, saluda
    this.encuadrar();
  }

  saludar() { this.gesto('saludar'); }
  /** Un gesto: saludar, bailar o celebrar. */
  gesto(g) { this.g = g; this.saludo = this.reloj.elapsedTime; }
  set visible(v) { this.activa = v; if (v) this.ajustar(); }

  tic() {
    if (!this.activa) return;
    const dt = Math.min(this.reloj.getDelta(), 0.05), t = this.reloj.elapsedTime;
    if (this.arrastre == null) { this.vel *= 0.92; this.giro += this.vel + dt * 0.45; }
    this.base.rotation.y = this.giro;
    const H = this.huesos;
    if (H) {
      const s = t - this.saludo, g = this.g || 'saludar';
      const dura = { saludar: 1.6, bailar: 3.2, celebrar: 1.8 }[g], sal = g === 'saludar' && s < dura ? Math.sin((s / dura) * Math.PI) : 0;
      const baila = g === 'bailar' && s < dura ? Math.sin((s / dura) * Math.PI) : 0, cel = g === 'celebrar' && s < dura ? Math.sin((s / dura) * Math.PI) : 0;
      H.raiz.position.y = this.suelo + Math.abs(Math.sin(t * 2.4)) * 0.025 + (s < 0.5 && g === 'saludar' ? Math.sin((s / 0.5) * Math.PI) * 0.12 : 0) + cel * Math.abs(Math.sin(s * 9)) * 0.14 + baila * Math.abs(Math.sin(s * 8)) * 0.05;
      H.raiz.rotation.z = baila * Math.sin(s * 8) * 0.18; H.raiz.rotation.y = baila * Math.sin(s * 4) * 0.5;
      const b = (o) => o?.userData.base;
      if (H.cabeza) { H.cabeza.rotation.z = b(H.cabeza).z + Math.sin(t * 1.5) * 0.08; H.cabeza.rotation.y = b(H.cabeza).y + Math.sin(t * 0.7) * 0.2; }
      if (H.pecho) H.pecho.scale.set(1 + Math.sin(t * 2) * 0.012, 1 + Math.sin(t * 2) * 0.02, 1);
      // brazos: relajados, y el derecho saluda
      if (H.hi) { H.hi.rotation.z = b(H.hi).z + 0.25 + Math.sin(t * 2) * 0.05; H.hi.rotation.x = b(H.hi).x - cel * 2.6 - baila * (1.2 + Math.sin(s * 8) * 0.8); }
      if (H.hd) { H.hd.rotation.z = b(H.hd).z - 0.25; H.hd.rotation.x = b(H.hd).x - sal * 2.6 - cel * 2.6 - baila * (1.2 - Math.sin(s * 8) * 0.8); }
      if (H.cd) H.cd.rotation.z = b(H.cd).z - sal * Math.sin(s * 14) * 0.6;
    }
    this.r.render(this.scene, this.cam);
  }
}
