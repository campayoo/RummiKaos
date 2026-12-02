// partida.js — Una partida en el servidor. ES LA ÚNICA FUENTE DE VERDAD.
// Los clientes solo piden cosas; aquí se decide si se puede y qué pasa.
import { crearMazo, FICHAS_INICIALES, comprobarTurno, puntosMano } from './reglas.js';
import { quizaEvento } from './caos.js';
import { empezarFiesta, accionFiesta, ticFiesta } from './fiesta.js';

export const SEGUNDOS_MOVIMIENTO = 45;
export const SEGUNDOS_RELAMPAGO = 20;
export const SEGUNDOS_MAX_TURNO = 120; // tope por turno aunque vayas haciendo movimientos
export const MAX_MANGA = 2;
export const EMOTES = ['saludar', 'reir', 'aplaudir', 'llorar', 'senalar', 'encoger', 'golpear', 'bailar'];
const ENFRIAMIENTO_EMOTE_MS = 1500;

export class Partida {
  /**
   * @param {Array<{id:string,nombre:string,personaje:string,bot:boolean}>} jugadores
   * @param {{avisar:(evento:object)=>void, cambio:()=>void, ahora?:()=>number, rng?:()=>number}} opciones
   */
  constructor(jugadores, opciones) {
    this.rng = opciones.rng || Math.random;
    this.ahora = opciones.ahora || (() => Date.now());
    this.avisar = opciones.avisar; // evento público (todos lo ven)
    this.cambio = opciones.cambio; // hay que reenviar el estado
    this.privado = opciones.privado || (() => {}); // (jugadorId, evento) solo para uno
    const mazo = crearMazo(this.rng);
    this.todas = new Map(mazo.map((f) => [f.id, f]));
    this.pozo = mazo;
    this.mesa = []; // array de jugadas, cada una array de ids
    this.jugadores = jugadores.map((j) => ({
      ...j, mano: [], manga: [], abierto: false, conectado: true,
      mirada: { yaw: 0, pitch: 0, lean: 0 }, ultimoEmote: 0, acusoEsteTurno: false, espioEsteTurno: false
    }));
    for (const j of this.jugadores) for (let i = 0; i < FICHAS_INICIALES; i++) j.mano.push(this.pozo.pop());
    this.turno = Math.floor(this.rng() * this.jugadores.length);
    this.turnoInicial = this.turno; // cuando vuelve a tocarle a este, se acaba la ronda
    this.ronda = 1;
    this.fase = 'jugando';
    this.ganador = null;
    this.fiesta = null; // minijuego de fin de ronda en marcha (ver fiesta.js)
    this.relampago = 0; // turnos que quedan de ronda relámpago
    this.apagonHasta = 0;
    this.turnosHastaEvento = 5 + Math.floor(this.rng() * 3);
    this.empezarTurno();
  }

  jugador(id) { return this.jugadores.find((j) => j.id === id); }
  get actual() { return this.jugadores[this.turno]; }

  empezarTurno() {
    const t = this.ahora();
    this.inicioTurno = t;
    this.limite = t + this.segundosMovimiento() * 1000;
    this.movidoEsteTurno = false;
    for (const j of this.jugadores) { j.acusoEsteTurno = false; j.espioEsteTurno = false; }
  }

  segundosMovimiento() { return this.relampago > 0 ? SEGUNDOS_RELAMPAGO : SEGUNDOS_MOVIMIENTO; }

  // Turnos que quedan para la fiesta de fin de ronda (contando el que se está jugando)
  turnosParaFiesta() { const n = this.jugadores.length; return ((this.turnoInicial - this.turno + n) % n) || n; }

  // Lo llama el servidor cada segundo
  tic() {
    if (this.fase !== 'jugando' || this.fiesta) return;
    const t = this.ahora();
    if (t >= this.limite || t >= this.inicioTurno + SEGUNDOS_MAX_TURNO * 1000) {
      const j = this.actual;
      if (!this.movidoEsteTurno) this.robar(j);
      this.avisar({ tipo: 'tiempo', jugador: j.id, texto: `¡Se acabó el tiempo de ${j.nombre}!` });
      this.pasarTurno();
    }
  }

  robar(j) {
    const f = this.pozo.pop();
    if (f) j.mano.push(f);
    return f;
  }

  pasarTurno() {
    // Pozo vacío y una vuelta entera sin que nadie juegue: gana quien tenga menos puntos en la mano
    if (!this.pozo.length) {
      this.pasesSinJugar = this.movidoEsteTurno ? 0 : (this.pasesSinJugar || 0) + 1;
      if (this.pasesSinJugar >= this.jugadores.length) {
        const ganador = this.jugadores.slice().sort((a, b) => puntosMano(a.mano.concat(a.manga)) - puntosMano(b.mano.concat(b.manga)))[0];
        this.avisar({ tipo: 'texto', texto: 'Se acabó el pozo y nadie puede jugar: gana quien tiene menos puntos.' });
        this.terminar(ganador);
        return;
      }
    }
    if (this.relampago > 0) this.relampago -= 1;
    this.turno = (this.turno + 1) % this.jugadores.length;
    // ¿han jugado ya los 4? Fin de ronda: ¡minijuego! (el reloj no corre hasta que acabe)
    if (this.turno === this.turnoInicial) { empezarFiesta(this); return; }
    this.empezarTurno();
    this.cambio();
    quizaEvento(this);
  }

