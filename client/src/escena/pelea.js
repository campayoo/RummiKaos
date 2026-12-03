// pelea.js — Tirarse cosas y darse golpes en la taberna (no cambia la partida: es para picarse).
//
//  · Mantén el clic derecho sobre un objeto (pelota, dados, jarras, botellas, el pato, las fichas de póker…) para cogerlo,
//    apunta moviendo el ratón y suéltalo para lanzarlo: cuanto más rato lo mantengas, más fuerte sale.
//    (Con el dedo o el clic izquierdo también vale: mantén pulsado y suelta.) Si le da a alguien, se lleva el golpe.
//  · Clic derecho sobre un personaje (o la tecla F mirándole) para darle un puñetazo.
//
// Quien lanza manda al servidor el lanzamiento; el servidor lo reenvía a todos y cada uno lo simula igual.
// Solo quien lanzó decide si ha dado a alguien (y lo avisa), así no hay golpes dobles.
import * as THREE from 'three';
import { MESA } from './taberna.js';

const SALA = 5, ALTO = 3.6, G = 9.8;
// lo que se puede coger (tipo de la taberna → nombre para el servidor)
const TIPOS = { pelota: 'pelota', dado: 'dado', vaso: 'vaso', botella: 'botella', pato: 'pato', poker: 'poker', platano: 'platano', taza: 'taza', zapato: 'zapato', libro: 'libro', cojin: 'cojin' };

const matC = (color, rug = 0.6) => new THREE.MeshStandardMaterial({ color, roughness: rug });
function sombreado(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

// Unas cuantas cosas más para tirar (encima de la mesa y de los barriles)
function crearCachivaches(scene) {
  const cosas = [];
  const platano = new THREE.Group();
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.09, 0.03, 0), new THREE.Vector3(-0.03, 0, 0), new THREE.Vector3(0.04, 0.005, 0), new THREE.Vector3(0.1, 0.04, 0)]);
  platano.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 16, 0.022, 10), matC('#ffd23f', 0.5)));
  const rabo = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.03, 6), matC('#5a3a1a')); rabo.position.set(0.105, 0.055, 0); platano.add(rabo);
  platano.position.set(0.25, MESA.alto + 0.025, -1.05); platano.rotation.y = 0.6;
  const taza = new THREE.Group();
  taza.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.07, 18), matC('#3fb6a8', 0.35)));
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 8, 14), matC('#3fb6a8', 0.35)); asa.position.x = 0.045; taza.add(asa);
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(0.034, 16), matC('#4a2a14', 0.2)); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.03; taza.add(cafe);
  taza.position.set(-1.0, MESA.alto + 0.035, 0.1);
  const zapato = new THREE.Group();
  const suela = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.26), matC('#3b2416')); zapato.add(suela);
  const pie = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.13, 6, 12), matC('#8a4a22')); pie.rotation.x = Math.PI / 2; pie.position.set(0, 0.045, 0.01); zapato.add(pie);
  const cana = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.12, 14), matC('#8a4a22')); cana.position.set(0, 0.1, -0.07); zapato.add(cana);
  zapato.position.set(-4.2, 0.965, -2.6);
  const libro = new THREE.Group();
  libro.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.22), matC('#7c4dbe', 0.5)));
  const hojas = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.205), matC('#fff7e6')); hojas.position.x = 0.008; libro.add(hojas);
  libro.position.set(4.2, 0.975, 2.8); libro.rotation.y = 0.4;
  const cojin = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), matC('#ff6fa8', 0.85)); cojin.scale.set(1, 0.45, 1);
  cojin.position.set(4.1, 1.0, -3.8);
  for (const [o, tipo] of [[platano, 'platano'], [taza, 'taza'], [zapato, 'zapato'], [libro, 'libro'], [cojin, 'cojin']]) {
    o.userData.interactivo = tipo; scene.add(sombreado(o)); cosas.push(o);
  }
  return cosas;
}

