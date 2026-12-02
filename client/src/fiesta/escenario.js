// escenario.js — Los minijuegos en 3D: un escenario por minijuego, con los personajes de la partida,
// y el podio del final. Solo dibuja; lo que pasa lo cuenta el servidor (ver fiesta.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clone as clonar } from 'three/addons/utils/SkeletonUtils.js';

export const COLORES_JUGADOR = ['#ff5a5f', '#34a8d1', '#ffc93c', '#6cc04a'];
const cargador = new GLTFLoader();
const modelos = new Map();
const cargar = (id) => { if (!modelos.has(id)) modelos.set(id, cargador.loadAsync(`/models/${id}.glb?v=7`)); return modelos.get(id); };

// ---------- materiales de dibujo animado (3 tonos) ----------
const GRAD = (() => { const t = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat); t.needsUpdate = true; return t; })();
const toon = (color, extra = {}) => new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...extra });
const malla = (geo, color, extra) => { const m = new THREE.Mesh(geo, typeof color === 'string' ? toon(color, extra) : color); m.castShadow = true; m.receiveShadow = true; return m; };
const caja = (w, h, d, color, r = 0.05) => malla(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), color);
const bola = (r, color) => malla(new THREE.SphereGeometry(r, 24, 16), color);
const cilindro = (r1, r2, h, color, n = 32) => malla(new THREE.CylinderGeometry(r1, r2, h, n), color);

// sombra redonda barata para cada personaje
const texSombra = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();

/** Un personaje del minijuego: modelo + animaciones sencillas (saltar, celebrar, llorar, caerse…). */
class Muneco {
  constructor(obj, color) {
    this.raiz = new THREE.Group();
    this.cuerpo = new THREE.Group(); this.raiz.add(this.cuerpo);
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.frustumCulled = false; } });
    obj.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(obj);
    obj.position.y = -caja.min.y; this.alto = caja.max.y - caja.min.y;
    this.cuerpo.add(obj);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = 0.01; this.raiz.add(s); this.sombra = s;
    const h = (n) => obj.getObjectByName(n);
    this.h = { cabeza: h('cabeza'), hd: h('hombro_D'), hi: h('hombro_I'), cd: h('codo_D'), ci: h('codo_I'), md: h('muslo_D'), mi: h('muslo_I') };
    for (const v of Object.values(this.h)) if (v) v.userData.base = v.rotation.clone();
    this.color = color; this.fase = Math.random() * 6;
    this.salto = -9; this.estado = 'quieto'; this.desde = 0; this.inclinado = 0; this.tiznado = false;
  }
  saltar(t) { this.salto = t; }
  poner(estado, t) { if (this.estado !== estado) { this.estado = estado; this.desde = t; } }
  tiznar() {
    if (this.tiznado) return; this.tiznado = true;
    this.cuerpo.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color?.multiplyScalar(0.25); } });
  }
  update(t) {
    const H = this.h, b = (o) => o?.userData.base, s = t - this.salto, e = this.estado, k = t - this.desde;
    const sal = s < 0.45 ? Math.sin((s / 0.45) * Math.PI) : 0;
    let y = sal * 0.45, rx = 0, rz = 0, brazos = 0, piernas = Math.sin(t * 2.6 + this.fase) * 0.04, cab = Math.sin(t * 1.4 + this.fase) * 0.08;
    if (e === 'celebrar') { y += Math.abs(Math.sin(k * 7)) * 0.35; brazos = 2.7; cab = Math.sin(k * 9) * 0.25; }
    else if (e === 'contento') { y += Math.abs(Math.sin(k * 5)) * 0.12; brazos = 1.4 + Math.sin(k * 8) * 0.4; }
    else if (e === 'llorar') { rx = 0.25; cab = -0.4; brazos = 0.6; y += Math.abs(Math.sin(k * 10)) * 0.02; }
    else if (e === 'caer') { rx = -Math.min(1.45, k * 5); y = Math.max(0, Math.sin(Math.min(1, k * 4) * Math.PI) * 0.3); }
    else if (e === 'patinar') { rx = 0.35; brazos = 1.1 + Math.sin(t * 14 + this.fase) * 0.3; piernas = Math.sin(t * 14 + this.fase) * 0.5; }
    else if (e === 'tirar') { rz = this.inclinado * 0.35; rx = 0.15; brazos = 1.3; piernas = 0.2; }
    else if (e === 'mirar') { cab = Math.sin(t * 3 + this.fase) * 0.15; }
    this.cuerpo.position.y = y;
    this.cuerpo.rotation.x = rx; this.cuerpo.rotation.z = rz;
    if (H.cabeza) { H.cabeza.rotation.z = b(H.cabeza).z + cab; }
    if (H.hd) { H.hd.rotation.x = b(H.hd).x - brazos - sal * 1.8; H.hd.rotation.z = b(H.hd).z - 0.2; }
    if (H.hi) { H.hi.rotation.x = b(H.hi).x - brazos - sal * 1.8; H.hi.rotation.z = b(H.hi).z + 0.2; }
    if (H.md) H.md.rotation.x = b(H.md).x + piernas;
    if (H.mi) H.mi.rotation.x = b(H.mi).x - piernas;
    this.sombra.scale.setScalar(1 - y * 0.6);
    this.sombra.position.y = -y + 0.01;
  }
  cabezaMundo() { const v = new THREE.Vector3(); (this.h.cabeza || this.raiz).getWorldPosition(v); return v.add(new THREE.Vector3(0, 0.3, 0)); }
}

