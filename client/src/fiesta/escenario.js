// escenario.js — Los minijuegos en 3D: un plató nocturno (suelo oscuro, focos, tiras de luz) y, encima,
// el decorado de cada minijuego con los personajes de la partida. Al final, el podio.
// Solo dibuja; lo que pasa lo cuenta el servidor (ver fiesta.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clone as clonar } from 'three/addons/utils/SkeletonUtils.js';
import { acabado } from '../personajes/acabado.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const COLORES_JUGADOR = ['#e0533f', '#3f8fd6', '#e3a33b', '#55a866'];
export const COLORES_FICHA = ['#d83a34', '#2f6fd8', '#e8902a', '#2a2630']; // rojo, azul, naranja y negro (Simón)
const FUENTE = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const cargador = new GLTFLoader();
const modelos = new Map();
const cargar = (id) => { if (!modelos.has(id)) modelos.set(id, cargador.loadAsync(`/models/${id}.glb?v=8`)); return modelos.get(id); };

const std = (color, rug = 0.55, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: metal, ...extra });
const malla = (geo, mat) => { const m = new THREE.Mesh(geo, typeof mat === 'string' ? std(mat) : mat); m.castShadow = true; m.receiveShadow = true; return m; };
const caja = (w, h, d, mat, r = 0.04) => malla(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat);
const bola = (r, mat) => malla(new THREE.SphereGeometry(r, 28, 18), mat);
const cilindro = (r1, r2, h, mat, n = 40) => malla(new THREE.CylinderGeometry(r1, r2, h, n), mat);
const luzMat = (color, i = 2.2) => new THREE.MeshStandardMaterial({ color: '#000', emissive: color, emissiveIntensity: i });
export { std, malla, caja, bola, cilindro, luzMat };
export { Muneco, Chispas, cargar as cargarModelo, clonar as clonarModelo, acabado as acabadoModelo };

const texSombra = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

/** Un personaje del minijuego: modelo + animaciones sencillas. */
class Muneco {
  constructor(obj, color) {
    this.raiz = new THREE.Group();
    this.cuerpo = new THREE.Group(); this.raiz.add(this.cuerpo);
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
    obj.updateMatrixWorld(true);
    const c = new THREE.Box3().setFromObject(obj);
    obj.position.y = -c.min.y; this.alto = c.max.y - c.min.y;
    this.cuerpo.add(obj);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = 0.01; this.raiz.add(s); this.sombra = s;
    // aro de color en el suelo: así se sabe quién es quién de un vistazo
    const aro = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.42, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    aro.rotation.x = -Math.PI / 2; aro.position.y = 0.015; this.raiz.add(aro); this.aro = aro;
    const h = (n) => obj.getObjectByName(n);
    this.h = { cabeza: h('cabeza'), hd: h('hombro_D'), hi: h('hombro_I'), md: h('muslo_D'), mi: h('muslo_I') };
    for (const v of Object.values(this.h)) if (v) v.userData.base = v.rotation.clone();
    this.color = color; this.fase = Math.random() * 6;
    this.salto = -9; this.estado = 'quieto'; this.desde = 0; this.inclinado = 0; this.tiznado = false;
  }
  saltar(t) { this.salto = t; }
  poner(estado, t) { if (this.estado !== estado) { this.estado = estado; this.desde = t; } }
  tiznar() {
    if (this.tiznado) return; this.tiznado = true;
    this.cuerpo.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color?.multiplyScalar(0.22); } });
  }
  update(t) {
    const H = this.h, b = (o) => o?.userData.base, s = t - this.salto, e = this.estado, k = t - this.desde;
    const sal = s < 0.45 ? Math.sin((s / 0.45) * Math.PI) : 0;
    let y = sal * 0.4, rx = 0, rz = 0, brazos = 0, piernas = Math.sin(t * 2.2 + this.fase) * 0.03, cab = Math.sin(t * 1.2 + this.fase) * 0.06;
    if (e === 'celebrar') { y += Math.abs(Math.sin(k * 5)) * 0.18; brazos = 2.6; cab = Math.sin(k * 6) * 0.15; }
    else if (e === 'contento') { brazos = 1.1 + Math.sin(k * 6) * 0.25; }
    else if (e === 'llorar') { rx = 0.3; cab = -0.35; brazos = 0.2; }
    else if (e === 'caer') { rx = -Math.min(1.45, k * 5); y = Math.max(0, Math.sin(Math.min(1, k * 4) * Math.PI) * 0.25); }
    else if (e === 'patinar') { rx = 0.3; brazos = 1.0 + Math.sin(t * 12 + this.fase) * 0.3; piernas = Math.sin(t * 12 + this.fase) * 0.45; }
    else if (e === 'tirar') { rz = this.inclinado * 0.35; rx = 0.15; brazos = 1.3; piernas = 0.2; }
    else if (e === 'mirar') { cab = Math.sin(t * 2.5 + this.fase) * 0.12; }
    else if (e === 'pulsar') { brazos = 1.3 + Math.max(0, Math.sin(k * 9)) * 0.4; rx = 0.12; }
    this.cuerpo.position.y = y;
    this.cuerpo.rotation.x = rx; this.cuerpo.rotation.z = rz;
    if (H.cabeza) H.cabeza.rotation.z = b(H.cabeza).z + cab;
    if (H.hd) { H.hd.rotation.x = b(H.hd).x - brazos - sal * 1.6; H.hd.rotation.z = b(H.hd).z - 0.2; }
    if (H.hi) { H.hi.rotation.x = b(H.hi).x - brazos - sal * 1.6; H.hi.rotation.z = b(H.hi).z + 0.2; }
    if (H.md) H.md.rotation.x = b(H.md).x + piernas;
    if (H.mi) H.mi.rotation.x = b(H.mi).x - piernas;
    this.sombra.scale.setScalar(1 - y * 0.6);
    this.sombra.position.y = -y + 0.01;
  }
  cabezaMundo() { const v = new THREE.Vector3(); (this.h.cabeza || this.raiz).getWorldPosition(v); return v.add(new THREE.Vector3(0, 0.32, 0)); }
}

// ---------- chispas: brasas doradas que suben (para el podio y las explosiones) ----------
class Chispas {
  constructor(scene, n = 140) {
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.vida = new Float32Array(n);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffc46b', size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.p.frustumCulled = false; this.n = n; scene.add(this.p);
    this.vida.fill(0); this.continuo = null;
  }
  explosion(c, n = 60, fuerza = 4) {
    for (let i = 0, k = 0; i < this.n && k < n; i++) {
      if (this.vida[i] > 0) continue; k++;
      const d = new THREE.Vector3().randomDirection().multiplyScalar(fuerza * (0.4 + Math.random() * 0.6));
      this.pos.set([c.x, c.y, c.z], i * 3); this.vel.set([d.x, d.y + 1, d.z], i * 3); this.vida[i] = 0.6 + Math.random() * 0.6;
    }
  }
  brasas(c, ancho) { this.continuo = { c, ancho }; }
  update(dt) {
    if (this.continuo) for (let i = 0; i < this.n; i++) if (this.vida[i] <= 0 && Math.random() < 0.04) {
      const { c, ancho } = this.continuo;
      this.pos.set([c.x + (Math.random() - 0.5) * ancho, c.y, c.z + (Math.random() - 0.5) * 2], i * 3);
      this.vel.set([(Math.random() - 0.5) * 0.2, 0.5 + Math.random() * 0.7, 0], i * 3); this.vida[i] = 2 + Math.random() * 2;
    }
    for (let i = 0; i < this.n; i++) {
      if (this.vida[i] <= 0) { this.pos[i * 3 + 1] = -99; continue; }
      this.vida[i] -= dt;
      this.vel[i * 3 + 1] -= (this.continuo ? 0 : 6) * dt;
      for (let k = 0; k < 3; k++) this.pos[i * 3 + k] += this.vel[i * 3 + k] * dt;
    }
    this.p.geometry.attributes.position.needsUpdate = true;
  }
}

