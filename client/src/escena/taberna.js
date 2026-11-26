// taberna.js — "El Comodín Loco": la sala, la mesa, las velas, la lámpara y todo lo que se puede tocar.
import * as THREE from 'three';
import { arcilla, metal, brillante, texturaTexto } from '../personajes/materiales.js';

export const MESA = { radio: 1.1, alto: 0.78 };
export const RADIO_ASIENTOS = 1.45;

// Misma colocación que el servidor (asiento k de n, todos mirando al centro)
export function asiento(k, n) {
  const a = (2 * Math.PI * k) / n;
  const pos = new THREE.Vector3(Math.sin(a) * RADIO_ASIENTOS, 0, Math.cos(a) * RADIO_ASIENTOS);
  return { pos, rotY: Math.atan2(-pos.x, -pos.z) };
}

function madera(color, rug = 0.8) {
  return new THREE.MeshStandardMaterial({ color, roughness: rug, metalness: 0 });
}

function texturaTablones(base = '#3a2416') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const col = new THREE.Color(base);
  for (let i = 0; i < 8; i++) {
    const v = 0.8 + Math.random() * 0.35;
    g.fillStyle = `rgb(${(col.r * 255 * v) | 0},${(col.g * 255 * v) | 0},${(col.b * 255 * v) | 0})`;
    g.fillRect(i * 64, 0, 64, 512);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(i * 64, 0, 3, 512);
    for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(i * 64 + Math.random() * 60, Math.random() * 512, 2, 40 + Math.random() * 120); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function crearTaberna(calidad) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0708');
  scene.fog = new THREE.FogExp2('#140b07', 0.11);
  const interactivos = [];
  const marcar = (obj, tipo, extra = {}) => { obj.userData.interactivo = tipo; Object.assign(obj.userData, extra); interactivos.push(obj); return obj; };

  // ---- Sala ----
  const tSuelo = texturaTablones('#3a2416'); tSuelo.repeat.set(4, 4);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: tSuelo, roughness: 0.85 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);
  const tPared = texturaTablones('#2a1a10'); tPared.repeat.set(3, 1.2);
  const matPared = new THREE.MeshStandardMaterial({ map: tPared, roughness: 0.9 });
  [[0, -4, 0], [0, 4, Math.PI], [-4, 0, Math.PI / 2], [4, 0, -Math.PI / 2]].forEach(([x, z, r]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.4), matPared);
    p.position.set(x, 1.7, z); p.rotation.y = r; p.receiveShadow = true;
    scene.add(p);
  });
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), madera('#1a0f08'));
  techo.position.y = 3.4; techo.rotation.x = Math.PI / 2;
  scene.add(techo);
  // vigas
  for (let i = -3; i <= 3; i += 1.5) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(8, 0.18, 0.2), madera('#24150a'));
    v.position.set(0, 3.3, i); v.castShadow = true;
    scene.add(v);
  }

  // ---- Mesa ----
  const tMesa = texturaTablones('#6b3f22');
  const tablero = new THREE.Mesh(new THREE.CylinderGeometry(MESA.radio, MESA.radio, 0.07, 64), new THREE.MeshStandardMaterial({ map: tMesa, roughness: 0.6 }));
  tablero.position.y = MESA.alto - 0.035;
  const tapete = new THREE.Mesh(new THREE.CylinderGeometry(MESA.radio - 0.12, MESA.radio - 0.12, 0.012, 64), new THREE.MeshStandardMaterial({ color: '#1f5a3a', roughness: 1 }));
  tapete.position.y = MESA.alto + 0.002;
  const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, MESA.alto - 0.05, 20), madera('#4a2a16'));
  pata.position.y = (MESA.alto - 0.05) / 2;
  [tablero, tapete, pata].forEach((m) => { m.castShadow = true; m.receiveShadow = true; scene.add(m); });

  // ---- Velas ----
  const velas = [];
  [[-0.82, 0.22], [0.86, -0.3], [-0.42, -0.86], [0.55, 0.62]].forEach(([x, z], i) => {
    const alto = 0.1 + (i % 3) * 0.05;
    const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.012, 20), metal('#8a6a3a'));
    plato.position.set(x, MESA.alto + 0.006, z);
    const cera = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, alto, 14), arcilla('#f2e6c8'));
    cera.position.set(x, MESA.alto + 0.012 + alto / 2, z);
    cera.castShadow = true;
    const llama = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffcf7a' }));
    llama.position.set(x, MESA.alto + 0.012 + alto + 0.028, z);
    const luz = new THREE.PointLight('#ff9a40', 1.8, 4.5, 2);
    luz.position.copy(llama.position);
    luz.castShadow = calidad.sombrasVelas && i < 2;
    luz.shadow.mapSize.set(512, 512);
    luz.shadow.bias = -0.002;
    scene.add(plato, cera, llama, luz);
    marcar(cera, 'vela', { vela: i });
    velas.push({ llama, luz, encendida: true, base: 1.6 + Math.random() * 0.5, fase: Math.random() * 10 });
  });

  // ---- Fichas de póker, dados, vasos ----
  const coloresPoker = ['#c0262d', '#1f7a4c', '#1f4fb4', '#1b1720'];
  for (let i = 0; i < 8; i++) {
    const n = 3 + Math.floor(Math.random() * 7);
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, n * 0.011, 20), brillante(coloresPoker[i % 4]));
    pila.position.set(Math.cos(a) * 0.86, MESA.alto + n * 0.0055, Math.sin(a) * 0.8);
    pila.castShadow = true;
    scene.add(pila);
    marcar(pila, 'poker');
  }
  const dados = [];
  [[0.3, 0.5], [0.4, 0.44]].forEach(([x, z]) => {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.045), brillante('#f5f0e6'));
    d.position.set(x, MESA.alto + 0.0225, z); d.rotation.y = Math.random() * 3; d.castShadow = true;
    scene.add(d); dados.push(d); marcar(d, 'dado');
  });
  const vasos = [];
  [[-0.6, 0.55], [0.75, 0.25], [-0.3, -0.7]].forEach(([x, z]) => {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.1, 16, 1, true), new THREE.MeshPhysicalMaterial({ color: '#d8c8a0', roughness: 0.05, transmission: 0.85, thickness: 0.02, side: THREE.DoubleSide }));
    v.position.set(x, MESA.alto + 0.05, z);
    const liquido = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.03, 0.05, 16), new THREE.MeshStandardMaterial({ color: '#8a4a12', roughness: 0.2 }));
    liquido.position.y = -0.02;
    v.add(liquido);
    scene.add(v); vasos.push(v); marcar(v, 'vaso');
  });

  // ---- Barriles y estantería con botellas ----
  const barril = new THREE.CylinderGeometry(0.36, 0.36, 0.95, 20);
  [[-3.2, -1.6], [3.2, 1.1], [-1.5, -3.4], [3.0, -3.1], [-3.3, 2.4]].forEach(([x, z]) => {
    const b = new THREE.Mesh(barril, madera('#5a3a22'));
    b.position.set(x, 0.475, z); b.castShadow = true; b.receiveShadow = true;
    [0.2, 0.75].forEach((y) => { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.015, 6, 24), metal('#3a3a3e')); aro.rotation.x = Math.PI / 2; aro.position.y = y - 0.475; b.add(aro); });
    scene.add(b); marcar(b, 'barril');
  });
  const balda = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.05, 0.3), madera('#4a2a16'));
  balda.position.set(0.6, 1.45, -3.82);
  scene.add(balda);
  for (let i = 0; i < 11; i++) {
    const col = ['#2a5a2a', '#6a3a12', '#3a4a5a', '#5a1a22'][i % 4];
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 12), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.1, transmission: 0.4, thickness: 0.05 }));
    bot.position.set(-0.8 + i * 0.28, 1.6, -3.8);
    const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.1, 8), bot.material);
    cuello.position.y = 0.17;
    bot.add(cuello);
    scene.add(bot); marcar(bot, 'botella');
  }

  // ---- Cartel, diana y gato ----
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: texturaTexto('EL COMODÍN LOCO', { fondo: '#2a1a10', tinta: '#e8b85a', ancho: 512, alto: 128, tam: 58 }), emissive: '#2a1508', roughness: 0.7 }));
  cartel.position.set(0.6, 2.4, -3.95);
  scene.add(cartel);
  const diana = new THREE.Group();
  [['#1a1a1a', 0.34], ['#c0262d', 0.27], ['#efe6d4', 0.2], ['#1f7a4c', 0.12], ['#c0262d', 0.04]].forEach(([c, r], i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03 + i * 0.004, 32), arcilla(c));
    d.rotation.z = Math.PI / 2;
    diana.add(d);
  });
  diana.position.set(3.95, 1.7, -1.4);
  scene.add(diana); marcar(diana, 'diana');
  const dardos = new THREE.Group();
  diana.add(dardos);

  const gato = new THREE.Group();
  const naranja = arcilla('#e8842a');
  gato.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), naranja).translateY(0.12).translateZ(-0.02));
  const cabG = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), naranja);
  cabG.position.set(0, 0.28, 0.1);
  gato.add(cabG);
  [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 4), naranja); o.position.set(s * 0.06, 0.38, 0.1); gato.add(o); });
  const colaG = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.25, 4, 8), naranja);
  colaG.position.set(0, 0.15, -0.2); colaG.rotation.x = -0.8;
  gato.add(colaG);
  gato.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  gato.position.set(-3.2, 0.95, -1.6); // encima de un barril
  gato.rotation.y = 0.8;
  scene.add(gato); marcar(gato, 'gato');

  // ---- Lámpara colgante ----
  const lampara = new THREE.Group();
  lampara.position.set(0, 3.35, 0);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.3, 6), new THREE.MeshBasicMaterial({ color: '#111' }));
  cable.position.y = -0.65;
  const pantalla = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#1f3a33', roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }));
  pantalla.position.y = -1.38;
  const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), new THREE.MeshBasicMaterial({ color: '#ffe2a8' }));
  bombilla.position.y = -1.46;
  const foco = new THREE.SpotLight('#ffc98a', 22, 7, Math.PI / 3.6, 0.55, 2);
  foco.position.y = -1.44;
  foco.castShadow = true;
  foco.shadow.mapSize.set(calidad.sombra, calidad.sombra);
  foco.shadow.bias = -0.0005;
  foco.target.position.set(0, -4, 0);
  lampara.add(cable, pantalla, bombilla, foco, foco.target);
  scene.add(lampara); marcar(pantalla, 'lampara');

  scene.add(new THREE.HemisphereLight('#5a3a6a', '#1a0e08', 0.22));

  // ---- Pelota con física ----
  const pelota = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 16), arcilla('#ff5a5f'));
  const banda = new THREE.Mesh(new THREE.TorusGeometry(0.081, 0.012, 8, 24), arcilla('#ffd23f'));
  pelota.add(banda);
  pelota.castShadow = true;
  pelota.position.set(0.6, MESA.alto + 0.08, 0.2);
  scene.add(pelota); marcar(pelota, 'pelota');
  const vel = new THREE.Vector3();

  let empuje = 0, luzGeneral = 1, tGato = 9, tVaso = null;
  const giros = [];

  return {
    scene, interactivos, velas, pelota, lampara,
    empujarLampara() { empuje = 0.5; },
    ponerLuz(v) { luzGeneral = v; },
    saltarGato() { tGato = 0; },
    tirarDado(d) { giros.push({ d, t: 0.9, vx: (Math.random() - 0.5) * 22, vz: (Math.random() - 0.5) * 22 }); },
    dardo() {
      if (dardos.children.length >= 3) dardos.clear();
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), metal('#c0c0c8'));
      d.rotation.z = Math.PI / 2 + (Math.random() - 0.5) * 0.3;
      d.position.set(-0.1, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4);
      dardos.add(d);
    },
    lanzarPelota(desde, dir) {
      pelota.position.copy(desde).addScaledVector(dir, 0.45);
      vel.copy(dir).multiplyScalar(5.5); vel.y += 1.4;
    },
    update(dt, t, cabezas, alGolpear) {
      velas.forEach((v) => {
        const f = v.encendida ? 0.82 + 0.18 * Math.sin(t * 13 + v.fase) * Math.sin(t * 7.3 + v.fase) : 0;
        v.luz.intensity = v.base * f * Math.max(luzGeneral, v.encendida ? 0.6 : 0);
        v.llama.visible = v.encendida;
        v.llama.scale.set(1, 1.7 + Math.sin(t * 21 + v.fase) * 0.35, 1);
      });
      empuje *= 0.995;
      lampara.rotation.z = Math.sin(t * 2.3) * empuje + Math.sin(t * 0.6) * 0.015;
      foco.intensity = 22 * luzGeneral;
      bombilla.visible = luzGeneral > 0.3;
      // gato
      tGato += dt;
      gato.position.y = 0.95 + (tGato < 0.6 ? Math.sin((tGato / 0.6) * Math.PI) * 0.45 : 0);
      colaG.rotation.z = Math.sin(t * 3) * 0.4;
      // dados
      for (let i = giros.length - 1; i >= 0; i--) {
        const g = giros[i];
        g.t -= dt; g.d.rotation.x += g.vx * dt; g.d.rotation.z += g.vz * dt;
        if (g.t <= 0) { g.d.rotation.x = Math.round(g.d.rotation.x / (Math.PI / 2)) * (Math.PI / 2); g.d.rotation.z = Math.round(g.d.rotation.z / (Math.PI / 2)) * (Math.PI / 2); giros.splice(i, 1); }
      }
      // pelota
      const p = pelota.position, r = 0.08;
      if (vel.lengthSq() > 1e-4 || p.y > MESA.alto + r + 0.002) {
        vel.y -= 9.8 * dt;
        p.addScaledVector(vel, dt);
        pelota.rotation.x += vel.z * dt * 9; pelota.rotation.z -= vel.x * dt * 9;
        if (p.y < r) { p.y = r; vel.y *= -0.55; vel.x *= 0.9; vel.z *= 0.9; if (Math.abs(vel.y) < 0.3) vel.y = 0; }
        if (p.y > 3.3 - r) { p.y = 3.3 - r; vel.y *= -0.6; }
        if (Math.abs(p.x) > 3.9) { p.x = Math.sign(p.x) * 3.9; vel.x *= -0.7; }
        if (Math.abs(p.z) > 3.9) { p.z = Math.sign(p.z) * 3.9; vel.z *= -0.7; }
        if (Math.hypot(p.x, p.z) < MESA.radio && p.y < MESA.alto + r && p.y > MESA.alto - 0.15 && vel.y < 0) {
          p.y = MESA.alto + r; vel.y *= -0.5; vel.x *= 0.92; vel.z *= 0.92;
          if (Math.abs(vel.y) < 0.3) vel.y = 0;
        }
        if (vel.y === 0) vel.multiplyScalar(0.97);
        cabezas.forEach((c, i) => {
          if (!c) return;
          const d = p.distanceTo(c);
          if (d < r + 0.3 && !c.userData.golpe) {
            const n = p.clone().sub(c).normalize();
            vel.addScaledVector(n, -1.7 * vel.dot(n));
            c.userData.golpe = 0.6;
            alGolpear(i);
          }
        });
      }
      cabezas.forEach((c) => { if (c && c.userData.golpe) c.userData.golpe = Math.max(0, c.userData.golpe - dt); });
    }
  };
}
