// fichas3d.js — Fichas de Rummikub en 3D: las jugadas de la mesa, tu atril y el modo «jugar en la mesa»,
// en el que tus fichas se tumban en tu lado de la mesa y se arrastran directamente en 3D.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MESA } from './taberna.js';

export const TINTA = { r: '#d7262d', b: '#1f5fc4', o: '#e8841a', k: '#1b1720', j: '#d7262d' };
const caras = new Map();
export const W = 0.068, H = 0.092, G = 0.016;

function cara(n, c) {
  const k = n + c;
  if (caras.has(k)) return caras.get(k);
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 174;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 174);
  gr.addColorStop(0, '#fbf5e8'); gr.addColorStop(1, '#efe4cc');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 174);
  g.fillStyle = TINTA[c]; g.strokeStyle = TINTA[c];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (n === 0) {
    g.lineWidth = 8;
    g.beginPath(); g.arc(64, 80, 36, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(50, 70, 7, 0, Math.PI * 2); g.arc(78, 70, 7, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(64, 86, 18, 0.2, Math.PI - 0.2); g.stroke();
  } else {
    g.font = `900 ${n > 9 ? 74 : 92}px "Arial Black", Arial, sans-serif`;
    g.fillText(String(n), 64, 76);
    g.beginPath(); g.arc(64, 142, 9, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  caras.set(k, t);
  return t;
}

const geo = new RoundedBoxGeometry(W, H, G, 3, 0.008);
const geoCara = new THREE.PlaneGeometry(W * 0.92, H * 0.92);
const geoBorde = new THREE.PlaneGeometry(W + 0.014, H + 0.014);
const matLado = new THREE.MeshStandardMaterial({ color: '#efe5cf', roughness: 0.45 });
const matCara = new Map();
const BORDES = { sel: '#ffd23f', mal: '#ff3b3b', nueva: '#ff9a2b', destino: '#7dff8a', grupo: '#2fd6c3' };
const matBorde = Object.fromEntries(Object.entries(BORDES).map(([k, c]) => [k, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })]));
function materialCara(n, c) {
  const k = n + c;
  if (!matCara.has(k)) matCara.set(k, new THREE.MeshStandardMaterial({ map: cara(n, c), roughness: 0.62, envMapIntensity: 0.4 })); // mate: que el brillo no borre el número
  return matCara.get(k);
}
function ficha(f) {
  const grupo = new THREE.Group();
  const cuerpo = new THREE.Mesh(geo, matLado);
  cuerpo.castShadow = true; cuerpo.receiveShadow = true;
  const frente = new THREE.Mesh(geoCara, materialCara(f.n, f.c));
  frente.position.z = G / 2 + 0.0005;
  // borde de color (seleccionada, jugada mala, ficha nueva…): asoma alrededor de la ficha
  const borde = new THREE.Mesh(geoBorde, matBorde.sel);
  borde.position.z = -G / 2 + 0.001; borde.visible = false;
  // «dentro» lleva la ficha de verdad: así se puede levantar e inclinar (al pasar el ratón o al arrastrarla)
  // sin tocar la posición que le toca en la mesa
  const dentro = new THREE.Group();
  dentro.add(cuerpo, frente, borde);
  grupo.add(dentro);
  grupo.userData = { ficha: f.id, borde, objetivo: null, dentro, lift: 0 };
  cuerpo.userData.ficha = f.id; frente.userData.ficha = f.id;
  return grupo;
}

// Medidas del modo «jugar en la mesa» (en el sistema de la mesa: +Z hacia ti, +X a tu derecha)
const EJ = 1.32;            // tamaño de las fichas de las jugadas
const EM = 1.38;            // tamaño de las fichas de tu mano
const R_UTIL = 1.16;        // radio útil del tapete
const Z_MANO = 0.72;        // primera fila de tu mano
const ancho = (z, margen = 0.06) => 2 * Math.sqrt(Math.max(0, R_UTIL * R_UTIL - z * z)) - margen;

export class Fichas3D {
  constructor(scene) {
    this.scene = scene;
    this.mesa = new THREE.Group();
    this.atril = new THREE.Group();
    this.pozo = new THREE.Group();
    this.cache = new Map();
    this.modoMesa = false;
    this.conVuelos = true;
    this.fantasmas = []; // fichas boca abajo que vuelan hacia otro jugador cuando roba
    this.aManga = new Set(); // fichas que acabas de esconder (se van hacia ti, no al pozo)
    this.huecos = { jugadas: [], mano: [] };
    scene.add(this.mesa, this.atril, this.pozo);
    // pozo boca abajo en el centro
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(geo, matLado);
      m.rotation.set(-Math.PI / 2, 0, Math.random() * 3);
      m.position.set((Math.random() - 0.5) * 0.25, MESA.alto + 0.01 + (i % 3) * 0.016, (Math.random() - 0.5) * 0.25);
      m.castShadow = true;
      this.pozo.add(m);
    }
    // atril de madera
    const madera = new THREE.MeshStandardMaterial({ color: '#7a4626', roughness: 0.55 });
    this.base = new THREE.Group();
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.03, 0.17), madera);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.025), madera);
    respaldo.position.set(0, 0.055, -0.075); respaldo.rotation.x = -0.25;
    const canto = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.012, 0.02), new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.4 }));
    canto.position.set(0, 0.02, 0.08);
    [tabla, respaldo, canto].forEach((m) => { m.castShadow = true; m.receiveShadow = true; this.base.add(m); });
    this.atril.add(this.base);
    // plano invisible para saber dónde apunta el ratón sobre el tapete
    this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(MESA.alto + 0.012));
  }

  obtener(f) {
    if (!this.cache.has(f.id)) this.cache.set(f.id, ficha(f));
    return this.cache.get(f.id);
  }

  borde(m, tipo) {
    const b = m.userData.borde;
    m.userData.bordeTipo = tipo;
    if (m.userData.flash > 0) return; // mientras brilla por recién llegada, el borde es el del brillo
    b.visible = !!tipo;
    if (tipo) b.material = matBorde[tipo];
  }

  /** Punto (en coordenadas de `padre`) encima del pozo, de donde salen las fichas robadas. */
  sobrePozo(padre, alto = 0.05) {
    const v = new THREE.Vector3((Math.random() - 0.5) * 0.12, MESA.alto + alto, (Math.random() - 0.5) * 0.12);
    padre.updateWorldMatrix(true, false);
    return padre.worldToLocal(v);
  }

  // Pone la ficha en su sitio con una animación suave:
  //  · si ya estaba en otro sitio (del atril a la mesa, de la mesa a tu mano…) viaja desde donde está;
  //  · si es nueva (la acabas de robar o te acaban de repartir), sale volando del pozo, se da la vuelta y brilla.
  llevar(m, padre, pos, rot, escala) {
    const ud = m.userData;
    ud.objetivo = { pos: pos.clone(), rot: rot.clone(), escala };
    if (m.parent === padre) { if (ud.salida) { ud.salida = null; m.visible = true; } return; }
    ud.salida = null;
    if (m.parent) { padre.attach(m); return; } // conserva dónde estaba y desde ahí se desliza
    padre.add(m);
    if (!this.conVuelos) { m.position.copy(pos); m.rotation.copy(rot); m.scale.setScalar(escala); ud.objetivo = null; return; }
    const de = this.sobrePozo(padre);
    m.position.copy(de); m.rotation.set(Math.PI / 2, 0, Math.random() * 3); m.scale.setScalar(1);
    const retraso = (this.enCola = (this.enCola || 0) + 1) - 1;
    ud.vuelo = { inicio: performance.now() / 1000 + retraso * 0.07, dur: 0.62, de: de.clone(), rot0: m.rotation.clone() };
    m.visible = false;
  }

  /** Activa los vuelos desde el pozo (no al cargar la partida a mitad, para no repartir otra vez). */
  activarVuelos(si = true) { this.conVuelos = si; }

  update(dt) {
    this.enCola = 0;
    const ahora = performance.now() / 1000;
    this.fantasmas = this.fantasmas.filter((f) => {
      const ft = ahora - f.inicio; if (ft < 0) return true;
      const u = Math.min(1, ft / f.dur), e = u * u * (3 - 2 * u);
      f.m.position.lerpVectors(f.de, f.a, e); f.m.position.y += Math.sin(u * Math.PI) * 0.45;
      f.m.rotation.x = -Math.PI / 2 + e * 1.2; f.m.rotation.z = u * 5;
      f.m.scale.setScalar(1.3 * (1 - Math.max(0, u - 0.8) * 4.5));
      if (u >= 1) { this.scene.remove(f.m); return false; }
      return true;
    });
    const k = 1 - Math.exp(-dt * 14);
    const suave = (u) => u * u * (3 - 2 * u);
    for (const padre of [this.mesa, this.atril]) for (const m of [...padre.children]) {
      const ud = m.userData;
      if (!ud) continue;
      if (ud.vuelo && ud.objetivo) {
        const v = ud.vuelo, o = ud.objetivo, vt = ahora - v.inicio; // tiempo real: aunque vaya a pocos fps (o la taberna esté en pausa), acaba a su hora
        if (vt < 0) continue;
        m.visible = true;
        const u = Math.min(1, vt / v.dur), e = suave(u);
        // parábola: sube por encima del pozo y cae en su sitio dándose la vuelta
        const alto = 0.22 + v.de.distanceTo(o.pos) * 0.25;
        m.position.lerpVectors(v.de, o.pos, e); m.position.y += Math.sin(u * Math.PI) * alto;
        m.rotation.set(v.rot0.x + (o.rot.x - v.rot0.x) * e, v.rot0.y + (o.rot.y - v.rot0.y) * e, v.rot0.z + (o.rot.z - v.rot0.z) * e + Math.sin(u * Math.PI) * 0.6);
        m.scale.setScalar(1 + (o.escala - 1) * e + Math.sin(u * Math.PI) * 0.25);
        if (u >= 1) { ud.vuelo = null; ud.objetivo = null; m.position.copy(o.pos); m.rotation.copy(o.rot); m.scale.setScalar(o.escala); ud.flash = 1.1; this.chispa?.(m); }
        continue;
      }
      if (ud.salida) {
        const v = ud.salida;
        const u = Math.min(1, (ahora - v.inicio) / v.dur), e = suave(u);
        m.position.lerpVectors(v.de, v.a, e); m.position.y += Math.sin(u * Math.PI) * 0.18;
        m.rotation.x += (Math.PI / 2 - m.rotation.x) * k;
        m.scale.setScalar(Math.max(0.01, v.escala * (1 - e * 0.6)));
        if (u >= 1) { padre.remove(m); ud.salida = null; m.visible = true; m.scale.setScalar(v.escala); }
        continue;
      }
      if (ud.flash > 0) {
        ud.flash -= dt;
        const b = ud.borde;
        if (ud.flash > 0) { b.visible = Math.sin(ud.flash * 18) > -0.3; b.material = matBorde.nueva; }
        else { ud.flash = 0; this.borde(m, ud.bordeTipo); }
      }
      // levantar al pasar por encima e inclinar al arrastrar (sobre «dentro», sin mover la ficha)
      const quiere = ud.arrastrando ? 0.012 : this.hover === ud.ficha ? 0.022 : 0;
      ud.lift += (quiere - ud.lift) * Math.min(1, dt * 16);
      if (ud.dentro) {
        ud.dentro.position.z = ud.lift;
        const esc = 1 + (ud.arrastrando ? 0.08 : this.hover === ud.ficha ? 0.04 : 0);
        ud.dentro.scale.setScalar(ud.dentro.scale.x + (esc - ud.dentro.scale.x) * Math.min(1, dt * 14));
      }
      if (ud.arrastrando && ud.arrastre) {
        const antes = m.position.clone();
        m.position.lerp(ud.arrastre, 1 - Math.exp(-dt * 26));
        const v = m.position.clone().sub(antes).divideScalar(Math.max(dt, 1 / 120));
        const lim = (x) => Math.max(-0.35, Math.min(0.35, x));
        ud.dentro.rotation.x += (lim(v.z * 0.9) - ud.dentro.rotation.x) * Math.min(1, dt * 12);
        ud.dentro.rotation.y += (lim(-v.x * 0.9) - ud.dentro.rotation.y) * Math.min(1, dt * 12);
        continue;
      }
      if (ud.dentro && (ud.dentro.rotation.x || ud.dentro.rotation.y)) { ud.dentro.rotation.x *= 1 - Math.min(1, dt * 12); ud.dentro.rotation.y *= 1 - Math.min(1, dt * 12); }
      const o = ud.objetivo;
      if (!o || ud.arrastrando) continue;
      m.position.lerp(o.pos, k);
      m.rotation.x += (o.rot.x - m.rotation.x) * k; m.rotation.y += (o.rot.y - m.rotation.y) * k; m.rotation.z += (o.rot.z - m.rotation.z) * k;
      m.scale.setScalar(m.scale.x + (o.escala - m.scale.x) * k);
      if (m.position.distanceToSquared(o.pos) < 1e-8) ud.objetivo = null;
    }
  }

  /** Otro jugador roba: una ficha boca abajo sale del pozo y vuela hasta sus manos. */
  fantasma(destino) {
    const m = new THREE.Mesh(geo, matLado);
    m.castShadow = true;
    const de = new THREE.Vector3((Math.random() - 0.5) * 0.12, MESA.alto + 0.05, (Math.random() - 0.5) * 0.12);
    m.position.copy(de); m.rotation.set(-Math.PI / 2, 0, Math.random() * 3);
    this.scene.add(m);
    this.fantasmas.push({ m, de, a: destino.clone(), inicio: performance.now() / 1000 + this.fantasmas.length * 0.08, dur: 0.7 });
  }

  /** La ficha sale del atril: vuelve al pozo (premio del minijuego) o desaparece hacia ti (a la manga). */
  quitar(m, padre, aManga = false) {
    if (m.userData.salida) return;
    const de = m.position.clone();
    const a = aManga ? de.clone().add(new THREE.Vector3(0, -0.12, 0.35)) : this.sobrePozo(padre, 0.03);
    m.userData.vuelo = null; m.userData.objetivo = null;
    m.userData.salida = { inicio: performance.now() / 1000, dur: aManga ? 0.35 : 0.55, de, a, escala: m.scale.x };
  }

  // Coloca el atril delante del asiento propio
  colocarAtril(asiento) {
    const dir = asiento.pos.clone().normalize();
    this.atril.position.copy(dir.multiplyScalar(MESA.radio - 0.18)).setY(MESA.alto + 0.015);
    this.atril.rotation.y = asiento.rotY + Math.PI; // su +Z mira hacia el jugador
    this.mesa.rotation.y = asiento.rotY + Math.PI; // las jugadas se leen desde tu sitio
  }

  pintarMano(mano, seleccion = new Set()) {
    if (this.modoMesa) return; // en modo mesa la mano está tumbada en el tapete
    this.base.visible = true;
    const dentro = new Set(mano.map((f) => f.id));
    [...this.atril.children].forEach((c) => { if (c !== this.base && !dentro.has(c.userData.ficha)) this.quitar(c, this.atril, this.aManga?.delete(c.userData.ficha)); });
    const porFila = mano.length > 32 ? Math.ceil(mano.length / 3) : (mano.length > 16 ? Math.ceil(mano.length / 2) : 16);
    const E = 1.12;
    mano.forEach((f, i) => {
      const m = this.obtener(f);
      if (m.parent && m.parent !== this.atril) m.parent.remove(m);
      const fila = Math.floor(i / porFila), col = i % porFila;
      const enFila = Math.min(porFila, mano.length - fila * porFila);
      const pos = new THREE.Vector3((col - (enFila - 1) / 2) * (W + 0.006) * E, 0.068 + fila * 0.11 + (seleccion.has(f.id) ? 0.035 : 0), -0.02 - fila * 0.045);
      this.borde(m, seleccion.has(f.id) ? 'sel' : null);
      this.llevar(m, this.atril, pos, new THREE.Euler(-0.25, 0, 0), E);
    });
  }

  pintarMesa(jugadas, pozo) {
    if (this.modoMesa) return;
    const dentro = new Set(jugadas.flat().map((f) => f.id));
    [...this.mesa.children].forEach((c) => { if (!dentro.has(c.userData.ficha)) this.quitar(c, this.mesa); }); // si vuelve a tu mano, pintarMano la recoge
    // en la mesa se ven más grandes para poder leerlas desde la silla
    const E = jugadas.flat().length > 60 ? 1.15 : 1.4;
    const anchoMax = 1.75;
    let x = -anchoMax / 2, z = -0.5;
    jugadas.forEach((j) => {
      const anchoJ = j.length * (W + 0.004) * E;
      if (x + anchoJ > anchoMax / 2) { x = -anchoMax / 2; z += (H + 0.03) * E; }
      j.forEach((f, i) => {
        const m = this.obtener(f);
        this.borde(m, null);
        this.llevar(m, this.mesa, new THREE.Vector3(x + (i * (W + 0.004) + W / 2) * E, MESA.alto + 0.012 * E, z), new THREE.Euler(-Math.PI / 2, 0, 0), E);
      });
      x += anchoJ + 0.06;
    });
    this.pozo.children.forEach((c, i) => { c.visible = i < Math.ceil(pozo / 4); });
  }

  // ---------------- Modo «jugar en la mesa» ----------------
  entrarModoMesa() { this.modoMesa = true; this.base.visible = false; this.pozo.visible = false; }
  salirModoMesa() { this.modoMesa = false; this.pozo.visible = true; }

  /** Pinta la propuesta que estás preparando: jugadas en el centro y tu mano tumbada en tu lado del tapete. */
  pintarTablero(jugadas, mano, { sel = null, malas = new Set(), nuevas = new Set(), destino = null, grupos = [], levantadas = new Set() } = {}) {
    const dentro = new Set([...jugadas.flat(), ...mano].map((f) => f.id));
    for (const padre of [this.mesa, this.atril]) [...padre.children].forEach((c) => { if (c !== this.base && !dentro.has(c.userData.ficha)) this.quitar(c, padre, this.aManga?.delete(c.userData.ficha)); });
    const tumbada = new THREE.Euler(-Math.PI / 2, 0, 0);
    const pasoJ = (W + 0.006) * EJ, filaJ = (H + 0.035) * EJ;
    // jugadas: filas desde el fondo hacia ti, centradas, sin salirse del tapete
    this.huecos = { jugadas: [], mano: [], pasoJ, filaJ, pasoM: (W + 0.008) * EM };
    let z = -0.6, fila = [], anchoFila = 0;
    const filas = [];
    const cerrar = () => { if (fila.length) filas.push({ z, items: fila, ancho: anchoFila }); fila = []; anchoFila = 0; };
    jugadas.forEach((j, idx) => {
      if (!j.length) return; // (mientras arrastras, la jugada de la que sale la ficha puede quedarse vacía)
      const a = j.length * pasoJ;
      const hueco = fila.length ? 0.07 : 0;
      if (fila.length && anchoFila + hueco + a > ancho(z + (z < 0 ? -filaJ / 2 : filaJ / 2))) { cerrar(); z += filaJ; }
      fila.push({ idx, j, a }); anchoFila += hueco + a;
    });
    cerrar();
    // las filas se centran entre el fondo de la mesa y tu mano (pocas jugadas = cerca del centro)
    if (filas.length) {
      const z0 = Math.max(-0.85, Math.min(-0.22, 0.5 - filas.length * filaJ));
      const d = z0 - filas[0].z;
      filas.forEach((f) => { f.z += d; }); z += d;
    }
    for (const f of filas) {
      let x = -f.ancho / 2;
      for (const { idx, j, a } of f.items) {
        const centros = [];
        j.forEach((fi, i) => {
          const m = this.obtener(fi);
          const cx = x + (i + 0.5) * pasoJ;
          centros.push(cx);
          const elevada = sel === fi.id ? 0.03 : 0;
          this.borde(m, sel === fi.id ? 'sel' : malas.has(idx) ? 'mal' : nuevas.has(fi.id) ? 'nueva' : destino && destino.tipo === 'jugada' && destino.idx === idx ? 'destino' : null);
          this.llevar(m, this.mesa, new THREE.Vector3(cx, MESA.alto + 0.012 * EJ + elevada, f.z), tumbada, EJ);
        });
        this.huecos.jugadas.push({ idx, x0: x, x1: x + a, z: f.z, centros });
        x += a + 0.07;
      }
    }
    this.huecos.zLibre = z + filaJ; // donde caería una jugada nueva
    // tu mano: filas en tu borde del tapete. Los grupos (tríos, escaleras…) van juntos y separados del resto
    const pasoM = this.huecos.pasoM, filaM = (H + 0.022) * EM, separa = pasoM * 0.45;
    const grupoDe = new Map(); grupos.forEach((g, k) => g.forEach((id) => grupoDe.set(id, k)));
    this.huecos.grupos = grupos;
    // bloques: cada grupo es un bloque; cada ficha suelta, otro
    const bloques = [];
    mano.forEach((fi, i) => {
      const g = grupoDe.get(fi.id);
      const u = bloques[bloques.length - 1];
      if (g != null && u && u.g === g) u.items.push({ fi, i }); else bloques.push({ g, items: [{ fi, i }] });
    });
    let zf = Z_MANO, b = 0;
    while (b < bloques.length) {
      const cabe = ancho(zf + filaM / 2, 0.08);
      const fila = []; let w = 0;
      while (b < bloques.length) {
        const bl = bloques[b], wb = bl.items.length * pasoM + (fila.length ? (bl.g != null || fila[fila.length - 1].g != null ? separa : 0) : 0);
        if (fila.length && w + wb > cabe) break;
        fila.push(bl); w += wb; b++;
      }
      let x = -w / 2 + pasoM / 2;
      fila.forEach((bl, k) => {
        if (k > 0 && (bl.g != null || fila[k - 1].g != null)) x += separa;
        bl.items.forEach(({ fi, i }) => {
          const m = this.obtener(fi);
          const alta = sel === fi.id || levantadas.has(fi.id) ? 0.03 : 0;
          const p = new THREE.Vector3(x, MESA.alto + 0.012 * EM + alta, zf);
          this.borde(m, sel === fi.id ? 'sel' : bl.g != null ? 'grupo' : null);
          this.llevar(m, this.mesa, p, tumbada, EM);
          this.huecos.mano.push({ id: fi.id, pos: i, x: p.x, z: zf });
          x += pasoM;
        });
      });
      zf += filaM;
    }
  }

  /** El grupo del atril al que pertenece una ficha (o null). */
  grupoDe(id) { return (this.huecos.grupos || []).find((g) => g.includes(id)) || null; }

  /** Punto del tapete (en coordenadas de la mesa) bajo el rayo, o null. */
  puntoMesa(rayo) {
    const p = new THREE.Vector3();
    if (!rayo.ray.intersectPlane(this.plano, p)) return null;
    return this.mesa.worldToLocal(p);
  }

  /** Ficha bajo el rayo (solo las de la mesa y la mano tumbada). */
  fichaBajo(rayo, ignorar = null) {
    const hits = rayo.intersectObjects(this.mesa.children, true);
    for (const h of hits) { const id = h.object.userData.ficha; if (id && id !== ignorar && !h.object.parent?.parent?.userData.salida) return id; }
    return null;
  }

  /** Qué hay en un punto del tapete: una jugada (y en qué posición), tu mano o hueco libre (= jugada nueva). */
  destinoEn(p) {
    if (!p) return null;
    const { jugadas, mano, filaJ, pasoJ } = this.huecos;
    if (p.z > Z_MANO - 0.11) {
      // fila de la mano más cercana; posición = antes de la primera ficha que esté a su derecha
      const filasZ = [...new Set(mano.map((m) => m.z))];
      if (!filasZ.length) return { tipo: 'mano', pos: 0 };
      const zf = filasZ.reduce((a, b) => (Math.abs(b - p.z) < Math.abs(a - p.z) ? b : a));
      const enFila = mano.filter((m) => m.z === zf);
      const sig = enFila.find((m) => m.x > p.x);
      return { tipo: 'mano', pos: sig ? sig.pos : enFila[enFila.length - 1].pos + 1 };
    }
    // la jugada más cercana (con margen a los lados y entre filas); si no hay ninguna cerca, jugada nueva
    let mejor = null, dmin = Infinity;
    for (const j of jugadas) {
      if (!j.centros.length) continue;
      const dz = Math.abs(p.z - j.z); if (dz > filaJ * 0.8) continue;
      const dx = p.x < j.x0 ? j.x0 - p.x : p.x > j.x1 ? p.x - j.x1 : 0; if (dx > pasoJ * 1.25) continue;
      const d = dx + dz * 0.6; if (d < dmin) { dmin = d; mejor = j; }
    }
    if (mejor) {
      let pos = mejor.centros.findIndex((c) => p.x < c);
      if (pos < 0) pos = mejor.centros.length;
      return { tipo: 'jugada', idx: mejor.idx, pos };
    }
    return { tipo: 'nueva' };
  }
}