export class Escenario {
  constructor(lienzo) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);
    this.reloj = new THREE.Clock();
    this.activo = false;
    this.r.setAnimationLoop(() => this.tic());
    addEventListener('resize', () => this.ajustar());
  }

  /** Reflejos suaves de estudio para los metales (acabados cromo y oro). */
  entorno() { return (this.env ??= new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture); }

  ajustar() {
    const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }

  /** El plató: suelo oscuro con un aro de luz, fondo con tiras de luz y focos. */
  plato(acento = '#e3a33b') {
    const s = this.scene;
    s.background = new THREE.Color('#0b090b');
    s.fog = new THREE.Fog('#0b090b', 16, 34);
    s.add(new THREE.HemisphereLight('#ffe6cc', '#0d0a08', 0.55));
    s.environment = this.entorno(); s.environmentIntensity = 0.3;
    const clave = new THREE.SpotLight('#ffd9b0', 220, 30, 0.62, 0.55, 1.6);
    clave.position.set(2, 11, 8); clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024); clave.shadow.bias = -0.0004;
    s.add(clave, clave.target);
    const recorte = new THREE.DirectionalLight('#9fb6ff', 0.9); recorte.position.set(-3, 7, -9); s.add(recorte);
    const suelo = malla(new THREE.CylinderGeometry(9, 9, 0.3, 72), std('#151217', 0.6, 0.1)); suelo.position.y = -0.15; s.add(suelo);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(9, 0.04, 8, 120), luzMat(acento, 2.5)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.01; s.add(aro);
    // tiras de luz verticales al fondo
    for (let i = -4; i <= 4; i++) {
      const a = (i / 4) * 1.0, x = Math.sin(a) * 14, z = -Math.cos(a) * 14;
      const tira = new THREE.Mesh(new THREE.BoxGeometry(0.06, 9, 0.06), luzMat(i % 2 === 0 ? acento : '#f2e6d6', i % 2 === 0 ? 1.4 : 0.35));
      tira.position.set(x, 4.5, z); s.add(tira);
    }
    this.chispas = new Chispas(s);
  }

  /** Monta el escenario de un minijuego con los jugadores (en el orden de la partida). */
  async montar(juego, jugadores, personajeModelo, equipos = null) {
    this.juego = juego; this.jug = jugadores; this.equipos = equipos; this.personajeModelo = personajeModelo;
    this.scene = new THREE.Scene();
    this.cosas = {}; this.temblor = 0; this.vuelos = []; this.orbita = false;
    for (const k of ['paneles', 'tartas', 'cubiletes', 'globos', 'torres', 'pulsadores', 'mirillas', 'hoyos', 'semaforo']) this[k] = null;
    this.plato(this.acentos?.[juego] || (juego === 'croqueta' || juego === 'globo' || juego === 'diana' ? '#e0533f' : juego === 'patos' || juego === 'simon' ? '#3f8fd6' : juego === 'semaforo' ? '#3aa84a' : juego === 'colores' ? '#7a4ad8' : '#e3a33b'));
    this.munecos = new Map();
    await Promise.all(jugadores.map(async (j, i) => {
      let obj;
      try { obj = acabado(clonar((await cargar(personajeModelo(j.personaje))).scene), { variante: j.acabado }); } catch { obj = bola(0.4, COLORES_JUGADOR[i]); }
      const m = new Muneco(obj, COLORES_JUGADOR[i]);
      m.raiz.scale.setScalar(1.25);
      this.munecos.set(j.id, m); this.scene.add(m.raiz);
    }));
    if (this['montar_' + juego]) this['montar_' + juego](); else this.extra?.[juego]?.montar(this);
    this.ajustar();
    this.activo = true;
  }

  /** Una copia del modelo 3D de un personaje del catálogo (para enseñarlo en un minijuego). */
  async personaje3d(clave) { return clonar((await cargar(this.personajeModelo(clave))).scene); }

  get lista() { return this.jug.map((j) => this.munecos.get(j.id)); }
  mirar(pos, obj) { this.cam.position.copy(pos); this.cam.lookAt(obj); this.camBase = { pos: pos.clone(), obj: obj.clone() }; this.camActual = null; }
  /** Tras la vista previa, la cámara vuelve sola a su sitio (ver tic). */
  reponer() {}
  /** Cada vez que pulsas: un pequeño destello a tus pies (se nota que cuenta). */
  pulsoMio(i, juego) {
    const m = this.lista[i]; if (!m || !this.chispas) return;
    this.cuentaPulsos = (this.cuentaPulsos || 0) + 1;
    if (['mantequilla', 'espagueti', 'semaforo', 'globo'].includes(juego) && this.cuentaPulsos % 2) return;
    this.chispas.explosion(m.raiz.position.clone().add(new THREE.Vector3(0, 0.25, 0)), 4, 1.6);
  }
  enFila(z = 2.4, sep = 2.2, y = 0) { this.lista.forEach((m, i) => { m.raiz.position.set((i - (this.lista.length - 1) / 2) * sep, y, z); m.raiz.rotation.y = Math.PI; m.poner('mirar', 0); }); }

  // ======================================================= ESCENARIOS
  montar_mantequilla() {
    const s = this.scene;
    const sarten = malla(new THREE.CylinderGeometry(7.2, 6.9, 0.45, 72), std('#2a2a2e', 0.35, 0.7)); sarten.scale.set(1, 1, 0.62); sarten.position.y = 0.05; s.add(sarten);
    const mango = caja(6, 0.35, 0.8, std('#161618', 0.4, 0.5), 0.15); mango.position.set(-9.8, 0.15, 0); s.add(mango);
    for (let i = 0; i < 4; i++) {
      const z = -1.8 + i * 1.2;
      const carril = caja(12.4, 0.02, 0.85, std('#3a3a40', 0.25, 0.6), 0.01); carril.position.set(0, 0.29, z); s.add(carril);
      const mant = caja(0.8, 0.2, 0.6, std('#f3d27a', 0.35), 0.06); mant.position.set(-6, 0.4, z); s.add(mant);
      this.cosas['mant' + i] = mant;
    }
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e8e2d6' : '#111'; g.fillRect(x * 16, y * 16, 16, 16); }
    const meta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    meta.rotation.x = -Math.PI / 2; meta.position.set(6.4, 0.31, 0); s.add(meta);
    for (const z of [-2.6, 2.6]) { const p = caja(0.18, 3, 0.18, std('#1a1a1e', 0.4, 0.6)); p.position.set(6.4, 1.8, z); s.add(p); }
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.4), luzMat('#e3a33b', 2.5)); barra.position.set(6.4, 3.3, 0); s.add(barra);
    this.lista.forEach((m, i) => { m.raiz.position.set(-6, 0.5, -1.8 + i * 1.2); m.raiz.rotation.y = Math.PI / 2; m.poner('patinar', 0); });
    this.mirar(new THREE.Vector3(0, 8.4, 10), new THREE.Vector3(0, 0, 0.4));
  }
  pos_mantequilla(i, avance) {
    const m = this.lista[i]; if (!m) return;
    const x = -6 + 12 * Math.min(1, avance);
    m.raiz.position.x += (x - m.raiz.position.x) * 0.2;
    this.cosas['mant' + i].position.x = m.raiz.position.x;
  }

  montar_huevo() {
    const s = this.scene;
    const peana = cilindro(1.5, 1.7, 0.6, std('#1d1a20', 0.3, 0.5)); peana.position.y = 0.3; s.add(peana);
    const filo = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.03, 8, 80), luzMat('#e3a33b', 2)); filo.rotation.x = Math.PI / 2; filo.position.y = 0.61; s.add(filo);
    const huevo = bola(1, std('#efe6d6', 0.4)); huevo.scale.set(1, 1.3, 1); huevo.position.y = 1.9; s.add(huevo);
    this.cosas.huevo = huevo;
    const mitad = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const arriba = malla(mitad, std('#efe6d6', 0.4)); arriba.scale.set(1, 1.3, 1); arriba.position.y = 1.9; arriba.visible = false;
    const abajo = malla(mitad, std('#efe6d6', 0.4)); abajo.scale.set(1, -1.3, 1); abajo.position.y = 1.9; abajo.visible = false;
    const yema = cilindro(0.85, 0.85, 0.1, std('#f0a92a', 0.2)); yema.position.y = 0.68; yema.visible = false;
    const clara = cilindro(1.45, 1.45, 0.05, std('#f4f0e8', 0.15)); clara.position.y = 0.64; clara.visible = false;
    s.add(arriba, abajo, yema, clara); Object.assign(this.cosas, { arriba, abajo, yema, clara });
    this.lista.forEach((m, i) => { const a = -0.9 + i * 0.6; m.raiz.position.set(Math.sin(a) * 4, 0, Math.cos(a) * 4 - 0.5); m.raiz.rotation.y = a + Math.PI; m.poner('mirar', 0); });
    this.mirar(new THREE.Vector3(0, 4.8, 10), new THREE.Vector3(0, 1.5, 0));
  }

  montar_tostada() {
    const s = this.scene;
    const barra = caja(12.5, 1, 3.2, std('#3a2a20', 0.45), 0.08); barra.position.set(0, 0.5, 0.3); s.add(barra);
    const encimera = caja(12.6, 0.08, 3.3, std('#c9c2b8', 0.2, 0.1), 0.03); encimera.position.set(0, 1.04, 0.3); s.add(encimera);
    this.lista.forEach((m, i) => {
      const x = -4.5 + i * 3;
      const tost = caja(1.6, 1.1, 1.1, std('#b8bcc4', 0.25, 0.85), 0.22); tost.position.set(x, 1.63, 0.3); s.add(tost);
      const ranura = caja(1.1, 0.06, 0.25, std('#111', 0.5), 0.02); ranura.position.set(x, 2.19, 0.3); s.add(ranura);
      const piloto = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), luzMat(m.color, 3)); piloto.position.set(x + 0.6, 1.4, 0.86); s.add(piloto);
      const pan = caja(1, 0.9, 0.18, std('#e7cf9a', 0.8), 0.08); pan.position.set(x, 1.9, 0.3); s.add(pan);
      const plato = cilindro(0.55, 0.45, 0.06, std('#e9e4dc', 0.3)); plato.position.set(x, 1.1, 1.45); s.add(plato);
      this.cosas['pan' + i] = pan;
      const taburete = cilindro(0.45, 0.5, 1.4, std('#222026', 0.4, 0.6)); taburete.position.set(x, 0.7, -2); s.add(taburete);
      m.raiz.position.set(x, 1.4, -2); m.poner('mirar', 0);
    });
    this.mirar(new THREE.Vector3(0, 6.2, 9.6), new THREE.Vector3(0, 2, -0.4));
  }

  montar_croqueta() {
    const s = this.scene;
    const mesa = cilindro(2, 2.1, 0.25, std('#3a2416', 0.5)); mesa.position.y = 1.1; s.add(mesa);
    const pata = cilindro(0.25, 0.4, 1, std('#1a120c', 0.5)); pata.position.y = 0.5; s.add(pata);
    const croq = malla(new THREE.CapsuleGeometry(0.26, 0.5, 8, 18), std('#c8823e', 0.6, 0, { emissive: new THREE.Color('#ff3a00'), emissiveIntensity: 0 }));
    croq.rotation.z = Math.PI / 2; s.add(croq); this.cosas.croqueta = croq;
    const bum = bola(1, new THREE.MeshBasicMaterial({ color: '#ffb35a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); bum.visible = false; bum.castShadow = false; s.add(bum); this.cosas.bum = bum;
    const n = this.lista.length;
    this.lista.forEach((m, i) => { const a = (i / n) * Math.PI * 2 + Math.PI / 4; m.raiz.position.set(Math.sin(a) * 3.2, 0, Math.cos(a) * 3.2); m.raiz.rotation.y = a + Math.PI; m.poner('mirar', 0); });
    const brasa = new THREE.PointLight('#ff7a30', 12, 6); s.add(brasa); this.cosas.brasa = brasa;
    this.mirar(new THREE.Vector3(0, 8, 8.5), new THREE.Vector3(0, 1, 0));
  }
  manos(id) { const m = this.munecos.get(id); return m ? m.raiz.position.clone().setY(2.1).lerp(new THREE.Vector3(0, 2.1, 0), 0.3) : new THREE.Vector3(); }

  montar_patos() {
    const s = this.scene;
    const agua = cilindro(7, 7, 0.08, std('#0f3a4a', 0.08, 0.3, { transparent: true, opacity: 0.92 }), 64); agua.scale.set(1.3, 1, 0.5); agua.position.set(0, 0.05, -2.5); s.add(agua);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(7, 0.12, 8, 80), std('#2a2a30', 0.4, 0.5)); borde.scale.set(1.3, 0.5, 1); borde.rotation.x = Math.PI / 2; borde.position.set(0, 0.08, -2.5); s.add(borde);
    this.lista.forEach((m, i) => { m.raiz.position.set(-3 + i * 2, 0, 2.6); m.raiz.rotation.y = Math.PI; m.poner('mirar', 0); });
    const pato = new THREE.Group();
    const am = std('#f2c230', 0.3);
    const cuerpo = bola(0.45, am); cuerpo.scale.set(1.3, 0.8, 1); pato.add(cuerpo);
    const cabeza = bola(0.28, am); cabeza.position.set(0.45, 0.45, 0); pato.add(cabeza);
    const pico = malla(new THREE.ConeGeometry(0.1, 0.3, 12), std('#e07a2a', 0.4)); pico.rotation.z = -Math.PI / 2; pico.position.set(0.8, 0.42, 0); pato.add(pico);
    const ojo = bola(0.045, std('#111', 0.1)); ojo.position.set(0.62, 0.55, 0.15); pato.add(ojo); const ojo2 = ojo.clone(); ojo2.position.z = -0.15; pato.add(ojo2);
    const calcetin = new THREE.Group(); const c1 = cilindro(0.22, 0.22, 0.9, std('#d9d4cc', 0.9)); c1.position.y = 0.45; calcetin.add(c1); const c2 = caja(0.5, 0.3, 0.44, std('#d9d4cc', 0.9), 0.12); c2.position.set(0.18, 0.05, 0); calcetin.add(c2); const raya = cilindro(0.23, 0.23, 0.12, std('#b8322a', 0.8)); raya.position.y = 0.8; calcetin.add(raya);
    const lata = new THREE.Group(); const l1 = cilindro(0.25, 0.25, 0.6, std('#9aa0a8', 0.2, 0.9)); l1.rotation.z = Math.PI / 2; lata.add(l1);
    const botella = new THREE.Group(); const b1 = cilindro(0.18, 0.2, 0.7, std('#2f6b3a', 0.05, 0, { transparent: true, opacity: 0.85 })); b1.rotation.z = Math.PI / 2; botella.add(b1);
    const cisne = new THREE.Group(); const sb = bola(0.42, std('#f2eee8', 0.5)); sb.scale.set(1.4, 0.75, 0.9); cisne.add(sb); const cu = cilindro(0.07, 0.09, 0.7, std('#f2eee8', 0.5)); cu.position.set(0.45, 0.45, 0); cu.rotation.z = -0.3; cisne.add(cu);
    this.plantillas = [pato, calcetin, lata, botella, cisne];
    this.nadadores = [];
    this.mirar(new THREE.Vector3(0, 6.3, 9.5), new THREE.Vector3(0, 0, -2));
  }
  ponerCosasLago(cosas) {
    this.nadadores.forEach((n) => this.scene.remove(n.obj));
    this.nadadores = (cosas || []).map((c) => { const obj = this.plantillas[c.cosa].clone(); obj.visible = false; obj.scale.setScalar(1.3); if (c.dir < 0) obj.rotation.y = Math.PI; this.scene.add(obj); return { c, obj }; });
  }

  montar_espagueti() {
    const s = this.scene;
    const salsa = cilindro(2.4, 2.4, 0.2, std('#8e1d12', 0.15), 48); salsa.position.y = 0.05; s.add(salsa);
    const borde = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.15, 10, 48), std('#d8d2c8', 0.3)); borde.rotation.x = Math.PI / 2; borde.position.y = 0.15; s.add(borde);
    for (const x of [-5.2, 5.2]) { const tarima = caja(4.5, 0.4, 3, std('#2a2024', 0.5), 0.06); tarima.position.set(x, 0.2, 0); s.add(tarima); }
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-6.5, 1.5, 0), new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(6.5, 1.5, 0)]);
    const fideo = malla(new THREE.TubeGeometry(curva, 40, 0.08, 8), std('#e6c46a', 0.5)); s.add(fideo); this.cosas.fideo = fideo;
    const marca = bola(0.22, luzMat('#e0533f', 2)); marca.position.set(0, 1.25, 0); s.add(marca); this.cosas.albondiga = marca;
    const [eq0, eq1] = this.equipos || [this.jug.slice(0, 2).map((j) => j.id), this.jug.slice(2).map((j) => j.id)];
    eq0.forEach((id, k) => { const m = this.munecos.get(id); if (m) { m.raiz.position.set(-3.6 - k * 1.5, 0.4, 0); m.raiz.rotation.y = -Math.PI / 2; m.poner('tirar', 0); m.inclinado = -1; } });
    eq1.forEach((id, k) => { const m = this.munecos.get(id); if (m) { m.raiz.position.set(3.6 + k * 1.5, 0.4, 0); m.raiz.rotation.y = Math.PI / 2; m.poner('tirar', 0); m.inclinado = 1; } });
    this.equiposVis = [eq0, eq1];
    this.mirar(new THREE.Vector3(0, 5.5, 10), new THREE.Vector3(0, 1, 0));
  }
  pos_espagueti(pos) {
    const d = pos * 2.4;
    this.cosas.fideo.position.x += (d - this.cosas.fideo.position.x) * 0.2;
    this.cosas.albondiga.position.x = this.cosas.fideo.position.x;
    this.equiposVis.forEach((eq, e) => eq.forEach((id, k) => { const m = this.munecos.get(id); if (m && m.estado === 'tirar') m.raiz.position.x = (e ? 3.6 + k * 1.5 : -3.6 - k * 1.5) + this.cosas.fideo.position.x; }));
  }

  montar_tarta() {
    const s = this.scene;
    const mesa = caja(13, 0.25, 2.4, std('#2a1e18', 0.5), 0.05); mesa.position.set(0, 1.1, 0.6); s.add(mesa);
    const mantel = caja(13.2, 0.04, 2.5, std('#5c1820', 0.9), 0.02); mantel.position.set(0, 1.25, 0.6); s.add(mantel);
    this.tartas = [];
    const colores = ['#f2e6d6', '#4a2a1c', '#e8c27a', '#c64a5a', '#efe2c8'];
    for (let k = 0; k < 5; k++) {
      const g = new THREE.Group(); g.position.set(-4.8 + k * 2.4, 1.27, 0.6);
      g.add(cilindro(0.85, 0.75, 0.05, std('#d8d2c8', 0.2, 0.2)));
      const base = cilindro(0.62, 0.62, 0.55, std(colores[k], 0.7)); base.position.y = 0.3; g.add(base);
      const tapa = new THREE.Group(); tapa.position.y = 0.6;
      tapa.add(cilindro(0.64, 0.64, 0.14, std('#f6f1e8', 0.6)));
      const guinda = bola(0.1, std('#8a0e1e', 0.15)); guinda.position.y = 0.16; tapa.add(guinda);
      g.add(tapa);
      const numero = this.cartel(String(k + 1)); numero.position.set(0, 0.3, 0.66); numero.scale.setScalar(0.42); g.add(numero);
      g.traverse((o) => { o.userData.tarta = k; });
      s.add(g); this.tartas.push({ g, tapa });
    }
    const grada = caja(12, 1, 1.6, std('#1d1a20', 0.5), 0.05); grada.position.set(0, 0.5, -1.7); s.add(grada);
    this.lista.forEach((m, i) => { m.raiz.position.set(-3.6 + i * 2.4, 1, -1.7); m.poner('mirar', 0); });
    this.mirar(new THREE.Vector3(0, 6.4, 9), new THREE.Vector3(0, 1.7, -0.4));
  }
  marcarTarta(k, color) {
    const t = this.tartas?.[k]; if (!t || t.bandera) return;
    const asta = cilindro(0.015, 0.015, 0.8, std('#222'), 6); asta.position.set(0.45, 0.95, 0);
    const tela = caja(0.35, 0.22, 0.02, std(color, 0.6), 0.01); tela.position.set(0.63, 1.25, 0);
    t.g.add(asta, tela); t.bandera = true;
  }
  tartaBajo(ndc) { return this.elegidoBajo(ndc, this.tartas?.map((t) => t.g), 'tarta'); }

  // ---------- Los trileros: 3 cubiletes y una ficha ----------
  montar_trileros() {
    const s = this.scene;
    const mesa = caja(7, 0.2, 3, std('#1f3a2c', 0.95), 0.05); mesa.position.set(0, 1.1, 0.4); s.add(mesa); // tapete verde
    const patas = caja(6.6, 1, 2.6, std('#231a14', 0.5), 0.05); patas.position.set(0, 0.5, 0.4); s.add(patas);
    const ficha = new THREE.Group();
    ficha.add(caja(0.42, 0.58, 0.12, std('#f1e9d8', 0.35), 0.05));
    const num = this.cartel('13', '#c2302a', null); num.scale.setScalar(0.5); num.position.z = 0.07; ficha.add(num);
    ficha.rotation.x = -Math.PI / 2 + 0.2; ficha.position.y = 1.27; s.add(ficha); this.cosas.ficha = ficha;
    this.cubiletes = [0, 1, 2].map((i) => {
      const g = new THREE.Group();
      const v = cilindro(0.45, 0.62, 1.1, std('#7a1f1f', 0.35, 0.1), 32); v.position.y = 0.55; g.add(v);
      const fondo = cilindro(0.46, 0.46, 0.06, std('#c9a24a', 0.3, 0.8)); fondo.position.y = 1.1; g.add(fondo);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 8, 32), std('#c9a24a', 0.3, 0.8)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.05; g.add(aro);
      g.position.set((i - 1) * 2, 1.2, 0.4);
      g.traverse((o) => { o.userData.cubilete = i; });
      s.add(g); return g;
    });
    const grada = caja(9, 1, 1.4, std('#1d1a20', 0.5), 0.05); grada.position.set(0, 0.5, -1.9); s.add(grada);
    this.enFila(-1.9, 2.2, 1);
    this.lista.forEach((m) => { m.raiz.rotation.y = 0; });
    this.mirar(new THREE.Vector3(0, 6.4, 8.4), new THREE.Vector3(0, 1.6, -0.3));
  }
  /** Pone los cubiletes según el momento de la mezcla. `ver` levanta el cubilete con la ficha. */
  posTrileros(cambios, inicio, ms, msEnsenar, revelar = null) {
    if (!this.cubiletes) return;
    const ranura = [0, 1, 2]; // ranura[i] = cubilete que hay en la posición i
    let t = ms - msEnsenar, mov = null;
    for (const [a, b, dur] of cambios || []) {
      if (t <= 0) break;
      if (t < dur) { mov = { a, b, u: t / dur }; break; }
      [ranura[a], ranura[b]] = [ranura[b], ranura[a]]; t -= dur;
    }
    const X = (i) => (i - 1) * 2;
    ranura.forEach((cub, i) => { const g = this.cubiletes[cub]; g.position.set(X(i), 1.2, 0.4); g.userData.pos = i; });
    if (mov) {
      const ca = this.cubiletes[ranura[mov.a]], cb = this.cubiletes[ranura[mov.b]], u = mov.u * mov.u * (3 - 2 * mov.u);
      ca.position.x = X(mov.a) + (X(mov.b) - X(mov.a)) * u; ca.position.z = 0.4 + Math.sin(u * Math.PI) * 0.8;
      cb.position.x = X(mov.b) + (X(mov.a) - X(mov.b)) * u; cb.position.z = 0.4 - Math.sin(u * Math.PI) * 0.8;
    }
    // la ficha va bajo su cubilete
    const conFicha = this.cubiletes[ranura.indexOf(inicio) >= 0 ? inicio : 0];
    const fichaSlot = revelar != null ? revelar : null;
    this.cosas.ficha.position.x = fichaSlot != null ? X(fichaSlot) : conFicha.position.x;
    this.cosas.ficha.position.z = fichaSlot != null ? 0.4 : conFicha.position.z;
    this.cosas.ficha.visible = ms < msEnsenar || revelar != null;
    const levantar = (g, k) => { g.position.y = 1.2 + k * 1.1; g.rotation.z = -k * 0.3; };
    if (ms < msEnsenar) levantar(conFicha, Math.sin(Math.min(1, ms / (msEnsenar * 0.5)) * Math.PI / 2) * (ms < msEnsenar * 0.75 ? 1 : 1 - (ms - msEnsenar * 0.75) / (msEnsenar * 0.25)));
    if (revelar != null) this.cubiletes.forEach((g) => levantar(g, 1));
  }
  cubileteBajo(ndc) { const k = this.elegidoBajo(ndc, this.cubiletes, 'cubilete'); return k < 0 ? -1 : this.cubiletes[k].userData.pos; }
  marcarCubilete(slot, color) {
    const g = this.cubiletes?.find((c) => c.userData.pos === slot); if (!g) return;
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 40), luzMat(color, 3)); m.rotation.x = Math.PI / 2;
    m.position.set(g.position.x, 1.22, g.position.z + (this.marcas?.[slot] || 0) * 0.0); this.scene.add(m);
    this.marcas ??= {}; this.marcas[slot] = (this.marcas[slot] || 0) + 1; m.scale.setScalar(1 + (this.marcas[slot] - 1) * 0.15);
  }

  // ---------- Globo explosivo: un globo encima de cada uno ----------
  montar_globo() {
    this.enFila(0.5, 2.6);
    this.globos = this.lista.map((m, i) => {
      const x = m.raiz.position.x;
      const g = bola(0.5, std(m.color, 0.18, 0, { transparent: true, opacity: 0.95 }));
      g.position.set(x, 3.4, 0.5); g.scale.setScalar(0.4);
      const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 4), std('#ddd')); cuerda.position.set(x, 2.6, 0.5);
      const inflador = cilindro(0.12, 0.16, 0.9, std('#2a2a30', 0.3, 0.8)); inflador.position.set(x + 0.7, 0.45, 1.1);
      this.scene.add(g, cuerda, inflador);
      return { g, cuerda, tam: 0.4, reventado: false };
    });
    this.mirar(new THREE.Vector3(0, 4.8, 11), new THREE.Vector3(0, 2.4, 0));
  }
  tamGlobo(i, pulsos, t) {
    const b = this.globos?.[i]; if (!b || b.reventado) return;
    const obj = 0.4 + pulsos * 0.05;
    b.tam += (obj - b.tam) * 0.25;
    const w = Math.sin(t * 9 + i) * 0.015 * pulsos * 0.1;
    b.g.scale.set(b.tam * (1 + w), b.tam * 1.12 * (1 - w), b.tam * (1 + w));
    b.g.position.y = 2.95 + b.tam * 0.55;
    b.cuerda.position.y = 2.6;
  }
  reventarGlobo(i) {
    const b = this.globos?.[i]; if (!b || b.reventado) return;
    b.reventado = true; b.g.visible = false;
    this.chispas.explosion(b.g.position, 50, 5); this.sacudir(0.25);
  }

  // ---------- Cuenta hasta 10: un marcador grande y un pulsador por jugador ----------
  montar_cronometro() {
    const s = this.scene;
    this.lienzoCrono = document.createElement('canvas'); this.lienzoCrono.width = 512; this.lienzoCrono.height = 192;
    this.texCrono = new THREE.CanvasTexture(this.lienzoCrono); this.texCrono.colorSpace = THREE.SRGBColorSpace;
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.25), new THREE.MeshBasicMaterial({ map: this.texCrono, toneMapped: false }));
    pantalla.position.set(0, 4.3, -2.5); s.add(pantalla);
    const marco = caja(6.3, 2.5, 0.2, std('#141216', 0.4, 0.6), 0.06); marco.position.set(0, 4.3, -2.62); s.add(marco);
    this.enFila(1.2, 2.6);
    this.pulsadores = this.lista.map((m) => {
      const peana = cilindro(0.35, 0.4, 1, std('#1d1a20', 0.4, 0.5)); peana.position.set(m.raiz.position.x + 0.75, 0.5, 2.0);
      const boton = cilindro(0.28, 0.28, 0.12, std('#5a1410', 0.3, 0, { emissive: new THREE.Color(m.color), emissiveIntensity: 0.2 })); boton.position.set(m.raiz.position.x + 0.75, 1.06, 2.0);
      s.add(peana, boton); return boton;
    });
    this.pintarCrono('0.00');
    this.mirar(new THREE.Vector3(0, 4.4, 11.5), new THREE.Vector3(0, 2.6, 0));
  }
  pintarCrono(texto) {
    if (!this.lienzoCrono || this.ultCrono === texto) return;
    this.ultCrono = texto;
    const g = this.lienzoCrono.getContext('2d');
    g.fillStyle = '#0a0809'; g.fillRect(0, 0, 512, 192);
    g.font = `800 150px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#e3a33b'; g.shadowColor = '#e3a33b'; g.shadowBlur = 24; g.fillText(texto, 256, 104); g.shadowBlur = 0;
    this.texCrono.needsUpdate = true;
  }
  pulsado(i) { const b = this.pulsadores?.[i]; if (b) { b.position.y = 1.0; b.material.emissiveIntensity = 2.5; } }

  // ---------- Simón dice: cuatro paneles de luz ----------
  montar_simon() {
    const s = this.scene;
    this.paneles = COLORES_FICHA.map((c, k) => {
      const g = new THREE.Group(); g.position.set((k - 1.5) * 2.1, 2.6, -1.5);
      const marco = caja(1.9, 1.9, 0.2, std('#141216', 0.4, 0.6), 0.08); g.add(marco);
      const luz = caja(1.6, 1.6, 0.1, std(c, 0.3, 0, { emissive: new THREE.Color(k === 3 ? '#9a8cff' : c), emissiveIntensity: 0.05 }), 0.06); luz.position.z = 0.12; g.add(luz);
      const n = this.cartel(String(k + 1), '#f2e6d6', null); n.scale.setScalar(0.45); n.position.set(0, -1.25, 0.1); g.add(n);
      g.traverse((o) => { o.userData.panel = k; });
      s.add(g); return { g, luz };
    });
    this.enFila(1.8, 2.4);
    this.mirar(new THREE.Vector3(0, 4, 11), new THREE.Vector3(0, 2.2, 0));
  }
  encenderPanel(k, f) { const p = this.paneles?.[k]; if (p) { p.luz.material.emissiveIntensity = 0.05 + f * 3; p.luz.scale.setScalar(1 + f * 0.05); } }
  panelBajo(ndc) { return this.elegidoBajo(ndc, this.paneles?.map((p) => p.g), 'panel'); }

  // ---------- Torre de fichas: cada uno su torre ----------
  montar_torre() {
    const s = this.scene;
    this.torres = this.lista.map((m, i) => {
      const x = (i - 1.5) * 3;
      const peana = caja(1.6, 0.4, 1.2, std('#1d1a20', 0.4, 0.5), 0.05); peana.position.set(x, 0.2, -0.5); s.add(peana);
      const base = caja(1.3, 0.22, 0.6, std('#f1e9d8', 0.35), 0.04); base.position.set(x, 0.51, -0.5); s.add(base);
      const movil = caja(1.3, 0.22, 0.6, std('#f1e9d8', 0.35, 0, { emissive: new THREE.Color(m.color), emissiveIntensity: 0.25 }), 0.04); s.add(movil);
      m.raiz.position.set(x, 0, 1.6); m.raiz.rotation.y = Math.PI; m.poner('mirar', 0);
      return { x, pisos: [{ centro: 0, ancho: 1, malla: base }], movil, caidas: [], fin: false };
    });
    this.mirar(new THREE.Vector3(0, 5.2, 11), new THREE.Vector3(0, 1.8, 0));
  }
  posTorre(i, xRel) {
    const t = this.torres?.[i]; if (!t || t.fin) { if (t) t.movil.visible = false; return; }
    const arriba = t.pisos[t.pisos.length - 1];
    t.movil.scale.x = arriba.ancho; t.movil.position.set(t.x + xRel * 1.3, 0.51 + t.pisos.length * 0.24 + 0.15, -0.5);
  }
  apilar(i, centro, ancho) {
    const t = this.torres?.[i]; if (!t) return;
    const m = caja(1.3, 0.22, 0.6, std('#f1e9d8', 0.35), 0.04); m.scale.x = ancho; m.position.set(t.x + centro * 1.3, 0.51 + t.pisos.length * 0.24, -0.5);
    this.scene.add(m); t.pisos.push({ centro, ancho, malla: m });
  }
  caerTorre(i, x) {
    const t = this.torres?.[i]; if (!t) return;
    t.fin = true; t.movil.visible = false;
    const m = caja(1.3, 0.22, 0.6, std('#f1e9d8', 0.35), 0.04); m.scale.x = t.pisos[t.pisos.length - 1].ancho;
    m.position.set(t.x + x * 1.3, 0.51 + t.pisos.length * 0.24 + 0.15, -0.5); this.scene.add(m);
    t.caidas.push({ m, v: new THREE.Vector3(Math.sign(x || 1) * 1.5, 1, 0), g: (Math.random() - 0.5) * 8 });
  }

  // ---------- Diana: un tablero grande y una mirilla por jugador ----------
  montar_diana() {
    const s = this.scene, R = 2, C = new THREE.Vector3(0, 2.8, -2.4);
    this.diana = { R, C };
    const aros = [[1, '#1a1416'], [0.8, '#b8242c'], [0.55, '#efe4cc'], [0.3, '#2f7a3a'], [0.1, '#d83a34']];
    aros.forEach(([r, col], k) => { const d = malla(new THREE.CylinderGeometry(R * r, R * r, 0.12, 64), std(col, 0.7)); d.rotation.x = Math.PI / 2; d.position.copy(C).add(new THREE.Vector3(0, 0, k * 0.012)); s.add(d); });
    for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; const l = new THREE.Mesh(new THREE.BoxGeometry(0.012, R, 0.01), std('#c9a24a', 0.3, 0.8)); l.position.copy(C).add(new THREE.Vector3(Math.sin(a) * R / 2, Math.cos(a) * R / 2, 0.08)); l.rotation.z = -a; s.add(l); }
    const marco = new THREE.Mesh(new THREE.TorusGeometry(R + 0.06, 0.09, 12, 80), std('#2a1e16', 0.5, 0.2)); marco.position.copy(C).add(new THREE.Vector3(0, 0, 0.02)); s.add(marco);
    const poste = caja(0.3, 2.8, 0.3, std('#1a1416', 0.5, 0.4)); poste.position.set(0, 1.4, -2.65); s.add(poste);
    const raya = new THREE.Mesh(new THREE.BoxGeometry(9, 0.02, 0.08), luzMat('#e3a33b', 2)); raya.position.set(0, 0.02, 1.4); s.add(raya);
    this.enFila(2.3, 2.2);
    this.mirillas = this.lista.map((m) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: m.color, toneMapped: false, transparent: true, opacity: 0.95, depthTest: false });
      g.add(new THREE.Mesh(new THREE.RingGeometry(0.13, 0.17, 32), mat));
      for (const r of [0, Math.PI / 2]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.025), mat); l.rotation.z = r; g.add(l); }
      g.renderOrder = 10; g.children.forEach((c) => { c.renderOrder = 10; });
      g.visible = false; s.add(g); return g;
    });
    this.mirar(new THREE.Vector3(0, 3.6, 10), new THREE.Vector3(0, 2.3, -1.2));
  }
  mirilla(i, xy, mia = false) {
    const g = this.mirillas?.[i]; if (!g) return;
    if (!xy) { g.visible = false; return; }
    const { R, C } = this.diana;
    g.visible = true; g.position.set(C.x + xy[0] * R, C.y + xy[1] * R, C.z + 0.1 + i * 0.002);
    g.scale.setScalar(mia ? 1.35 : 0.9);
  }
  clavarDardo(i, x, y, color) {
    const { R, C } = this.diana || {}; if (!R) return;
    const m = this.lista[i];
    const dardo = new THREE.Group();
    const cuerpo = cilindro(0.025, 0.025, 0.45, std('#c9ccd2', 0.3, 0.8), 8); cuerpo.rotation.x = Math.PI / 2; cuerpo.position.z = 0.22; dardo.add(cuerpo);
    const punta = malla(new THREE.ConeGeometry(0.03, 0.12, 8), std('#888', 0.3, 0.9)); punta.rotation.x = -Math.PI / 2; punta.position.z = -0.03; dardo.add(punta);
    const pluma = caja(0.16, 0.16, 0.02, std(color, 0.5), 0.01); pluma.position.z = 0.44; pluma.rotation.z = Math.PI / 4; dardo.add(pluma);
    const a = new THREE.Vector3(C.x + x * R, C.y + y * R, C.z + 0.1);
    const de = m ? m.raiz.position.clone().add(new THREE.Vector3(0, 1.4, 0)) : a.clone().add(new THREE.Vector3(0, 0, 4));
    dardo.position.copy(de); this.scene.add(dardo);
    this.vuelos.push({ obj: dardo, de, a, t: 0, dur: 0.28, fin: () => { this.chispas.explosion(a, 12, 1.5); if (Math.hypot(x, y) < 0.1) this.sacudir(0.12); } });
  }

  // ---------- Caza topos: cinco agujeros y un mazo ----------
  montar_topos() {
    const s = this.scene;
    const mesa = caja(11, 0.8, 2.6, std('#2e4a26', 0.9), 0.1); mesa.position.set(0, 0.4, 0.6); s.add(mesa);
    const canto = caja(11.1, 0.5, 0.1, std('#3a2416', 0.6), 0.03); canto.position.set(0, 0.55, 1.92); s.add(canto);
    this.hoyos = [];
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 2;
      const g = new THREE.Group(); g.position.set(x, 0.8, 0.5);
      const agujero = cilindro(0.55, 0.55, 0.05, std('#0a0706', 0.95)); agujero.position.y = 0.01; g.add(agujero);
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.07, 10, 40), std('#4a3220', 0.8)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.03; g.add(aro);
      // topo (marrón, hocico rosa) y gato (negro, orejas) escondidos dentro
      const topo = new THREE.Group();
      const ct = malla(new THREE.CapsuleGeometry(0.36, 0.5, 8, 18), std('#7a5234', 0.8)); ct.position.y = 0.4; topo.add(ct);
      const hocico = bola(0.11, std('#e89aa0', 0.5)); hocico.position.set(0, 0.62, 0.34); topo.add(hocico);
      for (const sx of [-1, 1]) { const o = bola(0.06, std('#111', 0.1)); o.position.set(sx * 0.13, 0.8, 0.3); topo.add(o); }
      const gato = new THREE.Group();
      const cg = malla(new THREE.CapsuleGeometry(0.36, 0.5, 8, 18), std('#1c1a20', 0.6)); cg.position.y = 0.4; gato.add(cg);
      for (const sx of [-1, 1]) { const o = malla(new THREE.ConeGeometry(0.12, 0.25, 12), std('#1c1a20', 0.6)); o.position.set(sx * 0.2, 0.98, 0); gato.add(o); const ojo = bola(0.065, new THREE.MeshStandardMaterial({ color: '#000', emissive: '#e8c23a', emissiveIntensity: 2 })); ojo.position.set(sx * 0.13, 0.75, 0.31); gato.add(ojo); }
      for (const c of [topo, gato]) { c.position.y = -1.2; c.visible = false; g.add(c); }
      const num = this.cartel(String(k + 1)); num.rotation.x = -Math.PI / 2; num.position.set(0, 0.02, 0.98); num.scale.setScalar(0.62); g.add(num);
      g.traverse((o) => { o.userData.hoyo = k; });
      s.add(g); this.hoyos.push({ g, topo, gato, y: -1.2, quien: null, golpe: 0 });
    }
    // el mazo
    const mazo = new THREE.Group();
    const mango = cilindro(0.05, 0.05, 1.1, std('#6a4426', 0.6), 10); mango.position.y = 0.55; mazo.add(mango);
    const cabeza = cilindro(0.2, 0.2, 0.55, std('#c8242e', 0.5), 20); cabeza.rotation.z = Math.PI / 2; cabeza.position.y = 1.15; mazo.add(cabeza);
    mazo.visible = false; s.add(mazo); this.cosas.mazo = mazo;
    const grada = caja(11, 0.8, 1.4, std('#1d1a20', 0.5), 0.05); grada.position.set(0, 0.4, -1.6); s.add(grada);
    this.lista.forEach((m, i) => { m.raiz.position.set((i - 1.5) * 2.4, 0.8, -1.6); m.raiz.rotation.y = 0; m.poner('mirar', 0); });
    this.topoDado = {};
    this.mirar(new THREE.Vector3(0, 5.6, 9.4), new THREE.Vector3(0, 0.9, 0));
  }
  /** Qué asoma por cada agujero a los `ms` del inicio (los mismos topos para todos). */
  posTopos(topos, ms) {
    if (!this.hoyos) return;
    const vivos = new Array(5).fill(null);
    if (ms >= 0) (topos || []).forEach((x, i) => { if (ms >= x.t && ms <= x.t + x.dur + 160 && (!vivos[x.hoyo] || x.t > vivos[x.hoyo].x.t)) vivos[x.hoyo] = { x, i }; });
    this.hoyos.forEach((h, k) => {
      const v = vivos[k];
      let alto = -1.2;
      if (v) {
        const dt = ms - v.x.t, fin = v.x.t + v.x.dur - ms;
        alto = -1.2 + 1.2 * Math.min(1, dt / 120) * Math.min(1, Math.max(0, fin + 160) / 160);
        if (this.topoDado[v.i]) alto = Math.max(-1.2, Math.min(alto, h.y - 0.12)); // se lo has dado tú: se esconde
        h.topo.visible = !v.x.gato; h.gato.visible = v.x.gato;
      }
      h.y += (alto - h.y) * 0.5;
      for (const c of [h.topo, h.gato]) { c.position.y = h.y; c.scale.set(1 + h.golpe * 0.4, 1 - h.golpe * 0.45, 1 + h.golpe * 0.4); }
      if (h.y < -1.1) { h.topo.visible = false; h.gato.visible = false; }
    });
  }
  // cada uno caza sus propios topos: solo se esconde el que le das tú; los golpes de los demás se ven como un aplastón
  golpeTopo(k, pts, color, topo, mio = false) {
    const h = this.hoyos?.[k]; if (!h) return;
    if (topo >= 0) { if (mio) this.topoDado[topo] = true; h.golpe = mio ? 1 : Math.max(h.golpe, 0.45); }
    if (mio || pts > 0) this.chispas.explosion(h.g.position.clone().add(new THREE.Vector3(0, 0.5, 0)), mio ? (pts > 0 ? 24 : 10) : 6, mio ? (pts > 0 ? 3 : 1.5) : 1.2);
    if (mio && pts < -1) this.sacudir(0.2);
  }
  mazo(k) { const h = this.hoyos?.[k]; if (!h) return; this.golpeMazo = { k, t: 0 }; }
  animarTopos(dt) {
    for (const h of this.hoyos || []) h.golpe = Math.max(0, h.golpe - dt * 4);
    const m = this.cosas?.mazo, g = this.golpeMazo; if (!m) return;
    if (!g) { m.visible = false; return; }
    g.t += dt; const u = Math.min(1, g.t / 0.22);
    const h = this.hoyos[g.k];
    m.visible = true; m.position.set(h.g.position.x + 0.9, 0.9, h.g.position.z + 0.3);
    m.rotation.z = 1.1 - Math.sin(u * Math.PI) * 1.6;
    if (g.t > 0.3) this.golpeMazo = null;
  }
  hoyoBajo(ndc) { return this.elegidoBajo(ndc, this.hoyos?.map((h) => h.g), 'hoyo'); }
  hoyoEnPantalla(k) { const h = this.hoyos?.[k]; if (!h) return null; const v = h.g.position.clone().add(new THREE.Vector3(0, 1, 0)).project(this.cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; }

  // ---------- Luz roja, luz verde: una pista y un semáforo enorme ----------
  montar_semaforo() {
    const s = this.scene;
    const pista = caja(14, 0.12, 5.2, std('#24222a', 0.85), 0.04); pista.position.set(0, 0.06, 0); s.add(pista);
    for (let i = 0; i <= 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.01, 0.05), std('#e8e2d6', 0.6)); l.position.set(0, 0.13, -2.4 + i * 1.2); s.add(l); }
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e8e2d6' : '#111'; g.fillRect(x * 16, y * 16, 16, 16); }
    const meta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) })); meta.rotation.x = -Math.PI / 2; meta.position.set(6.2, 0.135, 0); s.add(meta);
    const salida = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 4.8), luzMat('#f2e6d6', 1)); salida.position.set(-6, 0.135, 0); s.add(salida);
    // el semáforo
    const sem = new THREE.Group(); sem.position.set(7.3, 0, -2.2);
    const poste = cilindro(0.12, 0.14, 4.4, std('#1a1a1e', 0.4, 0.6), 12); poste.position.y = 2.2; sem.add(poste);
    const cajaL = caja(1.1, 2.1, 0.8, std('#141416', 0.5, 0.4), 0.12); cajaL.position.y = 4.6; sem.add(cajaL);
    const rojo = bola(0.36, new THREE.MeshStandardMaterial({ color: '#200', emissive: '#ff2a2a', emissiveIntensity: 0.1 })); rojo.position.set(0, 5.1, 0.35); sem.add(rojo);
    const verde = bola(0.36, new THREE.MeshStandardMaterial({ color: '#020', emissive: '#2aff6a', emissiveIntensity: 0.1 })); verde.position.set(0, 4.1, 0.35); sem.add(verde);
    const luz = new THREE.PointLight('#ff3a3a', 0, 16); luz.position.set(0, 4.6, 1.4); sem.add(luz);
    sem.rotation.y = -0.5; s.add(sem);
    this.semaforo = { rojo, verde, luz };
    this.lista.forEach((m, i) => { m.raiz.position.set(-6, 0.12, -1.8 + i * 1.2); m.raiz.rotation.y = Math.PI / 2; m.poner('mirar', 0); });
    this.mirar(new THREE.Vector3(0.2, 8.4, 12.6), new THREE.Vector3(1, 1.3, -0.4));
  }
  luzSemaforo(verde, activo) {
    const sm = this.semaforo; if (!sm) return;
    sm.verde.material.emissiveIntensity = activo && verde ? 4 : 0.08;
    sm.rojo.material.emissiveIntensity = activo && !verde ? 4 : 0.08;
    sm.luz.color.set(verde ? '#3aff7a' : '#ff3a3a'); sm.luz.intensity = activo ? 30 : 0;
  }
  pos_carrera(i, avance) {
    const m = this.lista[i]; if (!m) return;
    const x = -6 + 12 * Math.min(1, avance);
    m.raiz.position.x += (x - m.raiz.position.x) * 0.18;
  }

  // ---------- Colores trampa: una pantalla con la palabra y cuatro paneles de color ----------
  montar_colores() {
    const s = this.scene;
    this.lienzoPalabra = document.createElement('canvas'); this.lienzoPalabra.width = 768; this.lienzoPalabra.height = 256;
    this.texPalabra = new THREE.CanvasTexture(this.lienzoPalabra); this.texPalabra.colorSpace = THREE.SRGBColorSpace;
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.4), new THREE.MeshBasicMaterial({ map: this.texPalabra, toneMapped: false }));
    pantalla.position.set(0, 4.6, -2.6); s.add(pantalla);
    const marco = caja(7.5, 2.7, 0.2, std('#141216', 0.4, 0.6), 0.06); marco.position.set(0, 4.6, -2.72); s.add(marco);
    const cols = [['ROJO', '#e0393a'], ['AZUL', '#3a7ee8'], ['AMARILLO', '#f0c53a'], ['VERDE', '#3fb85a']];
    this.paneles = cols.map(([, c], k) => {
      const g = new THREE.Group(); g.position.set((k - 1.5) * 2.1, 2.1, -1.5);
      g.add(caja(1.8, 1.4, 0.2, std('#141216', 0.4, 0.6), 0.08));
      const luz = caja(1.5, 1.1, 0.1, std(c, 0.3, 0, { emissive: new THREE.Color(c), emissiveIntensity: 0.05 }), 0.06); luz.position.z = 0.12; g.add(luz);
      const n = this.cartel(String(k + 1), '#f2e6d6', null); n.scale.setScalar(0.45); n.position.set(0, -0.98, 0.1); g.add(n);
      g.traverse((o) => { o.userData.panel = k; });
      s.add(g); return { g, luz };
    });
    this.enFila(1.8, 2.4);
    this.ultPalabra = null; this.pintarPalabra(null, -1);
    this.mirar(new THREE.Vector3(0, 4.2, 11), new THREE.Vector3(0, 2.8, -0.6));
  }
  pintarPalabra(pq, i) {
    const clave = pq ? pq.join() + i : 'nada';
    if (!this.lienzoPalabra || this.ultPalabra === clave) return;
    this.ultPalabra = clave;
    const g = this.lienzoPalabra.getContext('2d'), cols = [['ROJO', '#e0393a'], ['AZUL', '#3a7ee8'], ['AMARILLO', '#f0c53a'], ['VERDE', '#3fb85a']];
    g.fillStyle = '#efe6d6'; g.fillRect(0, 0, 768, 256);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!pq) { g.fillStyle = '#b8aa98'; g.font = `800 120px ${FUENTE}`; g.fillText('· · ·', 384, 132); }
    else { g.fillStyle = cols[pq[1]][1]; g.font = `900 170px ${FUENTE}`; g.fillText(cols[pq[0]][0], 384, 136); g.font = `700 30px ${FUENTE}`; g.fillStyle = '#7a6a5a'; g.fillText(`${i + 1} / 6`, 700, 34); }
    this.texPalabra.needsUpdate = true;
  }

  /** Lo que hay bajo el puntero de una lista de grupos marcados (userData[clave] = índice). */
  elegidoBajo(ndc, grupos, clave) {
    if (!grupos) return -1;
    const r = new THREE.Raycaster(); r.setFromCamera(ndc, this.cam);
    const hit = r.intersectObjects(grupos, true)[0];
    return hit ? hit.object.userData[clave] ?? -1 : -1;
  }

  // ---------- podio del final ----------
  montarPodio(orden, puestos) {
    const s = this.scene;
    const quedan = new Set([...this.munecos.values()].map((m) => m.raiz));
    [...s.children].forEach((o) => { if (!quedan.has(o)) s.remove(o); });
    this.plato('#e3a33b');
    const alturas = [1.6, 1.1, 0.7], xs = [0, -2.2, 2.2];
    const metales = [std('#c9a24a', 0.25, 0.9), std('#a8adb6', 0.25, 0.9), std('#a8693a', 0.3, 0.85)];
    for (let k = 0; k < 3; k++) {
      const c = caja(2, alturas[k], 2, metales[k], 0.04); c.position.set(xs[k], alturas[k] / 2, 0); s.add(c);
      const n = this.cartel(String(k + 1), '#0b090b', null); n.position.set(xs[k], alturas[k] / 2, 1.02); s.add(n);
    }
    const foco = new THREE.SpotLight('#ffe2b8', 160, 14, 0.3, 0.5, 1.4); foco.position.set(0, 9, 3); foco.target.position.set(0, 1.6, 0); s.add(foco, foco.target);
    const t = this.reloj.elapsedTime;
    orden.forEach((id, i) => {
      const m = this.munecos.get(id); if (!m) return;
      const p = (puestos?.[i] ?? i + 1) - 1;
      m.cuerpo.rotation.set(0, 0, 0); m.raiz.rotation.set(0, 0, 0); m.raiz.visible = true;
      if (p < 3) {
        const empatados = puestos ? puestos.filter((x) => x - 1 === p).length : 1;
        const enPuesto = orden.slice(0, i).filter((_, k) => (puestos?.[k] ?? k + 1) - 1 === p).length;
        m.raiz.position.set(xs[p] + enPuesto * 0.9 - (empatados > 1 ? 0.45 : 0), alturas[p], 0); m.poner(p === 0 ? 'celebrar' : 'contento', t);
      } else { m.raiz.position.set(4.6 + (i - 3) * 1, 0, 1.2); m.raiz.rotation.y = -0.4; m.poner('llorar', t); }
    });
    this.chispas.brasas(new THREE.Vector3(0, 1.6, 0), 2);
    this.mirar(new THREE.Vector3(0, 3.8, 9.5), new THREE.Vector3(0, 1.7, 0));
  }

  /** Número pintado (disco oscuro con borde dorado, o solo el texto si fondo = null). */
  cartel(texto, color = '#f2e6d6', fondo = '#141216') {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    if (fondo) { g.fillStyle = fondo; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.lineWidth = 5; g.strokeStyle = '#c9a24a'; g.stroke(); }
    g.fillStyle = color; g.font = `800 ${texto.length > 2 ? 44 : 76}px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 64, 70);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  }

  /** Posición en pantalla (0..1) de la cabeza de un jugador, para poner su nombre encima. */
  enPantalla(id) {
    const m = this.munecos?.get(id); if (!m || !m.raiz.visible) return null;
    const v = m.cabezaMundo().project(this.cam);
    if (v.z > 1) return null;
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }

  sacudir(f = 0.3) { this.temblor = f; }

  tic() {
    if (!this.activo) return;
    const dt = Math.min(this.reloj.getDelta(), 0.05), t = this.reloj.elapsedTime;
    this.alTic?.(t, dt);
    for (const m of this.munecos.values()) m.update(t);
    this.chispas?.update(dt);
    for (const tr of this.torres || []) for (const c of tr.caidas) { c.v.y -= 9.8 * dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.z += c.g * dt; if (c.m.position.y < 0.12) { c.m.position.y = 0.12; c.v.set(0, 0, 0); c.g = 0; } }
    if (this.camBase) {
      // en la vista previa la cámara gira despacio alrededor del escenario; al empezar, vuelve suave a su sitio
      const { pos, obj } = this.camBase;
      const rel = pos.clone().sub(obj);
      if (this.orbita) rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(t * 0.3) * 0.6).multiplyScalar(1.06);
      const deseo = obj.clone().add(rel).add(new THREE.Vector3(Math.sin(t * 0.25) * 0.3, Math.sin(t * 0.35) * 0.08, 0));
      if (!this.camActual) this.camActual = deseo.clone(); else this.camActual.lerp(deseo, 1 - Math.exp(-dt * 2.2));
      this.cam.position.copy(this.camActual);
      if (this.temblor > 0) { this.temblor -= dt; this.cam.position.add(new THREE.Vector3((Math.random() - 0.5) * this.temblor, (Math.random() - 0.5) * this.temblor, 0)); }
      this.cam.lookAt(obj);
    }
    for (const v of this.vuelos || []) { v.t += dt; const u = Math.min(1, v.t / v.dur); v.obj.position.lerpVectors(v.de, v.a, u); v.obj.position.y += Math.sin(u * Math.PI) * 0.6; if (u >= 1 && !v.hecho) { v.hecho = true; v.fin?.(); } }
    this.animarTopos?.(dt);
    this.r.render(this.scene, this.cam);
  }

  parar() { this.activo = false; }
}
