// isla.js — El modo Isla Fiesta (como el tablero del Wii Party). El servidor lo decide todo.
// Cada ronda:
//   1. votación: salen 3 minijuegos y cada uno vota el suyo (la ruleta decide los empates)
//   2. el minijuego: según el puesto, tiras más o menos dados (1º: 3, 2º: 2, 3º y 4º: 1; empate = mismo premio)
//   3. las tiradas: antes de tirar puedes usar un objeto; avanzas y te pasa lo que diga tu casilla
//      (si caes donde hay otro jugador: ¡duelo! minijuego 1 contra 1, el que gana avanza 3 y el otro retrocede 3)
//   4. cada 3 rondas, un evento para todos (ola gigante, tiburón, lluvia de dados…)
// El primero que llega al faro gana (o el que vaya más lejos tras 12 rondas).
// Tiene la misma «forma» que Partida para que fiesta.js funcione igual (avisar, cambio, rng, jugadores…).
import { empezarFiesta, accionFiesta, ticFiesta, MINIJUEGOS } from './fiesta.js';
import { JUEGOS2 } from './fiesta2.js';
import {
  CASILLAS, SALTOS, META, MAX_RONDAS, DADOS_POR_PUESTO, TEXTO_CASILLA, zonaDe,
  OBJETOS, LISTA_OBJETOS, MAX_OBJETOS, EVENTOS, LISTA_EVENTOS, CADA_EVENTO, JUEGOS_DUELO
} from './isla_mapa.js';

export const MS_ESPERA_DADO = 15000; // si no tiras, se tira solo
export const MS_VOTACION = 10000;
const MS_PASO = 300, MS_DADO = 1500, MS_CASILLA = 1700, MS_ENTRE = 700, MS_RULETA = 3600, MS_GANA = 1500, MS_GOLPE = 1600, PREMIO_DUELO = 3;

export class Isla {
  constructor(jugadores, opciones) {
    this.modo = 'isla';
    this.rng = opciones.rng || Math.random;
    this.ahora = opciones.ahora || (() => Date.now());
    this.avisar = opciones.avisar; this.cambio = opciones.cambio; this.privado = opciones.privado || (() => {});
    this.jugadores = jugadores.map((j) => ({ ...j, conectado: true, pos: 0, dados: 1, extra: 0, objetos: [], mirada: { yaw: 0, pitch: 0, lean: 0 } }));
    this.ronda = 1; this.fase = 'jugando'; this.ganador = null; this.fiesta = null;
    this.premioTipo = 'dados';
    this.etapa = 'intro'; // intro · votacion · fiesta · tiradas · duelo · evento · fin
    this.cola = []; this.espera = null; this.agenda = []; this.voto = null; this.duelo = null; this.trampas = {};
    this.en(3000, () => this.votacion());
  }

  jugador(id) { return this.jugadores.find((j) => j.id === id); }
  get parado() { return !!this.fiesta; }
  get actual() { return this.jugador(this.espera?.id) || this.jugadores[0]; }
  en(ms, fn) { this.agenda.push({ t: this.ahora() + ms, fn }); }
  nombre(id) { return this.jugador(id)?.nombre || ''; }

