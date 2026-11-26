// mundo.js — El mundo 3D: render, cámara en primera persona, personajes en sus sillas, fichas y clics.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { crearTaberna, asiento, MESA } from './escena/taberna.js';
import { Fichas3D } from './escena/fichas3d.js';
import { crearPersonaje } from './personajes/fabrica.js';
import { Animador } from './personajes/animador.js';
import { CATALOGO } from './personajes/catalogo.js';

const esMovil = matchMedia('(pointer: coarse)').matches;

export function calidadInicial() {
  const guardada = localStorage.getItem('rummikaos-calidad');
  if (guardada) return guardada;
  return esMovil ? 'baja' : 'alta';
}
const CALIDADES = {
  baja: { pixel: 1, sombra: 512, sombrasVelas: false, bloom: false },
  media: { pixel: 1.25, sombra: 1024, sombrasVelas: false, bloom: true },
  alta: { pixel: 1.75, sombra: 2048, sombrasVelas: true, bloom: true }
};

export class Mundo {
  constructor(contenedor) {
    this.nivel = calidadInicial();
    this.calidad = CALIDADES[this.nivel];
    this.renderer = new THREE.WebGLRenderer({ antialias: !esMovil, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.calidad.pixel));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    contenedor.appendChild(this.renderer.domElement);
    this.canvas = this.renderer.domElement;

    this.taberna = crearTaberna(this.calidad);
    this.scene = this.taberna.scene;
    this.camera = new THREE.PerspectiveCamera(esMovil ? 72 : 64, innerWidth / innerHeight, 0.05, 40);
    this.fichas = new Fichas3D(this.scene);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.5, 0.6, 0.85);
    this.bloom.enabled = this.calidad.bloom;
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.personajes = new Map(); // jugadorId -> { grupo, anim, cabeza, k }
    this.miId = null;
    this.n = 4;
    this.yaw = 0; this.pitch = -0.28; this.lean = 0; this.leanSuave = 0;
    this.vistaArriba = 0; this.quiereArriba = false;
    this.modo = 'menu'; // menu | partida
    this.seleccion = new Set();
    this.alClicar = () => {};
    this.alGolpear = () => {};
    this.reloj = new THREE.Clock();
    this.rayo = new THREE.Raycaster();
    this.fps = []; this.ajustado = false;

