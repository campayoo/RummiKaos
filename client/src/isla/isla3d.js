// isla3d.js — La Isla Fiesta en 3D: la isla con sus cuatro zonas, el camino de casillas, los personajes
// saltando de casilla en casilla, los dados y la cámara que sigue al que juega.
// Solo dibuja: lo que pasa lo dice el servidor (server/isla.js) con eventos «isla».
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Muneco, Chispas, cargarModelo, clonarModelo, acabadoModelo, COLORES_JUGADOR } from '../fiesta/escenario.js';
import { calidadInicial } from '../mundo.js';
import { CASILLAS, SALTOS, META, ZONAS, COLOR_CASILLA, zonaDe } from '../../../server/isla_mapa.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rug = 0.75, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: metal, ...extra });
const malla = (geo, mat, sombra = true) => { const m = new THREE.Mesh(geo, typeof mat === 'string' ? std(mat) : mat); m.castShadow = sombra; m.receiveShadow = true; return m; };
const FUENTE = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerpAng = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };

// ---- el trazado: una curva que cruza la isla del muelle (sur) al faro (norte)
const PUNTOS = [[-9, 11.5], [-5, 12.6], [-1, 12], [3, 11.6], [7, 10.4], [10.6, 7.4], [11.6, 3.4], [10.4, -0.4], [7.2, -1.8], [4, -0.6], [1, 1.6], [-2.4, 3], [-6.4, 2.6], [-9.8, 0.2], [-11, -3.8], [-9, -7.6], [-5.2, -9.2], [-1.4, -8.4], [2.2, -9.6], [4.2, -12.6]];
const ALTURA_FARO = V(4.6, 0, -13.4);
// el camino en 2D, muestreado fino, para saber lo lejos que queda cada punto del terreno
const CAMINO2D = new THREE.CatmullRomCurve3(PUNTOS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.4).getSpacedPoints(260);
export function distCamino(x, z) { let d = Infinity; for (const p of CAMINO2D) { const e = (p.x - x) ** 2 + (p.z - z) ** 2; if (e < d) d = e; } return Math.sqrt(d); }
export const VOLCAN = { x: -6.6, z: -15.6, r: 4.4, alto: 5.6 };
/**
 * Altura del terreno en (x, z). La isla tiene tres alturas, como los tableros de fiesta de consola:
 * la playa del muelle (sur), la meseta del mercado y la taberna (centro) y el alto del faro (norte).
 * Lejos del camino los cambios de nivel son acantilados; por donde pasa el camino, rampas suaves.
 */