// ---------- confeti ----------
class Confeti {
  constructor(scene, n = 160) {
    const geo = new THREE.PlaneGeometry(0.07, 0.04);
    this.m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
    const c = new THREE.Color();
    this.p = Array.from({ length: n }, (_, i) => { this.m.setColorAt(i, c.set(['#ff5a5f', '#ffc93c', '#34d1bf', '#8e5bd6', '#ffffff'][i % 5])); return { x: 0, y: -99, z: 0, vy: 0, g: Math.random() * 6 }; });
    this.o = new THREE.Object3D(); scene.add(this.m); this.activo = false;
  }
  lanzar(centro, ancho = 6) { this.activo = true; this.p.forEach((q) => { q.x = centro.x + (Math.random() - 0.5) * ancho; q.y = centro.y + 2 + Math.random() * 4; q.z = centro.z + (Math.random() - 0.5) * ancho * 0.6; q.vy = 0.6 + Math.random() * 0.8; }); }
  update(dt, t) {
    if (!this.activo) return;
    this.p.forEach((q, i) => { q.y -= q.vy * dt; this.o.position.set(q.x + Math.sin(t * 2 + q.g) * 0.2, q.y, q.z); this.o.rotation.set(t * 3 + q.g, t * 2 + q.g, 0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); });
    this.m.instanceMatrix.needsUpdate = true;
  }
}