// Puño en primera persona (cuando pegas tú)
function crearPuno() {
  const g = new THREE.Group();
  const cuero = new THREE.MeshStandardMaterial({ color: '#2b1d16', roughness: 0.45 });
  const mano = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), cuero); mano.scale.set(1, 0.85, 1.25); g.add(mano);
  const nudillos = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.08, 4, 10), cuero); nudillos.rotation.z = Math.PI / 2; nudillos.position.set(0, 0.02, -0.07); g.add(nudillos);
  const munieca = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.16, 14), new THREE.MeshStandardMaterial({ color: '#1a1412', roughness: 0.6 })); munieca.rotation.x = Math.PI / 2; munieca.position.z = 0.12; g.add(munieca);
  g.visible = false; g.renderOrder = 5;
  return g;
}
// Destello del golpe: un aro de luz que se abre y se apaga
let texDestello = null;
function destelloGolpe() {
  if (!texDestello) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,240,215,1)'); gr.addColorStop(0.35, 'rgba(255,190,110,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    texDestello = new THREE.CanvasTexture(c);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texDestello, blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
  s.renderOrder = 10; return s;
}
function astillas(n = 14) {
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd29a', size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.userData.vel = Array.from({ length: n }, () => new THREE.Vector3().randomDirection().multiplyScalar(1.2 + Math.random() * 1.8));
  p.frustumCulled = false;
  return p;
}

export class Pelea {
  /** @param {import('../mundo.js').Mundo} mundo */
  constructor(mundo) {
    this.m = mundo;
    const scene = mundo.scene;
    this.extra = crearCachivaches(scene);
    this.objetos = new Map(); // id → { id, tipo, obj, origen, estado, vel, giro, quieto, dado }
    const porTipo = {};
    for (const o of [...mundo.taberna.interactivos, ...this.extra]) {
      const tipo = o.userData.interactivo;
      if (!TIPOS[tipo]) continue;
      const k = (porTipo[tipo] = (porTipo[tipo] ?? -1) + 1);
      const id = `${TIPOS[tipo]}:${k}`;
      o.updateMatrixWorld(true);
      const caja = new THREE.Box3().setFromObject(o);
      const radio = Math.max(0.05, caja.getSize(new THREE.Vector3()).length() / 2.6);
      o.traverse((h) => { h.userData.lanzable = id; });
      this.objetos.set(id, { id, tipo, obj: o, radio, estado: 'quieto', vel: new THREE.Vector3(), giro: new THREE.Vector3(), origen: { padre: o.parent, pos: o.position.clone(), rot: o.quaternion.clone() } });
    }
    this.puno = crearPuno(); mundo.scene.add(this.puno); this.golpes = [];
    this.efectos = [];
    this.cogido = null;
    this.carga = 0; // 0..1 mientras mantienes el clic derecho con algo en la mano
    this.alLanzar = () => {}; // (datos) → al servidor
    this.alDar = () => {}; // (objetivoId, como) → al servidor
  }

