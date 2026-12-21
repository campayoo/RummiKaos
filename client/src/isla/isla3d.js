// isla3d.js — La Isla Fiesta en 3D: una isla grande con su pueblo y su puerto, el faro sobre el cabo,
// la colina de los molinos, el bosque, el río con su puente rojo, la playa y el volcán (la meta, arriba del todo).
// El camino de casillas se divide en dos cruces. Los personajes saltan de casilla en casilla, los dados
// salen encima de la cabeza y la cámara sigue al que juega.
// Solo dibuja: lo que pasa lo dice el servidor (server/isla.js) con eventos «isla».
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Muneco, Chispas, cargarModelo, clonarModelo, acabadoModelo, COLORES_JUGADOR } from '../fiesta/escenario.js';
import { calidadInicial } from '../mundo.js';
import { NODOS, CASILLAS, META, SALIDA, ZONAS, COLOR_CASILLA, zonaDe } from '../../../server/isla_mapa.js';
import { alturaIsla, alturaCasilla, alturaVolcan, costa, distCamino, distRio, sobreRio, CAMINO, RIO, VOLCAN, FARO, PUEBLO, PUERTO, MOLINOS, CASCADA, suave } from './terreno.js';

export { alturaIsla };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, rug = 0.75, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: metal, ...extra });
const malla = (geo, mat, sombra = true) => { const m = new THREE.Mesh(geo, typeof mat === 'string' ? std(mat) : mat); m.castShadow = sombra; m.receiveShadow = true; return m; };
const FUENTE = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const lerpAng = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * k; };
const ESCALA = 1.45; // tamaño de los personajes en la isla

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** El dibujo de encima de cada casilla. */
function iconoCasilla(tipo, i) {
  return lienzo(128, 128, (g) => {
    g.fillStyle = COLOR_CASILLA[tipo] || '#4a7ab8'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round'; g.lineJoin = 'round';
    const texto = (t, tam, y = 68) => { g.font = `800 ${tam}px ${FUENTE}`; g.fillText(t, 64, y); };
    const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    switch (tipo) {
      case 'salida': texto('SALIDA', 30); break;
      case 'meta': g.fillStyle = '#7a4a00'; texto('META', 36); break;
      case 'mas': texto('+3', 58); break;
      case 'menos': texto('−3', 58); break;
      case 'dado': { g.fillRect(34, 34, 60, 60); g.fillStyle = '#c8901a'; for (const [x, y] of [[48, 48], [64, 64], [80, 80], [80, 48], [48, 80]]) circ(x, y, 6.5); break; }
      case 'cambio': g.lineWidth = 9; g.beginPath(); g.moveTo(30, 50); g.lineTo(94, 50); g.moveTo(80, 36); g.lineTo(96, 50); g.lineTo(80, 64); g.moveTo(98, 80); g.lineTo(34, 80); g.moveTo(48, 66); g.lineTo(32, 80); g.lineTo(48, 94); g.stroke(); break;
      case 'tormenta': g.beginPath(); for (const [x, y, r] of [[48, 58, 18], [68, 50, 22], [86, 60, 16], [64, 64, 18]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill(); g.fillStyle = '#ffd25a'; g.beginPath(); g.moveTo(66, 74); g.lineTo(54, 98); g.lineTo(66, 94); g.lineTo(60, 114); g.lineTo(80, 86); g.lineTo(68, 88); g.lineTo(76, 74); g.fill(); break;
      case 'barco': g.beginPath(); g.moveTo(64, 24); g.lineTo(64, 84); g.lineTo(96, 84); g.closePath(); g.fill(); g.beginPath(); g.moveTo(60, 34); g.lineTo(60, 84); g.lineTo(34, 84); g.closePath(); g.fill(); g.beginPath(); g.moveTo(28, 90); g.lineTo(100, 90); g.lineTo(88, 104); g.lineTo(40, 104); g.closePath(); g.fill(); break;
      case 'tobogan': g.lineWidth = 10; g.beginPath(); g.moveTo(32, 34); g.bezierCurveTo(100, 34, 30, 92, 92, 92); g.stroke(); g.beginPath(); g.moveTo(78, 80); g.lineTo(96, 93); g.lineTo(78, 104); g.stroke(); break;
      case 'regalo': g.fillRect(36, 54, 56, 44); g.fillRect(32, 42, 64, 14); g.fillStyle = COLOR_CASILLA.regalo; g.fillRect(59, 42, 10, 56); g.fillStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.ellipse(52, 36, 12, 8, -0.4, 0, Math.PI * 2); g.ellipse(76, 36, 12, 8, 0.4, 0, Math.PI * 2); g.stroke(); break;
      case 'tienda': g.beginPath(); g.moveTo(34, 50); g.lineTo(94, 50); g.lineTo(88, 104); g.lineTo(40, 104); g.closePath(); g.fill(); g.lineWidth = 7; g.beginPath(); g.arc(64, 50, 16, Math.PI, 0); g.stroke(); g.fillStyle = COLOR_CASILLA.tienda; texto('€', 34, 80); break;
      case 'desafio': g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(64, 64, 18, 0, Math.PI * 2); g.stroke(); circ(64, 64, 7); g.beginPath(); g.moveTo(64, 22); g.lineTo(64, 106); g.stroke(); break;
      case 'cofres': g.fillRect(30, 58, 68, 38); g.beginPath(); g.moveTo(30, 58); g.quadraticCurveTo(64, 26, 98, 58); g.fill(); g.fillStyle = COLOR_CASILLA.cofres; g.fillRect(58, 54, 12, 16); g.fillStyle = '#ffd25a'; g.fillRect(28, 56, 72, 6); break;
      case 'pregunta': texto('?', 84, 72); break;
      case 'apuesta': g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 32, 0, Math.PI * 2); g.stroke(); texto('½', 44, 68); break;
      case 'canon': g.beginPath(); g.ellipse(70, 56, 34, 16, -0.5, 0, Math.PI * 2); g.fill(); circ(52, 86, 18); g.fillStyle = COLOR_CASILLA.canon; circ(52, 86, 7); break;
      case 'tele': g.lineWidth = 7; g.beginPath(); for (let k = 0; k < 60; k++) { const a = k * 0.32, r = 6 + k * 0.6; const x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); break;
      default: g.fillStyle = 'rgba(255,255,255,.75)'; texto(String(i), 40);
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
/** Giro que deja la cara `n` mirando a la cámara (+z). Comprobado cara a cara: el 1 y el 6 iban al revés. */
export const GIRO_CARA = { 1: [Math.PI / 2, 0], 6: [-Math.PI / 2, 0], 2: [0, 0], 5: [0, Math.PI], 3: [0, -Math.PI / 2], 4: [0, Math.PI / 2] };

// cómo se mueve cada tipo de salto (duración en segundos)
const DUR = { barco: 2.4, canon: 1.7, tele: 1.5, tobogan: 1.2, cambio: 1.2 };

export class Isla3D {
  constructor(lienzoEl, { modelo, alEscena } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzoEl, antialias: true });
    this.r.outputColorSpace = THREE.SRGBColorSpace;
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 0.98;
    this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.fps = [];
    this.cam = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 600);
    this.calidad(calidadInicial());
    this.modelo = modelo; this.alEscena = alEscena;
    this.reloj = new THREE.Clock();
    this.tj = 0; this.lento = 1; // tiempo de juego (va más despacio en la cámara lenta de la meta)
    this.parado = true; this.montada = false;
    this.fichas = new Map(); // id -> { m: Muneco, pos, anim[] }
    this.camModo = 'vista'; this.camObj = V(0, 0, 0); this.camPos = V(0, 60, 60);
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
    // cielo azul de mediodía, con el horizonte claro
    const cielo = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: lienzo(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3f6fa6'); gr.addColorStop(0.32, '#6a94c0'); gr.addColorStop(0.48, '#aac4d8'); gr.addColorStop(0.52, '#d4e0e6'); gr.addColorStop(1, '#d4e0e6'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }) }));
    s.add(cielo);
    s.fog = new THREE.Fog('#c8d8e0', 110, 290);
    s.environment = new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.4;
    s.add(new THREE.HemisphereLight('#e6eef2', '#4a5a48', 1.05));
    const sol = new THREE.DirectionalLight('#fff0dc', 2.5); sol.position.set(-30, 46, 26); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.04;
    s.add(sol, sol.target); this.sol = sol; sol.castShadow = this.nivel !== 'baja';
    // el mar: las olas las mueve la tarjeta gráfica
    const matMar = std('#2f6f8c', 0.2, 0.1, { transparent: true, opacity: 0.9 });
    this.uMar = { value: 0 };
    matMar.onBeforeCompile = (sh) => {
      sh.uniforms.uT = this.uMar;
      sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.z += sin(position.x * 0.16 + uT * 0.9) * 0.08 + cos(position.y * 0.2 + uT * 0.7) * 0.08;');
    };
    const mar = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 140, 140), matMar);
    mar.rotation.x = -Math.PI / 2; mar.receiveShadow = true; s.add(mar); this.mar = mar;
    this.suelo();
    this.camino();
    this.decorar();
    this.fusionar(this.decor);
    this.chispas = new Chispas(s, 320);
    this.ponerJugadores(jugadores);
    this.ajustar();
  }

  /** El suelo de la isla: una rejilla con las alturas del terreno, coloreada (arena, hierba, roca, lava). */
  suelo() {
    const TAM = 92, SEG = 230;
    const rej = new THREE.PlaneGeometry(TAM, TAM, SEG, SEG); rej.rotateX(-Math.PI / 2);
    const pr = rej.attributes.position, col = [], c = new THREE.Color();
    const ARENA = new THREE.Color('#cdbb92'), ARENA_MOJ = new THREE.Color('#ab9878'), HIERBA = new THREE.Color('#5f8a48'), HIERBA2 = new THREE.Color('#4c7340'), ROCA = new THREE.Color('#8e8070'), ROCA2 = new THREE.Color('#756858'), VOLC = new THREE.Color('#9c8a70'), VOLC2 = new THREE.Color('#786a5c'), FONDO = new THREE.Color('#3f7a82');
    for (let i = 0; i < pr.count; i++) {
      const x = pr.getX(i), z = pr.getZ(i), h = alturaIsla(x, z);
      pr.setY(i, h);
      const r = Math.hypot(x, z), R = costa(Math.atan2(z, x));
      const pend = Math.abs(alturaIsla(x + 0.3, z) - alturaIsla(x - 0.3, z)) + Math.abs(alturaIsla(x, z + 0.3) - alturaIsla(x, z - 0.3));
      const ruido = 0.5 + 0.5 * Math.sin(x * 0.9) * Math.cos(z * 0.7);
      if (h < -0.6) c.copy(FONDO).lerp(ARENA_MOJ, suave(-3, -0.6, h));
      else if (h < 0.55 || r > R - 3.2 || distRio(x, z) < 1.6) c.copy(h < 0.3 ? ARENA_MOJ : ARENA).lerp(ARENA_MOJ, ruido * 0.2);
      else c.copy(HIERBA).lerp(HIERBA2, ruido * 0.6 + suave(2, 6, h) * 0.3);
      const v = alturaVolcan(x, z);
      if (v > 2.2) c.lerp(VOLC, suave(2.2, 5, v) * 0.92).lerp(VOLC2, suave(8, 12.5, v) * 0.6);
      if (pend > 0.45 && h > 0.4) c.lerp(Math.sin(h * 5) > 0 ? ROCA : ROCA2, Math.min(1, (pend - 0.45) * 1.6));
      col.push(c.r, c.g, c.b);
    }
    rej.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rej.computeVertexNormals();
    const tierra = malla(rej, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), true);
    this.scene.add(tierra);
  }

  /** El camino: un sendero de arena por cada unión, las casillas con su dibujo, los puentes y los cruces. */
  camino() {
    const s = this.scene;
    this.puntos = NODOS.map((n) => V(n.x, alturaCasilla(n.id) + 0.1, n.z));
    // sendero: una cinta por cada unión (sigue las muestras del terreno)
    const porUnion = new Map();
    for (const m of CAMINO) { const k = `${m.de}-${m.a}`; (porUnion.get(k) || porUnion.set(k, []).get(k)).push(m); }
    const vs = [], idx = [], puentes = [];
    for (const [k, l] of porUnion) {
      const [de, a] = k.split('-').map(Number);
      const pts = [...l.map((m) => V(m.x, m.y, m.z)), V(NODOS[a].x, alturaCasilla(a), NODOS[a].z)];
      const base = vs.length / 3;
      pts.forEach((p, i) => {
        const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
        const dir = V(q.x - o.x, 0, q.z - o.z).normalize(), lado = V(-dir.z, 0, dir.x).multiplyScalar(0.8);
        for (const sg of [-1, 1]) vs.push(p.x + lado.x * sg, p.y + 0.03, p.z + lado.z * sg);
        if (i) { const b = base + (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
      });
      // ¿cruza el río? entonces lleva puente
      const sobre = pts.filter((p) => sobreRio(p.x, p.z));
      if (sobre.length) puentes.push({ pts: sobre, rojo: NODOS[de].tramo === 'puente' || NODOS[a].tramo === 'puente' });
    }
    const cinta = new THREE.BufferGeometry(); cinta.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); cinta.setIndex(idx); cinta.computeVertexNormals();
    const sen = new THREE.Mesh(cinta, std('#cdbb94', 1, 0, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); sen.receiveShadow = true; s.add(sen);
    // los puentes: el del atajo, rojo con arcos; el de la playa, de madera
    for (const pu of puentes) this.puente(pu.pts, pu.rojo);
    // las casillas
    this.casillas = [];
    this.puntos.forEach((p, i) => {
      const tipo = CASILLAS[i], grande = tipo === 'salida' || tipo === 'meta' || NODOS[i].sig.length > 1;
      const g = new THREE.Group(); g.position.copy(p);
      const r = grande ? 0.9 : 0.64;
      const base = malla(new THREE.CylinderGeometry(r, r + 0.08, 0.9, 32), (this.matBase ??= {})[tipo] ??= std(new THREE.Color(COLOR_CASILLA[tipo] || '#4a7ab8').multiplyScalar(0.6), 0.6)); g.add(base);
      const tapa = new THREE.Mesh(new THREE.CircleGeometry(r - 0.02, 40), new THREE.MeshStandardMaterial({ map: iconoCasilla(tipo, i), roughness: 0.5, emissive: '#000' }));
      base.position.y = -0.35; tapa.rotation.x = -Math.PI / 2; tapa.position.y = 0.105; tapa.receiveShadow = true;
      g.add(tapa); s.add(g);
      this.casillas.push({ g, tapa, tipo, y: p.y });
      // el cañón, al lado de su casilla, apuntando hacia delante
      if (tipo === 'canon') this.canon(i);
    });
  }
  puente(pts, rojo) {
    const g = new THREE.Group(); this.scene.add(g);
    const mat = rojo ? std('#a8423a', 0.6) : std('#7e5636', 0.85), matTabla = rojo ? std('#6a3a32', 0.75) : std('#987050', 0.85);
    const a = pts[0], b = pts[pts.length - 1], largo = a.distanceTo(b) + 3.2, medio = a.clone().lerp(b, 0.5);
    const ang = Math.atan2(b.x - a.x, b.z - a.z);
    g.position.set(medio.x, Math.max(a.y, b.y) - 0.04, medio.z); g.rotation.y = ang;
    const tablero = malla(new THREE.BoxGeometry(2.1, 0.18, largo), matTabla); g.add(tablero);
    for (const lado of [-1, 1]) {
      const bar = malla(new THREE.BoxGeometry(0.1, 0.1, largo), mat); bar.position.set(lado * 1.02, 0.75, 0); g.add(bar);
      for (let k = 0; k <= 6; k++) { const pos = malla(new THREE.BoxGeometry(0.1, 0.75, 0.1), mat); pos.position.set(lado * 1.02, 0.4, -largo / 2 + (k / 6) * largo); g.add(pos); }
      if (rojo) { // un arco rojo a cada lado, por encima de la barandilla
        const arco = malla(new THREE.TorusGeometry(largo / 2 - 0.2, 0.1, 8, 40, Math.PI), mat); arco.rotation.y = Math.PI / 2; arco.position.set(lado * 1.05, 0.75, 0); arco.scale.y = 0.32; g.add(arco);
        for (let k = 1; k < 6; k++) { const z = -largo / 2 + 0.2 + (k / 6) * (largo - 0.4), h = Math.sqrt(Math.max(0, 1 - (z / (largo / 2 - 0.2)) ** 2)) * (largo / 2 - 0.2) * 0.32; const c2 = malla(new THREE.BoxGeometry(0.05, h, 0.05), mat); c2.position.set(lado * 1.05, 0.75 + h / 2, z); g.add(c2); }
      }
      for (const z of [-largo / 3, largo / 3]) { const pil = malla(new THREE.CylinderGeometry(0.16, 0.2, 2, 8), rojo ? mat : std('#5a3a20', 0.9)); pil.position.set(lado * 0.8, -1, z); g.add(pil); }
    }
  }
  canon(i) {
    const p = this.puntos[i], sig = this.puntos[NODOS[i].sig[0]] || p;
    const dir = Math.atan2(sig.x - p.x, sig.z - p.z);
    const lado = V(Math.cos(dir), 0, -Math.sin(dir)).multiplyScalar(1.25);
    const g = new THREE.Group(); g.position.copy(p).add(lado).add(V(0, -0.05, 0)); g.rotation.y = dir; this.scene.add(g);
    const metal = std('#3a3a42', 0.35, 0.7), madera = std('#7a4a26', 0.85);
    for (const x of [-0.32, 0.32]) { const rueda = malla(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), madera); rueda.rotation.z = Math.PI / 2; rueda.position.set(x, 0.3, 0); g.add(rueda); }
    const tubo = malla(new THREE.CylinderGeometry(0.2, 0.26, 1.3, 16), metal); tubo.rotation.x = Math.PI / 2 - 0.6; tubo.position.set(0, 0.62, 0.1); g.add(tubo);
    const boca = malla(new THREE.TorusGeometry(0.2, 0.05, 8, 16), metal); boca.position.set(0, 0.98, 0.58); boca.rotation.x = -0.6; g.add(boca);
  }

  /** Todo lo que hay en la isla, zona a zona. */
  decorar() {
    const s = new THREE.Group(); this.scene.add(s); this.decor = s;
    const suelo = (x, z) => alturaIsla(x, z);
    let semilla = 7; const az = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
    const libre = (x, z, dCam = 2.4) => distCamino(x, z) > dCam && distRio(x, z) > 2.2 && Math.hypot(x, z) < costa(Math.atan2(z, x)) - 1.2;
    const madera = std('#8a5a32', 0.85), maderaOsc = std('#5a3a20', 0.9), blanco = std('#f4efe6', 0.8), roca = std('#8a8274', 0.95, 0, { flatShading: true });
    this.vivos = [];

    // ---- el pueblo: casitas de colores con tejados, una plaza en la salida y una torre con reloj
    {
      const paredes = ['#e8e2d6', '#e2d2b4', '#d8beb0', '#c8d2da', '#e0d6b0', '#cfd8c8'].map((c) => std(c, 0.85));
      const tejados = ['#a8604a', '#8e5442', '#56708e', '#a86a4e'].map((c) => std(c, 0.75));
      const ventana = new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.2, metalness: 0.3 });
      let n = 0;
      for (let k = 0; k < 600 && n < 22; k++) {
        const x = PUEBLO.x - 13 + az() * 24, z = PUEBLO.z - 7 + az() * 13;
        if (!libre(x, z, 2.6) || (this.casas || []).some((c) => Math.hypot(c.x - x, c.z - z) < 3.4)) continue;
        n++; (this.casas ??= []).push({ x, z });
        const pisos = az() < 0.35 ? 2 : 1, w = 2 + az() * 0.8, d = 2 + az() * 0.6, alto = 1.5 * pisos;
        const casa = new THREE.Group(); casa.position.set(x, suelo(x, z), z); casa.rotation.y = Math.round(az() * 4) * (Math.PI / 2) + (az() - 0.5) * 0.3; s.add(casa);
        const muro = malla(new THREE.BoxGeometry(w, alto, d), paredes[n % paredes.length]); muro.position.y = alto / 2; casa.add(muro);
        const tej = malla(new THREE.CylinderGeometry(0.01, Math.max(w, d) * 0.78, 1.2, 4, 1), tejados[n % tejados.length]); tej.position.y = alto + 0.6; tej.rotation.y = Math.PI / 4; tej.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); casa.add(tej);
        for (let p = 0; p < pisos; p++) for (const lx of [-0.45, 0.45]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), ventana); v.position.set(lx * w * 0.6, 0.85 + p * 1.5, d / 2 + 0.01); casa.add(v); }
        const puerta = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), new THREE.MeshStandardMaterial({ color: '#6a3a20', roughness: 0.8 })); puerta.position.set(0, 0.45, -d / 2 - 0.01); puerta.rotation.y = Math.PI; casa.add(puerta);
      }
      // la plaza de la salida
      const p0 = this.puntos[SALIDA];
      const plaza = malla(new THREE.CylinderGeometry(3, 3.1, 0.12, 40), std('#e2d8c4', 0.9)); plaza.position.set(p0.x, p0.y - 0.13, p0.z); s.add(plaza);
      // torre del reloj
      const tx = PUEBLO.x - 5.5, tz = PUEBLO.z - 4.6; const torre = new THREE.Group(); torre.position.set(tx, suelo(tx, tz), tz); s.add(torre);
      const tc = malla(new THREE.BoxGeometry(1.6, 5.6, 1.6), std('#f0e4cc', 0.85)); tc.position.y = 2.8; torre.add(tc);
      const tt = malla(new THREE.ConeGeometry(1.3, 1.8, 4), std('#a8442a', 0.7)); tt.position.y = 6.5; tt.rotation.y = Math.PI / 4; torre.add(tt);
      const reloj = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshStandardMaterial({ map: lienzo(64, 64, (g) => { g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 32); g.lineTo(32, 12); g.moveTo(32, 32); g.lineTo(46, 36); g.stroke(); }) }));
      reloj.position.set(0, 4.6, 0.81); torre.add(reloj);
    }
    // ---- el puerto: un muelle largo, un crucero atracado y barquitos
    {
      const pz = PUERTO.z; const muelle = new THREE.Group(); muelle.position.set(PUERTO.x, 0, pz - 2); s.add(muelle);
      const losa = malla(new THREE.BoxGeometry(2.6, 0.5, 11), std('#d8d2c4', 0.9)); losa.position.set(0, 0.45, 4.5); muelle.add(losa);
      for (let k = 0; k < 5; k++) for (const x of [-1.1, 1.1]) { const p = malla(new THREE.CylinderGeometry(0.16, 0.16, 2, 8), std('#9a948a', 0.9)); p.position.set(x, -0.6, k * 2.4); muelle.add(p); }
      for (let k = 0; k < 4; k++) { const f = malla(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 6), maderaOsc); f.position.set(1.15, 1.2, 1 + k * 2.6); muelle.add(f); const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffd88a', emissiveIntensity: 1.5 })); l.position.set(1.15, 1.95, 1 + k * 2.6); muelle.add(l); }
      // el crucero
      const barco = new THREE.Group(); barco.position.set(PUERTO.x + 6.5, 0, pz + 4); barco.rotation.y = 0.1; barco.userData.vivo = true; s.add(barco);
      const casco = malla(new RoundedBoxGeometry(3.6, 1.6, 12, 3, 0.4), std('#f6f4f0', 0.5)); casco.position.y = 0.4; barco.add(casco);
      const franja = malla(new THREE.BoxGeometry(3.66, 0.3, 12.06), std('#9a4a42', 0.55)); franja.position.y = 0.2; barco.add(franja);
      const proa = malla(new THREE.ConeGeometry(1.8, 3, 4, 1), std('#f6f4f0', 0.5)); proa.rotation.x = Math.PI / 2; proa.rotation.y = Math.PI / 4; proa.position.set(0, 0.4, 7.3); proa.scale.set(1, 1, 0.55); barco.add(proa);
      for (let k = 0; k < 3; k++) { const c = malla(new RoundedBoxGeometry(3 - k * 0.6, 0.9, 8 - k * 2, 2, 0.15), std('#ffffff', 0.5)); c.position.set(0, 1.6 + k * 0.9, -0.8 - k * 0.5); barco.add(c); const vent = new THREE.Mesh(new THREE.BoxGeometry(3.05 - k * 0.6, 0.22, 7.6 - k * 2), new THREE.MeshStandardMaterial({ color: '#2a4a6a', roughness: 0.2 })); vent.position.copy(c.position); barco.add(vent); }
      const chim = malla(new THREE.CylinderGeometry(0.5, 0.6, 1.6, 16), std('#9a4a42', 0.55)); chim.position.set(0, 4.7, -2.4); barco.add(chim);
      this.vivos.push((t) => { barco.position.y = Math.sin(t * 0.8) * 0.12; barco.rotation.z = Math.sin(t * 0.6) * 0.02; });
      // barquitos de vela que dan vueltas por el mar
      for (let k = 0; k < 4; k++) {
        const b = new THREE.Group(); b.userData.vivo = true; s.add(b);
        const c2 = malla(new THREE.CylinderGeometry(0.7, 0.45, 0.4, 12, 1, false, 0, Math.PI), std(['#a85a52', '#4e7498', '#c2a25a', '#5a8a66'][k], 0.65)); c2.rotation.z = Math.PI; c2.scale.set(1, 1, 2.2); b.add(c2);
        const mast = malla(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), maderaOsc); mast.position.y = 1.3; b.add(mast);
        const vsh = new THREE.Shape(); vsh.moveTo(0, 0); vsh.lineTo(0, 2.2); vsh.lineTo(1.3, 0.1);
        const vela = malla(new THREE.ShapeGeometry(vsh), std('#fbf6ec', 0.8, 0, { side: THREE.DoubleSide })); vela.position.y = 0.3; vela.rotation.y = -Math.PI / 2; b.add(vela);
        const radio = 40 + k * 5, fase = k * 1.6, vel = 0.03 + k * 0.006;
        this.vivos.push((t) => { const a = t * vel + fase; b.position.set(Math.cos(a) * radio, Math.sin(t + k) * 0.08, Math.sin(a) * radio); b.rotation.y = -a; b.rotation.z = Math.sin(t * 1.3 + k) * 0.06; });
      }
    }
    // ---- el faro, sobre el cabo con acantilados, y un arco de roca en el mar
    {
      const fx = FARO.x, fz = FARO.z;
      const faro = new THREE.Group(); faro.position.set(fx, suelo(fx, fz), fz); s.add(faro);
      for (let k = 0; k < 7; k++) { const t = malla(new THREE.CylinderGeometry(1.1 - k * 0.09, 1.18 - k * 0.09, 1, 24), std(k % 2 ? '#a8443a' : '#e8e2d6', 0.65)); t.position.y = 0.5 + k; faro.add(t); }
      const balcon = malla(new THREE.CylinderGeometry(1.0, 1.0, 0.12, 24), std('#2a2a30', 0.4, 0.6)); balcon.position.y = 7.06; faro.add(balcon);
      const linterna = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 16), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffe08a', emissiveIntensity: 3 })); linterna.position.y = 7.55; faro.add(linterna);
      const techo = malla(new THREE.ConeGeometry(0.75, 0.8, 16), std('#2a2a30', 0.4, 0.6)); techo.position.y = 8.4; faro.add(techo);
      const casita = malla(new THREE.BoxGeometry(2.2, 1.4, 1.8), blanco); casita.position.set(1.8, 0.7, 1.2); faro.add(casita);
      const tejc = malla(new THREE.CylinderGeometry(0.01, 1.6, 0.8, 4), std('#c8502a', 0.7)); tejc.position.set(1.8, 1.8, 1.2); tejc.rotation.y = Math.PI / 4; faro.add(tejc);
      const haz = new THREE.Mesh(new THREE.ConeGeometry(1.6, 16, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide }));
      haz.rotation.z = Math.PI / 2; haz.position.set(8, 0, 0); const giro = new THREE.Group(); giro.position.y = 7.55; giro.userData.vivo = true; giro.add(haz); faro.add(giro);
      this.vivos.push((t) => { giro.rotation.y = t * 0.8; });
      // arco de roca y farallones
      const arco = malla(new THREE.TorusGeometry(2.4, 0.95, 7, 14, Math.PI), roca); arco.position.set(fx - 7.5, -0.3, fz + 1.5); arco.rotation.y = 0.9; arco.scale.y = 1.4; s.add(arco);
      for (const [x, z, r] of [[fx - 5, fz - 4.5, 1.2], [fx - 9.5, fz - 2, 0.9], [fx - 4, fz + 6.5, 1.1]]) { const f = malla(new THREE.DodecahedronGeometry(r, 0), roca); f.position.set(x, r * 0.5, z); f.scale.y = 1.8; s.add(f); }
    }
    // ---- los molinos de viento, en la colina: las aspas giran
    {
      let n = 0;
      for (let k = 0; k < 400 && n < 5; k++) {
        const a = az() * Math.PI * 2, r = 3 + az() * 10, x = MOLINOS.x + Math.cos(a) * r, z = MOLINOS.z + Math.sin(a) * r;
        if (!libre(x, z, 4.6) || (this.molinosP || []).some((m) => Math.hypot(m.x - x, m.z - z) < 4.5)) continue;
        n++; (this.molinosP ??= []).push({ x, z });
        const m = new THREE.Group(); m.position.set(x, suelo(x, z), z); m.rotation.y = 0.7; s.add(m);
        const mastil = malla(new THREE.CylinderGeometry(0.12, 0.22, 5.6, 10), blanco); mastil.position.y = 2.8; m.add(mastil);
        const gondola = malla(new RoundedBoxGeometry(0.45, 0.4, 0.95, 2, 0.1), blanco); gondola.position.set(0, 5.65, 0.1); m.add(gondola);
        const rotor = new THREE.Group(); rotor.position.set(0, 5.65, 0.6); rotor.userData.vivo = true; m.add(rotor);
        for (let q = 0; q < 3; q++) { const aspa = malla(new THREE.BoxGeometry(0.18, 2.5, 0.05), blanco); aspa.position.y = 1.25; const brazo = new THREE.Group(); brazo.rotation.z = (q / 3) * Math.PI * 2; brazo.add(aspa); rotor.add(brazo); }
        const vel = 0.9 + az() * 0.5; this.vivos.push((t) => { rotor.rotation.z = t * vel; });
      }
    }
    // ---- el río: agua que corre, y la cascada que baja del volcán
    {
      const texAgua = lienzo(64, 256, (g) => { g.fillStyle = 'rgba(90,184,224,0)'; g.clearRect(0, 0, 64, 256); for (let k = 0; k < 46; k++) { g.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.45})`; g.fillRect(Math.random() * 64, Math.random() * 256, 2 + Math.random() * 3, 14 + Math.random() * 36); } });
      texAgua.wrapS = texAgua.wrapT = THREE.RepeatWrapping; this.texRio = texAgua;
      const pts = RIO.map(([x, z]) => V(x, 0.06, z)), curva = new THREE.CatmullRomCurve3(pts).getSpacedPoints(80), vs = [], uv = [], idx = [];
      curva.forEach((p, i) => { const q = curva[Math.min(curva.length - 1, i + 1)], o = curva[Math.max(0, i - 1)]; const d = V(q.x - o.x, 0, q.z - o.z).normalize(); const l = V(-d.z, 0, d.x).multiplyScalar(1.5); vs.push(p.x + l.x, 0.06, p.z + l.z, p.x - l.x, 0.06, p.z - l.z); uv.push(0, i / 6, 1, i / 6); if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const corriente = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: texAgua, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.scene.add(corriente);
      // la cascada
      const X = CASCADA.x, Z = CASCADA.z, arriba = alturaIsla(X - 0.6, Z) + 0.1;
      const texCas = lienzo(64, 256, (g2) => { g2.fillStyle = '#6ac4ea'; g2.fillRect(0, 0, 64, 256); for (let k = 0; k < 50; k++) { g2.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.5})`; g2.fillRect(Math.random() * 64, Math.random() * 256, 2 + Math.random() * 4, 18 + Math.random() * 44); } });
      texCas.wrapS = texCas.wrapT = THREE.RepeatWrapping; this.cascada = texCas;
      const agua = new THREE.Mesh(new THREE.PlaneGeometry(1.8, arriba + 0.3, 1, 8), new THREE.MeshStandardMaterial({ map: texCas, transparent: true, opacity: 0.92, roughness: 0.2, emissive: '#2a7aa0', emissiveIntensity: 0.3, side: THREE.DoubleSide }));
      agua.position.set(X + 0.5, arriba / 2 - 0.1, Z); agua.rotation.y = -Math.PI / 2 - 0.1; agua.rotation.x = 0.08; this.scene.add(agua);
      const espuma = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.18, 8, 24), new THREE.MeshStandardMaterial({ color: '#f2fbff', roughness: 0.6, transparent: true, opacity: 0.85 }));
      espuma.rotation.x = -Math.PI / 2; espuma.position.set(X + 1.3, 0.12, Z + 0.2); espuma.scale.set(1, 0.7, 1); this.scene.add(espuma);
      this.vivos.push((t) => { texAgua.offset.y = -(t * 0.35) % 1; texCas.offset.y = (t * 1.3) % 1; espuma.scale.set(1 + Math.sin(t * 6) * 0.07, 0.7 + Math.cos(t * 5) * 0.06, 1); });
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, x = X + 1.4 + Math.cos(a) * 1.7, z = Z + Math.sin(a) * 1.7; const r2 = malla(new THREE.DodecahedronGeometry(0.3 + (k % 3) * 0.12, 0), roca); r2.position.set(x, alturaIsla(x, z) + 0.1, z); r2.scale.y = 0.7; s.add(r2); }
    }
    // ---- el volcán: cráter con lava y humo
    {
      const cx = VOLCAN.x - 0.2, cz = VOLCAN.z - 2.9, y = alturaIsla(cx, cz);
      const borde = malla(new THREE.TorusGeometry(1.25, 0.42, 8, 20), std('#3a2c28', 0.95, 0, { flatShading: true })); borde.rotation.x = -Math.PI / 2; borde.position.set(cx, y + 0.15, cz); s.add(borde);
      const lava = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff6a1a', emissiveIntensity: 2.6 })); lava.rotation.x = -Math.PI / 2; lava.position.set(cx, y + 0.22, cz); this.scene.add(lava); this.lava = lava;
      const luz = new THREE.PointLight('#ff7a2a', 18, 12); luz.position.set(cx, y + 1.4, cz); this.scene.add(luz); this.luzLava = luz;
      const humo = new THREE.Group(); humo.position.set(cx, y + 0.3, cz); this.scene.add(humo); this.humo = humo;
      const matHumo = new THREE.MeshStandardMaterial({ color: '#e6e0d8', roughness: 1, transparent: true, opacity: 0.7, depthWrite: false });
      for (let k = 0; k < 12; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), matHumo.clone()); b.userData.fase = k / 12; humo.add(b); }
      this.crater = V(cx, y + 0.3, cz);
      // rocas de lava por las laderas
      let n = 0;
      for (let k = 0; k < 600 && n < 9; k++) { const a = az() * 6.28, r = 5 + az() * 7, x = VOLCAN.x + Math.cos(a) * r, z = VOLCAN.z + Math.sin(a) * r; if (distCamino(x, z) < 2) continue; n++; const rr = malla(new THREE.DodecahedronGeometry(0.25 + az() * 0.35, 0), std('#7a6450', 0.95, 0, { flatShading: true })); rr.position.set(x, alturaIsla(x, z) - 0.1, z); rr.rotation.set(az() * 3, az() * 3, 0); rr.scale.y = 0.75; s.add(rr); }
    }
    // ---- la playa del este: sombrillas y toallas
    {
      const rayas = (a, b) => lienzo(128, 32, (g) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(k * 16, 0, 16, 32); } });
      let n = 0;
      for (let k = 0; k < 800 && n < 9; k++) {
        const a = -0.5 + az() * 1.3, R = costa(a), r = R - 1.6 - az() * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!libre(x, z, 1.8) || alturaIsla(x, z) > 0.9) continue; n++;
        const m = new THREE.Group(); m.position.set(x, suelo(x, z), z); s.add(m);
        const palo = malla(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), blanco); palo.position.y = 1.1; m.add(palo);
        const som = malla(new THREE.ConeGeometry(1.3, 0.5, 12), new THREE.MeshStandardMaterial({ map: rayas(['#b45a48', '#4a789e', '#c8a858'][n % 3], '#ece6da'), roughness: 0.8 })); som.position.y = 2.25; m.add(som);
        const toalla = malla(new THREE.BoxGeometry(0.8, 0.03, 1.6), std(['#5a8eaa', '#a86a80', '#7a9e6a'][n % 3], 0.9), false); toalla.position.set(0.9, 0.03, 0.2); toalla.rotation.y = az(); m.add(toalla);
      }
    }
    // ---- el bosque del norte: árboles redondos; palmeras por la costa; flores y rocas
    {
      const tronco = std('#8a6a44', 0.9), copas = ['#4e7e44', '#5a8a4c', '#45703e', '#628e52'].map((c) => std(c, 0.85, 0, { flatShading: true }));
      let n = 0;
      for (let k = 0; k < 2500 && n < 70; k++) {
        const x = -14 + az() * 36, z = -27 + az() * 14;
        if (!libre(x, z, 3.3) || alturaVolcan(x, z) > 1.5) continue; n++;
        const tr = new THREE.Group(); tr.position.set(x, suelo(x, z) - 0.05, z); s.add(tr);
        const alto = 1.4 + az() * 1.2; const t2 = malla(new THREE.CylinderGeometry(0.14, 0.2, alto, 6), tronco); t2.position.y = alto / 2; tr.add(t2);
        const c = malla(new THREE.IcosahedronGeometry(0.8 + az() * 0.5, 0), copas[n % copas.length]); c.position.y = alto + 0.6; c.scale.y = 1.15; tr.add(c);
      }
      const hoja = std('#4f7e46', 0.75, 0, { side: THREE.DoubleSide }), troncoP = std('#8e7458', 0.9);
      n = 0;
      for (let k = 0; k < 2000 && n < 46; k++) {
        const a = az() * Math.PI * 2, R = costa(a), r = R - 2 - az() * 6, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!libre(x, z, 4.2) || Math.hypot(x - FARO.x, z - FARO.z) < 4 || alturaVolcan(x, z) > 0.5 || Math.hypot(x - PUEBLO.x, z - PUEBLO.z) < 8) continue; n++;
        const p = new THREE.Group(); p.position.set(x, suelo(x, z) - 0.05, z); p.rotation.y = az() * 6; s.add(p);
        const alto = 2.8 + az() * 1.8, inc = 0.25 + az() * 0.25;
        for (let q = 0; q < 6; q++) { const t3 = malla(new THREE.CylinderGeometry(0.13 - q * 0.01, 0.15 - q * 0.01, alto / 6 + 0.05, 8), troncoP); t3.position.set(inc * (q / 6) ** 2 * 1.6, (q + 0.5) * (alto / 6), 0); p.add(t3); }
        const copa = V(inc * 1.6, alto, 0);
        for (let q = 0; q < 7; q++) { const h = malla(new THREE.ConeGeometry(0.3, 2, 4), hoja); h.scale.set(1, 1, 0.25); h.position.copy(copa); h.rotation.set(0, (q / 7) * Math.PI * 2, 1.15); h.translateY(0.9); p.add(h); }
      }
      const flores = ['#c8707e', '#d8c070', '#ecebe4', '#9a88c0', '#d0905a'].map((c) => std(c, 0.7)), tallo = std('#4a7040', 0.8);
      n = 0;
      for (let k = 0; k < 4000 && n < 110; k++) {
        const x = (az() - 0.5) * 60, z = (az() - 0.5) * 56;
        if (!libre(x, z, 1.4) || alturaVolcan(x, z) > 2 || alturaIsla(x, z) < 0.6) continue; n++;
        const f = new THREE.Group(); f.position.set(x, alturaIsla(x, z), z); s.add(f);
        for (let q = 0; q < 3; q++) { const dx = (az() - 0.5) * 0.4, dz = (az() - 0.5) * 0.4; const t4 = malla(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 4), tallo, false); t4.position.set(dx, 0.12, dz); f.add(t4); const fl = malla(new THREE.SphereGeometry(0.07, 8, 6), flores[(n + q) % flores.length], false); fl.position.set(dx, 0.26, dz); fl.scale.y = 0.6; f.add(fl); }
      }
      n = 0;
      for (let k = 0; k < 3000 && n < 40; k++) {
        const x = (az() - 0.5) * 66, z = (az() - 0.5) * 62;
        const pend = Math.abs(alturaIsla(x + 0.5, z) - alturaIsla(x - 0.5, z)) + Math.abs(alturaIsla(x, z + 0.5) - alturaIsla(x, z - 0.5));
        if (!libre(x, z, 1.8) || pend < 0.8 || alturaVolcan(x, z) > 1) continue; n++;
        const rr = malla(new THREE.DodecahedronGeometry(0.3 + az() * 0.55, 0), roca); rr.position.set(x, alturaIsla(x, z), z); rr.rotation.set(az() * 3, az() * 3, 0); rr.scale.y = 0.7; s.add(rr);
      }
    }
    // ---- nubes y gaviotas
    this.nubes = []; this.gaviotas = [];
    const matNube = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.95 });
    for (let k = 0; k < 11; k++) {
      const n = new THREE.Group(); for (let q = 0; q < 6; q++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + az() * 1.4, 1), matNube); b.position.set((q - 2.5) * 2, az() * 1, (az() - 0.5) * 2); b.scale.y = 0.55; n.add(b); }
      n.position.set(-90 + k * 17, 24 + az() * 10, -70 + az() * 90); n.userData.v = 0.4 + az() * 0.5; this.scene.add(n); this.nubes.push(n);
    }
    const matAve = new THREE.MeshBasicMaterial({ color: '#f6f2ea', side: THREE.DoubleSide });
    for (let k = 0; k < 6; k++) {
      const g = new THREE.Group();
      for (const sgn of [-1, 1]) { const ala = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.16), matAve); ala.position.x = sgn * 0.3; g.add(ala); g.userData[sgn] = ala; }
      g.userData.fase = k * 1.3; g.userData.r = 14 + k * 4; g.userData.h = 12 + k * 1.5; this.scene.add(g); this.gaviotas.push(g);
    }
    // ---- los carteles de las zonas (al empezar cada tramo)
    const vistos = new Set();
    this.carteles = [];
    for (const n of NODOS) {
      if (vistos.has(n.tramo)) continue; vistos.add(n.tramo);
      const z = zonaDe(n.id), nombre = { molinos: 'Los Molinos', costa: 'La Costa', puente: 'El Puente', playa: 'La Playa' }[n.tramo] || z.nombre;
      const c = cartelTexto(nombre, { color: '#fff', fondo: 'rgba(20,14,12,.6)', tam: 52 }); c.position.copy(this.puntos[n.id]).add(V(0, 3.4, 0)); c.scale.set(4.4, 1.1, 1); this.scene.add(c); this.carteles.push(c);
    }
  }

  /** Junta en una sola malla todo lo que no se mueve y comparte material: la isla va fluida en ordenadores modestos. */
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
      f.m = new Muneco(obj, COLORES_JUGADOR[i]); f.m.raiz.scale.setScalar(ESCALA);
      f.m.raiz.position.copy(this.sitio(j.id, f.pos));
      this.scene.add(f.m.raiz);
      // entrada: caen del cielo, uno detrás de otro, y botan al llegar
      if (f.pos === SALIDA) f.anim.push({ a: f.pos, dur: 0.75, tipo: 'caida', espera: 0.35 + i * 0.28 });
    }
  }
  /** Dónde se pone un jugador en su casilla (si hay varios, se reparten). */
  sitio(id, pos) {
    const p = this.puntos[Math.max(0, Math.min(this.puntos.length - 1, pos))].clone();
    const aqui = [...this.fichas.entries()].filter(([, f]) => f.pos === pos).map(([k]) => k);
    if (aqui.length > 1) { const k = aqui.indexOf(id), a = (k / aqui.length) * Math.PI * 2 + 0.6, r = CASILLAS[pos] === 'meta' || pos === SALIDA ? 0.55 : 0.36; p.x += Math.cos(a) * r; p.z += Math.sin(a) * r; }
    p.y += 0.1; return p;
  }
  sincronizar(jugadores) {
    for (const j of jugadores) { const f = this.fichas.get(j.id); if (f && !f.anim.length && f.pos !== j.pos) { f.pos = j.pos; f.m && f.m.raiz.position.copy(this.sitio(j.id, j.pos)); } }
    // la corona: para el que va primero
    const lider = jugadores.slice().sort((a, b) => (a.dist ?? 0) - (b.dist ?? 0))[0];
    this.liderId = lider && lider.pos !== SALIDA ? lider.id : null;
  }

  // ================================================================ lo que pasa (eventos del servidor)
  /**
   * El jugador se mueve por una ruta de casillas: salta de una en una (o supersalta, o vuela en barco,
   * o sale disparado del cañón, o se teletransporta, o resbala).
   */
  mover(id, ruta, como = 'andar', ms = 600, atras = false) {
    const f = this.fichas.get(id); if (!f || !ruta || ruta.length < 2) return;
    const n = ruta.length - 1, desde = ruta[0], hasta = ruta[n], pasos = [];
    const golpe = atras && !['cambio', 'tele'].includes(como);
    if (golpe) { pasos.push({ a: desde, dur: 0.5, tipo: 'golpe' }); this.numero(id, `−${n}`, '#ff6a5a'); }
    else if (!atras && ['super', 'barco', 'canon', 'viento'].includes(como)) this.numero(id, `+${n}`, '#7be07b');
    if (DUR[como]) pasos.push({ a: hasta, desde, dur: DUR[como], tipo: como });
    else if (como === 'viento' || como === 'rayo') { for (let k = 1; k <= n; k++) pasos.push({ a: ruta[k], dur: 0.16, tipo: 'resbalar', primero: k === 1 }); if (como === 'rayo') this.rayo(id); }
    else for (let k = 1; k <= n; k++) pasos.push({ a: ruta[k], dur: como === 'super' ? 0.42 : Math.min(0.3, (ms / 1000) / Math.max(1, n)), tipo: atras ? 'atras' : como === 'super' ? 'super' : 'salto', quedan: !atras && como === 'andar' ? n - k : null });
    if (golpe) pasos.push({ a: hasta, dur: 1.1, tipo: 'mareo' });
    // a prueba de atascos: si había mucho pendiente (la pestaña estuvo en segundo plano), se salta lo viejo
    if (f.anim.length > 14 || document.hidden) this.saltarAnim(id);
    f.anim.push(...pasos);
    if (document.hidden) this.saltarAnim(id);
  }
  /** Termina de golpe todo lo pendiente de un jugador y lo deja en su sitio (nada se queda a medias). */
  saltarAnim(id) {
    const f = this.fichas.get(id); if (!f) return;
    const ult = f.anim[f.anim.length - 1]; if (ult) f.pos = ult.a;
    f.anim.length = 0; this.contador(f, null);
    if (f.m) { f.m.raiz.visible = true; f.m.raiz.scale.setScalar(ESCALA); f.m.raiz.position.copy(this.sitio(id, f.pos)); f.m.poner('quieto', this.tj); }
    if (this.barcoDe === id) this.quitarBarco();
  }
  /** Al volver a la pestaña: todo en su sitio, sin cola de animaciones vieja. */
  ponerAlDia() { for (const id of this.fichas.keys()) this.saltarAnim(id); this.efectos?.forEach((ef) => { try { ef.cada?.(1); ef.fin?.(); } catch { /* nada */ } }); this.efectos = []; this.reloj.getDelta(); }
  /** Un barquito bajo el jugador mientras va en barco. */
  ponerBarco(id) {
    this.quitarBarco();
    const b = new THREE.Group();
    const casco = malla(new THREE.CylinderGeometry(0.62, 0.45, 0.34, 16, 1, false, 0, Math.PI), std('#b8483a', 0.6)); casco.rotation.z = Math.PI; casco.scale.set(1.6, 1, 0.8); casco.position.y = 0.05; b.add(casco);
    const borde = malla(new THREE.BoxGeometry(1.9, 0.07, 0.09), std('#f2ece2', 0.5)); borde.position.y = 0.22; b.add(borde);
    const mastil = malla(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 6), std('#5a3a20', 0.9)); mastil.position.set(-0.3, 0.9, 0); b.add(mastil);
    const v = new THREE.Shape(); v.moveTo(0, 0); v.lineTo(0, 1.3); v.lineTo(0.85, 0.05);
    const vela = malla(new THREE.ShapeGeometry(v), std('#f6efe2', 0.8, 0, { side: THREE.DoubleSide })); vela.position.set(-0.27, 0.22, 0); vela.rotation.y = Math.PI / 2; b.add(vela);
    this.scene.add(b); this.barco = b; this.barcoDe = id;
  }
  quitarBarco() { if (this.barco) { this.scene.remove(this.barco); this.polvo(this.barco.position.clone(), 10); } this.barco = null; this.barcoDe = null; }
  /** Onda que se abre desde una casilla al caer en ella. */
  onda(p, color, r0 = 0.5, r1 = 1.6, ms = 600) {
    const o = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    o.rotation.x = -Math.PI / 2; o.position.copy(p).add(V(0, 0.14, 0)); this.scene.add(o);
    this.efecto(ms, (q) => { const r = r0 + (r1 - r0) * (1 - (1 - q) ** 2); o.scale.setScalar(r); o.material.opacity = 0.9 * (1 - q); }, () => { this.scene.remove(o); o.geometry.dispose(); o.material.dispose(); });
  }
  /** Una estela: una estrellita que se queda en el aire y se apaga (supersaltos, cañón). */
  estela(p, color = '#ffd84a', tam = 0.22) {
    const geo = (this.geoEstrella ??= (() => { const f = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.42 : 1, a = (k / 10) * Math.PI * 2 + Math.PI / 2; k ? f.lineTo(Math.cos(a) * r, Math.sin(a) * r) : f.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(f); })());
    const e = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    e.position.copy(p); e.scale.setScalar(tam); e.lookAt(this.cam.position); this.scene.add(e);
    this.efecto(520, (q) => { e.scale.setScalar(tam * (1 - q * 0.7)); e.material.opacity = 1 - q; e.rotation.z += 0.1; }, () => { this.scene.remove(e); e.material.dispose(); });
  }
  /** Humo de cañón: bolas grises que se hinchan y se van. */
  humareda(p, n = 8, color = '#d8d2cc') {
    const bolas = [];
    for (let k = 0; k < n; k++) { const b = new THREE.Mesh((this.geoHumo ??= new THREE.IcosahedronGeometry(0.3, 1)), new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, depthWrite: false })); b.userData.d = V((Math.random() - 0.5) * 1.2, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 1.2); b.position.copy(p); this.scene.add(b); bolas.push(b); }
    this.efecto(1100, (q) => bolas.forEach((b) => { b.position.copy(p).addScaledVector(b.userData.d, q * 1.6); b.scale.setScalar(0.6 + q * 2.4); b.material.opacity = 0.85 * (1 - q); }), () => bolas.forEach((b) => { this.scene.remove(b); b.material.dispose(); }));
  }
  /** Columna de luz del teletransporte. */
  columna(p, color = '#c08aff') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 6, 24, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    c.position.copy(p).add(V(0, 3, 0)); this.scene.add(c);
    this.chispas.explosion(p.clone().add(V(0, 0.8, 0)), 40, 3.5);
    this.efecto(900, (q) => { c.scale.set(1 - q * 0.6, 1, 1 - q * 0.6); c.material.opacity = 0.5 * (1 - q); }, () => { this.scene.remove(c); c.material.dispose(); });
  }
  /** Confeti que cae sobre un punto. */
  confeti(p, n = 90) {
    const cols = ['#e0533f', '#e8b830', '#3aa8d8', '#7ad06a', '#e85a9a', '#ffffff'], piezas = [];
    const geo = (this.geoConfeti ??= new THREE.PlaneGeometry(0.14, 0.08));
    for (let k = 0; k < n; k++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide })); m.position.copy(p).add(V((Math.random() - 0.5) * 4, 4 + Math.random() * 4, (Math.random() - 0.5) * 4)); m.userData.v = V((Math.random() - 0.5) * 1.2, -1.2 - Math.random(), (Math.random() - 0.5) * 1.2); m.userData.g = V(Math.random() * 8, Math.random() * 8, 0); this.scene.add(m); piezas.push(m); }
    let ult = performance.now();
    this.efecto(4600, () => { const ahora = performance.now(), dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora; for (const m of piezas) { m.position.addScaledVector(m.userData.v, dt); m.position.x += Math.sin(ahora / 300 + m.id) * dt * 0.6; m.rotation.x += m.userData.g.x * dt; m.rotation.y += m.userData.g.y * dt; } }, () => piezas.forEach((m) => { this.scene.remove(m); m.material.dispose(); }));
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
    this.efecto(650, (q) => bolas.forEach((b) => { b.position.copy(p).addScaledVector(b.userData.d, q * 0.9); b.scale.setScalar(0.6 + q * 1.4); b.material.opacity = 0.85 * (1 - q); }), () => bolas.forEach((b) => { this.scene.remove(b); b.material.dispose(); }));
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
    for (let k = 0; k < Math.min(n, 8); k++) {
      const d = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.56, 0.56, 4, 0.1), texDado.map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.06 })));
      d.castShadow = true; d.renderOrder = 5;
      d.userData = { k, n, valor: null, giro: V(4 + Math.random() * 4, 3 + Math.random() * 4, 2 + Math.random() * 3) };
      this.scene.add(d); this.dados.push(d);
    }
    this.dadosDe = id;
  }
  dados = [];
  quitarDados() { this.dados.forEach((d) => this.scene.remove(d)); this.dados = []; }
  /** El servidor dice qué ha salido: cada dado da un saltito, frena y enseña su número a la cámara. */
  dadosSacados(id, valores) {
    if (!this.fichas.get(id)?.m) return; // aún se está cargando (p. ej. justo después de recargar la página)
    if (this.dadosDe !== id || this.dados.length !== Math.min(8, valores.length)) this.dadosGirando(id, valores.length);
    const ahora = performance.now();
    this.dados.forEach((d, k) => { Object.assign(d.userData, { valor: valores[k], tPara: ahora + k * 90, de: d.position.clone() }); });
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
    this.onda(this.puntos[i], COLOR_CASILLA[que] || '#ffffff', 0.6, 2.2, 800);
  }
  fuegos(p = this.puntos[META]) {
    this.confeti(p.clone());
    for (let k = 0; k < 8; k++) setTimeout(() => this.chispas.explosion(p.clone().add(V((Math.random() - 0.5) * 7, 6 + Math.random() * 4, (Math.random() - 0.5) * 5)), 60, 5.5), k * 330);
  }
  animo(id, estado, s = 1.6) { const f = this.fichas.get(id); if (!f?.m) return; f.m.poner(estado, this.tj); clearTimeout(f.tAnimo); f.tAnimo = setTimeout(() => f.m.poner('quieto', this.tj), s * 1000); }
  /** Al acabar la ronda, todos celebran por turnos (el primero, con su corona, el último). */
  celebrarRonda() {
    const ids = [...this.fichas.keys()];
    ids.forEach((id, k) => setTimeout(() => { this.animo(id, id === this.liderId ? 'celebrar' : 'contento', 1.1); const f = this.fichas.get(id); if (f?.m) f.m.saltar(this.tj); }, k * 260));
  }

  // ================================================================ cruces: flechas sobre los dos caminos
  flechas(casilla, opciones, elegida = null) {
    this.quitarFlechas();
    const p0 = this.puntos[casilla]; if (!p0) return;
    this.flechasG = new THREE.Group(); this.scene.add(this.flechasG);
    opciones.forEach((op, k) => {
      const p1 = this.puntos[op.a]; if (!p1) return;
      const dir = V(p1.x - p0.x, 0, p1.z - p0.z).normalize();
      const g = new THREE.Group(); g.position.copy(p0).addScaledVector(dir, 1.5).add(V(0, 0.9, 0)); g.rotation.y = Math.atan2(dir.x, dir.z);
      const color = k === 0 ? '#ff8a3a' : '#3ab0e8';
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.4 });
      const punta = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 4), mat); punta.rotation.x = Math.PI / 2; punta.position.z = 0.55; g.add(punta);
      const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.8), mat); g.add(cuerpo);
      const et = cartelTexto(`${k + 1} · ${op.nombre}`, { color: '#fff', fondo: k === 0 ? 'rgba(200,90,30,.9)' : 'rgba(30,120,180,.9)', tam: 48 }); et.position.set(0, 1.0, 0); et.scale.set(3.2, 0.8, 1); g.add(et);
      g.userData = { k, base: g.position.clone() };
      if (elegida != null) g.visible = elegida === k;
      this.flechasG.add(g);
    });
  }
  quitarFlechas() { if (this.flechasG) this.scene.remove(this.flechasG); this.flechasG = null; }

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
  /** El volcán se agita: temblor, lava que salta y humo negro. `fuerte` = erupción de verdad. */
  volcan(fuerte = false) {
    if (!this.crater) return;
    this.temblor = performance.now() + (fuerte ? 2200 : 1200);
    this.humareda(this.crater.clone().add(V(0, 1, 0)), fuerte ? 16 : 8, fuerte ? '#5a4a44' : '#8a827a');
    const bolas = [];
    for (let k = 0; k < (fuerte ? 22 : 10); k++) { const b = new THREE.Mesh((this.geoLava ??= new THREE.IcosahedronGeometry(0.22, 1)), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff5a1a', emissiveIntensity: 2.5 })); b.position.copy(this.crater); b.userData.v = V((Math.random() - 0.5) * 5, 7 + Math.random() * 6, (Math.random() - 0.5) * 5); this.scene.add(b); bolas.push(b); }
    let ult = performance.now();
    this.efecto(2600, () => { const ahora = performance.now(), dt = Math.min(0.05, (ahora - ult) / 1000); ult = ahora; for (const b of bolas) { b.userData.v.y -= 14 * dt; b.position.addScaledVector(b.userData.v, dt); const s2 = alturaIsla(b.position.x, b.position.z); if (b.position.y < s2) { b.position.y = s2; b.userData.v.set(0, 0, 0); } } }, () => bolas.forEach((b) => { this.scene.remove(b); b.material.dispose(); }));
  }
  efectoEvento(que, primero) {
    const s = this.scene;
    if (que === 'ola') {
      const ola = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 80, 32, 1, true, 0, Math.PI), std('#4aa8d8', 0.15, 0.1, { transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      ola.rotation.z = Math.PI / 2; ola.rotation.y = Math.PI / 2; s.add(ola);
      const espuma = new THREE.Mesh(new THREE.BoxGeometry(80, 0.5, 1), std('#f2fbff', 0.6)); s.add(espuma);
      this.efecto(3600, (q) => { const z = 40 - q * 80, h = Math.sin(Math.min(1, q * 1.6) * Math.PI) * 2 + 0.4; ola.position.set(0, h - 1.4, z); espuma.position.set(0, h + 2, z + 0.2); if (Math.random() < 0.5) this.chispas.explosion(V((Math.random() - 0.5) * 50, h + 1.5, z), 3, 2); }, () => s.remove(ola, espuma));
    }
    if (que === 'tiburon') {
      const f = this.fichas.get(primero); if (!f?.m) return;
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.2, 0.9, 0.9, 1.3); sh.quadraticCurveTo(0.7, 0.6, 1.1, 0); sh.closePath();
      const aleta = malla(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), std('#5a6a7a', 0.5)); s.add(aleta);
      const c = f.m.raiz.position.clone();
      this.efecto(3600, (q) => { const a = q * Math.PI * 4; aleta.position.set(c.x + Math.cos(a) * 1.8, c.y - 0.3 + Math.min(1, q * 4) * 0.3, c.z + Math.sin(a) * 1.8); aleta.rotation.y = -a; }, () => s.remove(aleta));
      setTimeout(() => this.animo(primero, 'caer', 1.5), 1400);
    }
    if (que === 'erupcion') this.volcan(true);
    if (que === 'lluvia') {
      const dados = [];
      for (let k = 0; k < 50; k++) { const d = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.5, 0.5, 2, 0.07), texDado.map((t) => new THREE.MeshStandardMaterial({ map: t }))); d.position.set((Math.random() - 0.5) * 50, 18 + Math.random() * 12, (Math.random() - 0.5) * 46); d.userData.v = 0; d.userData.r = V(Math.random() * 6, Math.random() * 6, 0); s.add(d); dados.push(d); }
      this.efecto(4200, () => { for (const d of dados) { const suelo = Math.max(0, alturaIsla(d.position.x, d.position.z)) + 0.25; d.userData.v -= 0.012; d.position.y = Math.max(suelo, d.position.y + d.userData.v * 1.6); if (d.position.y <= suelo) d.userData.v = Math.abs(d.userData.v) * 0.3; else { d.rotation.x += d.userData.r.x * 0.016; d.rotation.y += d.userData.r.y * 0.016; } } }, () => dados.forEach((d) => s.remove(d)));
    }
    if (que === 'regalos') for (const [, f] of this.fichas) {
      if (!f.m) continue;
      const caja = new THREE.Group(); const b = malla(new RoundedBoxGeometry(0.6, 0.5, 0.6, 2, 0.05), std('#e85a9a', 0.5)); caja.add(b);
      const cinta = malla(new THREE.BoxGeometry(0.64, 0.52, 0.12), std('#ffd25a', 0.4)); caja.add(cinta); const cinta2 = cinta.clone(); cinta2.rotation.y = Math.PI / 2; caja.add(cinta2);
      s.add(caja); const p = f.m.cabezaMundo().add(V(0, 1.2, 0));
      this.efecto(2200, (q) => { caja.position.copy(p).add(V(0, Math.sin(q * 6) * 0.1 - (1 - Math.min(1, q * 3)) * 2, 0)); caja.rotation.y = q * 6; caja.scale.setScalar(q > 0.85 ? 1 + (q - 0.85) * 6 : 1); }, () => { s.remove(caja); this.chispas.explosion(p, 40, 4); });
    }
    if (que === 'remolino' || que === 'viento') {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(que === 'viento' ? 22 : 5, 0.14, 8, 64), new THREE.MeshBasicMaterial({ color: que === 'viento' ? '#e8fff4' : '#b9a6ff', transparent: true, opacity: 0.6 }));
      aro.rotation.x = Math.PI / 2; aro.position.y = 3; s.add(aro);
      this.efecto(2600, (q) => { aro.rotation.z = q * 12; aro.scale.setScalar(0.4 + q); aro.material.opacity = 0.6 * (1 - q); }, () => s.remove(aro));
    }
  }

  // ================================================================ la cámara
  seguir(id) { this.camModo = 'seguir'; this.camId = id; }
  turno(id) { this.turnoDe = id; if (this.anillo) this.anillo.visible = !!id; }
  vista() { this.camModo = 'vista'; }
  /** Cámara a la cima (desafío del volcán) o dando vueltas alrededor del ganador, a cámara lenta. */
  meta(id, lento = true) { this.camModo = 'meta'; this.camId = id; this.tMeta = this.tj; if (lento) { this.lento = 0.35; clearTimeout(this.tLento); this.tLento = setTimeout(() => { this.lento = 1; }, 2200); } }
  alternarVista() { this.camModo = this.camModo === 'vista' ? (this.camId ? 'seguir' : 'vista') : 'vista'; return this.camModo; }

  // ================================================================ cada fotograma
  tic() {
    if (this.parado || !this.scene || !this.chispas) return;
    const dtReal = this.reloj.getDelta(), dt0 = Math.min(0.05, dtReal), t = this.reloj.elapsedTime, ahora = performance.now();
    const dt = dt0 * this.lento; this.tj += dt; const tj = this.tj;
    if (dtReal < 0.5) this.medirFps(dtReal);
    this.uMar.value = t;
    for (const v of this.vivos || []) v(t);
    this.nubes?.forEach((n) => { n.position.x += dt0 * n.userData.v; if (n.position.x > 110) n.position.x = -110; });
    this.gaviotas?.forEach((g) => { const u = g.userData, a = t * 0.2 + u.fase; g.position.set(Math.cos(a) * u.r, u.h + Math.sin(t + u.fase) * 0.5, Math.sin(a) * u.r); g.rotation.y = -a; const b = Math.sin(t * 7 + u.fase) * 0.5; u[-1].rotation.z = b; u[1].rotation.z = -b; });
    this.humo?.children.forEach((b) => { const u = (t * 0.1 + b.userData.fase) % 1; b.position.set(Math.sin(u * 5 + b.userData.fase * 9) * 0.7 + u * 2.4, u * 8, Math.cos(u * 4) * 0.4); b.scale.setScalar(0.6 + u * 2.6); b.material.opacity = 0.65 * Math.sin(u * Math.PI); });
    if (this.lava) { const l = 2.3 + Math.sin(t * 3) * 0.4; this.lava.material.emissiveIntensity = l; this.luzLava.intensity = 14 + Math.sin(t * 3) * 4; }
    // casillas que brillan
    for (const c of this.casillas) { if (!c.brillo) continue; const b = Math.max(0, 1 - (ahora - c.brillo) / 1500); c.tapa.material.emissive.setRGB(b * 0.6, b * 0.5, b * 0.3); c.g.position.y = c.y + Math.sin(b * Math.PI) * 0.15; if (!b) c.brillo = 0; }
    // flechas de los cruces: flotan
    this.flechasG?.children.forEach((g) => { g.position.y = g.userData.base.y + Math.sin(t * 4 + g.userData.k) * 0.15; });
    // los jugadores
    for (const [id, f] of this.fichas) {
      if (!f.m) continue;
      const m = f.m, a = f.anim[0];
      if (a) this.animar(id, f, a, dt, tj);
      m.raiz.rotation.y = lerpAng(m.raiz.rotation.y, f.mirando, 0.18);
      if (id === this.turnoDe) {
        if (!this.anillo) { this.anillo = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.6, 40), new THREE.MeshBasicMaterial({ color: '#ffd25a', transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.anillo.rotation.x = -Math.PI / 2; this.anillo.renderOrder = 3; this.scene.add(this.anillo); }
        this.anillo.visible = m.raiz.visible; this.anillo.position.set(m.raiz.position.x, this.puntos[f.pos]?.y + 0.13, m.raiz.position.z);
        const lat = 1 + Math.sin(t * 5) * 0.08; this.anillo.scale.setScalar(lat); this.anillo.material.opacity = 0.65 + Math.sin(t * 5) * 0.25;
      }
      m.update(tj);
      if (f.cont) { f.cont.position.copy(m.cabezaMundo()).add(V(0, 1.35, 0)); const z = Math.min(1, (ahora - f.cont.t0) / 140); f.cont.scale.setScalar(0.95 * (0.6 + 0.4 * z) * (1 + (1 - z) * 0.4)); }
    }
    // la corona del que va primero
    const fl = this.liderId && this.fichas.get(this.liderId);
    if (fl?.m) {
      if (!this.corona) {
        const c = new THREE.Group(); const oro = std('#f2c230', 0.3, 0.8, { emissive: '#7a5a00', emissiveIntensity: 0.3 });
        const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.16, 20, 1, true), oro); aro.material.side = THREE.DoubleSide; c.add(aro);
        for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), oro); const a = (k / 5) * Math.PI * 2; p.position.set(Math.cos(a) * 0.24, 0.16, Math.sin(a) * 0.24); c.add(p); const g = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std('#e0303a', 0.3)); g.position.set(Math.cos(a) * 0.25, 0.02, Math.sin(a) * 0.25); c.add(g); }
        this.scene.add(c); this.corona = c;
      }
      this.corona.visible = fl.m.raiz.visible; this.corona.position.copy(fl.m.cabezaMundo()).add(V(0, 0.05 + Math.sin(t * 3) * 0.04, 0)); this.corona.rotation.y = t * 1.2;
    } else if (this.corona) this.corona.visible = false;
    this.ticDados(t, dt0, ahora);
    if (this.efectos?.length) this.efectos = this.efectos.filter((ef) => { const q = Math.min(1, (ahora - ef.t0) / ef.dur); try { ef.cada?.(q); } catch { /* un efecto roto no para la isla */ } if (q >= 1) { try { ef.fin?.(); } catch { /* nada */ } return false; } return true; });
    this.chispas.update(dt0);
    this.ticCamara(dt0, t, tj);
    this.r.render(this.scene, this.cam);
  }

  /** Un paso de la animación de un jugador (salto, supersalto, barco, cañón, teletransporte, golpe, mareo…). */
  animar(id, f, a, dt, tj) {
    const m = f.m;
    a.t0 ??= tj; a.de ??= m.raiz.position.clone();
    const q = Math.min(1, (tj - a.t0) / a.dur), destino = (f.pos = a.a, this.sitio(id, a.a));
    if (a.espera > 0) { a.espera -= dt; a.t0 = tj; m.raiz.visible = false; m.update(tj); return; }
    m.raiz.visible = true;
    if (a.q0 == null) {
      a.q0 = 1;
      if (a.tipo === 'barco') this.ponerBarco(id);
      if (a.tipo === 'cambio') { this.polvo(m.raiz.position.clone(), 10); this.chispas.explosion(m.cabezaMundo(), 20, 3); }
      if (a.tipo === 'golpe') { this.polvo(m.raiz.position.clone(), 8); this.chispas.explosion(m.cabezaMundo(), 14, 2); }
      if (a.tipo === 'mareo') this.estrellas(f, a.dur * 1000 + 200);
      if (a.tipo === 'tobogan' || (a.tipo === 'resbalar' && a.primero)) this.estrellas(f, 1800);
      if (a.tipo === 'canon') { this.humareda(m.raiz.position.clone().add(V(0, 0.8, 0)), 10); this.chispas.explosion(m.raiz.position.clone().add(V(0, 1, 0)), 50, 5); this.temblor = performance.now() + 350; }
      if (a.tipo === 'tele') this.columna(m.raiz.position.clone());
      if (a.tipo === 'super') this.chispas.explosion(m.raiz.position.clone().add(V(0, 0.2, 0)), 10, 2);
      this.contador(f, a.quedan == null ? null : a.quedan + 1);
    }
    let p;
    if (a.tipo === 'barco') {
      // por el mar: sale hacia fuera de la isla, navega y vuelve a tierra
      const fuera = (v) => { const d = V(v.x, 0, v.z); const l = d.length() || 1; return V(v.x + (d.x / l) * 7, 0.15, v.z + (d.z / l) * 7); };
      const curva = new THREE.CubicBezierCurve3(a.de, fuera(a.de), fuera(destino), destino);
      p = curva.getPoint(q * q * (3 - 2 * q));
      if (q > 0.08 && q < 0.92) p.y = Math.max(0.15, p.y) + Math.sin(tj * 6) * 0.05;
    } else if (a.tipo === 'tele') {
      p = (q < 0.5 ? a.de : destino).clone();
      if (q >= 0.5 && !a.aparecio) { a.aparecio = true; this.columna(destino.clone()); }
    } else {
      p = a.de.clone().lerp(destino, a.tipo === 'resbalar' ? q : ['golpe', 'mareo', 'caida'].includes(a.tipo) ? 0 : a.tipo === 'cambio' ? q * q * (3 - 2 * q) : q);
      if (a.tipo === 'caida') { const u = Math.min(1, q / 0.7); p.y += (1 - u * u) * 9 + (q > 0.7 ? Math.sin((q - 0.7) / 0.3 * Math.PI) * 0.35 : 0); }
      const alto = { salto: 0.55, super: 1.5, atras: 0.32, cambio: 2.2, tobogan: 1.4, resbalar: 0.12, canon: 7.5 }[a.tipo] || 0;
      p.y += Math.sin(q * Math.PI) * alto;
    }
    // aplastarse al aterrizar y estirarse en el aire
    let sx = 1, sy = 1;
    if (['salto', 'atras', 'super'].includes(a.tipo)) { const s1 = Math.sin(q * Math.PI); sy = 1 + s1 * (a.tipo === 'super' ? 0.22 : 0.12) - (q > 0.85 ? (q - 0.85) * 1.6 : 0); sx = 1 / Math.sqrt(sy); }
    if (a.tipo === 'golpe') { const s1 = Math.sin(q * Math.PI); sy = 1 - s1 * 0.35; sx = 1 + s1 * 0.25; p.x += Math.sin(q * 60) * 0.06 * (1 - q); }
    if (a.tipo === 'caida' && q > 0.68 && q < 0.85) { const s1 = Math.sin((q - 0.68) / 0.17 * Math.PI); sy = 1 - s1 * 0.3; sx = 1 + s1 * 0.2; }
    if (a.tipo === 'cambio') { const s1 = Math.sin(q * Math.PI); sx = sy = 1 - s1 * 0.5; f.mirando += dt * 20 * s1; }
    if (a.tipo === 'tele') { const s1 = q < 0.5 ? 1 - q / 0.5 : (q - 0.5) / 0.5; sx = sy = Math.max(0.02, s1); f.mirando += dt * 30; }
    if (a.tipo === 'canon') { sy = 1.15; sx = 0.9; f.mirando += dt * 12; }
    // estelas: estrellas en los supersaltos, humo en el cañón, agua en el barco
    if ((a.tipo === 'super' || a.tipo === 'canon') && (this.ultEstela ?? 0) + 45 < performance.now() && q > 0.05 && q < 0.95) { this.ultEstela = performance.now(); this.estela(p.clone().add(V(0, 0.6, 0)), a.tipo === 'canon' ? '#ffb24a' : ['#ffd84a', '#ff8ad8', '#8ad8ff'][Math.floor(Math.random() * 3)], a.tipo === 'canon' ? 0.3 : 0.2); }
    if (this.barcoDe === id && this.barco) { this.barco.position.copy(p).add(V(0, -0.22, 0)); this.barco.rotation.y = f.mirando - Math.PI / 2; this.barco.rotation.z = Math.sin(tj * 6) * 0.08; if (Math.random() < 0.3) this.chispas.explosion(p.clone().add(V(0, 0, 0)), 2, 1); }
    m.raiz.scale.set(ESCALA * sx, ESCALA * sy, ESCALA * sx);
    const antes = m.raiz.position.clone();
    m.raiz.position.copy(p);
    const dx = p.x - antes.x, dz = p.z - antes.z;
    if (Math.hypot(dx, dz) > 0.002 && !['resbalar', 'atras', 'golpe', 'mareo', 'tele', 'canon', 'cambio'].includes(a.tipo)) f.mirando = Math.atan2(dx, dz);
    if (a.tipo === 'atras' && Math.hypot(dx, dz) > 0.002) f.mirando = Math.atan2(-dx, -dz); // va de espaldas, como empujado
    if (a.tipo === 'tobogan' || a.tipo === 'resbalar') f.mirando += dt * 14; // da vueltas como una peonza
    if (a.tipo === 'super') f.mirando += dt * 16 * Math.sin(q * Math.PI); // un giro en el aire
    if (a.tipo === 'mareo') f.mirando = f.mirandoBase + Math.sin(q * Math.PI * 4) * 0.5 * (1 - q);
    m.poner(['resbalar', 'tobogan', 'golpe'].includes(a.tipo) ? 'caer' : ['barco', 'super', 'canon'].includes(a.tipo) ? 'celebrar' : 'quieto', tj);
    if (q >= 1) {
      f.anim.shift();
      if (a.tipo === 'salto') { this.chispas.explosion(destino.clone().add(V(0, 0.1, 0)), 4, 0.9); this.polvo(destino.clone().add(V(0, 0.05, 0)), 3); }
      if (a.tipo === 'super') { this.onda(destino, '#ffd84a', 0.4, 1.4, 450); this.chispas.explosion(destino.clone().add(V(0, 0.3, 0)), 16, 2.2); }
      if (a.quedan != null) this.contador(f, a.quedan);
      if (a.tipo === 'atras') this.polvo(destino.clone().add(V(0, 0.05, 0)), 4);
      if (a.tipo === 'tobogan' || (a.tipo === 'resbalar' && !f.anim[0]?.tipo?.startsWith('resb'))) this.polvo(destino.clone().add(V(0, 0.05, 0)), 9);
      if (a.tipo === 'barco') this.quitarBarco();
      if (a.tipo === 'canon') { this.polvo(destino.clone().add(V(0, 0.05, 0)), 14); this.onda(destino, '#ffb24a', 0.5, 2.6, 700); this.temblor = performance.now() + 300; }
      if (a.tipo === 'caida') { this.polvo(destino.clone().add(V(0, 0.05, 0)), 10); this.onda(destino, '#ffffff', 0.4, 1.4); }
      if (a.tipo === 'cambio') { this.polvo(destino.clone().add(V(0, 0.05, 0)), 10); this.chispas.explosion(destino.clone().add(V(0, 0.8, 0)), 20, 3); }
      if (!f.anim.length && ['salto', 'super', 'barco', 'tobogan', 'resbalar', 'cambio', 'canon', 'tele'].includes(a.tipo)) { const c = this.casillas[a.a]; if (c) this.onda(this.puntos[a.a], COLOR_CASILLA[c.tipo] || '#ffffff'); }
      if (f.anim[0]?.tipo === 'mareo') f.mirandoBase = Math.atan2(this.cam.position.x - p.x, this.cam.position.z - p.z);
      if (!f.anim.length) { this.contador(f, null); m.raiz.scale.setScalar(ESCALA); m.poner('quieto', tj); f.mirando = Math.atan2(this.cam.position.x - p.x, this.cam.position.z - p.z); }
    }
  }

  /** Los dados: girando sobre la cabeza mientras espera; al tirar, frenan y enseñan su número. */
  ticDados(t, dt, ahora) {
    const fd = this.dadosDe && this.fichas.get(this.dadosDe);
    if (!fd?.m) return;
    const cab = fd.m.cabezaMundo(), n = this.dados.length;
    const derecha = V(1, 0, 0).applyQuaternion(this.cam.quaternion);
    const sep = n > 4 ? 0.62 : 0.8;
    this.dados.forEach((d, k) => {
      const u = d.userData, x = (k - (n - 1) / 2);
      if (u.valor == null || ahora < u.tPara) {
        d.position.copy(cab).addScaledVector(derecha, x * sep).add(V(0, 1.3 + Math.sin(t * 5 + k) * 0.1, 0));
        d.rotation.x += dt * u.giro.x; d.rotation.y += dt * u.giro.y; d.rotation.z += dt * u.giro.z;
        d.scale.setScalar(1);
      } else {
        const q = Math.min(1, (ahora - u.tPara) / 420);
        d.position.copy(cab).addScaledVector(derecha, x * sep).add(V(0, 1.45 + Math.sin(q * Math.PI) * 0.55, 0));
        if (q < 1) { d.rotation.x += dt * 16 * (1 - q); d.rotation.y += dt * 12 * (1 - q); }
        const [rx, ry] = GIRO_CARA[u.valor];
        const cara = this.cam.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')));
        d.quaternion.slerp(cara, q < 1 ? 0.12 : 0.35);
        const rebote = Math.max(0, 1 - (ahora - u.tPara - 420) / 300);
        d.scale.setScalar(1 + Math.sin(Math.min(1, rebote) * Math.PI) * 0.22 * (q >= 1 ? 1 : 0));
      }
    });
  }

  ticCamara(dt, t, tj) {
    let obj, pos;
    const fc = this.fichas.get(this.camId);
    if (this.camModo === 'seguir' && fc?.m) {
      obj = fc.m.raiz.position.clone().add(V(0, 0.8, 0));
      // mira la isla desde fuera hacia dentro, un poco de lado, para ver hacia dónde va
      const fuera = V(obj.x - VOLCAN.x, 0, obj.z - VOLCAN.z); if (fuera.length() < 1) fuera.set(0, 0, 1); fuera.normalize();
      pos = obj.clone().add(fuera.multiplyScalar(8 * this.zoom)).add(V(0, 11.5 * this.zoom, 0));
    } else if (this.camModo === 'meta' && fc?.m) {
      obj = fc.m.raiz.position.clone().add(V(0, 1, 0));
      const a = (tj - (this.tMeta || 0)) * 0.35 + 0.5;
      pos = obj.clone().add(V(Math.sin(a) * 6.5, 3.2, Math.cos(a) * 6.5));
    } else if (this.camModo === 'fija' && this.__fija) { pos = V(...this.__fija[0]); obj = V(...this.__fija[1]); } // solo para pruebas
    else { obj = V(0, 0, -1.5); pos = V(0, 62 * this.zoom, 48 * this.zoom); }
    const k = 1 - Math.exp(-dt * (this.camModo === 'meta' ? 2.2 : 3.2)); this.camObj.lerp(obj, Math.min(1, k * 1.2)); this.camPos.lerp(pos, k);
    this.cam.position.copy(this.camPos);
    if (this.temblor && performance.now() < this.temblor) { const f = (this.temblor - performance.now()) / 1000; this.cam.position.add(V((Math.random() - 0.5) * 0.25 * f, (Math.random() - 0.5) * 0.25 * f, 0)); }
    this.cam.lookAt(this.camObj);
    // la sombra del sol sigue a lo que se mira (nítida de cerca; en la vista general, toda la isla)
    if (this.sol) {
      const lejos = this.camModo === 'vista', c = lejos ? V(0, 0, 0) : this.camObj;
      const tam = lejos ? 42 : 18, cam2 = this.sol.shadow.camera;
      if (cam2.right !== tam) { Object.assign(cam2, { left: -tam, right: tam, top: tam, bottom: -tam }); cam2.updateProjectionMatrix(); }
      this.sol.position.set(c.x - 30, c.y + 46, c.z + 26); this.sol.target.position.copy(c);
    }
    this.carteles?.forEach((c) => { c.visible = this.camModo === 'vista'; });
  }

  /** Dónde está un jugador en la pantalla (para poner su nombre encima). */
  enPantalla(id) {
    const f = this.fichas.get(id); if (!f?.m || !f.m.raiz.visible) return null;
    const v = f.m.cabezaMundo().add(V(0, 0.5, 0)).project(this.cam);
    if (v.z > 1) return null;
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }
  get zonaDe() { return zonaDe; }
}
