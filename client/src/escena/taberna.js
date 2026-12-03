// taberna.js — "El Comodín Loco": una taberna soleada, colorida y llena de cosas con las que hacer el tonto.
import * as THREE from 'three';
import { arcilla, metal, brillante, texturaTexto } from '../personajes/materiales.js';

export const MESA = { radio: 1.3, alto: 0.78 };
export const RADIO_ASIENTOS = 1.82;
const SALA = 5; // media anchura de la sala
const ALTO = 3.6;

// Misma colocación que el servidor (asiento k de n, todos mirando al centro)
export function asiento(k, n) {
  const a = (2 * Math.PI * k) / n;
  const pos = new THREE.Vector3(Math.sin(a) * RADIO_ASIENTOS, 0, Math.cos(a) * RADIO_ASIENTOS);
  return { pos, rotY: Math.atan2(-pos.x, -pos.z) };
}

const mat = (color, rug = 0.75) => new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: 0 });
function lienzo(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function tablones(base, n = 8, junta = 'rgba(70,35,15,.55)') {
  return lienzo(512, 512, (g, w, h) => {
    const col = new THREE.Color(base);
    for (let i = 0; i < n; i++) {
      const v = 0.88 + Math.random() * 0.22;
      g.fillStyle = `rgb(${(col.r * 255 * v) | 0},${(col.g * 255 * v) | 0},${(col.b * 255 * v) | 0})`;
      g.fillRect((i * w) / n, 0, w / n, h);
      g.fillStyle = junta; g.fillRect((i * w) / n, 0, 3, h);
      for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(90,45,15,${Math.random() * 0.1})`; g.fillRect((i * w) / n + Math.random() * (w / n - 6), Math.random() * h, 2, 30 + Math.random() * 90); }
      g.fillStyle = junta; g.fillRect((i * w) / n, Math.random() * h, w / n, 3);
    }
  });
}
function papelPintado() {
  return lienzo(256, 256, (g) => {
    g.fillStyle = '#17241e'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#1b2b23'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 32, 0, 32, 256);
    g.fillStyle = 'rgba(176,138,74,.35)'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 31, 0, 1, 256);
    // damasco muy sutil
    g.fillStyle = 'rgba(176,138,74,.08)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * 64 + 16, j * 64 + (i % 2) * 32 + 16); g.rotate(Math.PI / 4); g.fillRect(-5, -5, 10, 10); g.restore(); }
  });
}
function alfombra() {
  return lienzo(512, 512, (g) => {
    const cols = ['#3a1418', '#5a1c22', '#2a0f12', '#7a5a2e', '#4a161b', '#2a0f12', '#5a1c22'];
    cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8, r = 256 - i * 34; k ? g.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r) : g.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.fill(); });
  });
}
function cielo() {
  return lienzo(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#05070f'); gr.addColorStop(1, '#1a2340');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.6})`; g.fillRect(Math.random() * 256, Math.random() * 180, 1.5, 1.5); }
    g.fillStyle = '#f3ecd8'; g.beginPath(); g.arc(190, 60, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0a0d18'; g.fillRect(0, 210, 256, 46); // tejados
    for (let i = 0; i < 9; i++) { g.fillStyle = '#0a0d18'; g.fillRect(i * 30, 180 + (i % 3) * 10, 24, 40); g.fillStyle = 'rgba(255,190,100,.7)'; if (i % 2) g.fillRect(i * 30 + 8, 195 + (i % 3) * 10, 4, 5); }
  });
}

function sombra(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

export function crearTaberna(calidad) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#120d0a');
  scene.fog = new THREE.Fog('#120d0a', 7, 16);
  const interactivos = [];
  const enMesa = []; // cosas encima del tapete: se apartan mientras juegas en la mesa
  const marcar = (obj, tipo, extra = {}) => { obj.userData.interactivo = tipo; Object.assign(obj.userData, extra); interactivos.push(obj); return obj; };

  // ---------------- Sala ----------------
  const tSuelo = tablones('#5e3c24', 6, 'rgba(20,10,4,.6)'); tSuelo.repeat.set(5, 5);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(SALA * 2, SALA * 2), new THREE.MeshStandardMaterial({ map: tSuelo, roughness: 0.7 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true;
  scene.add(suelo);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.7, 8), new THREE.MeshStandardMaterial({ map: alfombra(), roughness: 1 }));
  rug.rotation.x = -Math.PI / 2; rug.position.y = 0.005; rug.receiveShadow = true;
  scene.add(rug);

  const tPapel = papelPintado(); tPapel.repeat.set(6, 2);
  const matPapel = new THREE.MeshStandardMaterial({ map: tPapel, roughness: 0.9 });
  const tZocalo = tablones('#3a2416', 10, 'rgba(10,5,2,.55)'); tZocalo.repeat.set(4, 1);
  const matZocalo = new THREE.MeshStandardMaterial({ map: tZocalo, roughness: 0.7 });
  const paredes = [[0, -SALA, 0], [0, SALA, Math.PI], [-SALA, 0, Math.PI / 2], [SALA, 0, -Math.PI / 2]];
  paredes.forEach(([x, z, r]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(SALA * 2, ALTO), matPapel);
    p.position.set(x, ALTO / 2, z); p.rotation.y = r; p.receiveShadow = true;
    const zo = new THREE.Mesh(new THREE.PlaneGeometry(SALA * 2, 1.1), matZocalo);
    zo.position.set(x * 0.998, 0.55, z * 0.998); zo.rotation.y = r; zo.receiveShadow = true;
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(SALA * 2, 0.07, 0.06), new THREE.MeshStandardMaterial({ color: '#b08a4a', metalness: 0.8, roughness: 0.35 }));
    moldura.position.set(x * 0.994, 1.12, z * 0.994); moldura.rotation.y = r;
    scene.add(p, zo, moldura);
  });
  const tTecho = tablones('#33231a', 10, 'rgba(10,5,2,.5)'); tTecho.repeat.set(3, 3);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(SALA * 2, SALA * 2), new THREE.MeshStandardMaterial({ map: tTecho, roughness: 0.8 }));
  techo.position.y = ALTO; techo.rotation.x = Math.PI / 2;
  scene.add(techo);
  for (let i = -4; i <= 4; i += 2) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(SALA * 2, 0.12, 0.16), mat('#20140c'));
    v.position.set(0, ALTO - 0.1, i);
    scene.add(v);
  }

  // Ventanas con cielo y nubes (de ellas entra el sol)
  const matCielo = new THREE.MeshBasicMaterial({ map: cielo() });
  const ventana = (x, z, rotY, ancho = 1.5) => {
    const g = new THREE.Group();
    const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(ancho, 1.3), matCielo);
    g.add(vidrio);
    const marco = mat('#2a1c14', 0.5);
    [[0, 0.68, ancho + 0.16, 0.12], [0, -0.68, ancho + 0.2, 0.14], [0, 0, 0.07, 1.3]].forEach(([px, py, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), marco); m.position.set(px, py, 0.03); g.add(m); });
    [-1, 1].forEach((s) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.1), marco); m.position.set(s * (ancho / 2 + 0.04), 0, 0.03); g.add(m);
      // cortinas
      const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 1.25, 6, 12), arcilla('#5a171c'));
      c.scale.z = 0.4; c.position.set(s * (ancho / 2 + 0.2), -0.05, 0.12); g.add(c);
    });
    const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 16), arcilla('#d9653b'));
    maceta.position.set(ancho * 0.3, -0.62, 0.16);
    const flor = new THREE.Group();
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), arcilla(['#ff6fa8', '#ffd23f', '#ffffff'][i % 3])); p.position.set(Math.cos(i * 1.26) * 0.07, 0.17 + Math.sin(i * 2) * 0.03, Math.sin(i * 1.26) * 0.07); flor.add(p); }
    maceta.add(flor);
    g.add(maceta);
    marcar(maceta, 'flor');
    g.position.set(x, 2.0, z); g.rotation.y = rotY;
    scene.add(sombra(g));
    return g;
  };
  ventana(-2.3, -SALA + 0.01, 0);
  ventana(SALA - 0.01, 1.2, -Math.PI / 2);
  ventana(-SALA + 0.01, -1.0, Math.PI / 2);
  ventana(1.8, SALA - 0.01, Math.PI);

  // ---------------- Luz: de noche, la lámpara de la mesa manda ----------------
  const hemi = new THREE.HemisphereLight('#ffd9a8', '#1a100a', 0.42);
  scene.add(hemi);
  const sol = new THREE.DirectionalLight('#8fa6e8', 0.45); // luna por las ventanas
  sol.position.set(4, 7, 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(calidad.sombra, calidad.sombra);
  sol.shadow.camera.left = -5; sol.shadow.camera.right = 5; sol.shadow.camera.top = 5; sol.shadow.camera.bottom = -5;
  sol.shadow.camera.far = 20;
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
  scene.add(sol);
  const relleno = new THREE.DirectionalLight('#ffb070', 0.25);
  relleno.position.set(-5, 3, -4);
  scene.add(relleno);

  // ---------------- Mesa ----------------
  // mesa octogonal con tapete verde (como en las mesas de juego de verdad)
  const tMesa = tablones('#5a2f16', 7); tMesa.repeat.set(1.5, 1.5);
  const OCT = Math.PI / 8;
  const tablero = new THREE.Mesh(new THREE.CylinderGeometry(MESA.radio + 0.06, MESA.radio + 0.02, 0.1, 8), new THREE.MeshStandardMaterial({ map: tMesa, roughness: 0.5 }));
  tablero.position.y = MESA.alto - 0.05; tablero.rotation.y = OCT;
  // canto acolchado alrededor del tapete (8 cojines de madera, uno por lado)
  const borde = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * Math.PI * 2 + OCT, a1 = ((i + 1) / 8) * Math.PI * 2 + OCT;
    const r = MESA.radio - 0.02;
    const p0 = new THREE.Vector3(Math.sin(a0) * r, 0, Math.cos(a0) * r), p1 = new THREE.Vector3(Math.sin(a1) * r, 0, Math.cos(a1) * r);
    const lado = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, p0.distanceTo(p1), 6, 12), new THREE.MeshStandardMaterial({ color: '#2a1610', roughness: 0.4 }));
    lado.position.copy(p0).add(p1).multiplyScalar(0.5);
    lado.lookAt(p1); lado.rotateX(Math.PI / 2);
    borde.add(lado);
  }
  borde.position.y = MESA.alto + 0.02;
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(MESA.radio - 0.06, 8), new THREE.MeshStandardMaterial({ color: '#1d5236', roughness: 1 }));
  tapete.rotation.x = -Math.PI / 2; tapete.rotation.z = OCT; tapete.position.y = MESA.alto + 0.002;
  const ribete = new THREE.Mesh(new THREE.RingGeometry(MESA.radio - 0.1, MESA.radio - 0.06, 8), new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.6 }));
  ribete.rotation.x = -Math.PI / 2; ribete.rotation.z = OCT; ribete.position.y = MESA.alto + 0.003;
  const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, MESA.alto - 0.1, 8), mat('#7a3a1a'));
  pata.position.y = (MESA.alto - 0.1) / 2 + 0.05;
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.08, 8), mat('#7a3a1a'));
  pie.position.y = 0.04;
  scene.add(sombra(new THREE.Group().add(tablero, borde, tapete, ribete, pata, pie)));
  tapete.castShadow = false; ribete.castShadow = false;

  // ---------------- Cosas de la mesa ----------------
  const velas = [];
  [[-1.0, 0.35], [1.02, -0.36]].forEach(([x, z], i) => {
    const alto = 0.12 + i * 0.05;
    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.014, 20), metal('#e0b050'));
    plato.position.set(x, MESA.alto + 0.007, z);
    const cera = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, alto, 16), arcilla(['#ff8fb1', '#8fd6ff'][i]));
    cera.position.set(x, MESA.alto + 0.014 + alto / 2, z);
    const llama = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffcf5a' }));
    llama.position.set(x, MESA.alto + 0.014 + alto + 0.028, z);
    const luz = { intensity: 0 }; // sin luz puntual: cada luz encarece todos los materiales de la escena
    scene.add(sombra(plato), sombra(cera), llama);
    enMesa.push(plato, cera, llama);
    marcar(cera, 'vela', { vela: i });
    velas.push({ llama, luz, encendida: true, base: 0.5, fase: Math.random() * 10 });
  });

  const coloresPoker = ['#e8524a', '#2f9e63', '#3c7bf0', '#ffc93c', '#7c4dbe'];
  for (let i = 0; i < 6; i++) {
    const n = 3 + Math.floor(Math.random() * 7);
    const a = (i / 6) * Math.PI * 2 + 0.7;
    const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, n * 0.012, 24), brillante(coloresPoker[i % 5]));
    pila.position.set(Math.cos(a) * 1.02, MESA.alto + n * 0.006, Math.sin(a) * 1.02);
    scene.add(sombra(pila)); marcar(pila, 'poker'); enMesa.push(pila);
  }
  const dados = [];
  [[0.62, 0.78], [0.72, 0.7]].forEach(([x, z]) => {
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), brillante('#ffffff')));
    for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), arcilla('#e8524a')); const ejes = [[0, 0.026, 0], [0, -0.026, 0], [0.026, 0, 0], [-0.026, 0, 0], [0, 0, 0.026], [0, 0, -0.026]][k]; p.position.set(...ejes); d.add(p); }
    d.position.set(x, MESA.alto + 0.026, z); d.rotation.y = Math.random() * 3;
    scene.add(sombra(d)); dados.push(d); marcar(d, 'dado'); enMesa.push(d);
  });
  const vasos = [];
  [[-0.78, 0.82], [0.95, 0.5], [-0.55, -1.0]].forEach(([x, z], i) => {
    const jarra = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#fff7e0', roughness: 0.05, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    const liquido = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.1, 20), mat(['#ffb02e', '#ff6fa8', '#7ad3ff'][i], 0.3));
    liquido.position.y = -0.012;
    const espuma = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), arcilla('#fffaf0'));
    espuma.position.y = 0.045; espuma.scale.y = 0.6;
    const asa = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16, Math.PI), cuerpo.material);
    asa.position.x = 0.06; asa.rotation.z = -Math.PI / 2;
    jarra.add(cuerpo, liquido, espuma, asa);
    jarra.position.set(x, MESA.alto + 0.065, z);
    scene.add(sombra(jarra)); vasos.push(jarra); marcar(jarra, 'vaso'); enMesa.push(jarra);
  });

  // Pato de goma (pita y salta)
  const pato = new THREE.Group();
  const amarillo = arcilla('#ffd23f');
  const cuerpoPato = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), amarillo); cuerpoPato.scale.set(1, 0.8, 1.25);
  const cabPato = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), amarillo); cabPato.position.set(0, 0.07, 0.04);
  const pico = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), arcilla('#ff8a2a')); pico.scale.set(1.3, 0.5, 1); pico.position.set(0, 0.065, 0.085);
  [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), brillante('#111')); o.position.set(s * 0.02, 0.085, 0.075); pato.add(o); });
  pato.add(cuerpoPato, cabPato, pico);
  pato.position.set(-0.35, MESA.alto + 0.055, 0.95); pato.rotation.y = 2.2;
  scene.add(sombra(pato)); marcar(pato, 'pato'); enMesa.push(pato);

  // ---------------- Muebles y cosas graciosas ----------------
  const barriles = [];
  [[-4.2, -2.6], [4.2, 2.8], [-1.0, -4.3], [4.1, -3.8], [-4.2, 3.6]].forEach(([x, z], i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.95, 24), mat(['#b5683a', '#a05a30'][i % 2]));
    b.scale.set(1, 1, 1);
    b.position.set(x, 0.475, z);
    [0.2, 0.75].forEach((y) => { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.018, 8, 32), metal('#6a6a72')); aro.rotation.x = Math.PI / 2; aro.position.y = y - 0.475; b.add(aro); });
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(0.37, 24), mat('#c88050')); tapa.rotation.x = -Math.PI / 2; tapa.position.y = 0.476; b.add(tapa);
    scene.add(sombra(b)); marcar(b, 'barril'); barriles.push(b);
  });

  // Estantería con botellas de colores
  const balda = new THREE.Group();
  [1.3, 1.75].forEach((y) => { const t = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.3), mat('#9a5426')); t.position.y = y; balda.add(t); });
  const coloresBot = ['#2f9e63', '#e8524a', '#3c7bf0', '#ffc93c', '#7c4dbe', '#ff6fa8'];
  for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) {
    const col = coloresBot[(i + f * 3) % coloresBot.length];
    const alto = 0.2 + ((i * 7 + f) % 3) * 0.05;
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, alto, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.1, transparent: true, opacity: 0.75, }));
    bot.position.set(-1.15 + i * 0.29, (f ? 1.775 : 1.325) + alto / 2, 0);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.08, 10), bot.material); cuello.position.y = alto / 2 + 0.04; bot.add(cuello);
    balda.add(bot); marcar(bot, 'botella');
  }
  balda.position.set(1.6, 0, -SALA + 0.2);
  scene.add(sombra(balda));

  // Cartel
  const cartel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.06), [mat('#9a5426'), mat('#9a5426'), mat('#9a5426'), mat('#9a5426'), new THREE.MeshStandardMaterial({ map: texturaTexto('EL COMODÍN LOCO', { fondo: '#ffc93c', tinta: '#7a2a12', ancho: 512, alto: 128, tam: 60 }), roughness: 0.6 }), mat('#9a5426')]);
  cartel.position.set(1.6, 2.55, -SALA + 0.06); cartel.rotation.z = -0.03;
  scene.add(cartel); marcar(cartel, 'cartel');

  // Diana con dardos
  const diana = new THREE.Group();
  [['#2b2b2b', 0.36], ['#e8524a', 0.29], ['#fff4dc', 0.22], ['#2f9e63', 0.13], ['#e8524a', 0.045]].forEach(([c, r], i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04 + i * 0.004, 40), arcilla(c));
    d.rotation.z = Math.PI / 2; diana.add(d);
  });
  diana.position.set(SALA - 0.03, 1.75, -2.2);
  scene.add(sombra(diana)); marcar(diana, 'diana');
  const dardos = new THREE.Group(); diana.add(dardos);

  // Cabeza de alce con gafas de sol (trofeo absurdo)
  const alce = new THREE.Group();
  const marron = arcilla('#8a5a3a');
  const escudo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 6), mat('#9a5426')); escudo.rotation.x = Math.PI / 2; alce.add(escudo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), marron); cab.scale.set(1, 1.1, 1.2); cab.position.z = 0.18; alce.add(cab);
  const morro = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), arcilla('#a87050')); morro.position.set(0, -0.12, 0.36); morro.scale.set(1.1, 0.8, 1.2); alce.add(morro);
  [-1, 1].forEach((s) => {
    const cuerno = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.32, 6, 10), arcilla('#f1dfb8')); cuerno.position.set(s * 0.26, 0.24, 0.12); cuerno.rotation.z = s * -0.9; alce.add(cuerno);
    for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 4, 8), cuerno.material); p.position.set(s * (0.28 + k * 0.07), 0.3 + k * 0.05, 0.12); p.rotation.z = s * 0.3; alce.add(p); }
    const lente = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), brillante('#141418')); lente.scale.set(1.2, 0.8, 0.35); lente.position.set(s * 0.09, 0.04, 0.4); alce.add(lente);
  });
  const puente = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.015), brillante('#141418')); puente.position.set(0, 0.06, 0.42); alce.add(puente);
  alce.position.set(-SALA + 0.05, 2.4, 1.8); alce.rotation.y = Math.PI / 2;
  scene.add(sombra(alce)); marcar(alce, 'alce');

  // Reloj de cuco
  const reloj = new THREE.Group();
  const casa = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.18), mat('#a8602f')); reloj.add(casa);
  const tejado = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), mat('#e8524a')); tejado.position.y = 0.31; tejado.rotation.y = Math.PI / 4; tejado.scale.z = 0.6; reloj.add(tejado);
  const esfera = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), mat('#fff4dc')); esfera.position.set(0, -0.03, 0.092); reloj.add(esfera);
  const agujaH = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.08, 0.005), mat('#222')); agujaH.position.set(0, -0.03, 0.096); agujaH.geometry.translate(0, 0.035, 0); reloj.add(agujaH);
  const agujaM = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.005), mat('#222')); agujaM.position.set(0, -0.03, 0.098); agujaM.geometry.translate(0, 0.05, 0); reloj.add(agujaM);
  const cuco = new THREE.Group();
  const pajaro = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), arcilla('#ffd23f')); cuco.add(pajaro);
  const picoC = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 8), arcilla('#ff8a2a')); picoC.rotation.x = Math.PI / 2; picoC.position.z = 0.06; cuco.add(picoC);
  cuco.position.set(0, 0.16, 0); reloj.add(cuco);
  [-1, 1].forEach((s) => { const pesa = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 10), metal('#e0b050')); pesa.position.set(s * 0.08, -0.5, 0); reloj.add(pesa); });
  reloj.position.set(-0.6, 2.3, SALA - 0.1); reloj.rotation.y = Math.PI;
  scene.add(sombra(reloj)); marcar(reloj, 'cuco');

  // Gramola (enciende la fiesta)
  const gramola = new THREE.Group();
  const caja = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.45), mat('#7c4dbe', 0.4)); caja.position.y = 0.575; gramola.add(caja);
  const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.375, 0.375, 0.45, 32, 1, false, -Math.PI / 2, Math.PI), mat('#7c4dbe', 0.4)); arco.rotation.x = Math.PI / 2; arco.rotation.z = Math.PI / 2; arco.position.y = 1.15; gramola.add(arco);
  const neonMat = new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb020', emissiveIntensity: 0.8 });
  const neon = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32, Math.PI), neonMat); neon.position.set(0, 1.15, 0.23); gramola.add(neon);
  const rejilla = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshStandardMaterial({ map: lienzo(64, 64, (g) => { g.fillStyle = '#3a2350'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 8 + 2, 64, 3); }) }));
  rejilla.position.set(0, 0.45, 0.226); gramola.add(rejilla);
  const discoG = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshStandardMaterial({ color: '#ff6fa8', emissive: '#ff3f8a', emissiveIntensity: 0.6 })); discoG.position.set(0, 0.92, 0.226); gramola.add(discoG);
  gramola.position.set(3.6, 0, -SALA + 0.45);
  gramola.rotation.y = -0.4;
  scene.add(sombra(gramola)); marcar(gramola, 'gramola');

  // Bola de discoteca + focos de colores (solo en fiesta)
  const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 2), new THREE.MeshStandardMaterial({ color: '#e8e8f0', metalness: 1, roughness: 0.15, flatShading: true }));
  bola.position.set(0, ALTO - 0.45, 1.2);
  scene.add(bola);
  const coloresFiesta = ['#ff3f8a', '#3fd0ff', '#ffd23f', '#7cff6a'].map((c) => new THREE.Color(c));

  // Plantas en macetas
  [[-4.3, -4.2], [4.3, 4.2], [-4.3, 2.6]].forEach(([x, z], i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 20), arcilla(['#d9653b', '#3fb6a8', '#ffc93c'][i])); m.position.y = 0.21; g.add(m);
    for (let k = 0; k < 7; k++) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), arcilla(k % 2 ? '#4caf50' : '#66c95a'));
      h.scale.set(0.5, 1.6, 0.25);
      h.position.set(Math.cos(k * 0.9) * 0.12, 0.65 + (k % 3) * 0.08, Math.sin(k * 0.9) * 0.12);
      h.rotation.set(Math.sin(k) * 0.5, k * 0.9, Math.cos(k) * 0.5);
      g.add(h);
    }
    g.position.set(x, 0, z);
    scene.add(sombra(g)); marcar(g, 'planta');
  });

  // Banderines de colores cruzando el techo
  const coloresBand = ['#e8524a', '#ffc93c', '#3fb6a8', '#7c4dbe', '#ff6fa8', '#3c7bf0'];
  const ptsB = [], colsB = [], cB2 = new THREE.Color();
  [[[-SALA, 3.2, -SALA], [SALA, 3.2, SALA]], [[-SALA, 3.2, SALA], [SALA, 3.2, -SALA]], [[-SALA, 3.0, 0], [SALA, 3.0, 0]]].forEach(([a, b]) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const lado = new THREE.Vector3().subVectors(B, A).setY(0).normalize().multiplyScalar(0.11);
    const n = Math.floor(A.distanceTo(B) / 0.32);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const p = A.clone().lerp(B, t);
      p.y -= Math.sin(t * Math.PI) * 0.45;
      ptsB.push(p.clone().sub(lado), p.clone().add(lado), p.clone().setY(p.y - 0.26));
      cB2.set(coloresBand[i % coloresBand.length]);
      for (let k = 0; k < 3; k++) colsB.push(cB2.r, cB2.g, cB2.b);
    }
  });
  const geoB2 = new THREE.BufferGeometry().setFromPoints(ptsB);
  geoB2.setAttribute('color', new THREE.Float32BufferAttribute(colsB, 3));
  geoB2.computeVertexNormals();

  // ---------------- Trastos de la sala (tele vieja, nevera, sofá, espejo, radio) ----------------
  // Tele de tubo con carta de ajuste animada, encima de unas cajas
  const cajas = new THREE.Group();
  [[0, 0.25, 0, 0.9, 0.5, 0.6, '#c8873a'], [0.05, 0.72, 0, 0.8, 0.44, 0.55, '#b5783a']].forEach(([x, y, z, w, h, d, c]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); b.position.set(x, y, z); cajas.add(b); });
  const pegatina = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: texturaTexto('FRÁGIL', { fondo: '#f2e6c8', tinta: '#c0262d', ancho: 256, alto: 128, tam: 50 }) }));
  pegatina.position.set(0.1, 0.27, 0.301); cajas.add(pegatina);
  const lienzoTV = document.createElement('canvas'); lienzoTV.width = 128; lienzoTV.height = 96;
  const ctxTV = lienzoTV.getContext('2d');
  const texTV = new THREE.CanvasTexture(lienzoTV); texTV.colorSpace = THREE.SRGBColorSpace;
  const tele = new THREE.Group();
  const cajaTV = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.55), mat('#8e5bd6', 0.4)); tele.add(cajaTV);
  const pantallaTV = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshBasicMaterial({ map: texTV })); pantallaTV.position.z = 0.28; tele.add(pantallaTV);
  [-1, 1].forEach((k) => { const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 6), metal('#c0c0c8')); ant.position.set(k * 0.1, 0.45, 0); ant.rotation.z = k * -0.5; tele.add(ant); });
  tele.position.set(0.05, 1.22, 0); cajas.add(tele);
  cajas.position.set(-3.5, 0, -4.4); cajas.rotation.y = 0.35;
  scene.add(sombra(cajas)); marcar(tele, 'tele');
  let canal = 0;
  const pintarTV = (t) => {
    const g = ctxTV;
    if (canal % 3 === 0) { ['#ffffff', '#ffd23f', '#3fd0ff', '#4cc96a', '#ff6fb0', '#e8413a', '#3c3cf0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 18.3, 0, 19, 70); }); g.fillStyle = '#111'; g.fillRect(0, 70, 128, 26); g.fillStyle = '#fff'; g.font = 'bold 14px Arial'; g.fillText('RUMMI TV', 30, 88); }
    else if (canal % 3 === 1) { const img = g.createImageData(128, 96); for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); }
    else { g.fillStyle = '#1f6f3a'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#fff'; g.font = 'bold 13px Arial'; g.fillText('¡FARÓN', 8 + Math.sin(t * 3) * 6, 40); g.fillText('DEL DÍA!', 30 + Math.cos(t * 3) * 6, 62); }
    texTV.needsUpdate = true;
  };
  pintarTV(0);

  // Nevera con puerta de cristal y botellas
  const nevera = new THREE.Group();
  const cuerpoN = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.6), mat('#e8f4f8', 0.35)); cuerpoN.position.y = 0.65; nevera.add(cuerpoN);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.05), new THREE.MeshStandardMaterial({ color: '#bfeeff', transparent: true, opacity: 0.45, roughness: 0.05 })); cristal.position.set(0, 0.68, 0.305); nevera.add(cristal);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.05), new THREE.MeshBasicMaterial({ color: '#d8f8ff' })); interior.position.set(0, 0.68, 0.2); nevera.add(interior);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.22, 10), new THREE.MeshStandardMaterial({ color: ['#2f9e63', '#e8413a', '#ffc93c', '#3c7bf0'][(i + f) % 4], roughness: 0.2 })); b.position.set(-0.2 + i * 0.13, 0.3 + f * 0.32, 0.24); nevera.add(b); }
  const asaN = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), metal('#c0c0c8')); asaN.position.set(0.26, 0.75, 0.33); nevera.add(asaN);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.1), new THREE.MeshStandardMaterial({ map: texturaTexto('COLA LOCA', { fondo: '#e8413a', tinta: '#ffffff', ancho: 256, alto: 64, tam: 36 }) })); marca.position.set(0, 1.22, 0.302); nevera.add(marca);
  nevera.position.set(3.4, 0, SALA - 0.35); nevera.rotation.y = Math.PI;
  scene.add(sombra(nevera)); marcar(nevera, 'nevera');

  // Radio-casete encima de la nevera (también enciende la fiesta)
  const radio = new THREE.Group();
  const cuerpoR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.16), mat('#e8413a', 0.4)); radio.add(cuerpoR);
  [-1, 1].forEach((k) => { const alt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 24), mat('#2a2a30')); alt.rotation.x = Math.PI / 2; alt.position.set(k * 0.17, -0.02, 0.085); radio.add(alt); });
  const asaR = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.015, 8, 24, Math.PI), metal('#c0c0c8')); asaR.position.y = 0.14; radio.add(asaR);
  radio.position.set(3.4, 1.45, SALA - 0.35); radio.rotation.y = Math.PI + 0.2;
  scene.add(sombra(radio)); marcar(radio, 'gramola');

  // Sofá amarillo pegado a la pared
  const sofa = new THREE.Group();
  const amarilloS = arcilla('#ffc93c');
  const asiento = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 2.0, 8, 16), amarilloS); asiento.rotation.x = Math.PI / 2; asiento.scale.set(1.3, 1, 0.55); asiento.position.y = 0.4; sofa.add(asiento);
  const respaldo = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 2.0, 8, 16), amarilloS); respaldo.rotation.x = Math.PI / 2; respaldo.scale.set(0.6, 1, 1.2); respaldo.position.set(-0.3, 0.75, 0); sofa.add(respaldo);
  [-1, 1].forEach((k) => { const brazo = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), amarilloS); brazo.scale.set(1.3, 1.1, 0.7); brazo.position.set(0, 0.55, k * 1.25); sofa.add(brazo); });
  sofa.position.set(-SALA + 0.42, 0, -0.3);
  scene.add(sombra(sofa)); marcar(sofa, 'sofa');

  // Espejo hexagonal con marco
  const espejo = new THREE.Group();
  const marco = new THREE.Mesh(new THREE.CircleGeometry(0.45, 6), mat('#7c4dbe')); espejo.add(marco);
  const luna = new THREE.Mesh(new THREE.CircleGeometry(0.38, 6), new THREE.MeshStandardMaterial({ color: '#dfefff', metalness: 0.9, roughness: 0.05, envMapIntensity: 1.5 })); luna.position.z = 0.005; espejo.add(luna);
  espejo.position.set(SALA - 0.02, 2.0, 3.4); espejo.rotation.y = -Math.PI / 2;
  scene.add(espejo); marcar(espejo, 'espejo');

  // Gato (en un barril)
  const gato = new THREE.Group();
  const naranja = arcilla('#f08a2a');
  const crema = arcilla('#ffe2b8');
  const cuerpoG = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), naranja); cuerpoG.scale.set(1, 0.85, 1.25); cuerpoG.position.y = 0.13; gato.add(cuerpoG);
  const cabG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 16), naranja); cabG.position.set(0, 0.3, 0.14); gato.add(cabG);
  const hocico = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), crema); hocico.scale.set(1.3, 0.8, 0.8); hocico.position.set(0, 0.27, 0.24); gato.add(hocico);
  [-1, 1].forEach((s) => {
    const o = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 12), naranja); o.position.set(s * 0.07, 0.42, 0.12); o.rotation.z = s * -0.25; gato.add(o);
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), brillante('#2a2a10')); ojo.scale.y = 1.4; ojo.position.set(s * 0.045, 0.33, 0.245); gato.add(ojo);
  });
  const colaG = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.3, 4, 10), naranja);
  colaG.geometry.translate(0, 0.17, 0);
  colaG.position.set(0, 0.1, -0.2); colaG.rotation.x = -0.6;
  gato.add(colaG);
  gato.position.set(-4.2, 0.95, -2.6);
  gato.rotation.y = 0.9;
  scene.add(sombra(gato)); marcar(gato, 'gato');

  // ---------------- Guirnaldas de bombillas por las paredes (una sola malla instanciada) ----------------
  const bombis = [];
  const coloresBombi = ['#ffc070', '#ffb45a', '#ffcf8a', '#ffc070', '#ffb45a']; // bombillas de filamento
  [[[-SALA + 0.08, 3.05, -SALA + 0.08], [SALA - 0.08, 3.05, -SALA + 0.08]], [[SALA - 0.08, 3.05, -SALA + 0.08], [SALA - 0.08, 3.05, SALA - 0.08]],
   [[SALA - 0.08, 3.05, SALA - 0.08], [-SALA + 0.08, 3.05, SALA - 0.08]], [[-SALA + 0.08, 3.05, SALA - 0.08], [-SALA + 0.08, 3.05, -SALA + 0.08]]].forEach(([a, b]) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    for (let tramo = 0; tramo < 3; tramo++) for (let i = 0; i < 9; i++) {
      const t = (tramo + (i + 0.5) / 9) / 3, u = (i + 0.5) / 9;
      const p = A.clone().lerp(B, t); p.y -= Math.sin(u * Math.PI) * 0.22;
      bombis.push(p);
    }
  });
  const geoB = new THREE.SphereGeometry(0.04, 10, 8); geoB.scale(1, 1.3, 1);
  const guirnalda = new THREE.InstancedMesh(geoB, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), bombis.length);
  const m4 = new THREE.Matrix4(), cB = new THREE.Color();
  bombis.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); guirnalda.setMatrixAt(i, m4); guirnalda.setColorAt(i, cB.set(coloresBombi[i % 5]).multiplyScalar(1.6)); });
  scene.add(guirnalda);
  const cableG = new THREE.Line(new THREE.BufferGeometry().setFromPoints(bombis.map((p) => p.clone().setY(p.y + 0.045))), new THREE.LineBasicMaterial({ color: '#3a2a20' }));
  scene.add(cableG);

  // ---------------- Cuadros graciosos ----------------
  const cuadro = (x, y, z, rotY, w, h, pintar, marcoCol = '#9a5a2e') => {
    const g = new THREE.Group();
    const marcoC = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.05), mat(marcoCol, 0.5));
    const lam = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: lienzo(256, Math.round((256 * h) / w), pintar), roughness: 0.8 }));
    lam.position.z = 0.027;
    g.add(marcoC, lam); g.position.set(x, y, z); g.rotation.y = rotY; g.rotation.z = (Math.random() - 0.5) * 0.06;
    scene.add(sombra(g));
    return g;
  };
  // póster de fichas con «¡RUMMI!»
  cuadro(-2.7, 2.05, SALA - 0.04, Math.PI, 1.0, 1.3, (g, w, h) => {
    g.fillStyle = '#ff7f6e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd36e'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(w / 2, h * 0.42); g.arc(w / 2, h * 0.42, w, (i / 12) * Math.PI * 2, ((i + 0.5) / 12) * Math.PI * 2); g.fill(); }
    [['7', '#d8283a', -60], ['8', '#2f6fe0', 0], ['9', '#222', 60]].forEach(([n, c, dx], i) => {
      g.save(); g.translate(w / 2 + dx, h * 0.42); g.rotate((i - 1) * 0.15);
      g.fillStyle = '#f6efdc'; g.fillRect(-26, -36, 52, 72); g.fillStyle = c; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText(n, 0, 14); g.restore();
    });
    g.fillStyle = '#fff'; g.strokeStyle = '#3a1a10'; g.lineWidth = 8; g.font = 'bold 52px Arial'; g.textAlign = 'center';
    g.strokeText('¡RUMMI!', w / 2, h * 0.86); g.fillText('¡RUMMI!', w / 2, h * 0.86);
  });
  // cartel de «prohibido hacer trampas» (con guiño)
  cuadro(-SALA + 0.04, 2.1, -3.4, Math.PI / 2, 1.1, 0.8, (g, w, h) => {
    g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8413a'; g.lineWidth = 14; g.beginPath(); g.arc(w * 0.27, h / 2, h * 0.32, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(w * 0.27 - h * 0.22, h / 2 - h * 0.22); g.lineTo(w * 0.27 + h * 0.22, h / 2 + h * 0.22); g.stroke();
    g.fillStyle = '#f6efdc'; g.fillRect(w * 0.27 - 16, h / 2 - 22, 32, 44); g.fillStyle = '#2f6fe0'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('5', w * 0.27, h / 2 + 9);
    g.fillStyle = '#3a1a10'; g.font = 'bold 26px Arial'; g.textAlign = 'left';
    g.fillText('PROHIBIDO', w * 0.52, h * 0.4); g.fillText('ESCONDER', w * 0.52, h * 0.56); g.fillText('FICHAS', w * 0.52, h * 0.72);
    g.fillStyle = '#e8413a'; g.font = 'italic 18px Arial'; g.fillText('(casi siempre)', w * 0.52, h * 0.88);
  }, '#3aa39a');
  // cuadro del «empleado del mes»: una ficha 13 sonriendo
  cuadro(-0.3, 2.15, -SALA + 0.04, 0, 0.75, 0.9, (g, w, h) => {
    g.fillStyle = '#8fb8ff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f6efdc'; g.fillRect(w * 0.28, h * 0.12, w * 0.44, h * 0.58);
    g.fillStyle = '#d8283a'; g.font = 'bold 46px Arial'; g.textAlign = 'center'; g.fillText('13', w / 2, h * 0.32);
    g.fillStyle = '#1a1420'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(w / 2 + s * 18, h * 0.45, 7, 10, 0, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = '#5a2228'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h * 0.52, 12, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#ffd36e'; g.fillRect(0, h * 0.78, w, h * 0.22);
    g.fillStyle = '#3a1a10'; g.font = 'bold 22px Arial'; g.fillText('EMPLEADO DEL MES', w / 2, h * 0.92);
  }, '#e0b050');

  // ---------------- Lámpara colgante ----------------
  const lampara = new THREE.Group();
  lampara.position.set(0, ALTO - 0.05, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.5, 6), mat('#333'));
  cable.position.y = -0.75;
  const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.42, 0.26, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#1f4a3a', roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide, emissive: '#ffb060', emissiveIntensity: 0.05 }));
  pantalla.position.y = -1.42;
  const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), new THREE.MeshBasicMaterial({ color: '#fff3c4' }));
  bombilla.position.y = -1.58;
  const foco = new THREE.SpotLight('#ffcf8f', 30, 7, Math.PI / 2.8, 0.7, 1.4);
  foco.position.y = -1.55;
  foco.castShadow = false; // una sola luz con sombra (el sol): la lámpara no la necesita
  foco.shadow.mapSize.set(1024, 1024);
  foco.shadow.bias = -0.0005;
  foco.target.position.set(0, -4, 0);
  lampara.add(cable, pantalla, bombilla, foco, foco.target);
  scene.add(lampara); marcar(pantalla, 'lampara');

  // Cono de luz de la lámpara (aditivo, se apaga hacia abajo y en los bordes) y polvo flotando dentro
  const conoMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uLuz: { value: 1 } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main() { vY = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uLuz; varying float vY; varying vec3 vN; varying vec3 vV; void main() { float borde = pow(abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(vec3(1.0, 0.78, 0.5) * borde * pow(vY, 1.8) * 0.085 * uLuz, 1.0); }'
  });
  const conoAlto = ALTO - 1.6 - MESA.alto;
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 1.25, conoAlto, 40, 1, true), conoMat);
  cono.position.y = -1.6 - conoAlto / 2; cono.renderOrder = 5;
  lampara.add(cono);
  const NP = (calidad?.pixel ?? 1) < 1 ? 0 : 140; // en calidad baja, sin polvo
  const polvoPos = new Float32Array(NP * 3), polvoFase = new Float32Array(NP);
  for (let i = 0; i < NP; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9, y = MESA.alto + 0.2 + Math.random() * conoAlto * 0.9;
    polvoPos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); polvoFase[i] = Math.random() * 100;
  }
  const polvoG = new THREE.BufferGeometry();
  polvoG.setAttribute('position', new THREE.BufferAttribute(polvoPos, 3));
  const polvo = new THREE.Points(polvoG, new THREE.PointsMaterial({ color: '#ffd9a0', size: 0.009, map: lienzo(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
  if (NP) scene.add(polvo);

  // ---------------- Pelota con física ----------------
  const pelota = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20), new THREE.MeshStandardMaterial({ roughness: 0.75, map: lienzo(256, 128, (g) => { g.fillStyle = '#f07a24'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2a1a10'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(192, 0); g.lineTo(192, 128); g.stroke(); g.beginPath(); g.arc(128, 64, 52, 0, Math.PI * 2); g.stroke(); for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(Math.random() * 256, Math.random() * 128, 2, 2); } }) }));
  pelota.castShadow = true;
  pelota.position.set(0.5, MESA.alto + 0.09, 0.55);
  scene.add(pelota); marcar(pelota, 'pelota');
  const vel = new THREE.Vector3();

  let empuje = 0, luzObjetivo = 1, luz = 1, tGato = 9, tPato = 9, tCuco = 9, tAlce = 9, fiesta = 0;
  const giros = [];
  const bases = { hemi: hemi.intensity, sol: sol.intensity, relleno: relleno.intensity, foco: foco.intensity };

  return {
    scene, interactivos, velas, pelota, lampara,
    despejarMesa(si) { enMesa.forEach((o) => { o.visible = !si; }); if (si && pelota.position.y > MESA.alto - 0.05 && Math.hypot(pelota.position.x, pelota.position.z) < MESA.radio) pelota.visible = false; if (!si) pelota.visible = true; },
    empujarLampara() { empuje = 0.5; },
    ponerLuz(v) { luzObjetivo = v; },
    fiesta(ms = 9000) { fiesta = ms / 1000; },
    saltarGato() { tGato = 0; },
    tirarDado(d) { giros.push({ d, t: 0.9, vx: (Math.random() - 0.5) * 22, vz: (Math.random() - 0.5) * 22 }); },
    accion(tipo) {
      if (tipo === 'pato') tPato = 0;
      if (tipo === 'cuco') tCuco = 0;
      if (tipo === 'alce') tAlce = 0;
      if (tipo === 'gramola') fiesta = fiesta > 0 ? 0 : 8;
      if (tipo === 'tele') canal++;
    },
    dardo() {
      if (dardos.children.length >= 3) dardos.clear();
      const d = new THREE.Group();
      const varilla = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), metal('#c0c0c8'));
      const pluma = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 4), arcilla(coloresBand[Math.floor(Math.random() * 6)]));
      pluma.position.y = 0.09; d.add(varilla, pluma);
      d.rotation.z = -Math.PI / 2 + (Math.random() - 0.5) * 0.3;
      d.position.set(-0.1, (Math.random() - 0.5) * 0.45, (Math.random() - 0.5) * 0.45);
      dardos.add(d);
    },
    lanzarPelota(desde, dir) {
      pelota.position.copy(desde).addScaledVector(dir, 0.45);
      vel.copy(dir).multiplyScalar(5.5); vel.y += 1.4;
    },
    update(dt, t, cabezas, alGolpear) {
      luz += (luzObjetivo - luz) * Math.min(1, dt * 4);
      hemi.intensity = bases.hemi * (0.12 + 0.88 * luz);
      sol.intensity = bases.sol * luz;
      relleno.intensity = bases.relleno * luz;
      foco.intensity = bases.foco * Math.max(0.15, luz);
      scene.background.setRGB(0.07 * (0.2 + 0.8 * luz), 0.05 * (0.2 + 0.8 * luz), 0.04 * (0.2 + 0.8 * luz));
      velas.forEach((v) => {
        const f = v.encendida ? 0.85 + 0.15 * Math.sin(t * 13 + v.fase) * Math.sin(t * 7.3 + v.fase) : 0;
        v.luz.intensity = v.base * f * (luz < 0.5 ? 4 : 1);
        v.llama.visible = v.encendida;
        v.llama.scale.set(1, 1.7 + Math.sin(t * 21 + v.fase) * 0.35, 1);
      });
      empuje *= 0.995;
      lampara.rotation.z = Math.sin(t * 2.3) * empuje + Math.sin(t * 0.6) * 0.012;
      conoMat.uniforms.uLuz.value = Math.max(0.1, luz);
      for (let i = 0; i < NP; i++) {
        const f = polvoFase[i];
        polvoPos[i * 3] += Math.sin(t * 0.3 + f) * dt * 0.02;
        polvoPos[i * 3 + 2] += Math.cos(t * 0.27 + f * 1.3) * dt * 0.02;
        polvoPos[i * 3 + 1] += (Math.sin(t * 0.2 + f) * 0.012 - 0.004) * dt;
        if (polvoPos[i * 3 + 1] < MESA.alto + 0.15) polvoPos[i * 3 + 1] = MESA.alto + 0.15 + conoAlto * 0.9;
      }
      if (NP) polvoG.attributes.position.needsUpdate = true;
      // fiesta
      fiesta = Math.max(0, fiesta - dt);
      const enFiesta = fiesta > 0;
      bola.rotation.y += dt * (enFiesta ? 2 : 0.2);
      if (enFiesta) { const c = coloresFiesta[Math.floor(t * 4) % 4]; hemi.color.lerp(c, 0.15); this._fiesta = true; }
      else if (this._fiesta) { hemi.color.set('#fff4e2'); this._fiesta = false; }
      neonMat.emissiveIntensity = enFiesta ? 1.5 + Math.sin(t * 12) : 0.8;
      discoG.rotation.z += dt * (enFiesta ? 8 : 1);
      if (canal % 3 !== 0 || Math.floor(t * 10) % 20 === 0) if (Math.floor(t * 15) !== this._ultTV) { this._ultTV = Math.floor(t * 15); pintarTV(t); }
      // reloj de cuco
      const ahora = new Date();
      agujaM.rotation.z = -(ahora.getMinutes() / 60) * Math.PI * 2;
      agujaH.rotation.z = -((ahora.getHours() % 12) / 12) * Math.PI * 2;
      tCuco += dt;
      cuco.position.z = tCuco < 1.5 ? Math.sin(Math.min(1, tCuco * 3) * Math.PI / 2) * 0.16 * (tCuco > 1.2 ? (1.5 - tCuco) / 0.3 : 1) : 0;
      // pato, alce, gato
      tPato += dt;
      pato.position.y = MESA.alto + 0.055 + (tPato < 0.5 ? Math.sin((tPato / 0.5) * Math.PI) * 0.15 : 0);
      pato.scale.setScalar(tPato < 0.2 ? 1 + Math.sin((tPato / 0.2) * Math.PI) * 0.25 : 1);
      tAlce += dt;
      alce.rotation.z = tAlce < 1.2 ? Math.sin(tAlce * 18) * 0.12 * (1.2 - tAlce) : 0;
      tGato += dt;
      gato.position.y = 0.95 + (tGato < 0.6 ? Math.sin((tGato / 0.6) * Math.PI) * 0.5 : 0);
      colaG.rotation.z = Math.sin(t * 3) * 0.4;
      cabG.rotation.y = Math.sin(t * 0.7) * 0.4;
      // dados
      for (let i = giros.length - 1; i >= 0; i--) {
        const g = giros[i];
        g.t -= dt; g.d.rotation.x += g.vx * dt; g.d.rotation.z += g.vz * dt;
        if (g.t <= 0) { g.d.rotation.x = Math.round(g.d.rotation.x / (Math.PI / 2)) * (Math.PI / 2); g.d.rotation.z = Math.round(g.d.rotation.z / (Math.PI / 2)) * (Math.PI / 2); giros.splice(i, 1); }
      }
      cabezas.forEach((c) => { if (c && c.userData.golpe) c.userData.golpe = Math.max(0, c.userData.golpe - dt); });
    }
  };
}