  // ================================================================ 1. votación del minijuego
  votacion() {
    if (this.fase !== 'jugando') return;
    this.jugadosFiesta ??= [];
    let libres = MINIJUEGOS.filter((m) => !this.jugadosFiesta.includes(m));
    if (libres.length < 3) { this.jugadosFiesta = []; libres = MINIJUEGOS.slice(); }
    const opciones = [];
    while (opciones.length < 3) { const m = libres.splice(Math.floor(this.rng() * libres.length), 1)[0]; opciones.push(m); }
    this.etapa = 'votacion';
    this.voto = { opciones, votos: {}, hasta: this.ahora() + MS_VOTACION, bots: {} };
    for (const j of this.jugadores) if (j.bot) this.voto.bots[j.id] = this.ahora() + 1200 + this.rng() * 4000;
    this.avisar({ tipo: 'isla', fase: 'votacion', opciones, ms: MS_VOTACION, ronda: this.ronda });
    this.cambio();
  }
  votar(id, k) {
    const v = this.voto;
    if (!v || v.cerrada || !Number.isInteger(k) || k < 0 || k > 2 || !this.jugador(id)) return false;
    v.votos[id] = k;
    this.avisar({ tipo: 'isla', fase: 'voto', jugador: id, k });
    if (this.jugadores.every((j) => v.votos[j.id] != null)) this.cerrarVotacion();
    return true;
  }
  cerrarVotacion() {
    const v = this.voto; if (!v || v.cerrada) return;
    v.cerrada = true;
    const cuenta = [0, 0, 0]; Object.values(v.votos).forEach((k) => { cuenta[k] += 1; });
    const max = Math.max(...cuenta), empatados = [0, 1, 2].filter((k) => cuenta[k] === max);
    const empate = empatados.length > 1;
    // sin empate gana el más votado, sin más. Con empate, la ruleta pasa por las tres cartas y se para en una de las empatadas
    const k = empate ? empatados[Math.floor(this.rng() * empatados.length)] : empatados[0], juego = v.opciones[k];
    const ms = empate ? MS_RULETA : MS_GANA;
    this.jugadosFiesta.push(juego);
    this.avisar({ tipo: 'isla', fase: 'elegido', k, juego, cuenta, empate, empatados, ms });
    this.en(ms, () => { this.voto = null; this.etapa = 'fiesta'; empezarFiesta(this, juego, null, `Ronda ${this.ronda}: ¡a jugar!`, true); });
    this.cambio();
  }

  // ================================================================ 2. el minijuego (y los duelos)
  accionFiesta(id, accion, valor) { return accionFiesta(this, id, accion, valor); }
  /** fiesta.js pregunta qué premio da cada puesto: aquí son dados (o casillas, en un duelo). */
  premioFiesta(j, n, puesto) {
    if (!j) return 0;
    if (this.duelo) {
      this.duelo.puestos[j.id] = puesto;
      return puesto === 1 ? PREMIO_DUELO : -PREMIO_DUELO; // (si empatan, se corrige al acabar: nadie se mueve)
    }
    const equipos = !!this.fiesta?.equipos;
    j.dados = (equipos ? (puesto === 1 ? 2 : 1) : DADOS_POR_PUESTO[puesto - 1] ?? 1) + (j.extra || 0);
    j.extra = 0;
    return j.dados;
  }
  acabarFiesta() {
    if (!this.fiesta) return;
    const orden = this.fiesta.orden || [];
    this.fiesta = null;
    if (this.duelo) return this.acabarDuelo();
    // tiran en el orden del minijuego: primero el que ganó
    this.cola = orden.filter((id) => this.jugador(id));
    for (const j of this.jugadores) if (!this.cola.includes(j.id)) this.cola.push(j.id);
    this.etapa = 'tiradas';
    this.avisar({ tipo: 'isla', fase: 'tiradas', cola: this.cola, dados: Object.fromEntries(this.jugadores.map((j) => [j.id, j.dados])) });
    this.en(1600, () => this.siguiente());
    this.cambio();
  }

