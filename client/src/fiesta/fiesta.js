// fiesta.js — El minijuego de fin de ronda (cada vez que los 4 han jugado su turno).
// Se barajan las cartas, sale el minijuego con sus reglas, cuenta atrás y a jugar los 4 en 3D.
// El servidor lo decide todo; aquí se dibuja (escenario.js para el 3D, un lienzo encima para los rótulos)
// y se mandan las pulsaciones.
import * as THREE from 'three';
import { Escenario, COLORES_JUGADOR, COLORES_FICHA } from './escenario.js';

export const MINIJUEGOS = {
  mantequilla: { n: 1, nombre: 'Carrera de mantequilla', reglas: 'Cada uno patina sobre su taco de mantequilla por una sartén de hierro. Pulsa sin parar para llegar el primero a la meta.', controles: 'Espacio o el botón, todo lo rápido que puedas', color: '#e3a33b', ayuda: 'PULSA SIN PARAR' },
  huevo: { n: 2, nombre: 'Ojo al huevo', reglas: 'El huevo tiembla y en algún momento se raja. Pulsa justo cuando se abra. Si te adelantas, quedas el último.', controles: 'Espacio o el botón, una sola vez', color: '#efe6d6', ayuda: 'NO TE ADELANTES' },
  tostada: { n: 3, nombre: 'Punto de tostado', reglas: 'Tu tostada se dora y se quema una y otra vez. Hazla saltar cuando la aguja esté en la franja dorada.', controles: 'Espacio o el botón, una sola vez', color: '#c98a3a', ayuda: 'PÁRALA EN EL DORADO' },
  croqueta: { n: 4, nombre: 'Croqueta caliente', reglas: 'Una croqueta a punto de estallar va de mano en mano. Cuando la tengas, pásala al de tu izquierda. Al que le explote, último.', controles: 'Espacio o el botón para pasarla', color: '#e0533f', ayuda: 'QUÍTATELA DE ENCIMA' },
  patos: { n: 5, nombre: 'Cuenta patos', reglas: 'Por el estanque pasan patos… y basura. Pulsa una vez por cada pato. Gana quien más se acerque al número real.', controles: 'Espacio o el botón, una vez por pato', color: '#3f8fd6', ayuda: 'SOLO LOS PATOS' },
  espagueti: { n: 6, nombre: 'Tira y afloja', reglas: 'Dos contra dos tirando de un espagueti sobre una piscina de tomate. El equipo que arrastre al otro, gana.', controles: 'Espacio o el botón, sin parar', color: '#e0533f', ayuda: 'TIRA' },
  tarta: { n: 7, nombre: 'La tarta sorpresa', reglas: 'Cinco tartas. Dentro hay 5, 3, 2 o 1 fresas… o un chorro de nata a la cara. Elige antes que los demás.', controles: 'Toca una tarta o pulsa 1 a 5', color: '#c64a5a', ayuda: 'ELIGE UNA TARTA' },
  trileros: { n: 8, nombre: 'Los trileros', reglas: 'La ficha está bajo un cubilete. Se mezclan cada vez más rápido. Elige el bueno: gana el que acierta antes.', controles: 'Toca un cubilete o pulsa 1, 2 o 3', color: '#7a1f1f', ayuda: 'SIGUE LA FICHA' },
  globo: { n: 9, nombre: 'Globo explosivo', reglas: 'Hincha tu globo todo lo que te atrevas. Cada globo revienta en un punto secreto. El más grande sin reventar, gana.', controles: 'Espacio o el botón para hinchar', color: '#e0533f', ayuda: '¿UNA MÁS?' },
  cronometro: { n: 10, nombre: 'Cuenta hasta diez', reglas: 'El marcador corre a la vista solo 3 segundos. Después, a ciegas: pulsa cuando creas que llevas exactamente 10.', controles: 'Espacio o el botón, una sola vez', color: '#e3a33b', ayuda: 'CUENTA EN TU CABEZA' },
  simon: { n: 11, nombre: 'Simón dice', reglas: 'Se encienden cinco paneles en orden. Memorízalos y repítelos. Un fallo y estás fuera; gana quien termine antes.', controles: 'Toca los paneles o pulsa 1 a 4', color: '#3f8fd6', ayuda: 'REPITE LA SECUENCIA' },
  torre: { n: 12, nombre: 'Torre de fichas', reglas: 'La ficha va y viene encima de tu torre. Suéltala bien centrada: lo que sobresale se cae. Gana la torre más alta.', controles: 'Espacio o el botón para soltar', color: '#55a866', ayuda: 'SUELTA EN EL CENTRO' }
};
const PREMIO_TEXTO = (n) => (n < 0 ? `devuelve ${-n} ficha${n < -1 ? 's' : ''}` : n > 0 ? `roba ${n} ficha${n > 1 ? 's' : ''}` : 'sin cambios');
const salida = (k) => 1 + 2.7 * Math.pow(Math.min(1, k) - 1, 3) + 1.7 * Math.pow(Math.min(1, k) - 1, 2); // se pasa un poco y vuelve
const suave = (k) => { const x = Math.min(1, Math.max(0, k)); return 1 - Math.pow(1 - x, 3); };
const PERIODO_TOSTADA = 520, DORADO = 0.57, PERIODO_TORRE = 2200, AMPLITUD_TORRE = 1.1, MS_CRONO_VISIBLE = 3000;
const nivelTostada = (ms) => (Math.sin(ms / PERIODO_TOSTADA - Math.PI / 2) + 1) / 2;
const posTorre = (ms) => Math.sin((ms / PERIODO_TORRE) * Math.PI * 2 - Math.PI / 2) * AMPLITUD_TORRE;
const COLOR_PAN = [new THREE.Color('#e7cf9a'), new THREE.Color('#b9742e'), new THREE.Color('#1c120c')];
const PULSAR = ['mantequilla', 'huevo', 'tostada', 'croqueta', 'patos', 'espagueti', 'globo', 'cronometro', 'torre'];
const W = 960, H = 540;
const DISPLAY = "'Big Shoulders Display', 'Arial Narrow', sans-serif", TEXTO = "Barlow, system-ui, sans-serif";
const TINTA = '#f2e6d6', SUAVE = '#a8998a', AMBAR = '#e3a33b', PANEL = 'rgba(14,11,10,.86)', LINEA = 'rgba(242,230,214,.16)';

