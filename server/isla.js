// isla.js — El modo Isla Fiesta (como el tablero del Wii Party). El servidor lo decide todo.
// Cada ronda: un minijuego de los 32 → según el puesto, tiras más o menos dados (1º: 3, 2º: 2, 3º y 4º: 1)
// → cada uno avanza por el tablero y le pasa lo que diga su casilla. El primero que llega al faro gana.
// Tiene la misma «forma» que Partida para que fiesta.js funcione igual (avisar, cambio, rng, jugadores…).
import { empezarFiesta, accionFiesta, ticFiesta } from './fiesta.js';
import { CASILLAS, SALTOS, META, MAX_RONDAS, DADOS_POR_PUESTO, TEXTO_CASILLA, zonaDe } from './isla_mapa.js';

export const MS_ESPERA_DADO = 12000; // si no tiras, se tira solo
const MS_PASO = 300, MS_DADO = 1500, MS_CASILLA = 1700, MS_ENTRE = 700;

export class Isla {
  constructor(jugadores, opciones) {
    this.modo = 'isla';
    this.rng = opciones.rng || Math.random;
    this.ahora = opciones.ahora || (() => Date.now());
    this.avisar = opciones.avisar; this.cambio = opciones.cambio; this.privado = opciones.privado || (() => {});
    this.jugadores = jugadores.map((j) => ({ ...j, conectado: true, pos: 0, dados: 1, mirada: { yaw: 0, pitch: 0, lean: 0 } }));
    this.ronda = 1; this.fase = 'jugando'; this.ganador = null; this.fiesta = null;
    this.premioTipo = 'dados';
    this.etapa = 'intro'; // intro · fiesta · tiradas · fin
    this.cola = []; this.espera = null; this.agenda = []; this.ultimoOrden = [];
    this.en(2500, () => empezarFiesta(this));
  }

  jugador(id) { return this.jugadores.find((j) => j.id === id); }
  get parado() { return !!this.fiesta; }
  get actual() { return this.jugador(this.espera?.id) || this.jugadores[0]; }
  en(ms, fn) { this.agenda.push({ t: this.ahora() + ms, fn }); }

  // ------------------------------------------------ el minijuego
  accionFiesta(id, accion, valor) { return accionFiesta(this, id, accion, valor); }
  /** fiesta.js pregunta qué premio da cada puesto: aquí son dados. */
  premioFiesta(j, n, puesto) {
    if (!j) return 0;
    const equipos = !!this.fiesta?.equipos;
    j.dados = equipos ? (puesto === 1 ? 2 : 1) : DADOS_POR_PUESTO[puesto - 1] ?? 1;
    this.ultimoOrden.push(j.id);
    return j.dados;
  }
  acabarFiesta() {
    if (!this.fiesta) return;
    const orden = this.fiesta.orden || this.ultimoOrden;
    this.fiesta = null; this.ultimoOrden = [];
    // tiran en el orden del minijuego: primero el que ganó
    this.cola = orden.filter((id) => this.jugador(id));
    for (const j of this.jugadores) if (!this.cola.includes(j.id)) this.cola.push(j.id);
    this.etapa = 'tiradas';
    this.avisar({ tipo: 'isla', fase: 'tiradas', cola: this.cola, dados: Object.fromEntries(this.jugadores.map((j) => [j.id, j.dados])) });
    this.en(1200, () => this.siguiente());
    this.cambio();
  }