  // ================================================================ 3. las tiradas
  siguiente() {
    if (this.fase !== 'jugando') return;
    const id = this.cola.shift();
    if (!id) return this.finRonda();
    const j = this.jugador(id);
    this.espera = { id, hasta: this.ahora() + (j.bot ? 1300 + this.rng() * 1100 : MS_ESPERA_DADO), usado: null };
    this.avisar({ tipo: 'isla', fase: 'turno', jugador: id, dados: j.dados, ms: MS_ESPERA_DADO });
    this.cambio();
  }
  /** Usar un objeto antes de tirar (uno por turno). */
  usar(id, k) {
    const e = this.espera, j = this.jugador(id);
    if (!e || e.id !== id || e.usado || !j || !Number.isInteger(k) || !j.objetos[k]) return false;
    const que = j.objetos.splice(k, 1)[0];
    e.usado = que;
    let texto = `${j.nombre} usa ${OBJETOS[que].nombre}.`;
    if (que === 'doble') { j.dados += 1; texto = `${j.nombre} usa un dado extra: tira ${j.dados}.`; }
    if (que === 'trampa') { if (j.pos > 0 && j.pos < META) { this.trampas[j.pos] = j.id; texto = `${j.nombre} deja una trampa en la casilla ${j.pos}.`; } }
    if (que === 'rayo') {
      const primero = this.jugadores.filter((o) => o !== j).sort((a, b) => b.pos - a.pos)[0];
      if (primero && primero.pos > 0) {
        const d = primero.pos; primero.pos = Math.max(0, primero.pos - 4);
        texto = `¡A ${primero.nombre} le cae un rayo! Retrocede 4.`;
        this.avisar({ tipo: 'isla', fase: 'mover', jugador: primero.id, desde: d, hasta: primero.pos, como: 'rayo', ms: 900 });
      }
    }
    this.avisar({ tipo: 'isla', fase: 'objeto', jugador: id, que, texto, casilla: j.pos, dados: j.dados });
    this.espera.hasta = Math.max(this.espera.hasta, this.ahora() + (j.bot ? 1400 : 4000));
    this.cambio();
    return true;
  }
  /** El jugador pulsa «tirar». */
  tirar(id) {
    if (!this.espera || this.espera.id !== id || this.fase !== 'jugando') return false;
    const trucado = this.espera.usado === 'trucado';
    this.espera = null;
    const j = this.jugador(id);
    const valores = Array.from({ length: j.dados }, () => (trucado ? 4 + Math.floor(this.rng() * 3) : 1 + Math.floor(this.rng() * 6)));
    const total = valores.reduce((a, b) => a + b, 0);
    this.avisar({ tipo: 'isla', fase: 'dados', jugador: id, valores, total, trucado });
    this.en(MS_DADO, () => this.mover(j, total, () => this.casilla(j, () => this.quizaDuelo(j, () => this.en(MS_ENTRE, () => this.siguiente())))));
    this.cambio();
    return true;
  }
  /** Mueve casilla a casilla (n puede ser negativo) y luego llama a `luego`. */
  mover(j, n, luego, como = 'andar') {
    const desde = j.pos, hasta = Math.max(0, Math.min(META, desde + n));
    j.pos = hasta;
    const pasos = Math.abs(hasta - desde);
    // retroceder lleva su animación (golpe al empezar y mareo al acabar): se le da ese tiempo
    const extra = hasta < desde && como !== 'cambio' ? MS_GOLPE : 0;
    this.avisar({ tipo: 'isla', fase: 'mover', jugador: j.id, desde, hasta, como, ms: pasos * MS_PASO + 200, zona: zonaDe(hasta).id });
    this.cambio();
    this.en(pasos * MS_PASO + 350 + extra, () => {
      if (j.pos >= META) return this.llegar(j);
      luego();
    });
  }
  darObjeto(j, que = LISTA_OBJETOS[Math.floor(this.rng() * LISTA_OBJETOS.length)]) {
    if (j.objetos.length >= MAX_OBJETOS) return null;
    j.objetos.push(que); return que;
  }
  /** Lo que pasa al caer en una casilla. */
  casilla(j, luego) {
    if (this.fase !== 'jugando') return;
    // ¿una trampa de otro?
    const dueno = this.trampas[j.pos];
    if (dueno && dueno !== j.id) {
      delete this.trampas[j.pos];
      this.avisar({ tipo: 'isla', fase: 'casilla', jugador: j.id, casilla: j.pos, que: 'trampa', texto: `¡${j.nombre} cae en la trampa de ${this.nombre(dueno)}! Retrocede 5.` });
      return this.en(MS_CASILLA, () => this.mover(j, -5, luego, 'tobogan'));
    }
    const tipo = CASILLAS[j.pos], aviso = (extra = {}) => this.avisar({ tipo: 'isla', fase: 'casilla', jugador: j.id, casilla: j.pos, que: tipo, texto: `${j.nombre}: ${TEXTO_CASILLA[tipo] || ''}`, ...extra });
    const despues = (fn) => this.en(MS_CASILLA, fn);
    switch (tipo) {
      case 'mas': aviso(); return despues(() => this.mover(j, 3, luego));
      case 'menos': aviso(); return despues(() => this.mover(j, -3, luego));
      case 'barco': aviso({ a: SALTOS[j.pos] }); return despues(() => this.mover(j, SALTOS[j.pos] - j.pos, luego, 'barco'));
      case 'tobogan': aviso({ a: SALTOS[j.pos] }); return despues(() => this.mover(j, SALTOS[j.pos] - j.pos, luego, 'tobogan'));
      case 'regalo': {
        const que = this.darObjeto(j);
        aviso({ objeto: que, texto: que ? `${j.nombre} se lleva: ${OBJETOS[que].nombre}.` : `${j.nombre} ya lleva ${MAX_OBJETOS} objetos: no le cabe más.` });
        this.cambio();
        return despues(luego);
      }
      case 'dado': {
        const v = 1 + Math.floor(this.rng() * 6);
        aviso({ valores: [v] });
        return despues(() => { this.avisar({ tipo: 'isla', fase: 'dados', jugador: j.id, valores: [v], total: v, extra: true }); this.en(MS_DADO, () => this.mover(j, v, luego)); });
      }
      case 'cambio': {
        const delante = this.jugadores.filter((o) => o !== j && o.pos > j.pos).sort((a, b) => a.pos - b.pos)[0];
        if (!delante) { aviso({ texto: `${j.nombre} va primero: no hay nadie con quien cambiarse.` }); return despues(luego); }
        aviso({ con: delante.id });
        return despues(() => {
          const a = j.pos; j.pos = delante.pos; delante.pos = a;
          this.avisar({ tipo: 'isla', fase: 'cambio', a: j.id, b: delante.id, posA: j.pos, posB: delante.pos });
          this.cambio();
          this.en(1600, luego);
        });
      }
      case 'tormenta': {
        aviso();
        return despues(() => {
          const otros = this.jugadores.filter((o) => o !== j && o.pos > 0);
          for (const o of otros) { const d = o.pos; o.pos = Math.max(0, o.pos - 2); this.avisar({ tipo: 'isla', fase: 'mover', jugador: o.id, desde: d, hasta: o.pos, como: 'viento', ms: 800 }); }
          this.cambio();
          this.en(otros.length ? 1300 : 200, luego);
        });
      }
      default: aviso(); return this.en(500, luego);
    }
  }