export function alturaIsla(x, z) {
  const acant = 1.7 * suave(6.4, 5.7, z) + 2.0 * suave(-5.7, -6.4, z);
  const rampa = 1.7 * suave(8.4, 3.8, z) + 2.0 * suave(-3.4, -8.4, z);
  const k = 1 - suave(1.3, 3.4, distCamino(x, z));
  const faro = 0.9 * (1 - suave(0, 5, Math.hypot(x - ALTURA_FARO.x, z - ALTURA_FARO.z)));
  return 0.55 + acant + (rampa - acant) * k + faro + 0.07 * Math.sin(x * 0.7) * Math.cos(z * 0.6);
}
function bordeIsla(a) { return 17.2 + 1.3 * Math.sin(a * 3 + 0.5) + 0.9 * Math.cos(a * 5 + 1.3) + 0.5 * Math.sin(a * 9); }

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** El dibujo de encima de cada casilla. */
function iconoCasilla(tipo, i) {
  return lienzo(128, 128, (g) => {
    g.fillStyle = COLOR_CASILLA[tipo]; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round'; g.lineJoin = 'round';
    const texto = (t, tam) => { g.font = `800 ${tam}px ${FUENTE}`; g.fillText(t, 64, 68); };
    switch (tipo) {
      case 'salida': texto('SALIDA', 30); break;
      case 'meta': g.fillStyle = '#7a4a00'; texto('META', 36); break;
      case 'mas': texto('+3', 58); break;
      case 'menos': texto('−3', 58); break;
      case 'dado': { g.fillStyle = '#fff'; g.fillRect(34, 34, 60, 60); g.fillStyle = '#c8901a'; for (const [x, y] of [[48, 48], [64, 64], [80, 80], [80, 48], [48, 80]]) { g.beginPath(); g.arc(x, y, 6.5, 0, Math.PI * 2); g.fill(); } break; }
      case 'cambio': g.lineWidth = 9; g.beginPath(); g.moveTo(30, 50); g.lineTo(94, 50); g.moveTo(80, 36); g.lineTo(96, 50); g.lineTo(80, 64); g.moveTo(98, 80); g.lineTo(34, 80); g.moveTo(48, 66); g.lineTo(32, 80); g.lineTo(48, 94); g.stroke(); break;
      case 'tormenta': g.beginPath(); for (const [x, y, r] of [[48, 58, 18], [68, 50, 22], [86, 60, 16], [64, 64, 18]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill(); g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(66, 74); g.lineTo(54, 98); g.lineTo(66, 94); g.lineTo(60, 114); g.lineTo(80, 86); g.lineTo(68, 88); g.lineTo(76, 74); g.fill(); break;
      case 'barco': g.beginPath(); g.moveTo(64, 24); g.lineTo(64, 84); g.lineTo(96, 84); g.closePath(); g.fill(); g.beginPath(); g.moveTo(60, 34); g.lineTo(60, 84); g.lineTo(34, 84); g.closePath(); g.fill(); g.beginPath(); g.moveTo(28, 90); g.lineTo(100, 90); g.lineTo(88, 104); g.lineTo(40, 104); g.closePath(); g.fill(); break;
      case 'tobogan': g.lineWidth = 10; g.beginPath(); g.moveTo(32, 34); g.bezierCurveTo(100, 34, 30, 92, 92, 92); g.stroke(); g.beginPath(); g.moveTo(78, 80); g.lineTo(96, 93); g.lineTo(78, 104); g.stroke(); break;
      default: g.fillStyle = 'rgba(255,255,255,.8)'; texto(String(i), 40);
    }
  });
}
function cartelTexto(t, { color = '#fff', fondo = 'rgba(20,14,12,.82)', tam = 64, ancho = 512 } = {}) {
  const tex = lienzo(ancho, 128, (g, w, h) => {
    g.font = `800 ${tam}px ${FUENTE}`; const m = g.measureText(t).width + 60;
    g.fillStyle = fondo; const x = (w - m) / 2; g.beginPath(); g.roundRect(x, 14, m, h - 28, 40); g.fill();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(4, 1, 1); s.renderOrder = 10; return s;
}
/** Caras de un dado (1-6) para cada lado de la caja, en el orden de three: +x −x +y −y +z −z. */
const CARAS_DADO = [3, 4, 1, 6, 2, 5];
const texDado = CARAS_DADO.map((n) => lienzo(128, 128, (g) => {
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, 128, 128);
  const P = { 1: [[64, 64]], 2: [[36, 36], [92, 92]], 3: [[34, 34], [64, 64], [94, 94]], 4: [[36, 36], [92, 36], [36, 92], [92, 92]], 5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]], 6: [[36, 30], [92, 30], [36, 64], [92, 64], [36, 98], [92, 98]] }[n];
  g.fillStyle = n === 1 ? '#c8242e' : '#1a1416'; for (const [x, y] of P) { g.beginPath(); g.arc(x, y, n === 1 ? 15 : 11, 0, Math.PI * 2); g.fill(); }
}));
/** Giro que deja la cara `n` mirando a la cámara (+z). */
const GIRO_CARA = { 1: [-Math.PI / 2, 0], 6: [Math.PI / 2, 0], 2: [0, 0], 5: [0, Math.PI], 3: [0, -Math.PI / 2], 4: [0, Math.PI / 2] };

export class Isla3D {
  constructor(lienzoEl, { modelo, alEscena } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzoEl, antialias: true });
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.08;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.fps = [];
    this.cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 400);
    this.calidad(calidadInicial());
    this.modelo = modelo; this.alEscena = alEscena;
    this.reloj = new THREE.Clock();
    this.parado = true; this.montada = false;
    this.fichas = new Map(); // id -> { m: Muneco, pos, anim[] }
    this.camModo = 'vista'; this.camObj = V(0, 0, 0); this.camPos = V(0, 36, 30);
    this.zoom = 1;
    addEventListener('resize', () => this.ajustar());
    this.r.setAnimationLoop(() => this.tic());
  }

  ajustar() {
    const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  pausar(si) { this.parado = si; this.fps = []; }
  /** Calidad: la misma que eligió el jugador para la taberna. Si va a tirones, baja sola. */
  calidad(nivel) {
    this.nivel = nivel;
    this.r.setPixelRatio(Math.min(devicePixelRatio, { baja: 0.75, media: 1, alta: 1.5 }[nivel] || 1));
    this.r.shadowMap.enabled = nivel !== 'baja';
    if (this.sol) this.sol.castShadow = nivel !== 'baja';
    this.ajustar();
  }
  medirFps(dt) {
    if (this.ajustado || this.nivel === 'baja') return;
    this.fps.push(dt);
    if (this.fps.length < 150) return;
    const media = this.fps.reduce((a, b) => a + b, 0) / this.fps.length; this.fps = [];
    if (1 / media < 40) this.calidad(this.nivel === 'alta' ? 'media' : 'baja'); else this.ajustado = true;
  }

  // ================================================================ la isla
  montar(jugadores) {
    if (this.montada) return this.ponerJugadores(jugadores);
    this.montada = true;
    const s = this.scene = new THREE.Scene();
    // cielo de tarde: un degradado en una esfera
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: lienzo(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#24365e'); gr.addColorStop(0.38, '#6a86b8'); gr.addColorStop(0.5, '#f2b787'); gr.addColorStop(0.56, '#f6d0a0'); gr.addColorStop(1, '#f6d0a0'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }) }));
    s.add(cielo);
    s.fog = new THREE.Fog('#e9c4a0', 60, 160);
    s.environment = new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.35;
    s.add(new THREE.HemisphereLight('#ffe9d2', '#2f5a6a', 1.1));
    const sol = new THREE.DirectionalLight('#ffd7a8', 2.6); sol.position.set(-22, 30, 18); sol.castShadow = true;
    sol.shadow.mapSize.set(1536, 1536); Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 90 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03;
    s.add(sol, sol.target); this.sol = sol; sol.castShadow = this.nivel !== 'baja';
    // el mar
    // el mar: las olas las mueve la tarjeta gráfica (antes se movían vértice a vértice en el procesador y daba tirones)
    const matMar = std('#2f7fa8', 0.22, 0.1, { transparent: true, opacity: 0.94 });
    this.uMar = { value: 0 };
    matMar.onBeforeCompile = (sh) => {
      sh.uniforms.uT = this.uMar;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += sin(position.x * 0.18 + uT * 0.9) * 0.09 + cos(position.y * 0.22 + uT * 0.7) * 0.09;');
    };
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(420, 420, 120, 120), matMar);
    mar.rotation.x = -Math.PI / 2; mar.receiveShadow = true; s.add(mar); this.mar = mar;
    const fondoMar = new THREE.Mesh(new THREE.CircleGeometry(30, 48), std('#1d5f7a', 0.9)); fondoMar.rotation.x = -Math.PI / 2; fondoMar.position.y = -1.2; s.add(fondoMar);
    // la isla: arena, hierba encima y un poco de orilla clara
    const contorno = (escala) => { const sh = new THREE.Shape(); for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2, r = bordeIsla(a) * escala; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return sh; };
    const arena = malla(new THREE.ExtrudeGeometry(contorno(1), { depth: 1.6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.9, bevelSegments: 4, curveSegments: 4 }), std('#e8cf98', 0.95), false);
    arena.rotation.x = Math.PI / 2; arena.position.y = -0.08; s.add(arena); // la cara de arriba queda justo bajo la hierba
    const orilla = new THREE.Mesh(new THREE.ShapeGeometry(contorno(1.07)), new THREE.MeshBasicMaterial({ color: '#bfe6e0', transparent: true, opacity: 0.55 })); orilla.rotation.x = -Math.PI / 2; orilla.position.y = 0.03; s.add(orilla);
    // hierba con relieve (sube hacia el faro)
    // hierba: una rejilla con relieve (sube hacia el faro), recortada con la forma de la isla
    const rej = new THREE.PlaneGeometry(36, 36, 110, 110); rej.rotateX(-Math.PI / 2);
    const pr = rej.attributes.position, colores = [];
    for (let i = 0; i < pr.count; i++) {
      const x = pr.getX(i), z = pr.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), borde = bordeIsla(a) * 0.9;
      const h = r < borde ? alturaIsla(x, z) : Math.min(alturaIsla(x, z), 0.35) - (r - borde) * 0.9;
      pr.setY(i, h);
      const pend = r < borde ? Math.abs(alturaIsla(x, z + 0.25) - alturaIsla(x, z - 0.25)) + Math.abs(alturaIsla(x + 0.25, z) - alturaIsla(x - 0.25, z)) : 1;
      const nivel = h > 3.2 ? '#5a9640' : h > 1.6 ? '#68a648' : '#7bb454';
      const c = new THREE.Color(r < borde - 0.6 ? nivel : '#a8b860').lerp(new THREE.Color('#4f8f3a'), 0.2 + 0.2 * Math.sin(x * 0.9) * Math.cos(z * 0.7));
      if (pend > 0.28) c.lerp(new THREE.Color(Math.sin(h * 7) > 0 ? '#93785a' : '#7a5f45'), Math.min(1, (pend - 0.28) * 2.5)); // roca en los acantilados
      colores.push(c.r, c.g, c.b);
    }
    rej.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3)); rej.computeVertexNormals();
    const hierba = malla(rej, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), true); // los acantilados dan sombra
    // se tira lo que queda fuera de la isla con un recorte por alfa en el contorno
    hierba.material.alphaMap = lienzo(256, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k <= 96; k++) { const a = (k / 96) * Math.PI * 2, r = (bordeIsla(a) * 0.92) / 36 * 256; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.fill(); });
    hierba.material.alphaTest = 0.5; s.add(hierba);

    this.camino();
    this.decorar();
    this.fusionar(this.decor);
    this.chispas = new Chispas(s, 220);
    this.ponerJugadores(jugadores);
    this.ajustar();
  }

  /** Las 52 casillas a lo largo de la curva, con su dibujo, y los atajos/toboganes. */
  camino() {
    const s = this.scene;
    const curva = new THREE.CatmullRomCurve3(PUNTOS.map(([x, z]) => V(x, 0, z)), false, 'catmullrom', 0.4);
    this.puntos = curva.getSpacedPoints(META).map((p) => { let h = alturaIsla(p.x, p.z); for (let a = 0; a < 6; a++) h = Math.max(h, alturaIsla(p.x + Math.cos(a) * 0.65, p.z + Math.sin(a) * 0.65)); return V(p.x, h + 0.1, p.z); });
    // un sendero de arena bajo las casillas (una cinta plana que sigue el terreno)
    const fina = new THREE.CatmullRomCurve3(this.puntos).getSpacedPoints(META * 6), vs = [], idx = [];
    fina.forEach((p, k) => {
      const q = fina[Math.min(fina.length - 1, k + 1)], o = fina[Math.max(0, k - 1)];
      const dir = V(q.x - o.x, 0, q.z - o.z).normalize(), lado = V(-dir.z, 0, dir.x).multiplyScalar(0.78);
      for (const sg of [-1, 1]) { const x = p.x + lado.x * sg, z = p.z + lado.z * sg; vs.push(x, Math.max(alturaIsla(x, z), p.y - 0.1) + 0.02, z); }
      if (k) { const a = (k - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    const cinta = new THREE.BufferGeometry(); cinta.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); cinta.setIndex(idx); cinta.computeVertexNormals();
    const sen = new THREE.Mesh(cinta, std('#e2c48c', 1, 0, { side: THREE.DoubleSide })); sen.receiveShadow = true; s.add(sen);
    this.casillas = [];
    this.puntos.forEach((p, i) => {
      const tipo = CASILLAS[i], grande = tipo === 'salida' || tipo === 'meta';
      const g = new THREE.Group(); g.position.copy(p);
      const r = grande ? 0.9 : 0.62;
      const base = malla(new THREE.CylinderGeometry(r, r + 0.08, 0.7, 32), (this.matBase ??= {})[tipo] ??= std(new THREE.Color(COLOR_CASILLA[tipo]).multiplyScalar(0.62), 0.6)); g.add(base);
      const tapa = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 40), new THREE.MeshStandardMaterial({ map: iconoCasilla(tipo, i), roughness: 0.5, emissive: '#000' }));
      base.position.y = -0.25; tapa.rotation.x = -Math.PI / 2; tapa.position.y = 0.105; tapa.receiveShadow = true;
      // que el dibujo mire hacia la siguiente casilla
      const sig = this.puntos[Math.min(META, i + 1)], ant = this.puntos[Math.max(0, i - 1)];
      void sig; void ant; // el dibujo, derecho para la cámara (que mira la isla desde el sur)
      g.add(tapa); s.add(g);
      this.casillas.push({ g, tapa, tipo });
    });
    // barcos y toboganes: un arco punteado hasta su destino
    for (const [de, a] of Object.entries(SALTOS)) {
      const p0 = this.puntos[de], p1 = this.puntos[a], alto = CASILLAS[de] === 'barco' ? 2.4 : 1.4;
      const medio = p0.clone().lerp(p1, 0.5); medio.y += alto;
      const arco = new THREE.QuadraticBezierCurve3(p0.clone().setY(p0.y + 0.2), medio, p1.clone().setY(p1.y + 0.2));
      const puntos = arco.getPoints(40);
      for (let k = 1; k < puntos.length - 1; k += 2) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: COLOR_CASILLA[CASILLAS[de]] }));
        b.position.copy(puntos[k]); s.add(b);
      }
    }
  }

  /** Lo que hay en cada zona: muelle, mercado, taberna y faro, y palmeras por todas partes. */
  decorar() {
    const s = new THREE.Group(); this.scene.add(s); this.decor = s;
    const madera = std('#8a5a32', 0.85), maderaOsc = std('#5a3a20', 0.9);
    const suelo = (x, z) => alturaIsla(x, z);
    const lejos = (x, z, d = 1.7) => this.puntos.every((p) => Math.hypot(p.x - x, p.z - z) > d);
    // ---- el muelle (sur): pasarela al mar, barcas, barriles
    const pas = new THREE.Group(); pas.position.set(-6.5, 0.35, 16.8); s.add(pas);
    for (let k = 0; k < 12; k++) { const t = malla(new THREE.BoxGeometry(2.2, 0.12, 0.42), madera); t.position.set(0, 0.2, k * 0.48); pas.add(t); }
    for (let k = 0; k < 4; k++) for (const x of [-1, 1]) { const p = malla(new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8), maderaOsc); p.position.set(x * 1.05, -0.4, k * 1.8); pas.add(p); }
    const barca = (x, z, rot, vela) => {
      const b = new THREE.Group(); b.position.set(x, 0.05, z); b.rotation.y = rot;
      const casco = malla(new THREE.CylinderGeometry(0.9, 0.9, 3, 16, 1, false, 0, Math.PI), std('#b8483a', 0.6)); casco.rotation.z = Math.PI / 2; casco.rotation.y = Math.PI / 2; casco.scale.set(1, 1, 0.55); b.add(casco);
      const borde = malla(new THREE.BoxGeometry(0.12, 0.12, 3), std('#f2ece2', 0.5)); borde.position.set(0.5, 0, 0); b.add(borde); const b2 = borde.clone(); b2.position.x = -0.5; b.add(b2);
      if (vela) {
        const mastil = malla(new THREE.CylinderGeometry(0.05, 0.06, 3, 8), maderaOsc); mastil.position.y = 1.5; b.add(mastil);
        const v = new THREE.Shape(); v.moveTo(0, 0); v.lineTo(0, 2.4); v.lineTo(1.4, 0.1);
        const tela = malla(new THREE.ShapeGeometry(v), std('#f6efe2', 0.8, 0, { side: THREE.DoubleSide })); tela.position.set(0, 0.4, 0); tela.rotation.y = Math.PI / 2; b.add(tela);
      }
      b.userData.vivo = true; s.add(b); (this.barcas ??= []).push(b); return b;
    };
    barca(-10.5, 18.6, 0.4, true); barca(-2.6, 19.4, -0.3, false); barca(12, 15, 1.2, true);
    for (const [x, z] of [[-3.2, 13.8], [-2.6, 14.3], [6.4, 13.2]]) { const b = malla(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 14), madera); b.position.set(x, suelo(x, z) + 0.35, z); s.add(b); const aro = malla(new THREE.TorusGeometry(0.33, 0.03, 6, 20), std('#3a3a3a', 0.5, 0.6)); aro.rotation.x = Math.PI / 2; aro.position.copy(b.position).add(V(0, 0.18, 0)); s.add(aro); }
    // ---- el mercado (este): puestos con toldos de rayas y fruta
    const rayas = (a, b) => lienzo(128, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(k * 16, 0, 16, 32); } });
    const puesto = (x, z, rot, c1, fruta) => {
      const p = new THREE.Group(); p.position.set(x, suelo(x, z), z); p.rotation.y = rot; s.add(p);
      const mostrador = malla(new RoundedBoxGeometry(2, 0.8, 0.9, 2, 0.06), madera); mostrador.position.y = 0.4; p.add(mostrador);
      for (const [px, pz] of [[-0.95, -0.4], [0.95, -0.4], [-0.95, 0.4], [0.95, 0.4]]) { const pal = malla(new THREE.CylinderGeometry(0.05, 0.05, 2.1, 6), maderaOsc); pal.position.set(px, 1.05, pz); p.add(pal); }
      const toldo = malla(new THREE.BoxGeometry(2.3, 0.08, 1.4), new THREE.MeshStandardMaterial({ map: rayas(c1, '#f6efe2'), roughness: 0.8 })); toldo.position.set(0, 2.15, 0.15); toldo.rotation.x = 0.22; p.add(toldo);
      for (let k = 0; k < 9; k++) { const c = fruta[k % fruta.length]; const f = malla(new THREE.SphereGeometry(0.13, 12, 8), (this.matFruta ??= {})[c] ??= std(c, 0.5)); f.position.set(-0.7 + (k % 5) * 0.35, 0.92 + Math.floor(k / 5) * 0.12, -0.15 + (k > 4 ? 0.18 : 0)); p.add(f); }
    };
    puesto(14.9, 4.9, -1.4, '#c8302a', ['#e8b830', '#c8302a']); puesto(14.6, 0.4, -1.9, '#2a7ab0', ['#7ab04a', '#e8902a']); puesto(7.8, -4.6, 0.2, '#3aa84a', ['#c8302a', '#e8d070']); puesto(1.2, -2.6, 0.6, '#e3a33b', ['#9a4ac8', '#3a9a4a']);
    // ---- la taberna (oeste): casa con tejado, cartel y ventanas con luz
    const tab = new THREE.Group(); tab.position.set(-4.6, suelo(-4.6, -2.8), -2.8); tab.rotation.y = -1.25; s.add(tab);
    const muros = malla(new RoundedBoxGeometry(5.2, 3, 3.8, 2, 0.1), std('#e8dcc4', 0.9)); muros.position.y = 1.5; tab.add(muros);
    const vigas = std('#5a3a20', 0.8); for (const x of [-2.5, 2.5]) { const v = malla(new THREE.BoxGeometry(0.22, 3, 0.22), vigas); v.position.set(x, 1.5, 1.92); tab.add(v); }
    const tejado = malla(new THREE.ConeGeometry(4.3, 2.2, 4), std('#a8442a', 0.7)); tejado.position.y = 4.1; tejado.rotation.y = Math.PI / 4; tejado.scale.set(1.0, 1, 0.75); tab.add(tejado);
    const puerta = malla(new RoundedBoxGeometry(1, 1.8, 0.1, 2, 0.04), maderaOsc); puerta.position.set(0, 0.9, 1.92); tab.add(puerta);
    for (const x of [-1.6, 1.6]) { const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffb84a', emissiveIntensity: 1.6 })); vent.position.set(x, 1.8, 1.91); tab.add(vent); }
    const cartel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshStandardMaterial({ map: lienzo(512, 128, (g) => { g.fillStyle = '#3a2414'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#e3a33b'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#ffd88a'; g.font = `800 76px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TABERNA', 256, 70); }), roughness: 0.7 }));
    cartel.position.set(0, 2.75, 1.95); tab.add(cartel);
    const luzTab = new THREE.PointLight('#ffb060', 8, 8); luzTab.position.set(0, 2, 3); tab.add(luzTab);
    for (const [x, z] of [[-8.6, -0.8], [-13.4, -2.4], [-4.2, 8.8]]) { const m = new THREE.Group(); m.position.set(x, suelo(x, z), z); s.add(m); const pata = malla(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), maderaOsc); pata.position.y = 0.4; m.add(pata); const tapa = malla(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 20), madera); tapa.position.y = 0.8; m.add(tapa); const som = malla(new THREE.ConeGeometry(1.2, 0.5, 12), new THREE.MeshStandardMaterial({ map: rayas('#c8302a', '#f6efe2'), roughness: 0.8 })); som.position.y = 2.1; m.add(som); const palo = malla(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), maderaOsc); palo.position.y = 1.4; m.add(palo); }
    // ---- el faro (norte): torre a rayas sobre la colina, con su luz girando
    const faro = new THREE.Group(); const pf = this.puntos[META]; faro.position.set(pf.x + 1.6, alturaIsla(pf.x + 1.6, pf.z - 1.4), pf.z - 1.4); s.add(faro);
    for (let k = 0; k < 6; k++) { const t = malla(new THREE.CylinderGeometry(1.05 - k * 0.09, 1.12 - k * 0.09, 1, 24), std(k % 2 ? '#c8302a' : '#f6efe2', 0.6)); t.position.y = 0.5 + k; faro.add(t); }
    const balcon = malla(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 24), std('#2a2a30', 0.4, 0.6)); balcon.position.y = 6.06; faro.add(balcon);
    const linterna = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.8, 16), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffe08a', emissiveIntensity: 3 })); linterna.position.y = 6.5; faro.add(linterna);
    const techo = malla(new THREE.ConeGeometry(0.7, 0.7, 16), std('#2a2a30', 0.4, 0.6)); techo.position.y = 7.25; faro.add(techo);
    const haz = new THREE.Mesh(new THREE.ConeGeometry(1.4, 12, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }));
    haz.rotation.z = Math.PI / 2; haz.position.set(6, 0, 0); const giro = new THREE.Group(); giro.position.y = 6.5; giro.userData.vivo = true; giro.add(haz); faro.add(giro); this.hazFaro = giro;
    const luzFaro = new THREE.PointLight('#ffe08a', 12, 14); luzFaro.position.set(0, 6.5, 0); faro.add(luzFaro);
    // ---- el volcán, al fondo: una montaña con cráter que echa humo
    {
      const perfil = []; const R = VOLCAN.r, A = VOLCAN.alto;
      for (let k = 0; k <= 24; k++) { const u = k / 24; perfil.push(new THREE.Vector2(R * (1 - u) ** 1.25 + 0.95 * u, A * Math.sin(u * Math.PI / 2) ** 1.1)); }
      perfil.push(new THREE.Vector2(0.7, A - 0.7), new THREE.Vector2(0.01, A - 0.75));
      const g = new THREE.LatheGeometry(perfil, 48); const pv = g.attributes.position, col = [];
      for (let i = 0; i < pv.count; i++) {
        const x = pv.getX(i), y = pv.getY(i), z = pv.getZ(i), r = Math.hypot(x, z);
        const ruido = 1 + 0.12 * Math.sin(Math.atan2(z, x) * 7 + y) + 0.06 * Math.sin(y * 3.1 + x);
        if (r > 0.9) { pv.setX(i, x * ruido); pv.setZ(i, z * ruido); }
        const u = y / A, c = new THREE.Color(u < 0.28 ? '#5f9c44' : u < 0.42 ? '#7c8a4a' : '#8a6a52').lerp(new THREE.Color('#5a4438'), Math.max(0, u - 0.6) * 1.6);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const monte = malla(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
      monte.position.set(VOLCAN.x, alturaIsla(VOLCAN.x, VOLCAN.z) - 0.6, VOLCAN.z); monte.userData.vivo = true; s.add(monte); // vivo: que no se fusione (perdería sus colores)
      const lava = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff7a2a', emissiveIntensity: 2.4 }));
      lava.rotation.x = -Math.PI / 2; lava.position.set(VOLCAN.x, monte.position.y + VOLCAN.alto - 0.55, VOLCAN.z); s.add(lava);
      const humo = new THREE.Group(); humo.userData.vivo = true; s.add(humo); this.humo = humo;
      const matHumo = new THREE.MeshStandardMaterial({ color: '#e8e2da', roughness: 1, transparent: true, opacity: 0.7, depthWrite: false });
      for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), matHumo.clone()); b.userData.fase = k / 9; humo.add(b); }
      humo.position.copy(lava.position);
    }
    // ---- palmeras y rocas, lejos del camino
    let semilla = 7; const az = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    const tronco = std('#9a7448', 0.9), hoja = std('#3f8a3a', 0.7, 0, { side: THREE.DoubleSide }), roca = std('#8a8478', 0.95);
    let n = 0;
    for (let k = 0; k < 500 && n < 28; k++) {
      const a = az() * Math.PI * 2, r = 3 + az() * 13, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (r > bordeIsla(a) * 0.84 || !lejos(x, z, 2.9) || Math.hypot(x - VOLCAN.x, z - VOLCAN.z) < VOLCAN.r + 0.8 || Math.hypot(x + 4.6, z + 2.8) < 4.4 || Math.hypot(x - ALTURA_FARO.x, z - ALTURA_FARO.z) < 3) continue;
      n++;
      const p = new THREE.Group(); p.position.set(x, suelo(x, z) - 0.05, z); p.rotation.y = az() * 6; s.add(p);
      if (n % 5 === 0) { const rr = malla(new THREE.DodecahedronGeometry(0.5 + az() * 0.5, 0), roca); rr.scale.y = 0.6; p.add(rr); continue; }
      const alto = 2.6 + az() * 1.6, inc = 0.25 + az() * 0.2;
      for (let q = 0; q < 6; q++) { const t = malla(new THREE.CylinderGeometry(0.13 - q * 0.01, 0.15 - q * 0.01, alto / 6 + 0.05, 8), tronco); t.position.set(inc * (q / 6) ** 2 * 1.6, (q + 0.5) * (alto / 6), 0); p.add(t); }
      const copa = V(inc * 1.6, alto, 0);
      for (let q = 0; q < 7; q++) { const h = malla(new THREE.ConeGeometry(0.28, 1.8, 4), hoja); h.scale.set(1, 1, 0.25); h.position.copy(copa); h.rotation.set(0, (q / 7) * Math.PI * 2, 1.15); h.translateY(0.8); p.add(h); }
      for (let q = 0; q < 3; q++) { const c = malla(new THREE.SphereGeometry(0.11, 8, 6), std('#6a4a2a', 0.7)); c.position.copy(copa).add(V(Math.cos(q * 2) * 0.15, -0.12, Math.sin(q * 2) * 0.15)); p.add(c); }
    }
    // ---- cascada: el agua cae del alto del faro a una charca en la meseta
    {
      const X = 3.6, Z = -6.05, arriba = alturaIsla(X, Z - 0.6) + 0.05, abajo = alturaIsla(X, Z + 1.4);
      const texAgua = lienzo(64, 256, (g) => { g.fillStyle = '#5ab8e0'; g.fillRect(0, 0, 64, 256); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.4})`; g.fillRect(Math.random() * 64, Math.random() * 256, 2 + Math.random() * 3, 16 + Math.random() * 40); } });
      texAgua.wrapS = texAgua.wrapT = THREE.RepeatWrapping;
      const agua = new THREE.Mesh(new THREE.PlaneGeometry(1.3, arriba - abajo + 0.2, 1, 6), new THREE.MeshStandardMaterial({ map: texAgua, transparent: true, opacity: 0.9, roughness: 0.2, emissive: '#2a6a8a', emissiveIntensity: 0.25 }));
      agua.position.set(X, (arriba + abajo) / 2, Z + 0.05); agua.rotation.x = -0.12; this.scene.add(agua); this.cascada = texAgua;
      const charca = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshStandardMaterial({ color: '#4aa8d0', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
      charca.rotation.x = -Math.PI / 2; charca.position.set(X, abajo + 0.04, Z + 1.35); this.scene.add(charca);
      const espuma = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 24), new THREE.MeshStandardMaterial({ color: '#f2fbff', roughness: 0.6, transparent: true, opacity: 0.85 }));
      espuma.rotation.x = -Math.PI / 2; espuma.position.set(X, abajo + 0.08, Z + 0.75); espuma.scale.set(1.1, 0.6, 1); this.scene.add(espuma); this.espuma = espuma;
      for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2, x = X + Math.cos(a) * 1.35, z = Z + 1.35 + Math.sin(a) * 1.35; if (z < Z + 0.4) continue; const r = malla(new THREE.DodecahedronGeometry(0.22 + (k % 3) * 0.08, 0), std('#8a8478', 0.95)); r.position.set(x, alturaIsla(x, z) + 0.05, z); r.scale.y = 0.65; s.add(r); }
    }
    // ---- rocas al pie y en el borde de los acantilados, y flores por la hierba
    {
      const roca2 = std('#8f8576', 0.95), flores = ['#f25a7a', '#ffd25a', '#ffffff', '#b98aff', '#ff8a3a'].map((c) => std(c, 0.6)), tallo = std('#3f7a32', 0.8);
      let semilla2 = 21; const az2 = () => ((semilla2 = (semilla2 * 16807) % 2147483647) / 2147483647);
      let nr = 0, nf = 0;
      for (let k = 0; k < 3000 && (nr < 40 || nf < 70); k++) {
        const a = az2() * Math.PI * 2, r = 2 + az2() * 14.5, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (r > bordeIsla(a) * 0.86 || distCamino(x, z) < 1.4 || Math.hypot(x + 4.6, z + 2.8) < 4 || Math.hypot(x - VOLCAN.x, z - VOLCAN.z) < VOLCAN.r + 0.5) continue;
        const pend = Math.abs(alturaIsla(x, z + 0.4) - alturaIsla(x, z - 0.4));
        if (pend > 0.5 && nr < 40) { nr++; const rr = malla(new THREE.DodecahedronGeometry(0.25 + az2() * 0.45, 0), roca2); rr.position.set(x, alturaIsla(x, z), z); rr.rotation.set(az2() * 3, az2() * 3, 0); rr.scale.y = 0.7; s.add(rr); }
        else if (pend < 0.15 && nf < 70) { nf++; const f = new THREE.Group(); f.position.set(x, alturaIsla(x, z), z); s.add(f); for (let q = 0; q < 3; q++) { const t2 = malla(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 4), tallo, false); const dx = (az2() - 0.5) * 0.3, dz = (az2() - 0.5) * 0.3; t2.position.set(dx, 0.11, dz); f.add(t2); const fl = malla(new THREE.SphereGeometry(0.06, 8, 6), flores[(nf + q) % flores.length], false); fl.position.set(dx, 0.24, dz); fl.scale.y = 0.6; f.add(fl); } }
      }
    }
    // ---- nubes y gaviotas (se mueven)
    this.nubes = []; this.gaviotas = [];
    const matNube = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.92 });
    for (let k = 0; k < 7; k++) {
      const n = new THREE.Group(); for (let q = 0; q < 5; q++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + Math.random() * 0.8, 1), matNube); b.position.set((q - 2) * 1.3, Math.random() * 0.6, (Math.random() - 0.5) * 1.2); b.scale.y = 0.6; n.add(b); }
      n.position.set(-40 + k * 13, 13 + Math.random() * 5, -30 + Math.random() * 40); n.userData.v = 0.3 + Math.random() * 0.4; this.scene.add(n); this.nubes.push(n);
    }
    const matAve = new THREE.MeshBasicMaterial({ color: '#f6f2ea', side: THREE.DoubleSide });
    for (let k = 0; k < 4; k++) {
      const g = new THREE.Group();
      for (const sgn of [-1, 1]) { const ala = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.14), matAve); ala.position.x = sgn * 0.25; g.add(ala); g.userData[sgn] = ala; }
      g.userData.fase = k * 1.7; g.userData.r = 10 + k * 3; g.userData.h = 7 + k; this.scene.add(g); this.gaviotas.push(g);
    }
    // ---- los carteles de las zonas
    this.carteles = ZONAS.map((z) => { const c = cartelTexto(z.nombre, { color: '#fff', fondo: 'rgba(20,14,12,.6)', tam: 52 }); const p = this.puntos[Math.min(META, z.desde + 2)]; c.position.copy(p).add(V(0, 2.8, 0)); c.scale.set(3.6, 0.9, 1); s.add(c); return c; });
  }

  /**
   * Junta en una sola malla todo lo que no se mueve y comparte material (palmeras, puestos, la taberna…):
   * cientos de piezas pasan a ser unas pocas, y la isla va fluida también en ordenadores modestos.
   */
  fusionar(raiz) {
    raiz.updateMatrixWorld(true);
    const porMat = new Map(), quitar = [];
    raiz.traverse((m) => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      for (let o = m; o && o !== raiz; o = o.parent) if (o.userData.vivo) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.applyMatrix4(m.matrixWorld);
      const l = porMat.get(m.material) || []; l.push({ g, sombra: m.castShadow }); porMat.set(m.material, l);
      quitar.push(m);
    });
    for (const m of quitar) m.parent.remove(m);
    for (const [mat, l] of porMat) {
      const geo = mergeGeometries(l.map((x) => x.g)); if (!geo) continue;
      const m = new THREE.Mesh(geo, mat); m.castShadow = l.some((x) => x.sombra); m.receiveShadow = true;
      this.scene.add(m);
    }
  }

  // ================================================================ los jugadores
  async ponerJugadores(jugadores) {
    for (const [i, j] of jugadores.entries()) {
      if (this.fichas.has(j.id)) continue;
      const f = { pos: j.pos || 0, anim: [], dados: [], i, mirando: 0, salto: 0 };
      this.fichas.set(j.id, f);
      let obj;
      try { obj = acabadoModelo(clonarModelo((await cargarModelo(this.modelo(j.personaje))).scene), { variante: j.acabado }); }
      catch { obj = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), std(COLORES_JUGADOR[i])); }
      f.m = new Muneco(obj, COLORES_JUGADOR[i]); f.m.raiz.scale.setScalar(1.45);
      f.m.raiz.position.copy(this.sitio(j.id, f.pos));
      this.scene.add(f.m.raiz);
      // entrada: caen del cielo, uno detrás de otro, y botan al llegar
      if (!f.pos) f.anim.push({ a: f.pos, dur: 0.75, tipo: 'caida', espera: 0.35 + i * 0.28 });
    }
  }
  /** Dónde se pone un jugador en su casilla (si hay varios, se reparten). */
  sitio(id, pos) {
    const p = this.puntos[Math.max(0, Math.min(META, pos))].clone();
    const aqui = [...this.fichas.entries()].filter(([, f]) => Math.round(f.pos) === pos).map(([k]) => k);
    if (aqui.length > 1) { const k = aqui.indexOf(id), a = (k / aqui.length) * Math.PI * 2 + 0.6, r = CASILLAS[pos] === 'meta' || pos === 0 ? 0.55 : 0.36; p.x += Math.cos(a) * r; p.z += Math.sin(a) * r; }
    p.y += 0.1; return p;
  }
  sincronizar(jugadores) {
    for (const j of jugadores) { const f = this.fichas.get(j.id); if (f && !f.anim.length && f.pos !== j.pos) { f.pos = j.pos; f.m && f.m.raiz.position.copy(this.sitio(j.id, j.pos)); } }
  }

  // ================================================================ lo que pasa (eventos del servidor)
  /** El jugador se mueve: salta de casilla en casilla (o vuela en barco, o resbala). */
  mover(id, desde, hasta, como, ms) {
    const f = this.fichas.get(id); if (!f) return;
    const pasos = [], dir = Math.sign(hasta - desde), n = Math.abs(hasta - desde), atras = dir < 0 && como !== 'cambio';
    // retroceder siempre empieza con un golpe: se encoge, se marea y sale un «−3» rojo
    if (atras) { pasos.push({ a: desde, dur: 0.5, tipo: 'golpe' }); this.numero(id, `−${n}`, '#ff6a5a'); }
    else if (dir > 0 && como !== 'andar' && como !== 'cambio') this.numero(id, `+${n}`, '#7be07b');
    if (como === 'barco' || como === 'tobogan' || como === 'cambio') pasos.push({ a: hasta, dur: como === 'barco' ? 1.6 : 1.2, tipo: como });
    else if (como === 'viento' || como === 'rayo') { pasos.push({ a: hasta, dur: 0.9, tipo: 'resbalar' }); if (como === 'rayo') this.rayo(id); }
    else for (let k = desde + dir; dir && (dir > 0 ? k <= hasta : k >= hasta); k += dir) pasos.push({ a: k, dur: Math.min(0.3, (ms / 1000) / Math.max(1, n)), tipo: atras ? 'atras' : 'salto', quedan: dir > 0 && como === 'andar' ? Math.abs(hasta - k) : null });
    if (atras) pasos.push({ a: hasta, dur: 1.1, tipo: 'mareo' });
    // a prueba de atascos: si había mucho pendiente (la pestaña estuvo en segundo plano), se salta lo viejo
    if (f.anim.length > 10 || document.hidden) this.saltarAnim(id);
    f.anim.push(...pasos);
    if (document.hidden) this.saltarAnim(id);
  }
  /** Termina de golpe todo lo pendiente de un jugador y lo deja en su sitio (nada se queda a medias). */
  saltarAnim(id) {
    const f = this.fichas.get(id); if (!f) return;
    const ult = f.anim[f.anim.length - 1]; if (ult) f.pos = ult.a;
    f.anim.length = 0; this.contador(f, null);
    if (f.m) { f.m.raiz.scale.setScalar(1.45); f.m.raiz.position.copy(this.sitio(id, f.pos)); f.m.poner('quieto', this.reloj.elapsedTime); }
    if (this.barcoDe === id) this.quitarBarco();
  }
  /** Al volver a la pestaña: todo en su sitio, sin cola de animaciones vieja. */
  ponerAlDia() { for (const id of this.fichas.keys()) this.saltarAnim(id); this.efectos?.forEach((ef) => { try { ef.cada?.(1); ef.fin?.(); } catch { /* nada */ } }); this.efectos = []; this.reloj.getDelta(); }
  /** Un barquito bajo el jugador mientras va en barco. */
  ponerBarco(id) {
    this.quitarBarco();
    const b = new THREE.Group();
    const casco = malla(new THREE.CylinderGeometry(0.55, 0.4, 0.3, 16, 1, false, 0, Math.PI), std('#b8483a', 0.6)); casco.rotation.z = Math.PI; casco.scale.set(1.5, 1, 0.75); casco.position.y = 0.05; b.add(casco);
    const borde = malla(new THREE.BoxGeometry(1.6, 0.06, 0.08), std('#f2ece2', 0.5)); borde.position.y = 0.2; b.add(borde);
    const mastil = malla(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 6), std('#5a3a20', 0.9)); mastil.position.set(-0.25, 0.75, 0); b.add(mastil);
    const v = new THREE.Shape(); v.moveTo(0, 0); v.lineTo(0, 1.05); v.lineTo(0.7, 0.05);
    const vela = malla(new THREE.ShapeGeometry(v), std('#f6efe2', 0.8, 0, { side: THREE.DoubleSide })); vela.position.set(-0.22, 0.2, 0); vela.rotation.y = Math.PI / 2; b.add(vela);
    this.scene.add(b); this.barco = b; this.barcoDe = id;
  }
  quitarBarco() { if (this.barco) { this.scene.remove(this.barco); this.polvo(this.barco.position.clone(), 10); } this.barco = null; this.barcoDe = null; }
  /** Onda que se abre desde una casilla al caer en ella. */
  onda(p, color, r0 = 0.5, r1 = 1.6, ms = 600) {
    const o = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    o.rotation.x = -Math.PI / 2; o.position.copy(p).add(V(0, 0.14, 0)); this.scene.add(o);
    this.efecto(ms, (q) => { const r = r0 + (r1 - r0) * (1 - (1 - q) ** 2); o.scale.setScalar(r); o.material.opacity = 0.9 * (1 - q); }, () => { this.scene.remove(o); o.geometry.dispose(); o.material.dispose(); });
  }
  /** Confeti que cae sobre un punto (al llegar al faro). */
  confeti(p, n = 70) {
    const cols = ['#e0533f', '#e8b830', '#3aa8d8', '#7ad06a', '#e85a9a', '#ffffff'], piezas = [];
    const geo = (this.geoConfeti ??= new THREE.PlaneGeometry(0.12, 0.07));
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide })); m.position.copy(p).add(V((Math.random() - 0.5) * 3, 4 + Math.random() * 3, (Math.random() - 0.5) * 3)); m.userData.v = V((Math.random() - 0.5) * 1.2, -1.2 - Math.random(), (Math.random() - 0.5) * 1.2); m.userData.g = V(Math.random() * 8, Math.random() * 8, 0); this.scene.add(m); piezas.push(m); }
    let ult = performance.now();
    this.efecto(4200, () => { const ahora = performance.now(), dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora; for (const m of piezas) { m.position.addScaledVector(m.userData.v, dt); m.position.x += Math.sin(ahora / 300 + m.id) * dt * 0.6; m.rotation.x += m.userData.g.x * dt; m.rotation.y += m.userData.g.y * dt; } }, () => piezas.forEach((m) => { this.scene.remove(m); m.material.dispose(); }));
  }
  /** Un número que sube y se desvanece encima de un jugador («+3», «−2»…). */
  numero(id, texto, color) {
    const f = this.fichas.get(id); if (!f?.m) return;
    const sp = cartelTexto(texto, { color, fondo: 'rgba(20,14,12,.78)', tam: 84, ancho: 256 }); sp.scale.set(1.6, 0.8, 1); this.scene.add(sp);
    this.efecto(1500, (q) => { const c = f.m.cabezaMundo(); sp.position.copy(c).add(V(0, 1.5 + q * 1.0, 0)); sp.material.opacity = q < 0.75 ? 1 : 1 - (q - 0.75) * 4; const z = q < 0.15 ? 0.4 + q / 0.15 * 0.8 : 1.2 - Math.min(0.2, (q - 0.15) * 2); sp.scale.set(1.6 * z, 0.8 * z, 1); }, () => this.scene.remove(sp));
  }
  /** Cuántas casillas le quedan: un círculo con el número encima de la cabeza, que baja a cada salto. */
  contador(f, n) {
    if (f.cont?.n === n) return;
    if (f.cont) this.scene.remove(f.cont);
    f.cont = null; if (n == null || n <= 0) return;
    const tex = lienzo(128, 128, (g) => { g.fillStyle = '#fbf8f2'; g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1a1310'; g.stroke(); g.fillStyle = '#1a1310'; g.font = `800 72px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 70); });
    f.cont = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false })); f.cont.scale.setScalar(0.95); f.cont.renderOrder = 11; f.cont.n = n; f.cont.t0 = performance.now(); this.scene.add(f.cont);
  }
  /** Polvo al caer: bolitas que se abren y se desvanecen. */
  polvo(p, n = 6) {
    const mat = (this.matPolvo ??= new THREE.MeshStandardMaterial({ color: '#f1e3c6', roughness: 1, transparent: true, depthWrite: false }));
    const bolas = []; for (let k = 0; k < n; k++) { const b = new THREE.Mesh((this.geoPolvo ??= new THREE.IcosahedronGeometry(0.16, 0)), mat.clone()); const a = (k / n) * Math.PI * 2 + Math.random(); b.userData.d = V(Math.cos(a), 0.35 + Math.random() * 0.3, Math.sin(a)); b.position.copy(p); this.scene.add(b); bolas.push(b); }
    this.efecto(650, (q) => bolas.forEach((b) => { b.position.copy(p).addScaledVector(b.userData.d, q * 0.9); b.scale.setScalar(0.6 + q * 1.4); b.material.opacity = 0.85 * (1 - q); }), () => bolas.forEach((b) => this.scene.remove(b)));
  }
  /** Estrellitas dando vueltas alrededor de la cabeza (mareo). */
  estrellas(f, dur = 1300) {
    const g = new THREE.Group(); this.scene.add(g);
    const forma = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.1 : 0.24, a = (k / 10) * Math.PI * 2 + Math.PI / 2; k ? forma.lineTo(Math.cos(a) * r, Math.sin(a) * r) : forma.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const geo = new THREE.ShapeGeometry(forma), mat = new THREE.MeshBasicMaterial({ color: '#ffd84a', side: THREE.DoubleSide, transparent: true, depthTest: false });
    for (let k = 0; k < 4; k++) { const e = new THREE.Mesh(geo, mat); e.renderOrder = 9; g.add(e); }
    this.efecto(dur, (q) => { const c = f.m.cabezaMundo(); g.position.copy(c).add(V(0, 0.55, 0)); g.children.forEach((e, k) => { const a = q * Math.PI * 5 + (k / 4) * Math.PI * 2; e.position.set(Math.cos(a) * 0.5, Math.sin(a * 2) * 0.06, Math.sin(a) * 0.5); e.lookAt(this.cam.position); }); mat.opacity = q > 0.8 ? (1 - q) * 5 : 1; }, () => this.scene.remove(g));
  }
  /** Los dados encima de la cabeza: girando mientras espera, y luego enseñan lo que han sacado. */
  dadosGirando(id, n) {
    this.quitarDados();
    const f = this.fichas.get(id); if (!f) return;
    for (let k = 0; k < n; k++) {
      const d = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.56, 0.56, 4, 0.1), texDado.map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.06 })));
      d.castShadow = true; d.renderOrder = 5;
      d.userData = { k, n, valor: null, giro: V(4 + Math.random() * 4, 3 + Math.random() * 4, 2 + Math.random() * 3) };
      this.scene.add(d); this.dados.push(d);
    }
    this.dadosDe = id;
  }
  dados = [];
  quitarDados() { this.dados.forEach((d) => this.scene.remove(d)); this.dados = []; }
  /** El servidor dice qué ha salido: los dados saltan hacia la cámara, dan vueltas y caen enseñando su número. */
  dadosSacados(id, valores) {
    if (this.dadosDe !== id || this.dados.length !== valores.length) this.dadosGirando(id, valores.length);
    const ahora = performance.now();
    this.dados.forEach((d, k) => { Object.assign(d.userData, { valor: valores[k], tPara: ahora, de: d.position.clone() }); });
    this.chispas.explosion(this.fichas.get(id).m.cabezaMundo().add(V(0, 1.4, 0)), 18, 2.2);
    clearTimeout(this.tDados);
    this.tDados = setTimeout(() => { if (this.dadosDe === id) { this.quitarDados(); this.dadosDe = null; } }, 1500);
  }
  /** Una casilla «hace algo»: brilla y suelta chispas de su color. */
  efectoCasilla(i, que) {
    const c = this.casillas[i]; if (!c) return;
    c.brillo = performance.now();
    const p = this.puntos[i].clone().add(V(0, 0.4, 0));
    this.chispas.explosion(p, que === 'tormenta' ? 60 : 36, que === 'meta' ? 5 : 3);
  }
  fuegos() {
    const p = this.puntos[META];
    this.confeti(p.clone());
    for (let k = 0; k < 6; k++) setTimeout(() => this.chispas.explosion(p.clone().add(V((Math.random() - 0.5) * 6, 5 + Math.random() * 3, (Math.random() - 0.5) * 4)), 50, 5), k * 380);
  }
  animo(id, estado, s = 1.6) { const f = this.fichas.get(id); if (!f?.m) return; f.m.poner(estado, this.reloj.elapsedTime); clearTimeout(f.tAnimo); f.tAnimo = setTimeout(() => f.m.poner('quieto', this.reloj.elapsedTime), s * 1000); }

  // ================================================================ objetos, trampas y eventos
  /** Efectos que duran un rato: { t0, dur, cada(q), fin() } */
  efecto(dur, cada, fin) { (this.efectos ??= []).push({ t0: performance.now(), dur, cada, fin }); }
  ponerTrampas(mapa) {
    this.trampasM ??= new Map();
    for (const [c, m] of this.trampasM) if (!mapa[c]) { this.scene.remove(m); this.trampasM.delete(c); this.chispas.explosion(this.puntos[c].clone().add(V(0, 0.3, 0)), 30, 3); }
    for (const c of Object.keys(mapa)) {
      if (this.trampasM.has(c) || !this.puntos[c]) continue;
      const g = new THREE.Group(); g.position.copy(this.puntos[c]).add(V(0, 0.14, 0));
      const aro = malla(new THREE.TorusGeometry(0.42, 0.06, 8, 28), std('#5a5a62', 0.35, 0.8)); aro.rotation.x = Math.PI / 2; g.add(aro);
      for (let k = 0; k < 10; k++) { const d = malla(new THREE.ConeGeometry(0.05, 0.2, 5), std('#c9ccd2', 0.3, 0.9)); const a = (k / 10) * Math.PI * 2; d.position.set(Math.cos(a) * 0.42, 0.1, Math.sin(a) * 0.42); g.add(d); }
      const luz = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: '#e0533f', transparent: true, opacity: 0.35 })); luz.rotation.x = -Math.PI / 2; luz.position.y = -0.02; g.add(luz);
      this.scene.add(g); this.trampasM.set(c, g);
    }
  }
  rayo(id) {
    const f = this.fichas.get(id); if (!f?.m) return;
    const p = f.m.raiz.position.clone(), puntos = [];
    for (let k = 0; k <= 10; k++) puntos.push(V(p.x + (k && k < 10 ? (Math.random() - 0.5) * 0.9 : 0), p.y + 12 - k * 1.2, p.z + (k && k < 10 ? (Math.random() - 0.5) * 0.9 : 0)));
    const linea = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos, false, 'catmullrom', 0), 40, 0.09, 5), new THREE.MeshBasicMaterial({ color: '#fff7c0', transparent: true }));
    this.scene.add(linea);
    const flash = new THREE.PointLight('#fff2b0', 80, 20); flash.position.copy(p).add(V(0, 3, 0)); this.scene.add(flash);
    this.chispas.explosion(p.clone().add(V(0, 0.5, 0)), 60, 5);
    this.efecto(600, (q) => { linea.material.opacity = (1 - q) * (Math.random() < 0.7 ? 1 : 0.2); flash.intensity = 80 * (1 - q); }, () => { this.scene.remove(linea, flash); });
    this.animo(id, 'caer', 1.4);
  }
  efectoObjeto(id, que, casilla) {
    const f = this.fichas.get(id); if (!f?.m) return;
    const cab = f.m.cabezaMundo();
    if (que === 'trampa') this.chispas.explosion(this.puntos[casilla]?.clone().add(V(0, 0.4, 0)) || cab, 30, 2.5);
    else this.chispas.explosion(cab.add(V(0, 0.4, 0)), 50, 3.5);
    this.animo(id, 'celebrar', 1.5);
  }
  efectoEvento(que, primero) {
    const s = this.scene;
    if (que === 'ola') {
      const ola = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 44, 32, 1, true, 0, Math.PI), std('#4aa8d8', 0.15, 0.1, { transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      ola.rotation.z = Math.PI / 2; ola.rotation.y = Math.PI / 2; s.add(ola);
      const espuma = new THREE.Mesh(new THREE.BoxGeometry(44, 0.4, 0.8), std('#f2fbff', 0.6)); s.add(espuma);
      this.efecto(3200, (q) => { const z = 24 - q * 50, h = Math.sin(Math.min(1, q * 1.6) * Math.PI) * 1.4 + 0.2; ola.position.set(0, h - 1.2, z); espuma.position.set(0, h + 1.5, z + 0.2); if (Math.random() < 0.5) this.chispas.explosion(V((Math.random() - 0.5) * 30, h + 1.2, z), 3, 2); }, () => s.remove(ola, espuma));
    }
    if (que === 'tiburon') {
      const f = this.fichas.get(primero); if (!f?.m) return;
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.2, 0.9, 0.9, 1.3); sh.quadraticCurveTo(0.7, 0.6, 1.1, 0); sh.closePath();
      const aleta = malla(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), std('#5a6a7a', 0.5)); s.add(aleta);
      const c = f.m.raiz.position.clone();
      this.efecto(3600, (q) => { const a = q * Math.PI * 4; aleta.position.set(c.x + Math.cos(a) * 1.8, c.y - 0.3 + Math.min(1, q * 4) * 0.3, c.z + Math.sin(a) * 1.8); aleta.rotation.y = -a; }, () => s.remove(aleta));
      setTimeout(() => this.animo(primero, 'caer', 1.5), 1400);
    }
    if (que === 'lluvia') {
      const dados = [];
      for (let k = 0; k < 36; k++) { const d = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.06), texDado.map((t) => new THREE.MeshStandardMaterial({ map: t }))); d.position.set((Math.random() - 0.5) * 28, 14 + Math.random() * 10, (Math.random() - 0.5) * 26); d.userData.v = 0; d.userData.r = V(Math.random() * 6, Math.random() * 6, 0); s.add(d); dados.push(d); }
      this.efecto(3800, () => { for (const d of dados) { const suelo = alturaIsla(d.position.x, d.position.z) + 0.2; d.userData.v -= 0.012; d.position.y = Math.max(suelo, d.position.y + d.userData.v * 1.6); if (d.position.y <= suelo) d.userData.v = Math.abs(d.userData.v) * 0.3; else { d.rotation.x += d.userData.r.x * 0.016; d.rotation.y += d.userData.r.y * 0.016; } } }, () => dados.forEach((d) => s.remove(d)));
    }
    if (que === 'regalos') for (const [, f] of this.fichas) {
      if (!f.m) continue;
      const caja = new THREE.Group(); const b = malla(new RoundedBoxGeometry(0.6, 0.5, 0.6, 2, 0.05), std('#e85a9a', 0.5)); caja.add(b);
      const cinta = malla(new THREE.BoxGeometry(0.64, 0.52, 0.12), std('#ffd25a', 0.4)); caja.add(cinta); const cinta2 = cinta.clone(); cinta2.rotation.y = Math.PI / 2; caja.add(cinta2);
      s.add(caja); const p = f.m.cabezaMundo().add(V(0, 1.2, 0));
      this.efecto(2200, (q) => { caja.position.copy(p).add(V(0, Math.sin(q * 6) * 0.1 - (1 - Math.min(1, q * 3)) * 2, 0)); caja.rotation.y = q * 6; caja.scale.setScalar(q > 0.85 ? 1 + (q - 0.85) * 6 : 1); }, () => { s.remove(caja); this.chispas.explosion(p, 40, 4); });
    }
    if (que === 'remolino' || que === 'viento') {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(que === 'viento' ? 14 : 4, 0.12, 8, 64), new THREE.MeshBasicMaterial({ color: que === 'viento' ? '#e8fff4' : '#b9a6ff', transparent: true, opacity: 0.6 }));
      aro.rotation.x = Math.PI / 2; aro.position.y = 2; s.add(aro);
      this.efecto(2600, (q) => { aro.rotation.z = q * 12; aro.scale.setScalar(0.4 + q); aro.material.opacity = 0.6 * (1 - q); }, () => s.remove(aro));
    }
  }

  // ================================================================ la cámara
  seguir(id) { this.camModo = 'seguir'; this.camId = id; }
  turno(id) { this.turnoDe = id; if (this.anillo) this.anillo.visible = !!id; }
  vista() { this.camModo = 'vista'; }
  alternarVista() { this.camModo = this.camModo === 'vista' ? (this.camId ? 'seguir' : 'vista') : 'vista'; return this.camModo; }

  // ================================================================ cada fotograma
  tic() {
    if (this.parado || !this.scene || !this.chispas) return;
    const dtReal = this.reloj.getDelta(), dt = Math.min(0.05, dtReal), t = this.reloj.elapsedTime, ahora = performance.now();
    if (dtReal < 0.5) this.medirFps(dtReal);
    // el mar se mueve
    this.uMar.value = t;
    this.barcas?.forEach((b, k) => { b.rotation.z = Math.sin(t * 1.1 + k) * 0.05; b.position.y = 0.05 + Math.sin(t * 1.3 + k * 2) * 0.06; });
    if (this.hazFaro) this.hazFaro.rotation.y = t * 0.8;
    if (this.cascada) this.cascada.offset.y = (t * 1.2) % 1;
    if (this.espuma) this.espuma.scale.set(1.1 + Math.sin(t * 6) * 0.06, 0.6 + Math.cos(t * 5) * 0.05, 1);
    this.nubes?.forEach((n) => { n.position.x += dt * n.userData.v; if (n.position.x > 55) n.position.x = -55; });
    this.gaviotas?.forEach((g) => { const u = g.userData, a = t * 0.25 + u.fase; g.position.set(Math.cos(a) * u.r, u.h + Math.sin(t + u.fase) * 0.4, Math.sin(a) * u.r - 2); g.rotation.y = -a; const b = Math.sin(t * 7 + u.fase) * 0.5; u[-1].rotation.z = b; u[1].rotation.z = -b; u[-1].position.y = Math.sin(b) * 0.1; u[1].position.y = Math.sin(b) * 0.1; });
    this.humo?.children.forEach((b) => { const u = (t * 0.12 + b.userData.fase) % 1; b.position.set(Math.sin(u * 5 + b.userData.fase * 9) * 0.5 + u * 1.6, u * 5, Math.cos(u * 4) * 0.3); b.scale.setScalar(0.5 + u * 1.8); b.material.opacity = 0.7 * Math.sin(u * Math.PI); });
    // casillas que brillan
    for (const c of this.casillas) { const b = c.brillo ? Math.max(0, 1 - (ahora - c.brillo) / 1500) : 0; c.tapa.material.emissive.setRGB(b * 0.6, b * 0.5, b * 0.3); c.g.position.y = this.puntos[this.casillas.indexOf(c)].y + Math.sin(b * Math.PI) * 0.12; }
    // los jugadores
    for (const [id, f] of this.fichas) {
      if (!f.m) continue;
      const m = f.m, a = f.anim[0];
      if (a) {
        a.t0 ??= t; a.de ??= m.raiz.position.clone();
        const q = Math.min(1, (t - a.t0) / a.dur), destino = (f.pos = a.a, this.sitio(id, a.a));
        if (a.espera > 0) { a.espera -= dt; m.raiz.visible = false; m.update(t); continue; }
        m.raiz.visible = true;
        if (a.q0 == null) {
          a.q0 = 1;
          if (a.tipo === 'barco') this.ponerBarco(id);
          if (a.tipo === 'cambio') { this.polvo(m.raiz.position.clone(), 10); this.chispas.explosion(m.cabezaMundo(), 20, 3); }
          if (a.tipo === 'golpe') { this.polvo(m.raiz.position.clone(), 8); this.chispas.explosion(m.cabezaMundo(), 14, 2); }
          if (a.tipo === 'mareo') this.estrellas(f, a.dur * 1000 + 200);
          if (a.tipo === 'tobogan' || a.tipo === 'resbalar') this.estrellas(f, (a.dur + 0.9) * 1000);
          this.contador(f, a.quedan == null ? null : a.quedan + 1);
        }
        const p = a.de.clone().lerp(destino, a.tipo === 'resbalar' ? 1 - (1 - q) ** 2 : a.tipo === 'golpe' || a.tipo === 'mareo' || a.tipo === 'caida' ? 0 : a.tipo === 'barco' || a.tipo === 'cambio' ? q * q * (3 - 2 * q) : q);
        if (a.tipo === 'caida') { const u = Math.min(1, q / 0.7); p.y += (1 - u * u) * 7 + (q > 0.7 ? Math.sin((q - 0.7) / 0.3 * Math.PI) * 0.35 : 0); }
        const alto = a.tipo === 'salto' ? 0.55 : a.tipo === 'atras' ? 0.32 : a.tipo === 'barco' ? 3.2 : a.tipo === 'cambio' ? 2.2 : a.tipo === 'tobogan' ? 1.4 : a.tipo === 'resbalar' ? 0.25 : 0;
        p.y += Math.sin(q * Math.PI) * alto;
        // aplastarse al aterrizar y estirarse en el aire; el golpe es un «chof» con temblor
        let sx = 1, sy = 1;
        if (a.tipo === 'salto' || a.tipo === 'atras') { const s1 = Math.sin(q * Math.PI); sy = 1 + s1 * 0.12 - (q > 0.85 ? (q - 0.85) * 1.6 : 0); sx = 1 / Math.sqrt(sy); }
        if (a.tipo === 'golpe') { const s1 = Math.sin(q * Math.PI); sy = 1 - s1 * 0.35; sx = 1 + s1 * 0.25; p.x += Math.sin(q * 60) * 0.06 * (1 - q); }
        if (a.tipo === 'caida' && q > 0.68 && q < 0.85) { const s1 = Math.sin((q - 0.68) / 0.17 * Math.PI); sy = 1 - s1 * 0.3; sx = 1 + s1 * 0.2; }
        if (a.tipo === 'cambio') { const s1 = Math.sin(q * Math.PI); sx = sy = 1 - s1 * 0.5; f.mirando += dt * 20 * s1; }
        if (this.barcoDe === id && this.barco) { this.barco.position.copy(p).add(V(0, -0.2, 0)); this.barco.rotation.y = f.mirando - Math.PI / 2; this.barco.rotation.z = Math.sin(t * 6) * 0.08; }
        m.raiz.scale.set(1.45 * sx, 1.45 * sy, 1.45 * sx);
        m.raiz.position.copy(p);
        const dx = destino.x - a.de.x, dz = destino.z - a.de.z;
        // al retroceder sigue mirando hacia delante (va de espaldas, como empujado)
        if (Math.hypot(dx, dz) > 0.01 && !['resbalar', 'atras', 'golpe', 'mareo'].includes(a.tipo)) f.mirando = Math.atan2(dx, dz);
        if (a.tipo === 'atras' && Math.hypot(dx, dz) > 0.01) f.mirando = Math.atan2(-dx, -dz);
        if (a.tipo === 'tobogan' || a.tipo === 'resbalar') f.mirando += dt * 14 * (1 - q); // da vueltas como una peonza
        if (a.tipo === 'mareo') f.mirando = f.mirandoBase + Math.sin(q * Math.PI * 4) * 0.5 * (1 - q);
        m.poner(a.tipo === 'resbalar' || a.tipo === 'tobogan' || a.tipo === 'golpe' ? 'caer' : a.tipo === 'barco' ? 'contento' : 'quieto', t);
        if (q >= 1) {
          f.anim.shift();
          if (a.tipo === 'salto') this.chispas.explosion(destino.clone().add(V(0, 0.1, 0)), 3, 0.8);
          if (a.quedan != null) this.contador(f, a.quedan);
          if (a.tipo === 'atras') this.polvo(destino.clone().add(V(0, 0.05, 0)), 4);
          if (a.tipo === 'tobogan' || a.tipo === 'resbalar') this.polvo(destino.clone().add(V(0, 0.05, 0)), 9);
          if (a.tipo === 'barco') this.quitarBarco();
          if (a.tipo === 'caida') { this.polvo(destino.clone().add(V(0, 0.05, 0)), 10); this.onda(destino, '#ffffff', 0.4, 1.4); }
          if (a.tipo === 'cambio') { this.polvo(destino.clone().add(V(0, 0.05, 0)), 10); this.chispas.explosion(destino.clone().add(V(0, 0.8, 0)), 20, 3); }
          if (!f.anim.length && ['salto', 'barco', 'tobogan', 'resbalar', 'cambio'].includes(a.tipo)) { const c = this.casillas[a.a]; if (c) this.onda(this.puntos[a.a], COLOR_CASILLA[c.tipo] || '#ffffff'); }
          if (f.anim[0]?.tipo === 'mareo') f.mirandoBase = Math.atan2(this.cam.position.x - p.x, this.cam.position.z - p.z);
          if (!f.anim.length) { this.contador(f, null); m.raiz.scale.setScalar(1.45); m.poner('quieto', t); f.mirando = Math.atan2(this.cam.position.x - p.x, this.cam.position.z - p.z); }
        }
      }
      m.raiz.rotation.y = lerpAng(m.raiz.rotation.y, f.mirando, 0.18);
      if (id === this.turnoDe) {
        if (!this.anillo) { this.anillo = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.6, 40), new THREE.MeshBasicMaterial({ color: '#ffd25a', transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.anillo.rotation.x = -Math.PI / 2; this.anillo.renderOrder = 3; this.scene.add(this.anillo); }
        this.anillo.visible = m.raiz.visible; this.anillo.position.set(m.raiz.position.x, this.puntos[Math.max(0, Math.min(META, Math.round(f.pos)))].y + 0.13, m.raiz.position.z);
        const lat = 1 + Math.sin(t * 5) * 0.08; this.anillo.scale.setScalar(lat); this.anillo.material.opacity = 0.65 + Math.sin(t * 5) * 0.25;
      }
      m.update(t);
      if (f.cont) { f.cont.position.copy(m.cabezaMundo()).add(V(0, 1.35, 0)); const z = Math.min(1, (ahora - f.cont.t0) / 140); f.cont.scale.setScalar(0.95 * (0.6 + 0.4 * z) * (1 + (1 - z) * 0.4)); }
    }
    // los dados: girando sobre la cabeza mientras espera; al tirar, vuelan delante de la cámara, en grande
    const fd = this.dadosDe && this.fichas.get(this.dadosDe);
    if (fd?.m) {
      const cab = fd.m.cabezaMundo(), n = this.dados.length;
      const derecha = V(1, 0, 0).applyQuaternion(this.cam.quaternion);
      this.dados.forEach((d, k) => {
        const u = d.userData, x = (k - (n - 1) / 2);
        if (u.valor == null) {
          d.position.copy(cab).addScaledVector(derecha, x * 0.8).add(V(0, 1.3 + Math.sin(t * 5 + k) * 0.1, 0));
          d.rotation.x += dt * u.giro.x; d.rotation.y += dt * u.giro.y; d.rotation.z += dt * u.giro.z;
          d.scale.setScalar(1);
        } else {
          // el golpe: el dado da un saltito, frena y se queda enseñando su número a la cámara, encima de la cabeza
          const q = Math.min(1, (ahora - u.tPara) / 420);
          const meta = cab.clone().addScaledVector(derecha, x * 0.8).add(V(0, 1.45, 0));
          d.position.copy(meta).add(V(0, Math.sin(q * Math.PI) * 0.55, 0));
          if (q < 1) { d.rotation.x += dt * 16 * (1 - q); d.rotation.y += dt * 12 * (1 - q); }
          const [rx, ry] = GIRO_CARA[u.valor];
          const cara = this.cam.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')));
          d.quaternion.slerp(cara, q < 1 ? 0.12 : 0.35);
          const rebote = Math.max(0, 1 - (ahora - u.tPara - 420) / 300);
          d.scale.setScalar(1 + Math.sin(Math.min(1, rebote) * Math.PI) * 0.22 * (q >= 1 ? 1 : 0));
        }
      });
    }
    if (this.efectos?.length) this.efectos = this.efectos.filter((ef) => { const q = Math.min(1, (ahora - ef.t0) / ef.dur); try { ef.cada?.(q); } catch { /* un efecto roto no para la isla */ } if (q >= 1) { ef.fin?.(); return false; } return true; });
    this.chispas.update(dt);
    // la cámara
    let obj, pos;
    if (this.camModo === 'seguir' && this.fichas.get(this.camId)?.m) {
      obj = this.fichas.get(this.camId).m.raiz.position.clone().add(V(0, 0.8, 0));
      // mira la isla desde fuera hacia dentro, un poco de lado, para ver hacia dónde va
      const fuera = V(obj.x, 0, obj.z); if (fuera.length() < 1) fuera.set(0, 0, 1); fuera.normalize();
      pos = obj.clone().add(fuera.multiplyScalar(9.5 * this.zoom)).add(V(0, 8.5 * this.zoom, 0));
    } else if (this.camModo === 'fija' && this.__fija) { pos = V(...this.__fija[0]); obj = V(...this.__fija[1]); } // solo para pruebas
    else { obj = V(0, 0.8, -3); pos = V(0, 25 * this.zoom, 27 * this.zoom); }
    const k = 1 - Math.exp(-dt * 3.2); this.camObj.lerp(obj, k * 1.2); this.camPos.lerp(pos, k);
    this.cam.position.copy(this.camPos); this.cam.lookAt(this.camObj);
    this.angCam = Math.atan2(this.cam.position.x - this.camObj.x, this.cam.position.z - this.camObj.z);
    this.carteles?.forEach((c) => { c.visible = this.camModo === 'vista'; });
    this.r.render(this.scene, this.cam);
  }

  /** Dónde está un jugador en la pantalla (para poner su nombre encima). */
  enPantalla(id) {
    const f = this.fichas.get(id); if (!f?.m) return null;
    const v = f.m.cabezaMundo().add(V(0, 0.5, 0)).project(this.cam);
    if (v.z > 1) return null;
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }
  get zonaDe() { return zonaDe; }
}