  // ---------------- coger y lanzar ----------------
  lanzableBajo(rayo) {
    const hits = rayo.intersectObjects([...this.objetos.values()].filter((x) => x.estado === 'quieto' && x.obj.visible).map((x) => x.obj), true);
    const h = hits.find((x) => x.distance < 7);
    return h ? h.object.userData.lanzable : null;
  }
  coger(id) {
    const o = this.objetos.get(id);
    if (!o || o.estado !== 'quieto' || this.cogido) return false;
    this.m.scene.attach(o.obj);
    o.estado = 'cogido'; this.cogido = o;
    return true;
  }
  soltar(fuerza = 1) {
    const o = this.cogido; if (!o) return;
    this.cogido = null;
    const cam = this.m.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const vel = dir.multiplyScalar(7.5 * fuerza).add(new THREE.Vector3(0, 1.6, 0));
    const desde = o.obj.position.toArray().map((v) => +v.toFixed(3));
    this.volar(o, desde, vel.toArray().map((v) => +v.toFixed(3)), this.m.miId, true);
    this.alLanzar({ objeto: o.id, desde, vel: vel.toArray().map((v) => +v.toFixed(3)) });
  }
  /** Un lanzamiento (el mío o el de otro, que llega del servidor). */
  volar(o, desde, vel, quien, mio) {
    if (typeof o === 'string') o = this.objetos.get(o);
    if (!o) return;
    if (this.cogido === o) this.cogido = null;
    if (o.obj.parent !== this.m.scene) this.m.scene.attach(o.obj);
    o.obj.position.fromArray(desde); o.vel.fromArray(vel);
    o.giro.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18);
    o.estado = 'vuela'; o.quien = quien; o.mio = mio; o.quieto = 0; o.dado = new Set(); o.obj.visible = true;
  }
  remoto(ev) { if (ev.jugador !== this.m.miId) this.volar(ev.objeto, ev.desde, ev.vel, ev.jugador, false); }

  // ---------------- golpes ----------------
  /** Pegar con el guante de muelle: lo pide el jugador; el servidor lo confirma con un evento «golpe». */
  pegar(objetivoId) { if (objetivoId && objetivoId !== this.m.miId) this.alDar(objetivoId, 'puño'); }
  /** El servidor confirma un golpe: se ve en todas las pantallas. */
  golpe(ev) {
    if (ev.como === 'puño') this.guantazo(ev.jugador, ev.objetivo);
    else this.impacto(ev.objetivo);
  }
  pechoDe(id) {
    const p = this.m.personajes.get(id);
    if (!p) return new THREE.Vector3();
    if (p.esYo) { const cam = this.m.camera, d = new THREE.Vector3(), r = new THREE.Vector3(); cam.getWorldDirection(d); r.crossVectors(d, cam.up).normalize(); return cam.position.clone().addScaledVector(d, 0.35).addScaledVector(r, 0.28).add(new THREE.Vector3(0, -0.32, 0)); }
    return this.m.huesoMundo(id, 'pecho');
  }
  cabezaDe(id) {
    const p = this.m.personajes.get(id);
    if (!p) return new THREE.Vector3();
    if (p.esYo) return this.m.camera.position.clone().add(new THREE.Vector3(0, -0.05, 0));
    return this.m.huesoMundo(id, 'cabeza').add(new THREE.Vector3(0, 0.12, 0));
  }
  guantazo(de, a) {
    if (de === this.m.miId) { this.golpes.push({ tipo: 'puno', a, t: 0, dio: false }); return; }
    this.m.animo(de, 'pegar', 0.7); // se tira hacia delante con el puño
    this.golpes.push({ tipo: 'otro', a, t: 0, dio: false });
  }
  impacto(id) {
    const cab = this.cabezaDe(id);
    this.m.animo(id, 'golpeado', 1.6);
    this.m.alRecibir?.(id);
    const luz = destelloGolpe(), chis = astillas();
    luz.position.copy(cab); chis.position.copy(cab);
    this.m.scene.add(luz, chis);
    this.efectos.push({ luz, chis, t: 0 });
  }

  // ---------------- cada fotograma ----------------
  update(dt, t) {
    const cam = this.m.camera;
    // lo que llevo en la mano: delante de la cámara, un poco a la derecha
    if (this.cogido) {
      const o = this.cogido, dir = new THREE.Vector3(), der = new THREE.Vector3();
      cam.getWorldDirection(dir); der.crossVectors(dir, cam.up).normalize();
      // con el clic derecho mantenido se va cargando: el brazo se echa hacia atrás y tiembla un poco
      const k = this.carga || 0, temblor = k > 0.95 ? Math.sin(t * 60) * 0.004 : 0;
      o.obj.position.copy(cam.position).addScaledVector(dir, 0.55 - k * 0.2).addScaledVector(der, 0.2 + k * 0.08 + temblor).add(new THREE.Vector3(0, -0.14 + k * 0.06 + Math.sin(t * 6) * 0.01, 0));
      o.obj.rotation.y += dt * 1.5;
    }
    // cuerpos de los demás (cabeza y tronco) para los choques
    const cuerpos = [];
    for (const [id, p] of this.m.personajes) {
      if (!p.grupo.visible && !p.esYo) continue;
      cuerpos.push({ id, c: this.cabezaDe(id), r: p.esYo ? 0.25 : 0.3 }, { id, c: this.pechoDe(id), r: p.esYo ? 0.2 : 0.32 });
    }
    for (const o of this.objetos.values()) {
      if (o.estado === 'vuela') this.fisica(o, dt, cuerpos);
      else if (o.estado === 'vuelve') {
        o.tv += dt / 0.9;
        const u = Math.min(1, o.tv), dest = o.origen.padre.localToWorld(o.origen.pos.clone());
        o.obj.position.lerpVectors(o.desdeVuelta, dest, u).add(new THREE.Vector3(0, Math.sin(u * Math.PI) * 0.6, 0));
        o.obj.rotation.y += dt * 8;
        if (u >= 1) {
          o.origen.padre.attach(o.obj);
          o.obj.position.copy(o.origen.pos); o.obj.quaternion.copy(o.origen.rot);
          o.estado = 'quieto';
        }
      }
    }
    // golpes: el puño en primera persona o el tirón del otro, y el impacto al llegar
    for (let i = this.golpes.length - 1; i >= 0; i--) {
      const g = this.golpes[i]; g.t += dt;
      const ida = g.tipo === 'puno' ? 0.11 : 0.18, total = 0.36;
      if (g.tipo === 'puno') {
        const dir = new THREE.Vector3(), der = new THREE.Vector3(); cam.getWorldDirection(dir); der.crossVectors(dir, cam.up).normalize();
        const k = g.t < ida ? g.t / ida : Math.max(0, 1 - (g.t - ida) / (total - ida));
        const objetivo = this.cabezaDe(g.a), haciaObj = objetivo.sub(cam.position).normalize();
        this.puno.visible = g.t < total;
        this.puno.position.copy(cam.position).addScaledVector(der, 0.16 * (1 - k)).add(new THREE.Vector3(0, -0.16 * (1 - k * 0.7), 0)).addScaledVector(haciaObj, 0.25 + k * 0.45);
        this.puno.lookAt(this.puno.position.clone().add(haciaObj));
      }
      if (!g.dio && g.t >= ida) { g.dio = true; this.impacto(g.a); }
      if (g.t >= total) { if (g.tipo === 'puno') this.puno.visible = false; this.golpes.splice(i, 1); }
    }
    for (let i = this.efectos.length - 1; i >= 0; i--) {
      const e = this.efectos[i]; e.t += dt;
      const u = e.t / 0.35;
      e.luz.scale.setScalar(0.15 + u * 0.7); e.luz.material.opacity = Math.max(0, 1 - u);
      const pos = e.chis.geometry.attributes.position;
      e.chis.userData.vel.forEach((v, k) => { v.y -= 6 * dt; pos.setXYZ(k, pos.getX(k) + v.x * dt, pos.getY(k) + v.y * dt, pos.getZ(k) + v.z * dt); });
      pos.needsUpdate = true; e.chis.material.opacity = Math.max(0, 1 - e.t / 0.7);
      if (e.t > 0.7) { this.m.scene.remove(e.luz, e.chis); e.chis.geometry.dispose(); this.efectos.splice(i, 1); }
    }
  }

  fisica(o, dt, cuerpos) {
    const p = o.obj.position, v = o.vel, r = Math.min(0.12, o.radio);
    const pasos = 3, h = dt / pasos;
    for (let s = 0; s < pasos; s++) {
      v.y -= G * h;
      p.addScaledVector(v, h);
      // suelo, techo y paredes
      if (p.y < r) { p.y = r; v.y *= -0.45; v.x *= 0.8; v.z *= 0.8; o.giro.multiplyScalar(0.7); }
      if (p.y > ALTO - r) { p.y = ALTO - r; v.y *= -0.5; }
      for (const eje of ['x', 'z']) if (Math.abs(p[eje]) > SALA - 0.15) { p[eje] = Math.sign(p[eje]) * (SALA - 0.15); v[eje] *= -0.6; }
      // la mesa
      if (Math.hypot(p.x, p.z) < MESA.radio && p.y < MESA.alto + r && p.y > MESA.alto - 0.2 && v.y < 0) { p.y = MESA.alto + r; v.y *= -0.4; v.x *= 0.85; v.z *= 0.85; o.giro.multiplyScalar(0.7); }
      // personajes
      for (const c of cuerpos) {
        if (c.id === o.quien) continue;
        const d = p.distanceTo(c.c);
        if (d < c.r + r) {
          const n = p.clone().sub(c.c).normalize();
          const vn = v.dot(n);
          if (vn < 0) v.addScaledVector(n, -1.5 * vn);
          p.copy(c.c).addScaledVector(n, c.r + r + 0.001);
          if (!o.dado.has(c.id) && v.length() > 1.2) {
            o.dado.add(c.id);
            if (o.mio) this.alDar(c.id, 'objeto');
          }
        }
      }
    }
    o.obj.rotation.x += o.giro.x * dt; o.obj.rotation.y += o.giro.y * dt; o.obj.rotation.z += o.giro.z * dt;
    // cuando se para, a los 2,5 s vuelve volando a su sitio
    const enSuelo = p.y <= r + 0.01 || (Math.hypot(p.x, p.z) < MESA.radio && Math.abs(p.y - (MESA.alto + r)) < 0.02);
    if (enSuelo && v.length() < 0.6) { v.multiplyScalar(0.9); o.quieto += dt; } else o.quieto = 0;
    if (o.quieto > 2.5) { o.estado = 'vuelve'; o.tv = 0; o.desdeVuelta = p.clone(); }
  }
}