  // ------------------------------------------------ duelos: caes donde hay otro
  quizaDuelo(j, luego) {
    if (this.fase !== 'jugando') return;
    const otro = j.pos > 0 && j.pos < META && this.jugadores.find((o) => o !== j && o.pos === j.pos);
    if (!otro) return luego();
    const libres = JUEGOS_DUELO.filter((m) => !JUEGOS2[m]?.equipos && m !== this.ultimoDuelo);
    const juego = libres[Math.floor(this.rng() * libres.length)];
    this.ultimoDuelo = juego;
    this.duelo = { a: j.id, b: otro.id, juego, luego, puestos: {} };
    this.etapa = 'duelo';
    this.avisar({ tipo: 'isla', fase: 'duelo', a: j.id, b: otro.id, juego, casilla: j.pos });
    this.cambio();
    this.en(2600, () => { this.premioTipo = 'duelo'; empezarFiesta(this, juego, [j.id, otro.id], `¡Duelo! ${j.nombre} contra ${otro.nombre}`); });
  }
  acabarDuelo() {
    const d = this.duelo; this.duelo = null; this.etapa = 'tiradas'; this.premioTipo = 'dados';
    const ganan = [d.a, d.b].filter((id) => d.puestos[id] === 1);
    if (ganan.length !== 1) { this.avisar({ tipo: 'isla', fase: 'duelo-fin', empate: true, texto: '¡Empate en el duelo! Nadie se mueve.' }); this.cambio(); return this.en(1500, d.luego); }
    const g = this.jugador(ganan[0]), p = this.jugador(ganan[0] === d.a ? d.b : d.a);
    this.avisar({ tipo: 'isla', fase: 'duelo-fin', ganador: g.id, perdedor: p.id, texto: `¡${g.nombre} gana el duelo! Avanza ${PREMIO_DUELO} y ${p.nombre} retrocede ${PREMIO_DUELO}.` });
    this.cambio();
    // primero retrocede el que pierde y luego avanza el que gana (si llega al faro, gana la partida)
    this.en(1400, () => {
      const desde = p.pos; p.pos = Math.max(0, p.pos - PREMIO_DUELO);
      this.avisar({ tipo: 'isla', fase: 'mover', jugador: p.id, desde, hasta: p.pos, como: 'viento', ms: 800 });
      this.en(1000, () => this.mover(g, PREMIO_DUELO, d.luego));
    });
  }