  // ------------------------------------------------ las tiradas
  siguiente() {
    if (this.fase !== 'jugando') return;
    const id = this.cola.shift();
    if (!id) return this.finRonda();
    const j = this.jugador(id);
    this.espera = { id, hasta: this.ahora() + (j.bot ? 900 + this.rng() * 900 : MS_ESPERA_DADO) };
    this.avisar({ tipo: 'isla', fase: 'turno', jugador: id, dados: j.dados, ms: MS_ESPERA_DADO });
    this.cambio();
  }
  /** El jugador pulsa «tirar». */
  tirar(id) {
    if (!this.espera || this.espera.id !== id || this.fase !== 'jugando') return false;
    this.espera = null;
    const j = this.jugador(id);
    const valores = Array.from({ length: j.dados }, () => 1 + Math.floor(this.rng() * 6));
    const total = valores.reduce((a, b) => a + b, 0);
    this.avisar({ tipo: 'isla', fase: 'dados', jugador: id, valores, total });
    this.en(MS_DADO, () => this.mover(j, total, () => this.casilla(j, () => this.en(MS_ENTRE, () => this.siguiente()))));
    this.cambio();
    return true;
  }
  /** Mueve casilla a casilla (n puede ser negativo) y luego llama a `luego`. */
  mover(j, n, luego, como = 'andar') {
    const desde = j.pos, hasta = Math.max(0, Math.min(META, desde + n));
    j.pos = hasta;
    const pasos = Math.abs(hasta - desde);
    this.avisar({ tipo: 'isla', fase: 'mover', jugador: j.id, desde, hasta, como, ms: pasos * MS_PASO + 200, zona: zonaDe(hasta).id });
    this.cambio();
    this.en(pasos * MS_PASO + 350, () => {
      if (j.pos >= META) return this.llegar(j);
      luego();
    });
  }
  /** Lo que pasa al caer en una casilla. */
  casilla(j, luego) {
    if (this.fase !== 'jugando') return;
    const tipo = CASILLAS[j.pos], aviso = (extra = {}) => this.avisar({ tipo: 'isla', fase: 'casilla', jugador: j.id, casilla: j.pos, que: tipo, texto: `${j.nombre}: ${TEXTO_CASILLA[tipo] || ''}`, ...extra });
    const despues = (fn) => this.en(MS_CASILLA, fn);
    switch (tipo) {
      case 'mas': aviso(); return despues(() => this.mover(j, 3, luego));
      case 'menos': aviso(); return despues(() => this.mover(j, -3, luego));
      case 'barco': aviso({ a: SALTOS[j.pos] }); return despues(() => this.mover(j, SALTOS[j.pos] - j.pos, luego, 'barco'));
      case 'tobogan': aviso({ a: SALTOS[j.pos] }); return despues(() => this.mover(j, SALTOS[j.pos] - j.pos, luego, 'tobogan'));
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
  llegar(j) {
    this.avisar({ tipo: 'isla', fase: 'meta', jugador: j.id });
    this.en(2200, () => this.terminar(j));
  }
  finRonda() {
    if (this.ronda >= MAX_RONDAS) {
      const primero = this.jugadores.slice().sort((a, b) => b.pos - a.pos || this.rng() - 0.5)[0];
      this.avisar({ tipo: 'isla', fase: 'ultima', texto: `Se acabaron las ${MAX_RONDAS} rondas: gana quien va más lejos.` });
      return this.en(2000, () => this.terminar(primero));
    }
    this.ronda += 1; this.etapa = 'fiesta';
    this.avisar({ tipo: 'isla', fase: 'ronda', ronda: this.ronda, max: MAX_RONDAS });
    this.cambio();
    this.en(1800, () => empezarFiesta(this));
  }
  terminar(ganador) {
    if (this.fase !== 'jugando') return;
    this.fase = 'terminada'; this.etapa = 'fin'; this.fiesta = null; this.espera = null; this.agenda = [];
    this.ganador = ganador.id;
    const orden = this.jugadores.slice().sort((a, b) => (b === ganador) - (a === ganador) || b.pos - a.pos);
    this.resultado = orden.map((j) => ({ id: j.id, nombre: j.nombre, puntos: j.pos }));
    this.avisar({ tipo: 'fin', ganador: ganador.id, texto: `¡${ganador.nombre} llega al faro y gana la Isla Fiesta!` });
    this.cambio();
  }

  // ------------------------------------------------ el reloj (cada 100 ms)
  ticRapido() {
    ticFiesta(this);
    if (this.fase !== 'jugando') return;
    const t = this.ahora();
    if (this.espera && t >= this.espera.hasta) this.tirar(this.espera.id);
    const listas = this.agenda.filter((a) => t >= a.t);
    this.agenda = this.agenda.filter((a) => t < a.t);
    for (const a of listas) a.fn();
  }
  tic() {}
  emote() { return false; }

  vistaPara(id) {
    return {
      modo: 'isla', fase: this.fase, etapa: this.etapa, ronda: this.ronda, maxRondas: MAX_RONDAS,
      pausado: this.parado, fiesta: this.fiesta ? { juego: this.fiesta.juego, fase: this.fiesta.fase } : null,
      turno: this.espera?.id || null, espera: this.espera ? Math.max(0, this.espera.hasta - this.ahora()) : 0,
      cola: this.cola,
      jugadores: this.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje, acabado: j.acabado || 'original', bot: j.bot, conectado: j.conectado, pos: j.pos, dados: j.dados })),
      yo: id, ganador: this.ganador, resultado: this.resultado || null
    };
  }
}
