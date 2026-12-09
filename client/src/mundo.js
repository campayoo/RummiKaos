// mundo.js — El mundo 3D: render, cámara en primera persona, personajes en sus sillas, fichas y clics.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Etalonaje final: viñeta, un poco de contraste, sombras hacia el azul y luces hacia el ámbar, y grano fino
const ETALONAJE = {
  uniforms: { tDiffuse: { value: null }, uTiempo: { value: 0 }, uVineta: { value: 0.32 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTiempo; uniform float uVineta; varying vec2 vUv;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTiempo) * 43758.5453); }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(c, c * vec3(0.92, 0.97, 1.08), (1.0 - smoothstep(0.0, 0.45, l)) * 0.35);
      c = mix(c, c * vec3(1.06, 1.0, 0.9), smoothstep(0.45, 1.0, l) * 0.3);
      c = (c - 0.5) * 1.06 + 0.5;
      vec2 d = vUv - 0.5; c *= 1.0 - uVineta * smoothstep(0.25, 0.85, dot(d, d) * 2.2);
      c += (azar(vUv * 913.0) - 0.5) * 0.018;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`
};
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { arcilla } from './personajes/materiales.js';
import { crearTaberna, asiento, MESA } from './escena/taberna.js';
import { Pelea } from './escena/pelea.js';
import { Fichas3D } from './escena/fichas3d.js';
import { crearPersonaje } from './personajes/fabrica.js';
import { Animador } from './personajes/animador.js';
import { CATALOGO } from './personajes/catalogo.js';

const esMovil = matchMedia('(pointer: coarse)').matches;

export function calidadInicial() {
  const guardada = localStorage.getItem('rummikaos-calidad-v2');
  if (guardada) return guardada;
  return esMovil ? 'baja' : 'media'; // si va sobrado, se puede subir en Ajustes
}
const CALIDADES = {
  baja: { pixel: 0.75, sombra: 512, sombras: false, bloom: false, aa: false },
  media: { pixel: 1, sombra: 1024, sombras: true, bloom: true, brillo: 0.14, aa: true },
  alta: { pixel: 1.5, sombra: 2048, sombras: true, bloom: true, brillo: 0.22, aa: true }
};

export class Mundo {
  constructor(contenedor) {
    this.nivel = calidadInicial();
    this.calidad = CALIDADES[this.nivel];
    this.renderer = new THREE.WebGLRenderer({ antialias: this.calidad.aa && !esMovil, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.calidad.pixel));
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.enabled = this.calidad.sombras;
    this.renderer.shadowMap.autoUpdate = false; // las sombras se recalculan unas 20 veces por segundo, no en cada fotograma
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    contenedor.appendChild(this.renderer.domElement);
    this.canvas = this.renderer.domElement;

    this.taberna = crearTaberna(this.calidad);
    this.scene = this.taberna.scene;
    // Reflejos suaves de "estudio" para que la plastilina y los brillos se vean vivos
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.16;
    this.camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.05, 40);
    this.fichas = new Fichas3D(this.scene);
    this.pelea = new Pelea(this); // tirarse cosas y darse golpes

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.22, 0.5, 0.92);
    this.bloom.enabled = this.calidad.bloom; this.bloom.strength = this.calidad.brillo || 0.22;
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.etalonaje = new ShaderPass(ETALONAJE);
    this.composer.addPass(this.etalonaje);

    this.manejador = null; // quien recibe el ratón cuando se juega en la mesa (Tablero3D)
    this.personajes = new Map(); // jugadorId -> { grupo, anim, cabeza, k }
    this.miId = null;
    this.n = 4;
    this.yaw = 0; this.pitch = -0.36; this.lean = 0; this.leanSuave = 0;
    this.vistaArriba = 0; this.quiereArriba = false;
    this.modo = 'menu'; // menu | partida
    this.seleccion = new Set();
    this.alClicar = () => {};
    this.alGolpear = () => {};
    this.alCargar = () => {};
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
    this.camera.fov = innerWidth < innerHeight ? 80 : 60;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
  }

  ponerCalidad(nivel) {
    this.nivel = nivel; this.calidad = CALIDADES[nivel];
    localStorage.setItem('rummikaos-calidad-v2', nivel);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.calidad.pixel));
    this.bloom.enabled = this.calidad.bloom; this.bloom.strength = this.calidad.brillo || 0.22;
    this.renderer.shadowMap.enabled = this.calidad.sombras; this.renderer.shadowMap.needsUpdate = true;
    this.scene.traverse((m) => { if (m.material) m.material.needsUpdate = true; });
    this.redimensionar();
  }

  // ---------- Controles: arrastrar para mirar (ratón y dedo), clic/toque para tocar ----------
  controles() {
    let abajo = null, movido = 0, tCoger = null, cogiendo = false, tDer = 0;
    // cuanto más rato mantienes el clic derecho, más fuerte lo lanzas (de 0,7 a 1,35)
    const fuerzaDer = () => 0.7 + Math.min(1, (performance.now() - tDer) / 900) * 0.65;
    const c = this.canvas;
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      // clic derecho: mantenlo sobre la pelota (o cualquier objeto) para cogerla y suéltalo para lanzarla.
      // Sobre alguien, sin objeto debajo: ¡guantazo! Funciona también mirando la mesa.
      if (e.button === 2) {
        clearTimeout(tCoger);
        const obj = this.modo === 'partida' && !this.pelea.cogido && this.pelea.lanzableBajo(this.rayoEn(e.clientX, e.clientY));
        if (obj && this.pelea.coger(obj)) { cogiendo = 'der'; tDer = performance.now(); abajo = { x: e.clientX, y: e.clientY }; movido = 0; this.alCoger?.(true, 'der'); return; }
        const id = this.personajeEn(e.clientX, e.clientY); if (id) this.pelea.pegar(id);
        return;
      }
      if (this.manejador) { abajo = null; return this.manejador.down(e); } // jugando en la mesa: se mueven fichas
      abajo = { x: e.clientX, y: e.clientY }; movido = 0; cogiendo = false;
      // una ficha de tu atril: si la arrastras, puedes soltarla en la manga (ver main.js)
      const fid = this.modo === 'partida' && e.button === 0 && this.fichaEn(e.clientX, e.clientY);
      this.arrFicha = fid ? { id: fid, x0: e.clientX, y0: e.clientY, activo: false } : null;
      // mantener pulsado un objeto: lo coges (y al soltar, lo lanzas)
      clearTimeout(tCoger);
      const id = this.modo === 'partida' && this.pelea.lanzableBajo(this.rayoEn(e.clientX, e.clientY));
      if (id) tCoger = setTimeout(() => { if (abajo && movido < 14 && this.pelea.coger(id)) { cogiendo = true; this.alCoger?.(true); } }, 260);
    });
    c.addEventListener('pointermove', (e) => {
      if (cogiendo === 'der') this.pelea.carga = Math.min(1, (performance.now() - tDer) / 900);
      if (this.manejador && cogiendo !== 'der') return this.manejador.move(e);
      const af = this.arrFicha;
      if (af && abajo) {
        if (!af.activo && Math.hypot(e.clientX - af.x0, e.clientY - af.y0) > 10) { af.activo = this.alArrastrarFicha?.('empezar', af.id, e) || false; if (af.activo) clearTimeout(tCoger); else this.arrFicha = null; }
        if (af.activo) { this.alArrastrarFicha('mover', af.id, e); return; }
      }
      if (!abajo) return;
      const dx = e.clientX - abajo.x, dy = e.clientY - abajo.y;
      movido += Math.abs(dx) + Math.abs(dy);
      abajo = { x: e.clientX, y: e.clientY };
      const sens = (esMovil ? 0.006 : 0.0045) * (Number(localStorage.getItem('rummikaos-sens')) || 1);
      this.yaw = THREE.MathUtils.clamp(this.yaw - dx * sens, -1.25, 1.25);
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -0.95, 0.5);
    });
    c.addEventListener('pointerup', (e) => {
      clearTimeout(tCoger);
      if (cogiendo === 'der') { if (e.button !== 2 && e.pointerType === 'mouse') return; cogiendo = false; this.pelea.soltar(fuerzaDer()); this.pelea.carga = 0; this.alCoger?.(false); abajo = null; return; }
      if (this.manejador) return this.manejador.up(e);
      if (this.arrFicha?.activo) { this.alArrastrarFicha('soltar', this.arrFicha.id, e); this.arrFicha = null; abajo = null; return; }
      this.arrFicha = null;
      if (cogiendo) { cogiendo = false; this.pelea.soltar(); this.alCoger?.(false); abajo = null; return; }
      if (abajo && movido < 8 && e.button === 0) this.clic(e.clientX, e.clientY);
      abajo = null;
    });
    c.addEventListener('pointercancel', () => { clearTimeout(tCoger); this.pelea.carga = 0; if (cogiendo) { cogiendo = false; this.pelea.soltar(0.3); this.alCoger?.(false); } abajo = null; if (this.manejador) this.manejador.cancel(); });
  }

  rayoEn(x, y) {
    this.rayo.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), this.camera);
    return this.rayo;
  }
  /** El personaje (que no seas tú) que hay bajo el puntero. */
  personajeEn(x, y) {
    for (const h of this.rayoEn(x, y).intersectObjects(this.scene.children, true)) {
      let o = h.object; while (o && !o.userData.jugador) o = o.parent;
      if (o && !this.personajes.get(o.userData.jugador)?.esYo) return o.userData.jugador;
    }
    return null;
  }
  /** Posición en el mundo de un hueso del modelo (cabeza, pecho…) de un personaje. */
  huesoMundo(id, nombre) {
    const p = this.personajes.get(id), v = new THREE.Vector3();
    if (!p) return v;
    p.huesos ??= {};
    const h = p.huesos[nombre] ||= p.grupo.getObjectByName(nombre);
    if (h) return h.getWorldPosition(v);
    p.grupo.getWorldPosition(v); v.y += nombre === 'cabeza' ? 1.25 : 0.85; return v;
  }
  /** El personaje al que estás mirando (el más cerca del centro de la pantalla). */
  personajeMirado() {
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    let mejor = null, ang = 0.6;
    for (const [id, p] of this.personajes) {
      if (p.esYo) continue;
      const c = this.huesoMundo(id, 'cabeza');
      const a = dir.angleTo(c.sub(this.camera.position));
      if (a < ang) { ang = a; mejor = id; }
    }
    return mejor;
  }

  /** La ficha (de tu atril o de la mesa) que hay bajo el puntero, o null. */
  fichaEn(x, y) {
    this.rayo.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1), this.camera);
    for (const h of this.rayo.intersectObjects(this.scene.children, true)) {
      let o = h.object; while (o && !o.userData.ficha) o = o.parent;
      if (o) return o.userData.ficha;
    }
    return null;
  }

  clic(x, y) {
    const v = new THREE.Vector2((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
    this.rayo.setFromCamera(v, this.camera);
    const hits = this.rayo.intersectObjects(this.scene.children, true);
    // qué es cada cosa tocada (subiendo hasta el objeto con etiqueta); tu propio cuerpo no cuenta
    const cosas = [];
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.ficha && !o.userData.jugador && !o.userData.interactivo) o = o.parent;
      if (!o || (o.userData.jugador && this.personajes.get(o.userData.jugador)?.esYo)) continue;
      cosas.push(o);
    }
    // una ficha gana siempre (aunque haya un brazo delante): así se seleccionan bien para esconderlas
    const ficha = cosas.find((o) => o.userData.ficha);
    if (ficha) return this.alClicar('ficha', ficha.userData.ficha);
    const o = cosas[0];
    if (!o) return;
    if (o.userData.jugador) return this.alClicar('jugador', o.userData.jugador);
    return this.tocar(o);
  }

  tocar(o) {
    const t = o.userData.interactivo;
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    if (t === 'pelota') { const id = o.userData.lanzable; if (this.pelea.coger(id)) this.pelea.soltar(0.8); }
    if (t === 'vela') { const v = this.taberna.velas[o.userData.vela]; v.encendida = !v.encendida; }
    if (t === 'lampara') this.taberna.empujarLampara();
    if (t === 'dado') this.taberna.tirarDado(o);
    if (t === 'gato') this.taberna.saltarGato();
    if (t === 'diana') this.taberna.dardo();
    if (['pato', 'cuco', 'alce', 'gramola', 'tele'].includes(t)) this.taberna.accion(t);
    this.alClicar('objeto', t);
  }

  // ---------- Personajes ----------
  sentar(id, clave, k, n, { esYo = false, acabado = 'original' } = {}) {
    const def = CATALOGO[clave] || CATALOGO.platano;
    const p = crearPersonaje(def, { acabado, resolucion: this.nivel === 'baja' ? 0.014 : this.nivel === 'media' ? 0.011 : 0.0095 });
    // hasta que la plastilina sale del horno, el personaje no se ve (ni sus ojos flotando)
    p.grupo.visible = false;
    p.listo.then(() => { p.grupo.visible = !esYo; this.alCargar(); }).catch((e) => console.error('Horno:', e));
    const a = asiento(k, n);
    p.grupo.position.copy(a.pos);
    p.grupo.rotation.y = a.rotY;
    p.grupo.traverse((m) => { m.userData.jugador = id; });
    // silla de madera con cojín de color
    const silla = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: '#a8602f', roughness: 0.6 });
    const asientoM = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.06, 28), mat); asientoM.position.y = 0.44;
    const cojin = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 12), arcilla(['#e8524a', '#3fb6a8', '#ffc93c', '#7c4dbe'][k % 4])); cojin.scale.y = 0.18; cojin.position.y = 0.48;
    const resp = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 24, Math.PI), mat); resp.position.set(0, 0.62, -0.22); resp.rotation.x = -0.15;
    const barrote = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 8), mat); barrote.position.set(0, 0.55, -0.24);
    silla.add(asientoM, cojin, resp, barrote);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.44, 8), mat); p.position.set(x * 0.17, 0.22, z * 0.17); silla.add(p); });
    silla.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    silla.position.copy(a.pos); silla.rotation.y = a.rotY;
    this.scene.add(silla, p.grupo);

    const anim = new Animador(p, { fase: k * 1.7, sudaSiempre: !!def.sudaSiempre, bocaBase: def.bocaBase });
    this.personajes.set(id, { ...p, anim, k, silla, esYo, nombre: def.nombre });
  }

  limpiarPersonajes() {
    for (const p of this.personajes.values()) this.scene.remove(p.grupo, p.silla);
    this.personajes.clear();
  }

  demoMenu() {
    this.modo = 'menu';
    this.limpiarPersonajes();
    // cuatro clientes al azar en el menú (cada vez que entras, otros)
    const todos = Object.keys(CATALOGO);
    // para probar personajes: /?personajes=platano,cactus,rey,maga
    const pedidos = (new URLSearchParams(location.search).get('personajes') || '').split(',').filter((c) => CATALOGO[c]).slice(0, 4);
    const elegidos = [...pedidos];
    while (elegidos.length < 4) { const c = todos[Math.floor(Math.random() * todos.length)]; if (!elegidos.includes(c)) elegidos.push(c); }
    const acabados = (new URLSearchParams(location.search).get('acabados') || '').split(',');
    elegidos.forEach((c, k) => this.sentar('demo' + k, c, k, 4, { acabado: acabados[k] || 'original' }));
  }

  // Sala/partida: sienta a los jugadores en el mismo orden que el servidor
  colocarJugadores(jugadores, miId) {
    const firma = jugadores.map((j) => j.id + j.personaje + (j.acabado || '')).join('|') + miId;
    if (firma === this.firma) return;
    this.firma = firma;
    this.miId = miId;
    this.n = jugadores.length;
    this.limpiarPersonajes();
    jugadores.forEach((j, k) => this.sentar(j.id, j.personaje, k, jugadores.length, { esYo: j.id === miId, acabado: j.acabado }));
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

  /** Dónde tiene las manos un jugador (para mandarle la ficha que roba). */
  manosDe(id) {
    const p = this.personajes.get(id); if (!p) return null;
    const v = p.grupo.position.clone(); v.y = 0;
    return v.multiplyScalar(0.82).setY(MESA.alto + 0.25);
  }
  /** Alguien roba: la ficha vuela del pozo hacia él (si eres tú, ya vuela a tu atril). */
  robo(id) {
    if (id === this.miId || this.modo !== 'partida') return;
    const a = this.manosDe(id); if (a) this.fichas.fantasma(a);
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

  // Efectos de los eventos sorpresa
  temblor(seg = 1.2) { this.temblando = seg; }
  apagon(ms) { this.taberna.ponerLuz(0.06); this.renderer.toneMappingExposure = 0.4; this.scene.environmentIntensity = 0.05; clearTimeout(this.tApagon); this.tApagon = setTimeout(() => { this.taberna.ponerLuz(1); this.renderer.toneMappingExposure = 0.95; this.scene.environmentIntensity = 0.16; }, ms); }
  fiesta(ms) { this.taberna.fiesta(ms); for (const p of this.personajes.values()) p.anim.emote('bailar'); }

  // Jugar en la mesa: fuera los trastos del tapete y los demás jugadores (para ver bien las fichas)
  modoMesa(si) {
    this.taberna.despejarMesa(si);
    for (const p of this.personajes.values()) { if (!p.esYo) p.grupo.visible = !si; if (p.silla) p.silla.visible = !si; }
  }

  inclinar(d) { this.lean = this.lean === d ? 0 : d; return this.lean; }
  alternarVista() { this.quiereArriba = !this.quiereArriba; return this.quiereArriba; }

  // Mi mirada en el convenio del servidor (para que los demás vean hacia dónde miro)
  get miMirada() { return { yaw: this.yaw, pitch: this.pitch, lean: this.leanSuave }; }

  /** Mientras se juega un minijuego no hace falta dibujar la taberna (dos escenas 3D a la vez van lentas). */
  pausar(si) { this.parado = si; }

  bucle() {
    const dt = Math.min(this.reloj.getDelta(), 0.05);
    if (this.parado) return;
    const t = this.reloj.elapsedTime;
    this.medirFps(dt);
    // cámara
    this.leanSuave += (this.lean - this.leanSuave) * 0.12;
    this.vistaArriba += ((this.quiereArriba ? 1 : 0) - this.vistaArriba) * 0.08;
    if (this.modo === 'menu') {
      const a = t * 0.08;
      this.camera.position.set(Math.sin(a) * 3.9, 2.5, Math.cos(a) * 3.9);
      this.camera.lookAt(0, 0.85, 0);
    } else {
      const s = this.miAsiento;
      const th = s.rotY + this.yaw;
      const derecha = new THREE.Vector3(-Math.cos(s.rotY), 0, Math.sin(s.rotY));
      const ojos = s.pos.clone().multiplyScalar(1.0).add(new THREE.Vector3(0, 1.34 - Math.abs(this.leanSuave) * 0.05, 0)).addScaledVector(derecha, this.leanSuave * 0.42);
      const dir = new THREE.Vector3(Math.sin(th) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(th) * Math.cos(this.pitch));
      const mira = ojos.clone().add(dir);
      // vista de la mesa: encima del tapete, un poco hacia tu lado, para ver tus fichas abajo y las jugadas arriba
      const haciaMi = s.pos.clone().setY(0).normalize();
      const vertical = innerWidth < innerHeight;
      const arriba = haciaMi.clone().multiplyScalar(vertical ? 0.7 : 1.12).setY(MESA.alto + (vertical ? 2.4 : 1.5));
      const centro = haciaMi.clone().multiplyScalar(vertical ? 0.1 : 0.1).setY(MESA.alto);
      this.camera.position.lerpVectors(ojos, arriba, this.vistaArriba);
      this.camera.lookAt(mira.lerp(centro, this.vistaArriba));
      this.camera.rotateZ(-this.leanSuave * 0.1 * (1 - this.vistaArriba));
      if (this.temblando > 0) {
        this.temblando -= dt;
        const f = Math.min(1, this.temblando) * 0.03;
        this.camera.position.x += (Math.random() - 0.5) * f; this.camera.position.y += (Math.random() - 0.5) * f;
        this.camera.rotateZ((Math.random() - 0.5) * f);
      }
      this.taberna.lampara.position.y = 3.55 + this.vistaArriba * 1.6; // la lámpara sube para no tapar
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
    this.fichas.update(dt);
    this.pelea.update(dt, t);
    this.taberna.update(dt, t, cabezas, (i) => { const c = cabezas[i]; if (c) { this.animo(c.id, 'pillado', 1.8); this.alGolpear(c.id); } });
    if (this.renderer.shadowMap.enabled && (this.cuadro = (this.cuadro || 0) + 1) % 3 === 0) this.renderer.shadowMap.needsUpdate = true;
    if (this.bloom.enabled) { this.etalonaje.uniforms.uTiempo.value = (performance.now() % 10000) / 1000; this.composer.render(); } else this.renderer.render(this.scene, this.camera); // sin brillo: sin pasadas extra
  }

  // Baja la calidad sola si el dispositivo no llega a 30 fps
  medirFps(dt) {
    if (this.ajustado) return;
    this.fps.push(dt);
    if (this.fps.length < 180) return;
    const media = this.fps.reduce((a, b) => a + b, 0) / this.fps.length;
    this.fps = [];
    if (1 / media < 45 && this.nivel !== 'baja') this.ponerCalidad(this.nivel === 'alta' ? 'media' : 'baja');
    else this.ajustado = true;
  }
}