  llegar(j) {
    this.avisar({ tipo: 'isla', fase: 'meta', jugador: j.id });
    this.en(2600, () => this.terminar(j));
  }

  // ================================================================ 4. fin de ronda y eventos
  finRonda() {
    if (this.ronda >= MAX_RONDAS) {
      const primero = this.jugadores.slice().sort((a, b) => b.pos - a.pos || this.rng() - 0.5)[0];
      this.avisar({ tipo: 'isla', fase: 'ultima', texto: `Se acabaron las ${MAX_RONDAS} rondas: gana quien va más lejos.` });
      return this.en(2200, () => this.terminar(primero));
    }
    this.ronda += 1;
    this.avisar({ tipo: 'isla', fase: 'ronda', ronda: this.ronda, max: MAX_RONDAS });
    this.cambio();
    if ((this.ronda - 1) % CADA_EVENTO === 0) return this.en(1800, () => this.evento());
    this.en(1800, () => this.votacion());
  }
  evento(que = LISTA_EVENTOS[Math.floor(this.rng() * LISTA_EVENTOS.length)]) {
    if (this.fase !== 'jugando') return;
    this.etapa = 'evento';
    const orden = this.jugadores.slice().sort((a, b) => b.pos - a.pos || this.rng() - 0.5);
    const primero = orden[0], ultimo = orden[orden.length - 1];
    const movs = [];
    const mover = (j, n) => { const d = j.pos; j.pos = Math.max(0, Math.min(META - 1, j.pos + n)); if (j.pos !== d) movs.push({ jugador: j.id, desde: d, hasta: j.pos }); };
    if (que === 'ola') orden.slice(0, -1).forEach((j) => mover(j, -2));
    if (que === 'viento') orden.forEach((j) => mover(j, 2));
    if (que === 'tiburon') mover(primero, -4);
    if (que === 'remolino' && primero.pos !== ultimo.pos) { const a = primero.pos, b = ultimo.pos; movs.push({ jugador: primero.id, desde: a, hasta: b }, { jugador: ultimo.id, desde: b, hasta: a }); primero.pos = b; ultimo.pos = a; }
    if (que === 'lluvia') this.jugadores.forEach((j) => { j.extra = (j.extra || 0) + 1; });
    const regalos = {};
    if (que === 'regalos') this.jugadores.forEach((j) => { regalos[j.id] = this.darObjeto(j); });
    this.avisar({ tipo: 'isla', fase: 'evento', que, nombre: EVENTOS[que].nombre, texto: EVENTOS[que].texto, movs, regalos, primero: primero.id });
    this.cambio();
    this.en(5200, () => this.votacion());
  }
  terminar(ganador) {
    if (this.fase !== 'jugando') return;
    this.fase = 'terminada'; this.etapa = 'fin'; this.fiesta = null; this.espera = null; this.agenda = []; this.voto = null; this.duelo = null;
    this.ganador = ganador.id;
    const orden = this.jugadores.slice().sort((a, b) => (b === ganador) - (a === ganador) || b.pos - a.pos);
    this.resultado = orden.map((j) => ({ id: j.id, nombre: j.nombre, puntos: j.pos }));
    this.avisar({ tipo: 'fin', ganador: ganador.id, texto: `¡${ganador.nombre} llega al faro y gana la Isla Fiesta!` });
    this.cambio();
  }

