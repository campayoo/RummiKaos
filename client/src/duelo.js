// duelo.js — Los duelos 1 contra 1, dibujados en un lienzo como en las fiestas de consola:
// se barajan las cartas de los minijuegos, sale el elegido con su premio y sus reglas, cuenta atrás… ¡y a jugar!
// El servidor decide todo (cuándo empieza, quién gana); aquí solo se dibuja y se mandan las pulsaciones.

export const MINIJUEGOS = {
  reflejos: { icono: '🥚', nombre: 'Ojo al huevo', reglas: 'El huevo tiembla… Pulsa en cuanto se casque. Si te adelantas, pierdes.', controles: 'Espacio o toca la pantalla', color: '#ffc93c', claro: '#fff1b0' },
  contar: { icono: '🧈', nombre: 'Carrera de mantequilla', reglas: 'Cada uno resbala en su trozo de mantequilla. Machaca el botón para llegar antes al otro lado.', controles: 'Machaca espacio o toca sin parar', color: '#ff9a3a', claro: '#ffe0b8' },
  ppt: { icono: '✊', nombre: 'Piedra, papel o tijera', reglas: 'Elige rápido antes de que se acabe el tiempo. Si empatáis, lo decide una moneda.', controles: 'Toca tu elección o pulsa 1, 2 o 3', color: '#8e5bd6', claro: '#e6d8ff' },
  tostada: { icono: '🍞', nombre: '¡Que salte la tostada!', reglas: 'Tu tostada se va dorando… y luego se quema. Párala lo más cerca posible de la franja dorada.', controles: 'Espacio o toca, una sola vez', color: '#e8841a', claro: '#ffe9c2' },
  croqueta: { icono: '🔥', nombre: 'Croqueta caliente', reglas: 'Una croqueta ardiendo pasa de mano en mano. Cuando la tengas, pásala. Al que le explote, pierde.', controles: 'Espacio o toca para pasarla', color: '#ff5a5f', claro: '#ffd6d0' },
  patos: { icono: '🦆', nombre: 'Cuenta patos', reglas: 'Pulsa una vez por cada pato que pase. ¡Ojo, que no todo lo que pasa es un pato!', controles: 'Espacio o toca por cada pato', color: '#34a8d1', claro: '#d4f0ff' }
};
export const PREMIOS = {
  regalar: { icono: '🎁', texto: 'El ganador le endosa 2 fichas al perdedor' },
  castigo: { icono: '🧱', texto: 'El perdedor roba 2 fichas del pozo' },
  chivato: { icono: '👀', texto: 'El ganador ve la mano entera del perdedor' },
  comodin: { icono: '🃏', texto: 'El ganador le roba un comodín al perdedor' }
};
const COSAS = ['🦆', '🧦', '🐔', '🍩', '🦢'];
const PPT = [['piedra', '✊'], ['papel', '✋'], ['tijera', '✌️']];
const DORADO = 0.57, PERIODO = 520;
const nivelTostada = (ms) => (Math.sin(ms / PERIODO - Math.PI / 2) + 1) / 2;
const salida = (k) => 1 + 2.7 * Math.pow(Math.min(1, k) - 1, 3) + 1.7 * Math.pow(Math.min(1, k) - 1, 2); // se pasa un poco y vuelve

