// fiesta.js — El minijuego de fin de ronda (cada 4 turnos), como en las fiestas de consola:
// se barajan las cartas, sale el minijuego con sus reglas, cuenta atrás… ¡y a jugar los 4 en 3D!
// El servidor lo decide todo; aquí se dibuja (escenario.js para el 3D, un lienzo encima para los rótulos)
// y se mandan las pulsaciones.
import * as THREE from 'three';
import { Escenario, COLORES_JUGADOR } from './escenario.js';

export const MINIJUEGOS = {
  mantequilla: { icono: '🧈', nombre: 'Carrera de mantequilla', reglas: 'Cada uno patina en su trozo de mantequilla por una sartén gigante. Machaca el botón para llegar el primero a la meta.', controles: 'Machaca ESPACIO o el botón', color: '#ff9a3a', claro: '#ffe0b8', ayuda: '¡MACHACA!' },
  huevo: { icono: '🥚', nombre: 'Ojo al huevo', reglas: 'El huevo gigante tiembla… Pulsa en cuanto se casque. Si te adelantas, quedas el último.', controles: 'ESPACIO o el botón, una sola vez', color: '#ffc93c', claro: '#fff1b0', ayuda: 'Espera… ¡y pulsa al cascarse!' },
  tostada: { icono: '🍞', nombre: '¡Que salte la tostada!', reglas: 'Tu tostada se dora… y luego se quema, una y otra vez. Hazla saltar cuando esté en la franja dorada.', controles: 'ESPACIO o el botón, una sola vez', color: '#e8841a', claro: '#ffe9c2', ayuda: '¡Párala en el dorado!' },
  croqueta: { icono: '🔥', nombre: 'Croqueta caliente', reglas: 'Una croqueta ardiendo pasa de mano en mano. Cuando la tengas, pásala al de tu izquierda. ¡Al que le explote, último!', controles: 'ESPACIO o el botón para pasarla', color: '#ff5a5f', claro: '#ffd6d0', ayuda: '¡Pásala rápido!' },
  patos: { icono: '🦆', nombre: 'Cuenta patos', reglas: 'Pulsa una vez por cada pato que cruce el lago. Ojo: también pasan calcetines, pollos y donuts. Gana quien más se acerque.', controles: 'ESPACIO o el botón por cada pato', color: '#34a8d1', claro: '#d4f0ff', ayuda: '¡Solo los patos!' },
  espagueti: { icono: '🍝', nombre: 'Tira y afloja', reglas: '2 contra 2 tirando de un espagueti gigante sobre una piscina de tomate. El equipo que arrastre al otro, gana.', controles: 'Machaca ESPACIO o el botón', color: '#e0402a', claro: '#ffd9cc', ayuda: '¡TIRA!' },
  tarta: { icono: '🎂', nombre: 'La tarta sorpresa', reglas: 'Hay 5 tartas. Dentro hay 5, 3, 2 o 1 fresas… o un chorro de nata en la cara. Elige una antes que los demás.', controles: 'Toca una tarta o pulsa 1 a 5', color: '#ff7eb6', claro: '#ffe0ef', ayuda: 'Elige una tarta' }
};
const PREMIO_TEXTO = (n) => (n < 0 ? `devuelve ${-n} ficha${n < -1 ? 's' : ''}` : n > 0 ? `roba ${n} ficha${n > 1 ? 's' : ''}` : 'se queda igual');
const salida = (k) => 1 + 2.7 * Math.pow(Math.min(1, k) - 1, 3) + 1.7 * Math.pow(Math.min(1, k) - 1, 2); // se pasa un poco y vuelve
const PERIODO_TOSTADA = 520, DORADO = 0.57;
const nivelTostada = (ms) => (Math.sin(ms / PERIODO_TOSTADA - Math.PI / 2) + 1) / 2;
const COLOR_PAN = [new THREE.Color('#f2d8a0'), new THREE.Color('#c98a3a'), new THREE.Color('#2a1a10')];
const W = 960, H = 540;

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
  color(id) { const i = this.d?.jugadores.findIndex((j) => j.id === id); return COLORES_JUGADOR[i] || '#fff'; }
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
      const jugadores = this.jugadores().map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje }));
      const claves = Object.keys(MINIJUEGOS);
      const tira = Array.from({ length: 16 }, (_, i) => claves[(i * 3 + Math.floor(Math.random() * 4)) % claves.length]);
      tira.push(ev.juego, ...claves.slice(0, 3));
      this.d = { ...ev, jugadores, fase: 'presentacion', t0: t, tira, mis: 0, pulsos: {}, parado: {}, falso: {}, meta: {}, eleccion: {}, quien: null, vuelo: null, pos: 0 };
      this.capa.hidden = false; this.boton.hidden = true;
      this.ajustarHud();
      this.alAbrir?.();
      this.esc.montar(ev.juego, jugadores, this.modelo, ev.equipos).then(() => { if (this.d) this.d.listo = true; });
      return;
    }
    const d = this.d;
    if (!d) return;
    const m = (id) => this.esc.munecos?.get(id);
    switch (ev.fase) {
      case 'juego':
        Object.assign(d, { fase: 'juego', tj: t, ms: ev.ms, cosas: ev.cosas, quien: ev.quien ?? null, equipos: ev.equipos || d.equipos, mis: 0 });
        if (d.juego === 'patos') this.esc.ponerCosasLago?.(ev.cosas);
        this.boton.hidden = d.juego === 'tarta';
        this.boton.textContent = d.juego === 'croqueta' ? '¡PÁSALA!' : d.juego === 'mantequilla' || d.juego === 'espagueti' ? '¡MACHACA!' : '¡PULSA!';
        break;
      case 'ya': d.ya = t; this.esc.sacudir(0.15); break;
      case 'marcador': d.pulsos = ev.pulsos || {}; if (ev.pos != null) d.pos = ev.pos; break;
      case 'meta': d.meta[ev.jugador] = t; m(ev.jugador)?.poner('celebrar', this.esc.reloj.elapsedTime); break;
      case 'falso': d.falso[ev.jugador] = t; m(ev.jugador)?.poner('caer', this.esc.reloj.elapsedTime); break;
      case 'parado': d.parado[ev.jugador] = { valor: ev.valor, t }; m(ev.jugador)?.poner('contento', this.esc.reloj.elapsedTime); m(ev.jugador)?.saltar(this.esc.reloj.elapsedTime); break;
      case 'pase': d.vuelo = { de: ev.de, a: ev.quien, t }; d.quien = ev.quien; break;
      case 'elegida': d.eleccion[ev.jugador] = ev.valor; this.esc.marcarTarta?.(ev.valor, this.color(ev.jugador)); m(ev.jugador)?.saltar(this.esc.reloj.elapsedTime); break;
      case 'fin':
        Object.assign(d, { fase: 'fin', tf: t, orden: ev.orden, puestos: ev.puestos, detalle: ev.detalle || {}, premio: ev.premio || {}, texto: ev.texto, explota: ev.explota, real: ev.real, contenido: ev.contenido, eleccionFin: ev.eleccion, posFin: ev.pos });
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
    if (!d || d.fase !== 'juego' || d.juego === 'tarta') return;
    const t = performance.now();
    if (t - (this.ultPulso || 0) < 62) return; // el servidor no cuenta más rápido
    if ((d.juego === 'huevo' || d.juego === 'tostada') && (d.parado[yo] || d.falso[yo] || d.yaPulse)) return;
    if (d.juego === 'croqueta' && d.quien !== yo) return;
    if (d.juego === 'mantequilla' && d.meta[yo]) return;
    this.ultPulso = t;
    if (d.juego === 'huevo' || d.juego === 'tostada') d.yaPulse = true;
    if (['mantequilla', 'patos', 'espagueti'].includes(d.juego)) d.mis++;
    d.pulsoVis = t;
    this.red.fiesta('pulsar');
    this.boton.classList.remove('golpe'); void this.boton.offsetWidth; this.boton.classList.add('golpe');
  }
  elegir(k) {
    const d = this.d;
    if (!d || d.fase !== 'juego' || d.juego !== 'tarta' || d.eleccion[this.yo()] != null || Object.values(d.eleccion).includes(k)) return;
    this.red.fiesta('elegir', k);
  }
  /** Teclado: devuelve true si la tecla era para el minijuego. */
  tecla(k, e) {
    if (!this.d) return false;
    if (k === ' ' || k === 'enter') { e?.preventDefault(); if (!e?.repeat) this.pulsar(); return true; }
    if (this.d.juego === 'tarta' && /^[1-5]$/.test(k)) { this.elegir(Number(k) - 1); return true; }
    return true; // durante el minijuego el resto del teclado no toca la partida
  }
  tocar(e) {
    const d = this.d;
    if (!d || d.fase !== 'juego') return;
    if (d.juego === 'tarta') {
      const r = this.lienzo3d.getBoundingClientRect();
      const k = this.esc.tartaBajo(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1));
      if (k >= 0) this.elegir(k);
      return;
    }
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
        d.jugadores.forEach((j, i) => {
          const p = Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0);
          E.pos_mantequilla(i, d.meta[j.id] ? 1 : p / 40);
        });
        break;
      case 'huevo': {
        const h = E.cosas.huevo; if (!h) break;
        if (!d.ya && d.fase !== 'fin') { const a = jugando ? Math.min(0.12, k * 0.03) : 0.01; h.rotation.z = Math.sin(t * 28) * a; h.position.y = 1.4 + Math.abs(Math.sin(t * 14)) * a * 0.6; }
        else if (h.visible) { h.visible = false; E.cosas.arriba.visible = E.cosas.abajo.visible = E.cosas.yema.visible = E.cosas.clara.visible = true; d.tCasca = t; }
        if (d.tCasca != null) { const q = Math.min(1, (t - d.tCasca) * 2); E.cosas.arriba.position.set(q * 1.2, 1.4 + Math.sin(q * Math.PI) * 1.5 + q * 0.4, -q * 0.6); E.cosas.arriba.rotation.z = -q * 1.8; E.cosas.abajo.position.y = 1.4 - q * 0.9; E.cosas.yema.scale.setScalar(0.3 + q * 0.7); }
        break;
      }
      case 'tostada':
        d.jugadores.forEach((j, i) => {
          const pan = E.cosas['pan' + i]; if (!pan) return;
          const par = d.parado[j.id];
          const n = par ? par.valor : jugando ? nivelTostada(ahora - d.tj) : d.fase === 'fin' ? 0 : 0;
          const c = n < DORADO ? COLOR_PAN[0].clone().lerp(COLOR_PAN[1], n / DORADO) : COLOR_PAN[1].clone().lerp(COLOR_PAN[2], (n - DORADO) / (1 - DORADO));
          pan.material.color.copy(c);
          const x = -4.5 + i * 3;
          if (par) {
            const q = (ahora - par.t) / 1000;
            if (q < 0.35) pan.position.set(x, 1.1 + (q / 0.35) * 1.6, 0.3);
            else { const u = Math.min(1, (q - 0.35) / 0.45); pan.position.set(x, 2.7 - u * 2.5, 0.3 + u * 1.1); pan.rotation.x = -u * Math.PI / 2; }
          } else pan.position.set(x, 0.85 + (jugando ? Math.sin(t * 20 + i) * 0.01 : 0), 0.3);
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
        c.material.emissiveIntensity = calor * (0.6 + Math.abs(Math.sin(t * (6 + calor * 14))) * 0.8);
        c.scale.setScalar(1 + calor * 0.2 + Math.sin(t * 20) * calor * 0.05);
        for (const j of d.jugadores) { const mu = E.munecos.get(j.id); if (mu && mu.estado !== 'caer') mu.poner(j.id === quien ? 'contento' : 'mirar', t); }
        break;
      }
      case 'patos':
        (E.nadadores || []).forEach(({ c, obj }) => {
          const tt = jugando ? (ahora - d.tj - c.t) / 1000 : -1;
          const x = -c.dir * 9 + c.dir * c.v * tt;
          obj.visible = tt >= 0 && Math.abs(x) < 9;
          obj.position.set(x, 0.15 + Math.abs(Math.sin(t * 6 + c.t)) * 0.08, -4.2 + c.carril * 3.2);
          obj.rotation.z = Math.sin(t * 5 + c.t) * 0.08;
        });
        break;
      case 'espagueti':
        if (d.fase !== 'fin') E.pos_espagueti(d.pos || 0);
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
        bum.position.copy(c.position); bum.visible = true; c.visible = false; E.sacudir(0.5);
        const t0 = performance.now();
        const crece = () => { const u = (performance.now() - t0) / 600; if (u > 1 || !this.d) { bum.visible = false; return; } bum.scale.setScalar(0.3 + u * 1.7); bum.material.opacity = 1 - u; requestAnimationFrame(crece); };
        crece();
      }
      m(d.explota)?.tiznar(); m(d.explota)?.poner('caer', t);
    }
    if (d.juego === 'tarta' && E.tartas) {
      E.tartas.forEach((ta, k) => {
        const c = d.contenido?.[k];
        ta.tapa.position.set(0.75, 0.1, 0.4); ta.tapa.rotation.z = -1.2;
        const cartel = E.cartel(c === 'nata' ? '💥' : String(c), c === 'nata' ? '#ffffff' : '#e0203a', c === 'nata' ? '#ff5a5f' : '#ffffff');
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
  texto(t, x, y, tam = 28, color = '#3b1f0e', al = 'center', peso = 700) { const c = this.cx; c.font = `${peso} ${tam}px Fredoka, sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  rotulo(t, x, y, tam, color = '#ffffff') { const c = this.cx; c.font = `400 ${tam}px Bungee, Fredoka, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = tam * 0.22; c.strokeStyle = '#3b1f0e'; c.strokeText(t, x, y); c.fillStyle = color; c.fillText(t, x, y); }
  caja(x, y, w, h, r, relleno, borde = '#3b1f0e', g = 5) { const c = this.cx; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = relleno; c.fill(); if (borde) { c.lineWidth = g; c.strokeStyle = borde; c.stroke(); } }
  parrafo(t, x, y, ancho, tam = 21, color = '#3b1f0e', al = 'left') {
    const c = this.cx; c.font = `500 ${tam}px Fredoka, sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle';
    let linea = '', yy = y; for (const w of t.split(' ')) { if (c.measureText(linea + w).width > ancho && linea) { c.fillText(linea.trim(), x, yy); yy += tam * 1.35; linea = ''; } linea += w + ' '; } c.fillText(linea.trim(), x, yy); return yy;
  }
  rayos(c1, c2, giro, alfa = 1) { const c = this.cx; c.save(); c.globalAlpha = alfa; c.fillStyle = c1; c.fillRect(-2000, -2000, 5000, 5000); c.fillStyle = c2; for (let i = 0; i < 16; i++) { const a = giro + (i / 16) * Math.PI * 2; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, 2400, a, a + Math.PI / 16); c.closePath(); c.fill(); } c.restore(); }
  avatar(id, x, y, tam, marco = '#ffffff') {
    const j = this.jug(id), c = this.cx, i = this.img(j?.personaje);
    c.save(); c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.fillStyle = marco; c.fill(); c.clip();
    if (i.complete && i.naturalWidth) c.drawImage(i, x - tam / 2, y - tam / 2 - tam * 0.06, tam, tam * (i.naturalHeight / i.naturalWidth));
    c.restore(); c.lineWidth = Math.max(3, tam / 14); c.strokeStyle = this.color(id); c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.stroke();
  }
  carta(clave, x, y, s, brillo) {
    const m = MINIJUEGOS[clave], c = this.cx;
    c.save(); c.translate(x, y); c.scale(s, s);
    this.caja(-70, -95, 140, 190, 18, brillo ? '#fffbe6' : '#ffffff');
    this.caja(-60, -85, 120, 110, 12, m.claro, null); this.texto(m.icono, 0, -30, 60);
    this.parrafo(m.nombre, 0, 52, 118, 15, '#3b1f0e', 'center');
    c.restore();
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
  // pasa de 0..1 de pantalla al espacio virtual
  aVirtual(p) {
    const cv = this.lienzoHud, s = this.esc_;
    return { x: (p.x * cv.width - (cv.width - W * s) / 2) / s, y: (p.y * cv.height - (cv.height - H * s) / 2) / s };
  }

  presentacion(ahora) {
    const d = this.d, m = this.juego, k = (ahora - d.t0) / 1000, total = d.ms / 1000;
    const tBaraja = 2.3, tTitulo = 3.9, tCuenta = total - 2;
    if (k < tBaraja + 0.6) {
      this.rayos('#3a2a5a', '#4a3870', k * 0.5);
      const ancho = 170, u = Math.min(1, k / tBaraja), e = 1 - Math.pow(1 - u, 4), off = e * (d.tira.length - 4) * ancho;
      this.caja(390, 150, 180, 240, 26, 'rgba(255,210,63,.3)', '#ffd23f', 6);
      d.tira.forEach((cl, i) => { const x = 480 + i * ancho - off; if (x > -300 && x < 1260) this.carta(cl, x, 270, 0.85 + Math.max(0, 1 - Math.abs(x - 480) / 300) * 0.2, u >= 1 && Math.abs(x - 480) < 4); });
      this.texto('▼', 480, 128, 34, '#ffd23f'); this.texto('▲', 480, 414, 34, '#ffd23f');
      this.rotulo(`FIN DE LA RONDA ${d.ronda}`, 480, 60, 34, '#ffd23f');
      this.rotulo('¡MINIJUEGO!', 480, 470, 40, '#ffffff');
      return;
    }
    if (k < tTitulo) {
      const q = k - tBaraja - 0.6;
      this.rayos(m.color, m.claro, k * 0.6);
      const c = this.cx, a = salida(q / 0.35);
      c.save(); c.translate(480, 150); c.scale(2.4 - 1.4 * a, 2.4 - 1.4 * a); this.rotulo('¡A JUGAR!', 0, 0, 64, '#ffd23f'); c.restore();
      c.save(); c.translate(480, 290); c.rotate(Math.sin(k * 5) * 0.1); c.scale(salida(q / 0.4), salida(q / 0.4)); this.texto(m.icono, 0, 0, 110); c.restore();
      if (q > 0.35) this.rotulo(m.nombre, 480, 420, 38);
      return;
    }
    // reglas encima del escenario 3D (que ya se ve detrás)
    const entra = salida((k - tTitulo) / 0.4);
    const c = this.cx;
    if (!d.listo) this.rayos('#fff3df', '#ffe9c8', k * 0.15);
    c.save(); c.translate(0, (1 - entra) * 300);
    this.caja(40, 250, 880, 230, 26, 'rgba(255,255,255,.96)');
    this.caja(60, 270, 150, 150, 22, m.claro, null); this.texto(m.icono, 135, 345, 84);
    this.rotulo(m.nombre, 565, 285, 28);
    this.parrafo(m.reglas, 230, 325, 670, 19);
    this.caja(230, 400, 670, 34, 12, '#f3f7ff', null); this.texto('🎮 ' + m.controles, 246, 417, 17, '#3b1f0e', 'left');
    const premio = d.juego === 'espagueti' ? 'Ganadores: devuelven 1 ficha cada uno · Perdedores: roban 1' : '1º devuelve 2 fichas · 2º devuelve 1 · 3º nada · 4º roba 1';
    this.caja(60, 440, 840, 30, 12, '#fff3c9', null); this.texto('🏆 ' + premio, 76, 455, 16, '#3b1f0e', 'left');
    c.restore();
    // equipos del tira y afloja
    if (d.juego === 'espagueti' && d.equipos) {
      d.equipos.forEach((eq, e) => { const x = e ? 700 : 260; this.caja(x - 150, 20, 300, 60, 30, 'rgba(255,247,230,.95)'); eq.forEach((id, i) => { this.avatar(id, x - 110 + i * 120, 50, 44); this.texto(this.nombre(id), x - 80 + i * 120, 50, 15, '#3b1f0e', 'left'); }); });
      this.rotulo('VS', 480, 50, 28, '#ff5a5f');
    }
    const resta = total - k;
    if (k >= tCuenta && resta > 0) {
      const n = Math.max(1, Math.ceil(resta / 0.67)), u = 1 - ((resta % 0.67) / 0.67);
      c.save(); c.translate(480, 150); c.scale(1.6 - salida(u * 2.5) * 0.6, 1.6 - salida(u * 2.5) * 0.6); this.rotulo(String(Math.min(3, n)), 0, 0, 110, '#ffd23f'); c.restore();
    }
  }

  etiquetas(info) {
    for (const j of this.d.jugadores) {
      const p = this.esc.enPantalla(j.id); if (!p) continue;
      const v = this.aVirtual(p), extra = info?.(j.id);
      const txt = this.nombre(j.id) + (extra ? '  ' + extra : '');
      this.cx.font = '700 15px Fredoka, sans-serif';
      const w = this.cx.measureText(txt).width + 22;
      this.caja(v.x - w / 2, v.y - 34, w, 26, 13, this.color(j.id), '#3b1f0e', 3);
      this.texto(txt, v.x, v.y - 21, 15, '#ffffff');
    }
  }

  hudJuego(ahora) {
    const d = this.d, m = this.juego, yo = this.yo(), k = (ahora - d.tj) / 1000, total = d.ms / 1000;
    // tiempo
    const queda = Math.max(0, 1 - k / total);
    this.caja(280, 14, 400, 26, 13, 'rgba(255,247,230,.9)', '#3b1f0e', 4);
    this.caja(284, 18, Math.max(0, 392 * queda), 18, 9, queda < 0.25 ? '#ff5a5f' : m.color, null);
    this.texto(m.icono + ' ' + m.nombre, 480, 56, 18, '#3b1f0e');
    const pulso = d.pulsoVis && ahora - d.pulsoVis < 120 ? 1.08 : 1;
    const ayuda = (t, color = '#ffffff', tam = 30) => { const c = this.cx; c.save(); c.translate(480, 500); c.scale(pulso, pulso); this.rotulo(t, 0, 0, tam, color); c.restore(); };
    switch (d.juego) {
      case 'mantequilla':
        this.etiquetas((id) => (d.meta[id] ? '🏁' : `${Math.round((Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0) / 40) * 100)}%`));
        ayuda(d.meta[yo] ? '¡EN LA META!' : '¡MACHACA!', '#ffd23f');
        break;
      case 'huevo':
        this.etiquetas((id) => (d.falso[id] ? '❌' : d.parado[id] ? `${d.parado[id].valor} ms` : ''));
        if (d.ya) { const c = this.cx; c.save(); c.translate(480, 160); c.scale(salida((ahora - d.ya) / 250), salida((ahora - d.ya) / 250)); this.rotulo('¡YA!', 0, 0, 90, '#ffd23f'); c.restore(); }
        ayuda(d.falso[yo] ? '¡TE HAS ADELANTADO!' : d.parado[yo] ? `${d.parado[yo].valor} ms` : d.ya ? '¡PULSA!' : 'Espera… espera…', d.falso[yo] ? '#ff8a80' : '#ffffff');
        break;
      case 'tostada': {
        this.etiquetas((id) => (d.parado[id] ? `${Math.max(0, Math.round(100 - Math.abs(d.parado[id].valor - DORADO) * 200))} pts` : ''));
        const n = d.parado[yo] ? d.parado[yo].valor : nivelTostada(ahora - d.tj);
        // medidor del tostado con su franja dorada
        this.caja(330, 440, 300, 30, 15, '#ffffff', '#3b1f0e', 4);
        const g = this.cx.createLinearGradient(334, 0, 626, 0); g.addColorStop(0, '#f2d8a0'); g.addColorStop(DORADO, '#c98a3a'); g.addColorStop(1, '#2a1a10');
        this.caja(334, 444, 292, 22, 11, g, null);
        this.caja(334 + 292 * (DORADO - 0.06), 440, 292 * 0.12, 30, 4, 'rgba(255,210,63,.55)', '#ffd23f', 3);
        this.caja(334 + 292 * n - 4, 434, 8, 42, 4, '#ff5a5f', '#3b1f0e', 2);
        ayuda(d.parado[yo] ? '¡HA SALTADO!' : '¡PÁRALA EN EL DORADO!', '#ffd23f', 26);
        break;
      }
      case 'croqueta':
        this.etiquetas((id) => (id === d.quien ? '🔥' : ''));
        if (d.quien === yo) ayuda(Math.floor(ahora / 180) % 2 ? '¡PÁSALA!' : '¡QUEMA!', '#ff8a5a', 40);
        else ayuda(`La tiene ${this.nombre(d.quien)}…`, '#ffffff', 24);
        break;
      case 'patos':
        this.etiquetas(() => '');
        this.caja(400, 420, 160, 50, 25, 'rgba(255,247,230,.95)'); this.texto(`🦆 ${d.mis}`, 480, 445, 28, '#3b1f0e');
        ayuda('¡SOLO LOS PATOS!', '#ffd23f', 24);
        break;
      case 'espagueti': {
        this.etiquetas(() => '');
        const mio = d.equipos?.[0]?.includes(yo) ? 0 : 1;
        // barra del tira y afloja
        this.caja(280, 440, 400, 22, 11, '#ffffff', '#3b1f0e', 4);
        const x = 480 + (d.pos || 0) * 196;
        this.caja(x - 10, 432, 20, 38, 8, '#d42a18', '#3b1f0e', 3);
        ayuda(`¡TIRA HACIA LA ${mio === 0 ? 'IZQUIERDA' : 'DERECHA'}!`, '#ffd23f', 24);
        break;
      }
      case 'tarta':
        this.etiquetas((id) => (d.eleccion[id] != null ? `🎂${d.eleccion[id] + 1}` : '🤔'));
        ayuda(d.eleccion[yo] != null ? `¡Has elegido la ${d.eleccion[yo] + 1}!` : 'TOCA UNA TARTA (1-5)', '#ffd23f', 26);
        break;
      default: break;
    }
  }

  hudFin(ahora) {
    const d = this.d, k = (ahora - d.tf) / 1000, yo = this.yo(), c = this.cx;
    if (k < 2.6) {
      c.save(); c.translate(480, 120); c.scale(1.8 - salida(k / 0.35) * 0.8, 1.8 - salida(k / 0.35) * 0.8);
      this.rotulo(d.juego === 'patos' ? `¡HABÍA ${d.real} PATOS!` : '¡SE ACABÓ!', 0, 0, 56, '#ffd23f'); c.restore();
      this.etiquetas((id) => d.detalle[id] || '');
      return;
    }
    const puesto = d.puestos[d.orden.indexOf(yo)];
    c.save(); c.translate(480, 54); c.scale(1.6 - salida((k - 2.6) / 0.35) * 0.6, 1.6 - salida((k - 2.6) / 0.35) * 0.6);
    this.rotulo(puesto === 1 ? '¡HAS GANADO!' : (d.texto || '').toUpperCase(), 0, 0, 36, puesto === 1 ? '#ffd23f' : '#ffffff'); c.restore();
    // tabla de resultados
    const filas = d.orden.length, alto = 44;
    this.caja(170, 520 - filas * alto - 24, 620, filas * alto + 14, 20, 'rgba(255,247,230,.96)');
    d.orden.forEach((id, i) => {
      const y = 520 - (filas - i) * alto - 4;
      this.texto(`${d.puestos[i]}º`, 200, y, 22, '#3b1f0e');
      this.avatar(id, 248, y, 36);
      this.texto(this.nombre(id), 276, y, 19, '#3b1f0e', 'left');
      this.texto(d.detalle[id] || '', 470, y, 16, '#6e4f3a', 'left', 600);
      const n = d.premio[id] || 0;
      this.texto(PREMIO_TEXTO(n), 770, y, 16, n < 0 ? '#2e9a4a' : n > 0 ? '#d43a2a' : '#6e4f3a', 'right', 700);
    });
  }
}