    this.controles();
    addEventListener('resize', () => this.redimensionar());
    this.redimensionar();
    this.demoMenu();
    this.renderer.setAnimationLoop(() => this.bucle());
  }

  redimensionar() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.fov = innerWidth < innerHeight ? 85 : (esMovil ? 72 : 64);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
  }

  ponerCalidad(nivel) {
    this.nivel = nivel; this.calidad = CALIDADES[nivel];
    localStorage.setItem('rummikaos-calidad', nivel);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.calidad.pixel));
    this.bloom.enabled = this.calidad.bloom;
    this.redimensionar();
  }

  // ---------- Controles: arrastrar para mirar (ratón y dedo), clic/toque para tocar ----------
  controles() {
    let abajo = null, movido = 0;
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => { abajo = { x: e.clientX, y: e.clientY }; movido = 0; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      if (!abajo) return;
      const dx = e.clientX - abajo.x, dy = e.clientY - abajo.y;
      movido += Math.abs(dx) + Math.abs(dy);
      abajo = { x: e.clientX, y: e.clientY };
      const sens = (esMovil ? 0.006 : 0.0045) * (Number(localStorage.getItem('rummikaos-sens')) || 1);
      this.yaw = THREE.MathUtils.clamp(this.yaw - dx * sens, -1.25, 1.25);
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -0.95, 0.5);
    });
    c.addEventListener('pointerup', (e) => {
      if (abajo && movido < 8) this.clic(e.clientX, e.clientY);
      abajo = null;
    });
    c.addEventListener('pointercancel', () => { abajo = null; });
  }

  clic(x, y) {
    const v = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    this.rayo.setFromCamera(v, this.camera);
    const hits = this.rayo.intersectObjects(this.scene.children, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        if (o.userData.ficha) return this.alClicar('ficha', o.userData.ficha);
        if (o.userData.jugador) return this.alClicar('jugador', o.userData.jugador);
        if (o.userData.interactivo) return this.tocar(o);
        o = o.parent;
      }
    }
  }

  tocar(o) {
    const t = o.userData.interactivo;
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    if (t === 'pelota') this.taberna.lanzarPelota(this.camera.position, dir);
    if (t === 'vela') { const v = this.taberna.velas[o.userData.vela]; v.encendida = !v.encendida; }
    if (t === 'lampara') this.taberna.empujarLampara();
    if (t === 'dado') this.taberna.tirarDado(o);
    if (t === 'gato') this.taberna.saltarGato();
    if (t === 'diana') this.taberna.dardo();
    this.alClicar('objeto', t);
  }

  // ---------- Personajes ----------
  sentar(id, clave, k, n, { esYo = false } = {}) {
    const def = CATALOGO[clave] || CATALOGO.bigoton;
    const p = crearPersonaje(def);
    const a = asiento(k, n);
    p.grupo.position.copy(a.pos);
    p.grupo.rotation.y = a.rotY;
    p.grupo.traverse((m) => { m.userData.jugador = id; });
    // silla
    const silla = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#5a3420', roughness: 0.8 });
    const asientoM = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.45), mat); asientoM.position.y = 0.44;
    const resp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.06), mat); resp.position.set(0, 0.82, -0.25);
    [asientoM, resp].forEach((m) => { m.castShadow = true; m.receiveShadow = true; silla.add(m); });
    silla.position.copy(a.pos); silla.rotation.y = a.rotY;
    this.scene.add(silla, p.grupo);
    p.grupo.visible = !esYo; // a ti no te ves (primera persona)
    const anim = new Animador(p, { fase: k * 1.7, sudaSiempre: !!def.sudaSiempre });
    this.personajes.set(id, { ...p, anim, k, silla, esYo, nombre: def.nombre });
  }

  limpiarPersonajes() {
    for (const p of this.personajes.values()) this.scene.remove(p.grupo, p.silla);
    this.personajes.clear();
  }

  demoMenu() {
    this.modo = 'menu';
    this.limpiarPersonajes();
    ['bigoton', 'sapo', 'paloma', 'rata'].forEach((c, k) => this.sentar('demo' + k, c, k, 4));
  }

  // Sala/partida: sienta a los jugadores en el mismo orden que el servidor
  colocarJugadores(jugadores, miId) {
    const firma = jugadores.map((j) => j.id + j.personaje).join('|') + miId;
    if (firma === this.firma) return;
    this.firma = firma;
    this.miId = miId;
    this.n = jugadores.length;
    this.limpiarPersonajes();
    jugadores.forEach((j, k) => this.sentar(j.id, j.personaje, k, jugadores.length, { esYo: j.id === miId }));
    const yo = jugadores.findIndex((j) => j.id === miId);
    this.miAsiento = asiento(Math.max(0, yo), jugadores.length);
    this.fichas.colocarAtril(this.miAsiento);
    this.modo = 'partida';
    this.yaw = 0; this.pitch = -0.32;
  }

  pintar(estado) {
    this.fichas.pintarMesa(estado.mesa, estado.pozo);
    this.fichas.pintarMano(estado.mano, this.seleccion);
    for (const [id, p] of this.personajes) {
      if (id === estado.turno && p.anim.estado === 'normal') p.anim.ponerEstado('piensa', 2);
    }
  }

  animo(id, estado, s) { const p = this.personajes.get(id); if (p) p.anim.ponerEstado(estado, s); }
  emote(id, nombre) { const p = this.personajes.get(id); if (p) p.anim.emote(nombre); }
  miradas(lista) {
    for (const [id, yaw, pitch, lean] of lista) {
      if (id === this.miId) continue;
      const p = this.personajes.get(id);
      if (p) p.anim.mirar(yaw, pitch, lean);
    }
  }

  inclinar(d) { this.lean = this.lean === d ? 0 : d; return this.lean; }
  alternarVista() { this.quiereArriba = !this.quiereArriba; return this.quiereArriba; }

  // Mi mirada en el convenio del servidor (para que los demás vean hacia dónde miro)
  get miMirada() { return { yaw: this.yaw, pitch: this.pitch, lean: this.leanSuave }; }

  bucle() {
    const dt = Math.min(this.reloj.getDelta(), 0.05);
    const t = this.reloj.elapsedTime;
    this.medirFps(dt);
    // cámara
    this.leanSuave += (this.lean - this.leanSuave) * 0.12;
    this.vistaArriba += ((this.quiereArriba ? 1 : 0) - this.vistaArriba) * 0.08;
    if (this.modo === 'menu') {
      const a = t * 0.08;
      this.camera.position.set(Math.sin(a) * 2.6, 1.7, Math.cos(a) * 2.6);
      this.camera.lookAt(0, 0.95, 0);
    } else {
      const s = this.miAsiento;
      const th = s.rotY + this.yaw;
      const derecha = new THREE.Vector3(-Math.cos(s.rotY), 0, Math.sin(s.rotY));
      const ojos = s.pos.clone().multiplyScalar(0.94).add(new THREE.Vector3(0, 1.28 - Math.abs(this.leanSuave) * 0.05, 0)).addScaledVector(derecha, this.leanSuave * 0.38);
      const dir = new THREE.Vector3(Math.sin(th) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(th) * Math.cos(this.pitch));
      const mira = ojos.clone().add(dir);
      const arriba = new THREE.Vector3(0, 2.55, 0).addScaledVector(s.pos.clone().normalize(), 0.25);
      this.camera.position.lerpVectors(ojos, arriba, this.vistaArriba);
      this.camera.lookAt(mira.lerp(new THREE.Vector3(0, MESA.alto, 0), this.vistaArriba));
      this.camera.rotateZ(-this.leanSuave * 0.1 * (1 - this.vistaArriba));
      this.taberna.lampara.position.y = 3.35 + this.vistaArriba * 0.9; // la lámpara sube para no tapar
    }
    // personajes
    const cabezas = [];
    for (const [id, p] of this.personajes) {
      p.anim.update(dt, t);
      const c = new THREE.Vector3();
      p.rig.cabeza.getWorldPosition(c);
      c.userData = p.cabezaGolpe || (p.cabezaGolpe = {});
      cabezas.push(p.esYo ? null : Object.assign(c, { id }));
    }
    this.taberna.update(dt, t, cabezas, (i) => { const c = cabezas[i]; if (c) { this.animo(c.id, 'pillado', 1.8); this.alGolpear(c.id); } });
    this.composer.render();
  }

  // Baja la calidad sola si el dispositivo no llega a 30 fps
  medirFps(dt) {
    if (this.ajustado) return;
    this.fps.push(dt);
    if (this.fps.length < 180) return;
    const media = this.fps.reduce((a, b) => a + b, 0) / this.fps.length;
    this.fps = [];
    if (1 / media < 30 && this.nivel !== 'baja') this.ponerCalidad(this.nivel === 'alta' ? 'media' : 'baja');
    else this.ajustado = true;
  }
}