  // Al acabar el minijuego sigue el Rummikub, con un turno nuevo y entero
  acabarFiesta() {
    if (!this.fiesta) return;
    this.fiesta = null;
    this.ronda += 1;
    if (this.fase !== 'jugando') return;
    this.empezarTurno();
    this.cambio();
  }

  ocupado(id) { return this.fiesta ? this.error(id, 'Espera a que acabe el minijuego.') : false; }

  error(id, texto) { this.privado(id, { tipo: 'error', texto }); return false; }

  // ---------- Acciones de los jugadores ----------

  jugar(id, mesaNueva) {
    const j = this.jugador(id);
    if (!j || this.fase !== 'jugando') return false;
    if (j !== this.actual) return this.error(id, 'No es tu turno.');
    if (this.fiesta) return this.ocupado(id);
    const r = comprobarTurno(this.mesa, mesaNueva, j.mano, this.todas, j.abierto);
    if (!r.ok) return this.error(id, r.motivo);
    const usadas = new Set(r.usadas);
    j.mano = j.mano.filter((f) => !usadas.has(f.id));
    this.mesa = mesaNueva.map((jugada) => jugada.slice());
    j.abierto = true;
    this.movidoEsteTurno = true;
    this.avisar({ tipo: 'jugada', jugador: id, fichas: r.usadas.length });
    if (j.mano.length === 0) {
      if (j.manga.length) {
        this.avisar({ tipo: 'texto', texto: `${j.nombre} se ha quedado sin fichas… ¡pero tiene fichas en la manga! Le caen 3 de castigo.` });
        j.mano.push(...j.manga); j.manga = [];
        for (let i = 0; i < 3; i++) this.robar(j);
      } else return this.terminar(j);
    }
    // al confirmar la jugada se acaba tu turno
    this.pasarTurno();
    return true;
  }

  // Robar (si no has jugado) o terminar el turno (si ya jugaste)
  robarOPasar(id) {
    const j = this.jugador(id);
    if (!j || this.fase !== 'jugando') return false;
    if (j !== this.actual) return this.error(id, 'No es tu turno.');
    if (this.fiesta) return this.ocupado(id);
    if (!this.movidoEsteTurno) {
      if (!this.robar(j)) this.avisar({ tipo: 'texto', texto: 'El pozo está vacío.' });
      this.avisar({ tipo: 'roba', jugador: id });
    }
    this.pasarTurno();
    return true;
  }

  esconder(id, fichaId) {
    const j = this.jugador(id);
    if (!j || this.fase !== 'jugando') return false;
    if (this.fiesta) return this.ocupado(id);
    if (j.manga.length >= MAX_MANGA) return this.error(id, `Solo caben ${MAX_MANGA} fichas en la manga.`);
    const i = j.mano.findIndex((f) => f.id === fichaId);
    if (i < 0) return this.error(id, 'Esa ficha no está en tu mano.');
    j.manga.push(j.mano.splice(i, 1)[0]);
    // Solo quien te esté mirando en ese momento tiene opciones de verlo
    for (const o of this.jugadores) {
      if (o === j) continue;
      if (this.estaMirando(o, j) && this.rng() < 0.6) this.privado(o.id, { tipo: 'sospecha', jugador: id, texto: `Has visto a ${j.nombre} esconderse algo en la manga…` });
    }
    this.avisar({ tipo: 'gesto', jugador: id, gesto: 'manga' });
    this.cambio();
    return true;
  }

  sacarDeLaManga(id, fichaId) {
    const j = this.jugador(id);
    if (!j || this.fase !== 'jugando') return false;
    const i = j.manga.findIndex((f) => f.id === fichaId);
    if (i < 0) return this.error(id, 'Esa ficha no está en tu manga.');
    j.mano.push(j.manga.splice(i, 1)[0]);
    this.cambio();
    return true;
  }

  acusar(id, objetivoId) {
    const j = this.jugador(id);
    const o = this.jugador(objetivoId);
    if (!j || !o || j === o || this.fase !== 'jugando') return false;
    if (this.fiesta) return this.ocupado(id);
    if (j.acusoEsteTurno) return this.error(id, 'Solo puedes acusar una vez por turno.');
    j.acusoEsteTurno = true;
    if (o.manga.length) {
      const n = o.manga.length;
      o.mano.push(...o.manga); o.manga = [];
      this.robar(o); this.robar(o);
      this.avisar({ tipo: 'acusacion', jugador: id, objetivo: objetivoId, acierto: true, texto: `¡${o.nombre} tenía ${n} ficha(s) en la manga! Las devuelve y roba 2.` });
    } else {
      this.robar(j); this.robar(j);
      this.avisar({ tipo: 'acusacion', jugador: id, objetivo: objetivoId, acierto: false, texto: `${o.nombre} era inocente. ${j.nombre} roba 2 por bocazas.` });
    }
    this.cambio();
    return true;
  }