export class Escenario {
  constructor(lienzo) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
    this.reloj = new THREE.Clock();
    this.activo = false;
    this.r.setAnimationLoop(() => this.tic());
    addEventListener('resize', () => this.ajustar());
  }

  ajustar() {
    const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }

  /** Monta el escenario de un minijuego con los jugadores (en el orden de la partida). */
  async montar(juego, jugadores, personajeModelo, equipos = null) {
    this.juego = juego; this.jug = jugadores; this.equipos = equipos;
    this.scene = new THREE.Scene();
    const s = this.scene;
    const cielo = { mantequilla: '#ffd9a8', huevo: '#bfe8ff', tostada: '#ffe3c2', croqueta: '#3a2f52', patos: '#bfe8ff', espagueti: '#ffe0d6', tarta: '#ffd6ea', podio: '#c8b8ff' }[juego] || '#bfe8ff';
    s.background = new THREE.Color(cielo);
    s.fog = new THREE.Fog(cielo, 14, 30);
    s.add(new THREE.HemisphereLight('#ffffff', '#b98a6a', juego === 'croqueta' ? 1.1 : 1.6));
    const sol = new THREE.DirectionalLight('#fff4e0', juego === 'croqueta' ? 1.6 : 2.4);
    sol.position.set(4, 8, 6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sol.shadow.bias = -0.0005;
    s.add(sol);
    this.cosas = {}; this.efectos = [];
    this.confeti = new Confeti(s);
    // los personajes
    this.munecos = new Map();
    await Promise.all(jugadores.map(async (j, i) => {
      let obj;
      try { obj = clonar((await cargar(personajeModelo(j.personaje))).scene); } catch { obj = bola(0.4, COLORES_JUGADOR[i]); }
      const m = new Muneco(obj, COLORES_JUGADOR[i]);
      m.raiz.scale.setScalar(1.25);
      this.munecos.set(j.id, m); s.add(m.raiz);
    }));
    this['montar_' + juego]?.();
    this.ajustar();
    this.activo = true;
  }

  get lista() { return this.jug.map((j) => this.munecos.get(j.id)); }
  suelo(color, r = 9) { const m = cilindro(r, r, 0.4, color, 64); m.position.y = -0.2; this.scene.add(m); return m; }
  mirar(pos, obj) { this.cam.position.copy(pos); this.cam.lookAt(obj); this.camBase = { pos: pos.clone(), obj: obj.clone() }; }

  // ======================================================= ESCENARIOS
  montar_mantequilla() {
    const s = this.scene;
    // una sartén gigante con 4 carriles
    const sarten = cilindro(7.5, 7.2, 0.5, '#3d3d48', 64); sarten.scale.set(1, 1, 0.62); sarten.position.y = -0.25; s.add(sarten);
    const mango = caja(6, 0.4, 0.9, '#2a2a33', 0.2); mango.position.set(-10, 0, 0); s.add(mango);
    for (let i = 0; i < 4; i++) {
      const z = -1.8 + i * 1.2;
      const carril = caja(12.4, 0.02, 0.9, '#55556a', 0.01); carril.position.set(0, 0.01, z); s.add(carril);
      const mant = caja(0.8, 0.22, 0.6, '#ffe680', 0.08); mant.position.set(-6, 0.11, z); s.add(mant);
      this.cosas['mant' + i] = mant;
    }
    // meta a cuadros
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#fff' : '#222'; g.fillRect(x * 16, y * 16, 16, 16); }
    const meta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    meta.rotation.x = -Math.PI / 2; meta.position.set(6.4, 0.02, 0); s.add(meta);
    const arco = caja(0.25, 3, 0.25, '#ff5a5f'); arco.position.set(6.4, 1.5, -2.6); s.add(arco);
    const arco2 = arco.clone(); arco2.position.z = 2.6; s.add(arco2);
    const cartel = caja(0.3, 0.6, 5.6, '#ffc93c'); cartel.position.set(6.4, 3, 0); s.add(cartel);
    this.lista.forEach((m, i) => { m.raiz.position.set(-6, 0.22, -1.8 + i * 1.2); m.raiz.rotation.y = Math.PI / 2; m.poner('patinar', 0); });
    this.mirar(new THREE.Vector3(0, 8.2, 10), new THREE.Vector3(0, 0, 0.4));
  }
  pos_mantequilla(i, avance) {
    const m = this.lista[i]; if (!m) return;
    const x = -6 + 12 * Math.min(1, avance);
    m.raiz.position.x += (x - m.raiz.position.x) * 0.2;
    const mant = this.cosas['mant' + i]; mant.position.x = m.raiz.position.x;
  }

  montar_huevo() {
    const s = this.scene;
    this.suelo('#8fd36a');
    const nido = malla(new THREE.TorusGeometry(1.3, 0.35, 12, 32), '#b07a40'); nido.rotation.x = Math.PI / 2; nido.position.y = 0.25; s.add(nido);
    const huevo = bola(1, '#fff6e6'); huevo.scale.set(1, 1.3, 1); huevo.position.y = 1.4; s.add(huevo);
    this.cosas.huevo = huevo;
    // mitades del cascarón (para cuando se casca)
    const mitad = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const arriba = malla(mitad, '#fff6e6'); arriba.scale.set(1, 1.3, 1); arriba.position.y = 1.4; arriba.visible = false;
    const abajo = malla(mitad, '#fff6e6'); abajo.scale.set(1, -1.3, 1); abajo.position.y = 1.4; abajo.visible = false;
    const yema = cilindro(0.9, 0.9, 0.1, '#ffc93c'); yema.position.y = 0.45; yema.visible = false;
    const clara = cilindro(1.8, 1.8, 0.06, '#ffffff'); clara.position.y = 0.4; clara.visible = false;
    s.add(arriba, abajo, yema, clara); Object.assign(this.cosas, { arriba, abajo, yema, clara });
    this.lista.forEach((m, i) => { const a = -0.9 + i * 0.6; m.raiz.position.set(Math.sin(a) * 4, 0, Math.cos(a) * 4 - 0.5); m.raiz.rotation.y = a + Math.PI; m.poner('mirar', 0); });
    this.mirar(new THREE.Vector3(0, 4.5, 9.5), new THREE.Vector3(0, 1.2, 0));
  }

  montar_tostada() {
    const s = this.scene;
    const encimera = caja(12, 1, 3.2, '#e9c48c', 0.1); encimera.position.set(0, -0.5, 0); s.add(encimera);
    const pared = caja(14, 6, 0.3, '#ffd6b0'); pared.position.set(0, 2.5, -2.6); s.add(pared);
    this.lista.forEach((m, i) => {
      const x = -4.5 + i * 3;
      const tost = caja(1.6, 1.1, 1.1, '#d8dce4', 0.25); tost.position.set(x, 0.55, 0.3); s.add(tost);
      const ranura = caja(1.1, 0.06, 0.25, '#2a2a33', 0.02); ranura.position.set(x, 1.11, 0.3); s.add(ranura);
      const palanca = caja(0.25, 0.15, 0.3, '#ff5a5f', 0.05); palanca.position.set(x + 0.9, 0.7, 0.3); s.add(palanca);
      const pan = caja(1, 0.9, 0.18, '#f2d8a0', 0.08); pan.position.set(x, 1.1, 0.3); s.add(pan);
      const plato = cilindro(0.55, 0.45, 0.08, '#ffffff'); plato.position.set(x, 0.04, 1.4); s.add(plato);
      this.cosas['pan' + i] = pan; this.cosas['plato' + i] = plato;
      const taburete = cilindro(0.5, 0.55, 0.9, '#ff8fc0'); taburete.position.set(x, 0.45, -1.7); s.add(taburete);
      m.raiz.position.set(x, 0.9, -1.7); m.poner('mirar', 0);
    });
    this.mirar(new THREE.Vector3(0, 5.2, 9.5), new THREE.Vector3(0, 1.5, -0.4));
  }

  montar_croqueta() {
    const s = this.scene;
    this.suelo('#5a4a78');
    const mesa = cilindro(2, 2.1, 0.3, '#b07a40'); mesa.position.y = 1; s.add(mesa);
    const pata = cilindro(0.3, 0.4, 1, '#7a4626'); pata.position.y = 0.45; s.add(pata);
    const croq = malla(new THREE.CapsuleGeometry(0.28, 0.5, 8, 16), toon('#e8a050', { emissive: new THREE.Color('#ff3a00'), emissiveIntensity: 0 }));
    croq.rotation.z = Math.PI / 2; s.add(croq); this.cosas.croqueta = croq;
    const bum = bola(1, '#ffb020'); bum.material.transparent = true; bum.visible = false; s.add(bum); this.cosas.bum = bum;
    const n = this.lista.length;
    this.lista.forEach((m, i) => { const a = (i / n) * Math.PI * 2 + Math.PI / 4; m.raiz.position.set(Math.sin(a) * 3.2, 0, Math.cos(a) * 3.2); m.raiz.rotation.y = a + Math.PI; m.poner('mirar', 0); });
    const foco = new THREE.PointLight('#ffb070', 30, 10); foco.position.set(0, 5, 0); s.add(foco);
    this.mirar(new THREE.Vector3(0, 7.5, 8.5), new THREE.Vector3(0, 1, 0));
  }
  manos(id) { const m = this.munecos.get(id); return m ? m.raiz.position.clone().setY(2.1).lerp(new THREE.Vector3(0, 2.1, 0), 0.3) : new THREE.Vector3(); }

  montar_patos() {
    const s = this.scene;
    this.suelo('#7ccb5a', 12);
    const lago = cilindro(7, 7, 0.1, '#4fb0e8', 64); lago.scale.set(1.3, 1, 0.5); lago.position.set(0, 0.05, -2.5); s.add(lago);
    this.lista.forEach((m, i) => { m.raiz.position.set(-3 + i * 2, 0, 2.6); m.raiz.rotation.y = Math.PI; m.poner('mirar', 0); });
    // plantillas de lo que pasa por el lago
    const pato = new THREE.Group();
    const cuerpo = bola(0.45, '#ffd23f'); cuerpo.scale.set(1.3, 0.8, 1); pato.add(cuerpo);
    const cabeza = bola(0.28, '#ffd23f'); cabeza.position.set(0.45, 0.45, 0); pato.add(cabeza);
    const pico = malla(new THREE.ConeGeometry(0.1, 0.3, 12), '#ff8a2a'); pico.rotation.z = -Math.PI / 2; pico.position.set(0.8, 0.42, 0); pato.add(pico);
    const ojo = bola(0.05, '#1b1720'); ojo.position.set(0.62, 0.55, 0.15); pato.add(ojo); const ojo2 = ojo.clone(); ojo2.position.z = -0.15; pato.add(ojo2);
    const calcetin = new THREE.Group(); const c1 = cilindro(0.22, 0.22, 0.9, '#ffffff'); c1.position.y = 0.45; calcetin.add(c1); const c2 = caja(0.5, 0.3, 0.44, '#ffffff', 0.12); c2.position.set(0.18, 0.05, 0); calcetin.add(c2); const raya = cilindro(0.23, 0.23, 0.12, '#ff5a5f'); raya.position.y = 0.8; calcetin.add(raya);
    const donut = new THREE.Group(); const d = malla(new THREE.TorusGeometry(0.38, 0.18, 12, 24), '#ff8fc0'); d.rotation.x = Math.PI / 2; d.position.y = 0.2; donut.add(d);
    const pollo = new THREE.Group(); const p1 = bola(0.42, '#ffffff'); p1.scale.set(1.1, 1, 0.9); pollo.add(p1); const cresta = bola(0.14, '#ff3b3b'); cresta.position.set(0.2, 0.45, 0); pollo.add(cresta);
    const pez = new THREE.Group(); const p2 = bola(0.4, '#5aa0ff'); p2.scale.set(1.5, 0.7, 0.5); pez.add(p2); const cola = malla(new THREE.ConeGeometry(0.25, 0.4, 3), '#5aa0ff'); cola.rotation.z = Math.PI / 2; cola.position.x = -0.7; pez.add(cola);
    this.plantillas = [pato, calcetin, pollo, donut, pez];
    this.nadadores = [];
    this.mirar(new THREE.Vector3(0, 6, 9.5), new THREE.Vector3(0, 0, -2));
  }
  ponerCosasLago(cosas) {
    this.nadadores.forEach((n) => this.scene.remove(n.obj));
    this.nadadores = (cosas || []).map((c) => { const obj = this.plantillas[c.cosa].clone(); obj.visible = false; obj.scale.setScalar(1.3); if (c.dir < 0) obj.rotation.y = Math.PI; this.scene.add(obj); return { c, obj }; });
  }

  montar_espagueti() {
    const s = this.scene;
    this.suelo('#ffe9c2', 12);
    const salsa = cilindro(2.4, 2.4, 0.2, '#d42a18', 48); salsa.position.y = 0.02; s.add(salsa);
    const borde = malla(new THREE.TorusGeometry(2.4, 0.2, 10, 48), '#ffffff'); borde.rotation.x = Math.PI / 2; borde.position.y = 0.15; s.add(borde);
    for (const x of [-5.2, 5.2]) { const tarima = caja(4.5, 0.4, 3, '#b07a40', 0.1); tarima.position.set(x, 0.2, 0); s.add(tarima); }
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-6.5, 1.5, 0), new THREE.Vector3(0, 1.2, 0), new THREE.Vector3(6.5, 1.5, 0)]);
    const fideo = malla(new THREE.TubeGeometry(curva, 40, 0.09, 8), '#ffd66b'); s.add(fideo); this.cosas.fideo = fideo;
    const albondiga = bola(0.3, '#7a3a1a'); albondiga.position.set(0, 1.25, 0); s.add(albondiga); this.cosas.albondiga = albondiga;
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
    this.suelo('#ffe3ef', 12);
    const mesa = caja(13, 0.3, 2.4, '#ffffff', 0.08); mesa.position.set(0, 1.1, 0.6); s.add(mesa);
    const mantel = caja(13.2, 0.05, 2.5, '#ff8fc0', 0.02); mantel.position.set(0, 1.27, 0.6); s.add(mantel);
    for (const x of [-6, 6]) { const p = cilindro(0.15, 0.15, 1.1, '#ffffff'); p.position.set(x, 0.55, 0.6); s.add(p); }
    this.tartas = [];
    const colores = ['#ff8fc0', '#8fd3ff', '#ffd23f', '#b4f08a', '#c9a0ff'];
    for (let k = 0; k < 5; k++) {
      const g = new THREE.Group(); g.position.set(-4.8 + k * 2.4, 1.3, 0.6);
      const plato = cilindro(0.85, 0.75, 0.06, '#ffffff'); g.add(plato);
      const base = cilindro(0.65, 0.65, 0.5, colores[k]); base.position.y = 0.3; g.add(base);
      const tapa = new THREE.Group(); tapa.position.y = 0.55;
      const crema = cilindro(0.67, 0.67, 0.18, '#ffffff'); tapa.add(crema);
      const guinda = bola(0.12, '#e0203a'); guinda.position.y = 0.2; tapa.add(guinda);
      g.add(tapa);
      const numero = this.cartel(String(k + 1), '#3b1f0e', '#ffffff'); numero.position.set(0, 0.3, 0.72); numero.scale.setScalar(0.45); g.add(numero);
      base.userData.tarta = k; crema.userData.tarta = k;
      g.traverse((o) => { o.userData.tarta = k; });
      s.add(g); this.tartas.push({ g, tapa, abierta: -1 });
    }
    const grada = caja(12, 1, 1.6, '#ff8fc0', 0.1); grada.position.set(0, 0.5, -1.7); s.add(grada);
    this.lista.forEach((m, i) => { m.raiz.position.set(-3.6 + i * 2.4, 1, -1.7); m.poner('mirar', 0); });
    this.mirar(new THREE.Vector3(0, 6.4, 9), new THREE.Vector3(0, 1.7, -0.4));
  }
  marcarTarta(k, color) {
    const t = this.tartas?.[k]; if (!t || t.bandera) return;
    const asta = cilindro(0.02, 0.02, 0.8, '#3b1f0e', 6); asta.position.set(0.45, 0.95, 0);
    const tela = caja(0.35, 0.22, 0.03, color, 0.02); tela.position.set(0.63, 1.25, 0);
    t.g.add(asta, tela); t.bandera = true;
  }
  tartaBajo(ndc) {
    if (!this.tartas) return -1;
    const r = new THREE.Raycaster(); r.setFromCamera(ndc, this.cam);
    const hit = r.intersectObjects(this.tartas.map((t) => t.g), true)[0];
    return hit ? hit.object.userData.tarta ?? -1 : -1;
  }

  // ---------- podio del final ----------
  montarPodio(orden, puestos) {
    const s = this.scene;
    // quita el escenario del minijuego: solo quedan los personajes
    [...s.children].forEach((o) => { if (!o.isLight && ![...this.munecos.values()].some((m) => m.raiz === o) && o !== this.confeti.m) s.remove(o); });
    s.background = new THREE.Color('#c8b8ff'); s.fog = new THREE.Fog('#c8b8ff', 14, 30);
    this.suelo('#ffe9c2', 10);
    const alturas = [1.6, 1.1, 0.7];
    const xs = [0, -2.2, 2.2];
    const colores = ['#ffc93c', '#dfe6f2', '#f0b07a'];
    for (let k = 0; k < 3; k++) { const c = caja(2, alturas[k], 2, colores[k], 0.12); c.position.set(xs[k], alturas[k] / 2, 0); s.add(c); const n = this.cartel(String(k + 1), '#3b1f0e', colores[k]); n.position.set(xs[k], alturas[k] / 2, 1.02); s.add(n); }
    const t = this.reloj.elapsedTime;
    orden.forEach((id, i) => {
      const m = this.munecos.get(id); if (!m) return;
      const p = (puestos?.[i] ?? i + 1) - 1;
      m.cuerpo.rotation.set(0, 0, 0); m.raiz.rotation.set(0, 0, 0); m.raiz.visible = true;
      if (p < 3) { const enPuesto = orden.slice(0, i).filter((_, k) => (puestos?.[k] ?? k + 1) - 1 === p).length; m.raiz.position.set(xs[p] + enPuesto * 0.9 - (puestos && puestos.filter((x) => x - 1 === p).length > 1 ? 0.45 : 0), alturas[p], 0); m.poner(p === 0 ? 'celebrar' : 'contento', t); }
      else { m.raiz.position.set(4.6 + (i - 3) * 1, 0, 1.2); m.raiz.rotation.y = -0.4; m.poner('llorar', t); }
    });
    this.confeti.lanzar(new THREE.Vector3(0, 2, 0));
    this.mirar(new THREE.Vector3(0, 3.6, 9), new THREE.Vector3(0, 1.6, 0));
  }

  cartel(texto, color, fondo) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = fondo; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#3b1f0e'; g.stroke();
    g.fillStyle = color; g.font = '900 72px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 64, 68);
    return new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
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
    this.confeti.update(dt, t);
    if (this.camBase) {
      // la cámara respira un poco (y tiembla con las explosiones)
      this.cam.position.copy(this.camBase.pos).add(new THREE.Vector3(Math.sin(t * 0.3) * 0.25, Math.sin(t * 0.4) * 0.1, 0));
      if (this.temblor > 0) { this.temblor -= dt; this.cam.position.add(new THREE.Vector3((Math.random() - 0.5) * this.temblor, (Math.random() - 0.5) * this.temblor, 0)); }
      this.cam.lookAt(this.camBase.obj);
    }
    this.r.render(this.scene, this.cam);
  }

  parar() { this.activo = false; }
}