export class Duelo {
  /** @param {{ lienzo: HTMLCanvasElement, red: object, retrato: (personaje:string)=>string, jugador: (id:string)=>object|undefined, yo: ()=>string, alTexto: (t:string)=>void }} o */
  constructor(o) {
    Object.assign(this, o);
    this.cx = this.lienzo.getContext('2d');
    this.activo = false; this.visible = false; this.d = null;
    this.imgs = new Map();
    this.lienzo.addEventListener('pointerdown', (e) => {
      const r = this.lienzo.getBoundingClientRect();
      this.tocar(((e.clientX - r.left) / r.width) * 960, ((e.clientY - r.top) / r.height) * 540);
    });
    const bucle = (t) => { if (this.visible) this.dibujar(t); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
  }

  get juego() { return this.d && MINIJUEGOS[this.d.juego]; }
  get participo() { return !!this.d && (this.d.retador === this.yo() || this.d.rival === this.yo()); }
  img(personaje) {
    const src = this.retrato(personaje || 'platano');
    let i = this.imgs.get(src);
    if (!i) { i = new Image(); i.src = src; this.imgs.set(src, i); }
    return i;
  }

  // ---------------- eventos del servidor
  evento(ev) {
    const t = performance.now();
    if (ev.fase === 'presentacion') {
      this.d = { ...ev, fase: 'presentacion', t0: t, mis: 0, rivalPulsos: 0, parado: {}, quien: null, vuelo: null, eleccion: null, pulso: 0 };
      // tira de cartas: muchas al azar y la elegida al final
      const claves = Object.keys(MINIJUEGOS);
      this.d.tira = Array.from({ length: 18 }, (_, i) => claves[(i * 5 + Math.floor(Math.random() * 3)) % claves.length]);
      this.d.tira.push(ev.juego, ...claves.slice(0, 3));
      this.activo = true; this.visible = true;
      return;
    }
    if (!this.d) return;
    if (ev.fase === 'juego') { Object.assign(this.d, { fase: 'juego', tj: t, ms: ev.ms, cosas: ev.cosas, quien: ev.quien ?? null, mis: 0 }); }
    if (ev.fase === 'ya') this.d.ya = t;
    if (ev.fase === 'marcador') { const otro = this.yo() === this.d.retador ? this.d.rival : this.d.retador; this.d.pulsosServidor = ev.pulsos; if (!this.participo) this.d.mis = ev.pulsos[this.d.retador]; this.d.rivalPulsos = ev.pulsos[this.participo ? otro : this.d.rival]; }
    if (ev.fase === 'parado') this.d.parado[ev.jugador] = { nivel: ev.nivel, t };
    if (ev.fase === 'pase') { this.d.vuelo = { de: this.d.quien, t }; this.d.quien = ev.quien; }
    if (ev.fase === 'fin') { Object.assign(this.d, { fase: 'fin', tf: t, ganador: ev.ganador, perdedor: ev.perdedor, detalle: ev.detalle, texto: ev.texto }); this.activo = false; }
  }
  ocultar() { this.visible = false; this.activo = false; this.d = null; }

  // ---------------- lo que hace el jugador
  pulsar() {
    const d = this.d;
    if (!d || d.fase !== 'juego' || !this.participo) return;
    if (d.juego === 'ppt') return;
    if (d.juego === 'tostada' && d.parado[this.yo()]) return;
    this.red.duelo('pulsar');
    d.pulso = performance.now();
    if (d.juego === 'contar' || d.juego === 'patos') d.mis++;
  }
  elegir(valor) {
    const d = this.d;
    if (!d || d.fase !== 'juego' || d.juego !== 'ppt' || !this.participo || d.eleccion) return;
    d.eleccion = valor; this.red.duelo('ppt', valor);
  }
  tecla(k) {
    if (this.d?.juego === 'ppt' && ['1', '2', '3'].includes(k)) { this.elegir(PPT[Number(k) - 1][0]); return true; }
    return false;
  }
  tocar(x, y) {
    const d = this.d;
    if (!d || d.fase !== 'juego') return;
    if (d.juego === 'ppt') { PPT.forEach(([v], i) => { const cx = 280 + i * 200; if (Math.hypot(x - cx, y - 320) < 85) this.elegir(v); }); return; }
    this.pulsar();
  }

  // ---------------- dibujo
  texto(t, x, y, tam = 28, color = '#3b1f0e', al = 'center', peso = 700) { const c = this.cx; c.font = `${peso} ${tam}px Fredoka, sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y); }
  rotulo(t, x, y, tam, color = '#ffffff') { const c = this.cx; c.font = `400 ${tam}px Bungee, Fredoka, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = tam * 0.22; c.strokeStyle = '#3b1f0e'; c.strokeText(t, x, y); c.fillStyle = color; c.fillText(t, x, y); }
  caja(x, y, w, h, r, relleno, borde = '#3b1f0e', g = 5) { const c = this.cx; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = relleno; c.fill(); if (borde) { c.lineWidth = g; c.strokeStyle = borde; c.stroke(); } }
  parrafo(t, x, y, ancho, tam = 21, color = '#3b1f0e', al = 'left') {
    const c = this.cx; c.font = `500 ${tam}px Fredoka, sans-serif`; c.fillStyle = color; c.textAlign = al; c.textBaseline = 'middle';
    let linea = '', yy = y; for (const w of t.split(' ')) { if (c.measureText(linea + w).width > ancho && linea) { c.fillText(linea.trim(), x, yy); yy += tam * 1.35; linea = ''; } linea += w + ' '; } c.fillText(linea.trim(), x, yy); return yy;
  }
  rayos(c1, c2, giro) { const c = this.cx; c.fillStyle = c1; c.fillRect(0, 0, 960, 540); c.fillStyle = c2; for (let i = 0; i < 16; i++) { const a = giro + (i / 16) * Math.PI * 2; c.beginPath(); c.moveTo(480, 270); c.arc(480, 270, 1200, a, a + Math.PI / 16); c.closePath(); c.fill(); } }
  avatar(id, x, y, tam, marco = '#ffffff') {
    const j = this.jugador(id), c = this.cx, i = this.img(j?.personaje);
    c.save(); c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.fillStyle = marco; c.fill(); c.clip();
    if (i.complete && i.naturalWidth) c.drawImage(i, x - tam / 2, y - tam / 2 - tam * 0.06, tam, tam * (i.naturalHeight / i.naturalWidth));
    c.restore(); c.lineWidth = 5; c.strokeStyle = '#3b1f0e'; c.beginPath(); c.arc(x, y, tam / 2, 0, Math.PI * 2); c.stroke();
  }
  nombre(id) { const j = this.jugador(id); return id === this.yo() ? 'Tú' : (j?.nombre || '¿?'); }
  carta(clave, x, y, s, brillo) {
    const m = MINIJUEGOS[clave], c = this.cx;
    c.save(); c.translate(x, y); c.scale(s, s);
    this.caja(-70, -95, 140, 190, 18, brillo ? '#fffbe6' : '#ffffff');
    this.caja(-60, -85, 120, 110, 12, m.claro, null); this.texto(m.icono, 0, -30, 60);
    this.parrafo(m.nombre, 0, 52, 118, 15, '#3b1f0e', 'center');
    c.restore();
  }
  cabecera() { // los dos duelistas, arriba
    const d = this.d;
    this.caja(250, 12, 460, 70, 35, 'rgba(255,247,230,.95)');
    this.avatar(d.retador, 290, 47, 56); this.avatar(d.rival, 670, 47, 56);
    this.texto(this.nombre(d.retador), 330, 47, 20, '#3b1f0e', 'left'); this.texto(this.nombre(d.rival), 630, 47, 20, '#3b1f0e', 'right');
    this.rotulo('VS', 480, 47, 26, '#ff5a5f');
  }

  dibujar(t) {
    const d = this.d; if (!d) return;
    if (d.fase === 'presentacion') return this.presentacion(t);
    if (d.fase === 'fin') return this.fin(t);
    const k = (t - d.tj) / 1000;
    this[d.juego]?.(t, k);
    this.cabecera();
    if (!this.participo) { this.caja(380, 494, 200, 34, 17, 'rgba(59,31,14,.8)', null); this.texto('👀 Estás mirando', 480, 511, 16, '#fff'); }
  }

  presentacion(t) {
    const d = this.d, m = this.juego, k = (t - d.t0) / 1000, total = d.ms / 1000;
    const tBaraja = 2.3, tTitulo = 3.9, tCuenta = total - 2;
    if (k < tBaraja + 0.6) {
      this.rayos('#3a2a5a', '#4a3870', k * 0.5);
      const ancho = 170, u = Math.min(1, k / tBaraja), e = 1 - Math.pow(1 - u, 4), off = e * (d.tira.length - 4) * ancho;
      this.caja(390, 150, 180, 240, 26, 'rgba(255,210,63,.3)', '#ffd23f', 6);
      d.tira.forEach((c, i) => { const x = 480 + i * ancho - off; if (x > -100 && x < 1060) this.carta(c, x, 270, 0.85 + Math.max(0, 1 - Math.abs(x - 480) / 300) * 0.2, u >= 1 && Math.abs(x - 480) < 4); });
      this.texto('▼', 480, 128, 34, '#ffd23f'); this.texto('▲', 480, 414, 34, '#ffd23f');
      this.rotulo('¡DUELO!', 480, 470, 40, '#ffd23f');
      this.cabecera();
      return;
    }
    if (k < tTitulo) {
      const q = k - tBaraja - 0.6;
      this.rayos(m.color, m.claro, k * 0.6);
      const a = salida(q / 0.35);
      const c = this.cx; c.save(); c.translate(480, 150); c.scale(2.4 - 1.4 * a, 2.4 - 1.4 * a); this.rotulo('¡MINIJUEGO!', 0, 0, 64, '#ffd23f'); c.restore();
      c.save(); c.translate(480, 290); c.rotate(Math.sin(k * 5) * 0.1); c.scale(salida(q / 0.4), salida(q / 0.4)); this.texto(m.icono, 0, 0, 110); c.restore();
      if (q > 0.35) this.rotulo(m.nombre, 480, 420, 38);
      this.cabecera();
      return;
    }
    // reglas y premio
    this.rayos('#fff3df', '#ffe9c8', k * 0.15);
    this.caja(40, 100, 880, 300, 26, '#ffffff');
    this.caja(60, 120, 180, 180, 22, m.claro, null); this.texto(m.icono, 150, 210, 100);
    this.rotulo(m.nombre, 580, 150, 30);
    this.parrafo(m.reglas, 270, 200, 620, 21);
    this.caja(270, 268, 620, 46, 14, '#f3f7ff', null); this.texto('🎮 ' + m.controles, 290, 291, 19, '#3b1f0e', 'left');
    const p = PREMIOS[d.premio];
    this.caja(60, 320, 830, 64, 18, '#fff3c9', null); this.texto(`${p.icono}  Se juegan: ${p.texto}`, 80, 352, 21, '#3b1f0e', 'left');
    this.cabecera();
    const resta = total - k;
    if (k >= tCuenta && resta > 0) {
      const n = Math.max(1, Math.ceil(resta / 0.67)), u = 1 - ((resta % 0.67) / 0.67);
      const c = this.cx; c.save(); c.translate(480, 465); c.scale(1.5 - salida(u * 2.5) * 0.5, 1.5 - salida(u * 2.5) * 0.5); this.rotulo(String(Math.min(3, n)), 0, 0, 80); c.restore();
    } else this.texto(this.participo ? '¡Prepárate!' : 'Mirando el duelo…', 480, 465, 30, '#3b1f0e');
  }

  fin(t) {
    const d = this.d, k = (t - d.tf) / 1000;
    const gano = d.ganador === this.yo(), perdi = d.perdedor === this.yo();
    this.rayos(gano ? '#4cc96a' : perdi ? '#ff8a80' : '#ffc93c', gano ? '#7be08f' : perdi ? '#ffb3ab' : '#ffe08a', k * 0.5);
    const c = this.cx; c.save(); c.translate(480, 90); c.scale(1.8 - salida(k / 0.35) * 0.8, 1.8 - salida(k / 0.35) * 0.8);
    this.rotulo(gano ? '¡GANAS EL DUELO!' : perdi ? '¡PIERDES EL DUELO!' : `¡GANA ${this.nombre(d.ganador).toUpperCase()}!`, 0, 0, 44, gano ? '#ffd23f' : '#ffffff'); c.restore();
    const bote = Math.abs(Math.sin(k * 5)) * 18;
    this.avatar(d.ganador, 380, 270 - bote, 150, '#fff3c9'); this.texto('👑', 380, 170 - bote, 46);
    c.save(); c.translate(600, 300); c.rotate(0.35); this.avatar(d.perdedor, 0, 0, 100, '#e3e8f2'); c.restore(); this.texto('💧', 650, 250 + ((k * 50) % 30), 26);
    this.caja(110, 400, 740, 100, 22, 'rgba(255,247,230,.96)');
    this.parrafo(d.texto || '', 480, 432, 700, 20, '#3b1f0e', 'center');
    if (d.detalle) this.texto(d.detalle, 480, 478, 17, '#6e4f3a', 'center', 600);
  }

  // ---------- los minijuegos
  reflejos(t) {
    const d = this.d, c = this.cx;
    c.fillStyle = '#ffe9c2'; c.fillRect(0, 0, 960, 540);
    c.fillStyle = '#c98a45'; c.beginPath(); c.ellipse(480, 440, 260, 50, 0, 0, Math.PI * 2); c.fill();
    const tiembla = d.ya ? 0 : Math.sin(t / 35) * Math.min(14, (t - d.tj) / 300);
    c.save(); c.translate(480, 310);
    if (!d.ya) { c.rotate(tiembla * 0.01); c.fillStyle = '#fff6e6'; c.strokeStyle = '#3b1f0e'; c.lineWidth = 6; c.beginPath(); c.ellipse(tiembla, 0, 90, 118, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else {
      c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 110, 190, 40, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, 98, 48, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#3b1f0e'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#fff6e6'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 140, 70); c.lineTo(s * 110, 10); c.lineTo(s * 80, 40); c.lineTo(s * 60, 0); c.lineTo(s * 40, 70); c.closePath(); c.fill(); c.stroke(); }
    }
    c.restore();
    if (!d.ya) this.rotulo('¡Quieto…!', 480, 140, 40, '#ff5a5f'); else this.rotulo('¡¡YA!!', 480, 140, 60, '#ffd23f');
  }
  contar(t, k) {
    const d = this.d, c = this.cx;
    c.fillStyle = '#3a3f55'; c.fillRect(0, 0, 960, 540);
    c.fillStyle = '#5a5f75'; c.beginPath(); c.ellipse(480, 300, 450, 210, 0, 0, Math.PI * 2); c.fill();
    const yo = this.participo ? this.yo() : d.retador, otro = yo === d.retador ? d.rival : d.retador;
    const carriles = [[yo, d.mis], [otro, d.rivalPulsos]];
    carriles.forEach(([id, n], i) => {
      const y = 230 + i * 130, x = 110 + Math.min(1, n / 45) * 720;
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(80, y - 34, 800, 68);
      c.fillStyle = '#ffe680'; c.beginPath(); c.roundRect(x - 46, y + 6, 92, 26, 8); c.fill();
      this.avatar(id, x, y - 16, 62);
      this.texto(`${this.nombre(id)} · ${n}`, 90, y + 48, 17, '#dfe6ff', 'left');
    });
    c.fillStyle = '#ffd23f'; c.fillRect(850, 180, 8, 260);
    this.texto(`${Math.max(0, Math.ceil(d.ms / 1000 - k))} s`, 480, 135, 30, '#ffd23f');
    if (this.participo) { const p = Math.max(0, 1 - (t - d.pulso) / 140); this.rotulo('¡MACHACA!', 480, 495, 34 + p * 8, '#ffd23f'); }
  }
  ppt(t, k) {
    const d = this.d;
    this.rayos('#e6d8ff', '#d6c4ff', k * 0.3);
    this.texto(`${Math.max(0, Math.ceil(d.ms / 1000 - k))} s`, 480, 140, 32, '#8e5bd6');
    PPT.forEach(([v, ico], i) => {
      const x = 280 + i * 200, el = d.eleccion === v;
      this.caja(x - 80, 240, 160, 160, 40, el ? '#ffc93c' : '#ffffff', '#3b1f0e', el ? 8 : 5);
      this.texto(ico, x, 312 - (el ? Math.abs(Math.sin(t / 200)) * 6 : 0), 80); this.texto(`${i + 1}`, x + 58, 382, 18, '#6e4f3a');
    });
    this.texto(!this.participo ? 'Los duelistas están eligiendo…' : d.eleccion ? 'Esperando al rival…' : '¡Elige!', 480, 460, 28);
  }
  tostada(t) {
    const d = this.d, c = this.cx, ms = t - d.tj;
    c.fillStyle = '#fff8ec'; c.fillRect(0, 0, 960, 540);
    [d.retador, d.rival].forEach((id, i) => {
      const x = 260 + i * 440, p = d.parado[id], v = p ? p.nivel : nivelTostada(ms);
      // la tostada asoma por la ranura (y salta al pararla)
      c.fillStyle = `rgb(${245 - v * 190},${215 - v * 175},${160 - v * 140})`;
      c.beginPath(); c.roundRect(x - 80, 200 + (p ? -70 : 0), 160, 150, 24); c.fill(); c.strokeStyle = '#3b1f0e'; c.lineWidth = 5; c.stroke();
      this.caja(x - 140, 290, 280, 180, 40, '#d8dce4');
      c.fillStyle = '#3b1f0e'; c.beginPath(); c.roundRect(x - 90, 284, 180, 14, 7); c.fill();
      c.fillStyle = '#ff5a5f'; c.beginPath(); c.roundRect(x + 100, 330 + (p ? 0 : 50), 40, 22, 8); c.fill(); c.stroke();
      if (v > 0.85) this.texto('💨', x + 60, 160, 34);
      // barra de tostado
      const bx = x + 150; c.fillStyle = '#ffffff'; c.fillRect(bx, 150, 30, 320); c.strokeRect(bx, 150, 30, 320);
      c.fillStyle = '#ffc93c'; c.fillRect(bx + 2, 150 + 320 * (1 - DORADO - 0.05), 26, 320 * 0.1);
      c.fillStyle = '#ff5a5f'; c.fillRect(bx - 8, 150 + 320 * (1 - v) - 3, 46, 6);
      this.texto(this.nombre(id), x, 500, 20);
      if (p) this.rotulo('¡PLIN!', x, 130, 26, '#ffd23f');
    });
    if (this.participo && !d.parado[this.yo()]) this.texto('¡Para en el dorado!', 480, 120, 26, '#ff5a5f');
  }
  croqueta(t, k) {
    const d = this.d, c = this.cx;
    c.fillStyle = '#2a2234'; c.fillRect(0, 0, 960, 540);
    c.fillStyle = '#3a3048'; c.beginPath(); c.ellipse(480, 330, 360, 150, 0, 0, Math.PI * 2); c.fill();
    const sitio = (id) => (id === d.retador ? [230, 320] : [730, 320]);
    [d.retador, d.rival].forEach((id) => { const [x, y] = sitio(id); this.avatar(id, x, y, 120); this.texto(this.nombre(id), x, y + 82, 20, '#ffffff'); });
    let [x, y] = sitio(d.quien);
    if (d.vuelo) { const u = Math.min(1, (t - d.vuelo.t) / 260); const [x0, y0] = sitio(d.vuelo.de); x = x0 + (x - x0) * u; y = y0 + (y - y0) * u - Math.sin(u * Math.PI) * 90; }
    const calor = Math.min(1, k / 10);
    c.save(); c.translate(x, y - 105); c.rotate(Math.sin(t / 60) * 0.25 * calor);
    c.fillStyle = `rgb(${200 + calor * 55},${130 - calor * 80},60)`; c.strokeStyle = '#3b1f0e'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 46, 24, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    this.texto('🔥', 0, -34 - Math.random() * 6 * calor, 26 + calor * 20); c.restore();
    if (this.participo && d.quien === this.yo()) this.rotulo('¡PÁSALA!', 480, 470, 44, '#ffd23f');
    else this.texto(d.quien === this.yo() ? '' : `La tiene ${this.nombre(d.quien)}`, 480, 470, 24, '#ffffff');
  }
  patos(t, k) {
    const d = this.d, c = this.cx;
    c.fillStyle = '#bfe8ff'; c.fillRect(0, 0, 960, 540);
    c.fillStyle = '#5bb8e8'; c.fillRect(0, 140, 960, 300);
    c.fillStyle = '#7ccbf2'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse((i * 140 + k * 30) % 1100 - 70, 190 + (i % 3) * 80, 50, 6, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#6cc04a'; c.fillRect(0, 440, 960, 100);
    (d.cosas || []).forEach((o) => {
      const s = k - o.t / 1000; if (s < 0) return;
      const x = o.dir > 0 ? -60 + o.v * s : 1020 - o.v * s; if (x < -80 || x > 1040) return;
      c.save(); c.translate(x, 150 + o.y * 280 + Math.sin(s * 8 + o.t) * 6); if (o.dir < 0) c.scale(-1, 1); this.texto(COSAS[o.cosa] || '🦆', 0, 0, 54); c.restore();
    });
    const pulso = Math.max(0, 1 - (t - d.pulso) / 200);
    this.caja(30, 455, 220, 66, 18, '#ffffff'); this.texto(`🦆 ${this.participo ? d.mis : '?'}`, 140, 488, 34 + pulso * 10, '#ff5a5f');
    this.texto(`${Math.max(0, Math.ceil(d.ms / 1000 - k))} s`, 920, 488, 28, '#3b1f0e', 'right');
    if (k < 1.2) this.rotulo('¡Cuenta los patos!', 480, 290, 46, '#ffd23f');
  }
}