export class Fiesta {
  /** @param {{ capa, lienzo3d, lienzoHud, boton, red, retrato, jugadores: ()=>object[], yo: ()=>string, modelo: (p:string)=>string, alAbrir?: Function, alCerrar?: Function }} o */
  constructor(o) {
    Object.assign(this, o);
    this.esc = new Escenario(this.lienzo3d);
    this.esc.alTic = (t, dt) => this.tic3d(t, dt);
    this.cx = this.lienzoHud.getContext('2d');
    this.d = null; this.imgs = new Map();
    this.lienzoHud.addEventListener('pointerdown', (e) => this.tocar(e));
    this.boton.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.pulsar(); });
    const bucle = () => { if (this.d) this.dibujar(performance.now()); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
  }

  get activo() { return !!this.d; }
  get juego() { return this.d && MINIJUEGOS[this.d.juego]; }
  jug(id) { return this.d?.jugadores.find((j) => j.id === id); }
  indice(id) { return this.d?.jugadores.findIndex((j) => j.id === id) ?? -1; }
  color(id) { return COLORES_JUGADOR[this.indice(id)] || TINTA; }
  nombre(id) { return id === this.yo() ? 'Tú' : (this.jug(id)?.nombre || '¿?'); }
  img(personaje) {
    const src = this.retrato(personaje || 'platano');
    let i = this.imgs.get(src);
    if (!i) { i = new Image(); i.src = src; this.imgs.set(src, i); }
    return i;
  }

  // ======================================================= eventos del servidor
  evento(ev) {
    const t = performance.now();
    if (ev.fase === 'presentacion') {
      clearTimeout(this.tCerrar);
      const jugadores = this.jugadores().map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje, acabado: j.acabado }));
      const claves = Object.keys(MINIJUEGOS);
      const tira = Array.from({ length: 16 }, (_, i) => claves[(i * 5 + Math.floor(Math.random() * 4)) % claves.length]);
      tira.push(ev.juego, ...claves.slice(0, 3));
      this.d = { ...ev, jugadores, fase: 'presentacion', t0: t, tira, mis: 0, pulsos: {}, parado: {}, falso: {}, meta: {}, eleccion: {}, simon: {}, quien: null, vuelo: null, pos: 0, torre: {} };
      this.capa.hidden = false; this.boton.hidden = true;
      this.ajustarHud();
      this.alAbrir?.();
      this.esc.montar(ev.juego, jugadores, this.modelo, ev.equipos).then(() => { if (this.d) this.d.listo = true; });
      return;
    }
    const d = this.d;
    if (!d) return;
    const E = this.esc, ts = E.reloj.elapsedTime;
    const m = (id) => E.munecos?.get(id);
    switch (ev.fase) {
      case 'juego':
        Object.assign(d, { fase: 'juego', tj: t, ms: ev.ms, cosas: ev.cosas, quien: ev.quien ?? null, equipos: ev.equipos || d.equipos, mis: 0,
          cambios: ev.cambios, inicio: ev.inicio, msEnsenar: ev.msEnsenar, secuencia: ev.secuencia, msColor: ev.msColor, visible: ev.visible });
        d.jugadores.forEach((j) => { d.torre[j.id] = { desde: t, fin: false }; });
        if (d.juego === 'patos') E.ponerCosasLago?.(ev.cosas);
        this.boton.hidden = !PULSAR.includes(d.juego);
        this.boton.textContent = { croqueta: 'PASAR', globo: 'HINCHAR', torre: 'SOLTAR', espagueti: 'TIRAR', mantequilla: 'PULSAR' }[d.juego] || 'PULSAR';
        break;
      case 'ya': d.ya = t; E.sacudir(0.15); break;
      case 'marcador': d.pulsos = ev.pulsos || {}; if (ev.pos != null) d.pos = ev.pos; break;
      case 'meta': d.meta[ev.jugador] = t; m(ev.jugador)?.poner('celebrar', ts); break;
      case 'falso': d.falso[ev.jugador] = t; m(ev.jugador)?.poner('caer', ts); break;
      case 'parado':
        d.parado[ev.jugador] = { valor: ev.valor, t };
        m(ev.jugador)?.poner(d.juego === 'cronometro' ? 'pulsar' : 'contento', ts);
        if (d.juego === 'cronometro') E.pulsado(this.indice(ev.jugador)); else m(ev.jugador)?.saltar(ts);
        break;
      case 'pase': d.vuelo = { de: ev.de, a: ev.quien, t }; d.quien = ev.quien; break;
      case 'elegida':
        d.eleccion[ev.jugador] = ev.valor;
        if (d.juego === 'tarta') E.marcarTarta?.(ev.valor, this.color(ev.jugador));
        if (d.juego === 'trileros') E.marcarCubilete?.(ev.valor, this.color(ev.jugador));
        m(ev.jugador)?.saltar(ts);
        break;
      case 'reventado': d.falso[ev.jugador] = t; E.reventarGlobo(this.indice(ev.jugador)); m(ev.jugador)?.poner('caer', ts); break;
      case 'simon': d.simon[ev.jugador] = { ok: ev.ok, n: ev.n, t }; if (!ev.ok) m(ev.jugador)?.poner('llorar', ts); else if (ev.n >= 5) m(ev.jugador)?.poner('celebrar', ts); break;
      case 'apilada': d.torre[ev.jugador] = { desde: t, fin: false }; E.apilar(this.indice(ev.jugador), ev.centro, ev.ancho); break;
      case 'caida': d.torre[ev.jugador] = { desde: t, fin: true }; E.caerTorre(this.indice(ev.jugador), ev.x); m(ev.jugador)?.poner('llorar', ts); break;
      case 'fin':
        Object.assign(d, { fase: 'fin', tf: t, orden: ev.orden, puestos: ev.puestos, detalle: ev.detalle || {}, premio: ev.premio || {}, texto: ev.texto, explota: ev.explota, real: ev.real, contenido: ev.contenido, eleccionFin: ev.eleccion, posFin: ev.pos, bueno: ev.bueno });
        this.boton.hidden = true;
        this.revelar();
        clearTimeout(this.tPodio); this.tPodio = setTimeout(() => { if (this.d === d) { d.podio = true; this.esc.montarPodio(d.orden, d.puestos); } }, 2600);
        clearTimeout(this.tCerrar); this.tCerrar = setTimeout(() => this.cerrar(), 7400);
        break;
      default: break;
    }
  }

  cerrar() {
    if (!this.d) return;
    clearTimeout(this.tCerrar); clearTimeout(this.tPodio);
    this.d = null; this.capa.hidden = true; this.boton.hidden = true; this.esc.parar();
    this.alCerrar?.();
  }

  // ======================================================= lo que hace el jugador
  pulsar() {
    const d = this.d, yo = this.yo();
    if (!d || d.fase !== 'juego' || !PULSAR.includes(d.juego)) return;
    const t = performance.now();
    if (t - (this.ultPulso || 0) < 62) return; // el servidor no cuenta más rápido
    if (['huevo', 'tostada', 'cronometro'].includes(d.juego) && (d.parado[yo] || d.falso[yo] || d.yaPulse)) return;
    if (d.juego === 'croqueta' && d.quien !== yo) return;
    if (d.juego === 'mantequilla' && d.meta[yo]) return;
    if (d.juego === 'globo' && d.falso[yo]) return;
    if (d.juego === 'torre' && (d.torre[yo]?.fin || t - d.torre[yo].desde < 250)) return;
    this.ultPulso = t;
    if (['huevo', 'tostada', 'cronometro'].includes(d.juego)) d.yaPulse = true;
    if (['mantequilla', 'patos', 'espagueti', 'globo'].includes(d.juego)) d.mis++;
    d.pulsoVis = t;
    if (d.juego === 'torre') this.red.fiesta('pulsar', Math.round(t - d.torre[yo].desde)); else this.red.fiesta('pulsar');
    this.boton.classList.remove('golpe'); void this.boton.offsetWidth; this.boton.classList.add('golpe');
  }
  elegir(k) {
    const d = this.d, yo = this.yo();
    if (!d || d.fase !== 'juego') return;
    if (d.juego === 'tarta' && (d.eleccion[yo] != null || Object.values(d.eleccion).includes(k))) return;
    if (d.juego === 'trileros' && (d.eleccion[yo] != null || performance.now() - d.tj < this.msMezcla())) return;
    if (d.juego === 'simon') {
      if (performance.now() - d.tj < this.msSimon() || d.simon[yo]?.ok === false || d.simon[yo]?.n >= 5) return;
      this.panelPulsado = { k, t: performance.now() };
    }
    if (!['tarta', 'trileros', 'simon'].includes(d.juego)) return;
    this.red.fiesta('elegir', k);
  }
  msMezcla() { const d = this.d; return (d.msEnsenar || 0) + (d.cambios || []).reduce((s, c) => s + c[2], 0); }
  msSimon() { const d = this.d; return (d.secuencia?.length || 5) * (d.msColor || 650) + 700; }
  /** Teclado: devuelve true si la tecla era para el minijuego. */
  tecla(k, e) {
    const d = this.d;
    if (!d) return false;
    if (k === ' ' || k === 'enter') { e?.preventDefault(); if (!e?.repeat) this.pulsar(); return true; }
    const n = Number(k);
    if (d.juego === 'tarta' && n >= 1 && n <= 5) this.elegir(n - 1);
    if (d.juego === 'trileros' && n >= 1 && n <= 3) this.elegir(n - 1);
    if (d.juego === 'simon' && n >= 1 && n <= 4) this.elegir(n - 1);
    return true; // durante el minijuego el resto del teclado no toca la partida
  }
  tocar(e) {
    const d = this.d;
    if (!d || d.fase !== 'juego') return;
    const r = this.lienzo3d.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (d.juego === 'tarta') { const k = this.esc.tartaBajo(ndc); if (k >= 0) this.elegir(k); return; }
    if (d.juego === 'trileros') { const k = this.esc.cubileteBajo(ndc); if (k >= 0) this.elegir(k); return; }
    if (d.juego === 'simon') { const k = this.esc.panelBajo(ndc); if (k >= 0) this.elegir(k); return; }
    this.pulsar();
  }

  // ======================================================= el 3D, cada fotograma
  tic3d(t) {
    const d = this.d, E = this.esc;
    if (!d || !E.munecos || d.podio) return;
    const ahora = performance.now(), k = d.tj ? (ahora - d.tj) / 1000 : 0, yo = this.yo();
    const jugando = d.fase === 'juego';
    switch (d.juego) {
      case 'mantequilla':
        d.jugadores.forEach((j, i) => E.pos_mantequilla(i, d.meta[j.id] ? 1 : Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0) / 40));
        break;
      case 'huevo': {
        const h = E.cosas.huevo; if (!h) break;
        if (!d.ya && d.fase !== 'fin') { const a = jugando ? Math.min(0.1, k * 0.025) : 0.01; h.rotation.z = Math.sin(t * 28) * a; h.position.y = 1.9 + Math.abs(Math.sin(t * 14)) * a * 0.6; }
        else if (h.visible) { h.visible = false; E.cosas.arriba.visible = E.cosas.abajo.visible = E.cosas.yema.visible = E.cosas.clara.visible = true; d.tCasca = t; E.chispas.explosion(h.position, 30, 3); }
        if (d.tCasca != null) { const q = Math.min(1, (t - d.tCasca) * 2); E.cosas.arriba.position.set(q * 1.2, 1.9 + Math.sin(q * Math.PI) * 1.5 + q * 0.4, -q * 0.6); E.cosas.arriba.rotation.z = -q * 1.8; E.cosas.abajo.position.y = 1.9 - q * 0.9; E.cosas.yema.scale.setScalar(0.3 + q * 0.7); }
        break;
      }
      case 'tostada':
        d.jugadores.forEach((j, i) => {
          const pan = E.cosas['pan' + i]; if (!pan) return;
          const par = d.parado[j.id];
          const n = par ? par.valor : jugando ? nivelTostada(ahora - d.tj) : 0;
          const c = n < DORADO ? COLOR_PAN[0].clone().lerp(COLOR_PAN[1], n / DORADO) : COLOR_PAN[1].clone().lerp(COLOR_PAN[2], (n - DORADO) / (1 - DORADO));
          pan.material.color.copy(c);
          const x = -4.5 + i * 3;
          if (par) {
            const q = (ahora - par.t) / 1000;
            if (q < 0.35) pan.position.set(x, 1.9 + (q / 0.35) * 1.6, 0.3);
            else { const u = Math.min(1, (q - 0.35) / 0.45); pan.position.set(x, 3.5 - u * 2.3, 0.3 + u * 1.15); pan.rotation.x = -u * Math.PI / 2; }
          } else pan.position.set(x, 1.75 + (jugando ? Math.sin(t * 20 + i) * 0.01 : 0), 0.3);
        });
        break;
      case 'croqueta': {
        const c = E.cosas.croqueta; if (!c || d.fase === 'fin') break;
        const quien = d.quien || d.jugadores[0].id;
        let p = E.manos(quien);
        if (d.vuelo && ahora - d.vuelo.t < 300) { const u = (ahora - d.vuelo.t) / 300; p = E.manos(d.vuelo.de).lerp(E.manos(d.vuelo.a), u); p.y += Math.sin(u * Math.PI) * 1.2; }
        c.position.lerp(p, 0.5); c.position.y += Math.sin(t * 9) * 0.03;
        c.rotation.y = t * 4;
        const calor = jugando ? Math.min(1, k / 10) : 0;
        c.material.emissiveIntensity = calor * (0.6 + Math.abs(Math.sin(t * (6 + calor * 14))) * 1.2);
        E.cosas.brasa.position.copy(c.position); E.cosas.brasa.intensity = 4 + calor * 30;
        for (const j of d.jugadores) { const mu = E.munecos.get(j.id); if (mu && mu.estado !== 'caer') mu.poner(j.id === quien ? 'contento' : 'mirar', t); }
        break;
      }
      case 'patos':
        (E.nadadores || []).forEach(({ c, obj }) => {
          const tt = jugando ? (ahora - d.tj - c.t) / 1000 : -1;
          const x = -c.dir * 9 + c.dir * c.v * tt;
          obj.visible = tt >= 0 && Math.abs(x) < 9;
          obj.position.set(x, 0.15 + Math.abs(Math.sin(t * 6 + c.t)) * 0.06, -4.2 + c.carril * 3.2);
          obj.rotation.z = Math.sin(t * 5 + c.t) * 0.06;
        });
        break;
      case 'espagueti': if (d.fase !== 'fin') E.pos_espagueti(d.pos || 0); break;
      case 'trileros': {
        const ms = jugando ? ahora - d.tj : 0;
        if (d.fase === 'fin') E.posTrileros(d.cambios, d.inicio, 1e9, 0, d.bueno);
        else E.posTrileros(d.cambios, d.inicio ?? 0, ms, d.msEnsenar || 1400);
        break;
      }
      case 'globo':
        d.jugadores.forEach((j, i) => E.tamGlobo(i, Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0), t));
        break;
      case 'cronometro': {
        const ms = jugando ? ahora - d.tj : 0;
        if (d.fase === 'fin') break;
        E.pintarCrono(ms < (d.visible || MS_CRONO_VISIBLE) ? (ms / 1000).toFixed(2) : Math.floor(t * 8) % 2 ? '?.??' : '??.??');
        break;
      }
      case 'simon': {
        const ms = jugando ? ahora - d.tj : 0, mc = d.msColor || 650;
        for (let p = 0; p < 4; p++) E.encenderPanel(p, 0);
        if (jugando && d.secuencia && ms < d.secuencia.length * mc) { const i = Math.floor(ms / mc), u = (ms % mc) / mc; E.encenderPanel(d.secuencia[i], u < 0.75 ? Math.sin((u / 0.75) * Math.PI) : 0); }
        if (this.panelPulsado && ahora - this.panelPulsado.t < 220) E.encenderPanel(this.panelPulsado.k, 1 - (ahora - this.panelPulsado.t) / 220);
        break;
      }
      case 'torre':
        d.jugadores.forEach((j, i) => { const tr = d.torre[j.id]; if (tr) E.posTorre(i, jugando && !tr.fin ? posTorre(ahora - tr.desde) : 0); });
        break;
      default: break;
    }
  }

  // lo que se ve justo al acabar, antes del podio
  revelar() {
    const d = this.d, E = this.esc, t = E.reloj.elapsedTime;
    const m = (id) => E.munecos?.get(id);
    if (!E.munecos) return;
    d.orden.forEach((id, i) => { const mu = m(id); if (mu && mu.estado !== 'caer') mu.poner(d.puestos[i] === 1 ? 'celebrar' : i === d.orden.length - 1 ? 'llorar' : 'mirar', t); });
    if (d.juego === 'croqueta' && d.explota) {
      const c = E.cosas.croqueta, bum = E.cosas.bum;
      if (c && bum) {
        bum.position.copy(c.position); bum.visible = true; c.visible = false; E.sacudir(0.5); E.chispas.explosion(c.position, 90, 6);
        const t0 = performance.now();
        const crece = () => { const u = (performance.now() - t0) / 500; if (u > 1 || !this.d) { bum.visible = false; return; } bum.scale.setScalar(0.3 + u * 1.6); bum.material.opacity = 1 - u; requestAnimationFrame(crece); };
        crece();
      }
      m(d.explota)?.tiznar(); m(d.explota)?.poner('caer', t);
    }
    if (d.juego === 'tarta' && E.tartas) {
      E.tartas.forEach((ta, k) => {
        const c = d.contenido?.[k];
        ta.tapa.position.set(0.75, 0.1, 0.4); ta.tapa.rotation.z = -1.2;
        const cartel = E.cartel(c === 'nata' ? 'NATA' : String(c), c === 'nata' ? '#141216' : '#f2e6d6', c === 'nata' ? '#f2e6d6' : '#8a0e1e');
        cartel.position.set(0, 1.15, 0.2); cartel.scale.setScalar(1.2); ta.g.add(cartel);
      });
      Object.entries(d.eleccionFin || {}).forEach(([id, k]) => { if (d.contenido?.[k] === 'nata') m(id)?.poner('caer', t); });
    }
    if (d.juego === 'espagueti' && d.equipos) {
      const pierden = (d.posFin ?? 0) <= 0 ? d.equipos[1] : d.equipos[0];
      pierden.forEach((id, k) => { const mu = m(id); if (mu) { mu.raiz.position.set((k - 0.5) * 1.2, 0.05, 0.3); mu.poner('caer', t); } });
    }
  }

  // ======================================================= los rótulos (lienzo 2D encima del 3D)
  ajustarHud() {
    const c = this.lienzoHud, r = devicePixelRatio || 1;
    c.width = Math.round(innerWidth * r); c.height = Math.round(innerHeight * r);
    this.esc.ajustar();
  }
  texto(t, x, y, tam = 20, color = TINTA, al = 'center', peso = 600) { const c = this.cx; c.font = `${peso} ${tam}px ${TEXTO}`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  titular(t, x, y, tam, color = TINTA, al = 'center') {
    const c = this.cx; c.font = `800 ${tam}px ${DISPLAY}`; c.textAlign = al; c.textBaseline = 'middle';
    c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = tam * 0.35; c.shadowOffsetY = tam * 0.06; c.fillStyle = color; c.fillText(t.toUpperCase(), x, y); c.restore();
  }
  caja(x, y, w, h, r, relleno = PANEL, borde = LINEA, g = 1.2) { const c = this.cx; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = relleno; c.fill(); if (borde) { c.lineWidth = g; c.strokeStyle = borde; c.stroke(); } }
  parrafo(t, x, y, ancho, tam = 18, color = TINTA, al = 'left') {
    const c = this.cx; c.font = `500 ${tam}px ${TEXTO}`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle';
    let linea = '', yy = y; for (const w of t.split(' ')) { if (c.measureText(linea + w).width > ancho && linea) { c.fillText(linea.trim(), x, yy); yy += tam * 1.4; linea = ''; } linea += w + ' '; } c.fillText(linea.trim(), x, yy); return yy;
  }
  fondo(acento, k) {
    const c = this.cx;
    const g = c.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H / 2, 700);
    g.addColorStop(0, '#2a1f19'); g.addColorStop(0.6, '#120d0b'); g.addColorStop(1, '#070505');
    c.fillStyle = g; c.fillRect(-2000, -2000, 5000, 5000);
    // haz de luz que barre el fondo
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.07;
    for (let i = 0; i < 3; i++) { const a = Math.sin(k * 0.6 + i * 2) * 0.5; c.save(); c.translate(W / 2, -60); c.rotate(a); c.fillStyle = acento; c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.lineTo(180, 900); c.lineTo(-180, 900); c.fill(); c.restore(); }
    c.restore();
  }
  avatar(id, x, y, tam) {
    const j = this.jug(id), c = this.cx, i = this.img(j?.personaje);
    c.save(); c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.fillStyle = '#221b17'; c.fill(); c.clip();
    if (i.complete && i.naturalWidth) c.drawImage(i, x - tam / 2, y - tam / 2 - tam * 0.06, tam, tam * (i.naturalHeight / i.naturalWidth));
    c.restore(); c.lineWidth = Math.max(2, tam / 18); c.strokeStyle = this.color(id); c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.stroke();
  }
  carta(clave, x, y, s, brillo) {
    const m = MINIJUEGOS[clave], c = this.cx;
    c.save(); c.translate(x, y); c.scale(s, s);
    this.caja(-70, -95, 140, 190, 10, brillo ? '#2a2019' : '#191311', brillo ? AMBAR : 'rgba(242,230,214,.22)', brillo ? 2.5 : 1.2);
    c.fillStyle = m.color; c.fillRect(-58, -83, 116, 4);
    c.font = `800 64px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = brillo ? AMBAR : 'rgba(242,230,214,.85)';
    c.fillText(String(m.n).padStart(2, '0'), 0, -28);
    c.font = `700 19px ${DISPLAY}`; c.fillStyle = TINTA;
    this.parrafoDisplay(m.nombre.toUpperCase(), 0, 42, 116, 19);
    c.restore();
  }
  parrafoDisplay(t, x, y, ancho, tam) {
    const c = this.cx; c.font = `700 ${tam}px ${DISPLAY}`; c.textAlign = 'center';
    const palabras = t.split(' '), lineas = []; let l = '';
    for (const w of palabras) { if (c.measureText(l + w).width > ancho && l) { lineas.push(l.trim()); l = ''; } l += w + ' '; }
    lineas.push(l.trim());
    lineas.forEach((ln, i) => c.fillText(ln, x, y + (i - (lineas.length - 1) / 2) * tam * 1.05));
  }

  dibujar(ahora) {
    const d = this.d, c = this.cx, cv = this.lienzoHud;
    if (cv.width !== Math.round(innerWidth * (devicePixelRatio || 1))) this.ajustarHud();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    // espacio virtual de 960×540 centrado y escalado a la pantalla
    const s = Math.min(cv.width / W, cv.height / H);
    c.setTransform(s, 0, 0, s, (cv.width - W * s) / 2, (cv.height - H * s) / 2);
    this.esc_ = s;
    if (d.fase === 'presentacion') return this.presentacion(ahora);
    if (d.fase === 'juego') return this.hudJuego(ahora);
    if (d.fase === 'fin') return this.hudFin(ahora);
  }
  aVirtual(p) {
    const cv = this.lienzoHud, s = this.esc_;
    return { x: (p.x * cv.width - (cv.width - W * s) / 2) / s, y: (p.y * cv.height - (cv.height - H * s) / 2) / s };
  }

  presentacion(ahora) {
    const d = this.d, m = this.juego, k = (ahora - d.t0) / 1000, total = d.ms / 1000;
    const tBaraja = 2.3, tTitulo = 3.9, tCuenta = total - 2;
    const c = this.cx;
    if (k < tBaraja + 0.6) {
      this.fondo(AMBAR, k);
      const ancho = 170, u = Math.min(1, k / tBaraja), e = 1 - Math.pow(1 - u, 4), off = e * (d.tira.length - 4) * ancho;
      d.tira.forEach((cl, i) => { const x = 480 + i * ancho - off; if (x > -300 && x < 1260) this.carta(cl, x, 280, 0.85 + Math.max(0, 1 - Math.abs(x - 480) / 300) * 0.2, u >= 1 && Math.abs(x - 480) < 4); });
      c.fillStyle = AMBAR; c.fillRect(478, 150, 4, 16); c.fillRect(478, 394, 4, 16);
      this.texto(`FIN DE LA RONDA ${d.ronda}`, 480, 70, 14, SUAVE, 'center', 700);
      this.titular('Minijuego', 480, 110, 44);
      return;
    }
    if (k < tTitulo) {
      const q = k - tBaraja - 0.6;
      this.fondo(m.color, k);
      c.save(); c.globalAlpha = suave(q / 0.3);
      this.texto(`MINIJUEGO ${String(m.n).padStart(2, '0')}`, 480, 200, 16, AMBAR, 'center', 700);
      c.translate(480, 270); const z = 1.25 - 0.25 * salida(q / 0.4); c.scale(z, z);
      this.titular(m.nombre, 0, 0, 78);
      c.restore();
      c.fillStyle = AMBAR; c.fillRect(480 - 160 * suave(q / 0.5), 322, 320 * suave(q / 0.5), 2);
      return;
    }
    // reglas encima del escenario 3D (que ya se ve detrás)
    const entra = suave((k - tTitulo) / 0.45);
    if (!d.listo) this.fondo(m.color, k);
    c.save(); c.globalAlpha = entra; c.translate(0, (1 - entra) * 40);
    this.caja(110, 300, 740, 200, 14);
    c.fillStyle = m.color; c.fillRect(110, 300, 6, 200);
    this.texto(`MINIJUEGO ${String(m.n).padStart(2, '0')}`, 140, 330, 13, AMBAR, 'left', 700);
    this.titular(m.nombre, 140, 362, 36, TINTA, 'left');
    this.parrafo(m.reglas, 140, 402, 680, 17, TINTA);
    this.texto(m.controles, 140, 470, 15, SUAVE, 'left', 600);
    const premio = d.juego === 'espagueti' ? 'Ganadores −1 ficha · perdedores +1' : '1º −2 fichas · 2º −1 · 3º igual · 4º +1';
    this.texto(premio, 830, 470, 15, AMBAR, 'right', 700);
    c.restore();
    if (d.juego === 'espagueti' && d.equipos) {
      d.equipos.forEach((eq, e) => { const x = e ? 700 : 260; this.caja(x - 150, 24, 300, 56, 28); eq.forEach((id, i) => { this.avatar(id, x - 110 + i * 120, 52, 40); this.texto(this.nombre(id), x - 84 + i * 120, 52, 15, TINTA, 'left', 600); }); });
      this.titular('vs', 480, 52, 30, AMBAR);
    }
    const resta = total - k;
    if (k >= tCuenta && resta > 0) {
      const n = Math.max(1, Math.ceil(resta / 0.67)), u = 1 - ((resta % 0.67) / 0.67);
      c.save(); c.globalAlpha = 1 - u * 0.6; c.translate(480, 170); const z = 1.3 - suave(u * 2) * 0.3; c.scale(z, z); this.titular(String(Math.min(3, n)), 0, 0, 120, TINTA); c.restore();
    }
  }

  etiquetas(info) {
    for (const j of this.d.jugadores) {
      const p = this.esc.enPantalla(j.id); if (!p) continue;
      const v = this.aVirtual(p), extra = info?.(j.id);
      const txt = this.nombre(j.id) + (extra ? '  ·  ' + extra : '');
      this.cx.font = `600 14px ${TEXTO}`;
      const w = this.cx.measureText(txt).width + 26;
      this.caja(v.x - w / 2, v.y - 34, w, 24, 12);
      this.cx.fillStyle = this.color(j.id); this.cx.beginPath(); this.cx.arc(v.x - w / 2 + 11, v.y - 22, 4, 0, Math.PI * 2); this.cx.fill();
      this.texto(txt, v.x + 5, v.y - 22, 14, TINTA, 'center', 600);
    }
  }

  hudJuego(ahora) {
    const d = this.d, m = this.juego, yo = this.yo(), k = (ahora - d.tj) / 1000, total = d.ms / 1000;
    const queda = Math.max(0, 1 - k / total);
    // barra de tiempo fina arriba y el nombre del minijuego
    this.caja(330, 18, 300, 6, 3, 'rgba(242,230,214,.12)', null);
    this.caja(330, 18, 300 * queda, 6, 3, queda < 0.25 ? '#e0533f' : AMBAR, null);
    this.texto(m.nombre.toUpperCase(), 480, 40, 13, SUAVE, 'center', 700);
    const pulso = d.pulsoVis && ahora - d.pulsoVis < 110 ? 1.04 : 1;
    const ayuda = (t, color = TINTA, tam = 30) => { const c = this.cx; c.save(); c.translate(480, 500); c.scale(pulso, pulso); this.titular(t, 0, 0, tam, color); c.restore(); };
    switch (d.juego) {
      case 'mantequilla':
        this.etiquetas((id) => (d.meta[id] ? 'META' : `${Math.round((Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0) / 40) * 100)}%`));
        ayuda(d.meta[yo] ? 'En la meta' : m.ayuda, d.meta[yo] ? AMBAR : TINTA);
        break;
      case 'huevo':
        this.etiquetas((id) => (d.falso[id] ? 'SE ADELANTÓ' : d.parado[id] ? `${d.parado[id].valor} ms` : ''));
        if (d.ya) { const c = this.cx; c.save(); c.translate(480, 160); const z = salida((ahora - d.ya) / 250); c.scale(z, z); this.titular('Ya', 0, 0, 110, AMBAR); c.restore(); }
        ayuda(d.falso[yo] ? 'Te has adelantado' : d.parado[yo] ? `${d.parado[yo].valor} ms` : d.ya ? 'Pulsa' : 'Espera…', d.falso[yo] ? '#e0533f' : TINTA);
        break;
      case 'tostada': {
        this.etiquetas((id) => (d.parado[id] ? `${Math.max(0, Math.round(100 - Math.abs(d.parado[id].valor - DORADO) * 200))} pts` : ''));
        const n = d.parado[yo] ? d.parado[yo].valor : nivelTostada(ahora - d.tj);
        const g = this.cx.createLinearGradient(330, 0, 630, 0); g.addColorStop(0, '#e7cf9a'); g.addColorStop(DORADO, '#b9742e'); g.addColorStop(1, '#1c120c');
        this.caja(330, 440, 300, 14, 7, g, LINEA);
        this.caja(330 + 300 * (DORADO - 0.06), 434, 300 * 0.12, 26, 4, 'rgba(227,163,59,.18)', AMBAR, 1.5);
        this.caja(330 + 300 * n - 2, 428, 4, 38, 2, TINTA, null);
        ayuda(d.parado[yo] ? 'Fuera' : m.ayuda, d.parado[yo] ? AMBAR : TINTA, 26);
        break;
      }
      case 'croqueta':
        this.etiquetas((id) => (id === d.quien ? 'LA TIENE' : ''));
        ayuda(d.quien === yo ? 'Pásala' : `La tiene ${this.nombre(d.quien)}`, d.quien === yo ? '#e0533f' : TINTA, d.quien === yo ? 40 : 24);
        break;
      case 'patos':
        this.etiquetas(() => '');
        this.caja(410, 418, 140, 44, 8); this.titular(String(d.mis), 480, 441, 34, AMBAR);
        ayuda(m.ayuda, TINTA, 22);
        break;
      case 'espagueti': {
        this.etiquetas(() => '');
        const mio = d.equipos?.[0]?.includes(yo) ? 0 : 1;
        this.caja(280, 444, 400, 6, 3, 'rgba(242,230,214,.15)', null);
        const x = 480 + (d.pos || 0) * 196;
        this.caja(x - 3, 436, 6, 22, 3, '#e0533f', null);
        ayuda(`Tira hacia la ${mio === 0 ? 'izquierda' : 'derecha'}`, TINTA, 24);
        break;
      }
      case 'tarta':
        this.etiquetas((id) => (d.eleccion[id] != null ? `TARTA ${d.eleccion[id] + 1}` : ''));
        ayuda(d.eleccion[yo] != null ? `Has elegido la ${d.eleccion[yo] + 1}` : 'Elige una tarta · 1 a 5', TINTA, 24);
        break;
      case 'trileros': {
        const mezclando = ahora - d.tj < this.msMezcla();
        this.etiquetas((id) => (d.eleccion[id] != null ? `CUBILETE ${d.eleccion[id] + 1}` : ''));
        ayuda(mezclando ? 'Sigue la ficha' : d.eleccion[yo] != null ? `Cubilete ${d.eleccion[yo] + 1}` : '¿Dónde está? · 1, 2 o 3', mezclando ? SUAVE : TINTA, 26);
        break;
      }
      case 'globo':
        this.etiquetas((id) => (d.falso[id] ? 'REVENTADO' : String(Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0))));
        ayuda(d.falso[yo] ? 'Reventado' : m.ayuda, d.falso[yo] ? '#e0533f' : TINTA, 26);
        break;
      case 'cronometro':
        this.etiquetas((id) => (d.parado[id] ? 'PARADO' : ''));
        ayuda(d.parado[yo] ? 'Parado · a ver cuánto' : (ahora - d.tj) < (d.visible || MS_CRONO_VISIBLE) ? 'Cuenta…' : m.ayuda, TINTA, 26);
        break;
      case 'simon': {
        const viendo = ahora - d.tj < this.msSimon();
        this.etiquetas((id) => { const s = d.simon[id]; return !s ? '' : s.ok === false ? 'FALLO' : `${s.n}/5`; });
        const s = d.simon[yo];
        ayuda(viendo ? 'Memoriza' : s?.ok === false ? 'Fallaste' : s?.n >= 5 ? 'Perfecto' : `Repite · ${s?.n || 0}/5`, s?.ok === false ? '#e0533f' : viendo ? SUAVE : TINTA, 26);
        break;
      }
      case 'torre': {
        this.etiquetas(() => '');
        const tr = d.torre[yo];
        ayuda(tr?.fin ? 'Se te cayó' : m.ayuda, tr?.fin ? '#e0533f' : TINTA, 26);
        break;
      }
      default: break;
    }
  }

  hudFin(ahora) {
    const d = this.d, k = (ahora - d.tf) / 1000, yo = this.yo(), c = this.cx;
    if (k < 2.6) {
      c.save(); c.globalAlpha = suave(k / 0.25); c.translate(480, 110); const z = 1.15 - 0.15 * suave(k / 0.4); c.scale(z, z);
      this.titular(d.juego === 'patos' ? `Había ${d.real} patos` : d.juego === 'trileros' ? `Estaba en el ${d.bueno + 1}` : 'Tiempo', 0, 0, 60, TINTA); c.restore();
      this.etiquetas((id) => d.detalle[id] || '');
      return;
    }
    const puesto = d.puestos[d.orden.indexOf(yo)];
    c.save(); c.globalAlpha = suave((k - 2.6) / 0.3);
    this.titular(puesto === 1 ? 'Has ganado' : (d.texto || '').replace(/[¡!]/g, ''), 480, 56, 40, puesto === 1 ? AMBAR : TINTA);
    c.restore();
    // tabla de resultados
    const filas = d.orden.length, alto = 42, y0 = 520 - filas * alto - 18;
    this.caja(190, y0, 580, filas * alto + 10, 12);
    d.orden.forEach((id, i) => {
      const y = y0 + 26 + i * alto;
      if (i) { c.fillStyle = LINEA; c.fillRect(206, y - alto / 2, 548, 1); }
      this.titular(`${d.puestos[i]}`, 222, y, 24, d.puestos[i] === 1 ? AMBAR : SUAVE);
      this.avatar(id, 266, y, 30);
      this.texto(this.nombre(id), 292, y, 17, TINTA, 'left', 700);
      this.texto(d.detalle[id] || '', 470, y, 15, SUAVE, 'left', 500);
      const n = d.premio[id] || 0;
      this.texto(PREMIO_TEXTO(n), 754, y, 15, n < 0 ? '#7cc48a' : n > 0 ? '#e0533f' : SUAVE, 'right', 700);
    });
  }
}
// para pruebas
export { COLORES_FICHA };