  // ================================================================ el reloj (cada 100 ms)
  ticRapido() {
    ticFiesta(this);
    if (this.fase !== 'jugando') return;
    const t = this.ahora();
    // bots: votan y usan objetos
    const v = this.voto;
    if (v && !v.cerrada) {
      for (const [id, cuando] of Object.entries(v.bots)) if (t >= cuando && v.votos[id] == null) this.votar(id, Math.floor(this.rng() * 3));
      if (t >= v.hasta) this.cerrarVotacion();
    }
    const e = this.espera;
    if (e) {
      const j = this.jugador(e.id);
      if (j?.bot && !e.usado && !e.pensado && j.objetos.length) {
        e.pensado = true;
        const k = j.objetos.findIndex((o) => o !== 'trampa' || this.jugadores.some((x) => x !== j && x.pos < j.pos && j.pos - x.pos <= 8));
        if (k >= 0 && this.rng() < 0.75) this.usar(j.id, k);
      }
      if (this.espera && t >= this.espera.hasta) this.tirar(this.espera.id);
    }
    const listas = this.agenda.filter((a) => t >= a.t);
    this.agenda = this.agenda.filter((a) => t < a.t);
    for (const a of listas) { try { a.fn(); } catch (err) { console.error('Error en la Isla Fiesta:', err); } }
    this.vigilar(t);
  }
  /** A prueba de atascos: si la isla lleva mucho sin nada pendiente, sigue sola. */
  vigilar(t) {
    const ocupada = this.fiesta || this.espera || this.agenda.length || (this.voto && !this.voto.cerrada);
    if (ocupada) { this.quieta = null; return; }
    this.quieta ??= t;
    if (t - this.quieta > 6000) { this.quieta = null; console.warn('Isla Fiesta parada: se sigue con la siguiente tirada.'); if (this.duelo) this.acabarDuelo(); else if (this.cola.length) this.siguiente(); else this.finRonda(); }
  }
  tic() {}
  emote() { return false; }

  vistaPara(id) {
    return {
      modo: 'isla', fase: this.fase, etapa: this.etapa, ronda: this.ronda, maxRondas: MAX_RONDAS,
      pausado: this.parado, fiesta: this.fiesta ? { juego: this.fiesta.juego, fase: this.fiesta.fase } : null,
      turno: this.espera?.id || null, espera: this.espera ? Math.max(0, this.espera.hasta - this.ahora()) : 0, usado: this.espera?.usado || null,
      voto: this.voto ? { opciones: this.voto.opciones, votos: this.voto.votos, ms: Math.max(0, this.voto.hasta - this.ahora()), cerrada: !!this.voto.cerrada } : null,
      duelo: this.duelo ? { a: this.duelo.a, b: this.duelo.b, juego: this.duelo.juego } : null,
      trampas: this.trampas, cola: this.cola,
      jugadores: this.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje, acabado: j.acabado || 'original', bot: j.bot, conectado: j.conectado, pos: j.pos, dados: j.dados, extra: j.extra || 0, objetos: j.objetos })),
      yo: id, ganador: this.ganador, resultado: this.resultado || null
    };
  }
}