  // Espiar al vecino: ves 2 fichas suyas al azar, pero puede pillarte
  espiar(id, lado) {
    const j = this.jugador(id);
    if (!j || this.fase !== 'jugando' || (lado !== -1 && lado !== 1)) return false;
    if (this.fiesta) return this.ocupado(id);
    if (j.espioEsteTurno) return this.error(id, 'Ya has espiado este turno.');
    j.espioEsteTurno = true;
    const n = this.jugadores.length;
    const yo = this.jugadores.indexOf(j);
    const vecino = this.jugadores[(yo + (lado === 1 ? 1 : n - 1)) % n];
    const vistas = vecino.mano.slice().sort(() => this.rng() - 0.5).slice(0, 2).map((f) => ({ id: f.id, n: f.n, c: f.c }));
    this.privado(id, { tipo: 'espiado', objetivo: vecino.id, fichas: vistas });
    if (this.rng() < 0.45) this.avisar({ tipo: 'pillado-espiando', jugador: id, objetivo: vecino.id, texto: `¡${vecino.nombre} ha pillado a ${j.nombre} espiando!` });
    return true;
  }

  // ¿Está el jugador o mirando hacia el jugador j? (asientos en círculo, todos mirando al centro)
  estaMirando(o, j) {
    if (this.ahora() < this.apagonHasta) return false; // a oscuras no se ve nada
    const n = this.jugadores.length;
    const pos = (k) => { const a = (2 * Math.PI * k) / n; return [Math.sin(a), Math.cos(a)]; };
    const io = this.jugadores.indexOf(o), ij = this.jugadores.indexOf(j);
    const [ox, oz] = pos(io), [jx, jz] = pos(ij);
    const frente = Math.atan2(-ox, -oz);
    const hacia = Math.atan2(jx - ox, jz - oz);
    let rel = hacia - frente;
    while (rel > Math.PI) rel -= 2 * Math.PI;
    while (rel < -Math.PI) rel += 2 * Math.PI;
    // yaw usa el mismo convenio que el cliente: ángulo atan2(x, z) respecto a mirar al centro
    return Math.abs(rel - o.mirada.yaw) < 0.45;
  }

  // ---------- Minijuego de fin de ronda ----------
  accionFiesta(id, accion, valor) { return accionFiesta(this, id, accion, valor); }

  // Lo llama el servidor cada 100 ms (los minijuegos necesitan precisión)
  ticRapido() { ticFiesta(this); }

  emote(id, nombre) {
    const j = this.jugador(id);
    if (!j || !EMOTES.includes(nombre)) return false;
    const t = this.ahora();
    if (t - j.ultimoEmote < ENFRIAMIENTO_EMOTE_MS) return false;
    j.ultimoEmote = t;
    this.avisar({ tipo: 'emote', jugador: id, emote: nombre });
    return true;
  }

  // Dirección de la mirada (para girar la cabeza del personaje). Se limita a lo que un cuello puede hacer.
  mirar(id, yaw, pitch, lean) {
    const j = this.jugador(id);
    if (!j) return false;
    const lim = (v, m) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);
    j.mirada = { yaw: lim(yaw, 1.3), pitch: lim(pitch, 0.9), lean: lim(lean, 1) };
    return true;
  }

  terminar(ganador) {
    this.fase = 'terminada';
    this.fiesta = null;
    this.ganador = ganador.id;
    this.resultado = this.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, puntos: j === ganador ? 0 : -puntosMano(j.mano.concat(j.manga)) }));
    this.avisar({ tipo: 'fin', ganador: ganador.id, texto: `¡${ganador.nombre} gana la partida!` });
    this.cambio();
    return true;
  }

  // ---------- Lo que ve cada jugador (NUNCA las fichas de otros) ----------
  vistaPara(id) {
    const pub = (f) => ({ id: f.id, n: f.n, c: f.c });
    const yo = this.jugador(id);
    return {
      fase: this.fase,
      turno: this.actual.id,
      limite: this.limite,
      segundos: this.segundosMovimiento(),
      movido: this.movidoEsteTurno,
      pausado: !!this.fiesta,
      fiesta: this.fiesta ? { juego: this.fiesta.juego, fase: this.fiesta.fase } : null,
      ronda: this.ronda,
      turnosParaFiesta: this.turnosParaFiesta(),
      apagon: Math.max(0, this.apagonHasta - this.ahora()),
      pozo: this.pozo.length,
      mesa: this.mesa.map((jug) => jug.map((fid) => pub(this.todas.get(fid)))),
      jugadores: this.jugadores.map((j) => ({
        id: j.id, nombre: j.nombre, personaje: j.personaje, bot: j.bot, conectado: j.conectado,
        fichas: j.mano.length, abierto: j.abierto, mirada: j.mirada
      })),
      mano: yo ? yo.mano.map(pub) : [],
      manga: yo ? yo.manga.map(pub) : [],
      abierto: yo ? yo.abierto : false,
      ganador: this.ganador,
      resultado: this.resultado || null
    };
  }
}
