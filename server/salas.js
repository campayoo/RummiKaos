// salas.js — Salas con código de 4 letras, jugadores humanos y bots, reconexión.
import { randomBytes, randomInt } from 'node:crypto';
import { Partida } from './partida.js';
import { Isla } from './isla.js';
import { turnoBot, miradaBot } from './bots.js';
import { botFiesta } from './fiesta.js';
import { LISTA_PERSONAJES } from './validar.js';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I para que no se confundan
const MAX_JUGADORES = 4;
import { CATALOGO } from '../client/src/personajes/catalogo.js';

export class Salas {
  constructor(io) {
    this.io = io;
    this.salas = new Map(); // codigo -> sala
    setInterval(() => this.tic(), 1000).unref();
    setInterval(() => this.enviarMiradas(), 100).unref();
    setInterval(() => this.ticRapido(), 100).unref();
  }

  nuevoCodigo() {
    let c;
    do { c = Array.from({ length: 4 }, () => LETRAS[randomInt(LETRAS.length)]).join(''); } while (this.salas.has(c));
    return c;
  }

  crear() {
    const codigo = this.nuevoCodigo();
    const sala = { codigo, jugadores: [], anfitrion: null, partida: null, creada: Date.now(), botTimer: null, modo: 'rummikub', duracion: 'normal' };
    this.salas.set(codigo, sala);
    return sala;
  }

  // Devuelve { sala, jugador } o un error
  unirse(codigo, nombre, personaje, socketId, acabado = 'original') {
    const sala = this.salas.get(codigo);
    if (!sala) return { error: 'Esa sala no existe.' };
    if (sala.partida) return { error: 'La partida ya ha empezado.' };
    if (sala.jugadores.length >= MAX_JUGADORES) return { error: 'La sala está llena.' };
    const jugador = { id: randomBytes(8).toString('hex'), secreto: randomBytes(16).toString('hex'), nombre, personaje, acabado, bot: false, socketId, listo: false };
    sala.jugadores.push(jugador);
    if (!sala.anfitrion) sala.anfitrion = jugador.id;
    return { sala, jugador };
  }

  // Reconexión con el secreto que se guardó el cliente
  reconectar(codigo, secreto, socketId) {
    const sala = this.salas.get(codigo);
    if (!sala || typeof secreto !== 'string') return null;
    const j = sala.jugadores.find((x) => x.secreto === secreto);
    if (!j) return null;
    j.socketId = socketId;
    if (sala.partida) { const pj = sala.partida.jugador(j.id); if (pj) { pj.conectado = true; pj.bot = false; } }
    return { sala, jugador: j };
  }

  salir(sala, jugadorId) {
    const j = sala.jugadores.find((x) => x.id === jugadorId);
    if (!j) return;
    if (!sala.partida) {
      sala.jugadores = sala.jugadores.filter((x) => x !== j);
      if (sala.anfitrion === j.id) sala.anfitrion = sala.jugadores[0]?.id || null;
      if (!sala.jugadores.length) this.salas.delete(sala.codigo);
    } else {
      // en partida: un bot le sustituye hasta que vuelva
      const pj = sala.partida.jugador(j.id);
      if (pj) { pj.conectado = false; pj.bot = true; }
      j.socketId = null;
      this.programarBot(sala);
      if (sala.jugadores.every((x) => !x.socketId)) setTimeout(() => { if (sala.jugadores.every((x) => !x.socketId)) this.salas.delete(sala.codigo); }, 5 * 60 * 1000);
    }
    this.enviarSala(sala);
  }

  empezar(sala, quienId, modo = sala.modo) {
    if (sala.partida) return 'La partida ya ha empezado.';
    if (sala.anfitrion !== quienId) return 'Solo el anfitrión puede empezar.';
    // rellenar con bots
    // los bots son personajes del catálogo al azar que nadie haya elegido
    const usados = new Set(sala.jugadores.map((j) => j.personaje));
    const libres = LISTA_PERSONAJES.filter((k) => !usados.has(k));
    while (sala.jugadores.length < MAX_JUGADORES) {
      const personaje = libres.splice(randomInt(libres.length), 1)[0] || 'platano';
      sala.jugadores.push({ id: randomBytes(8).toString('hex'), secreto: null, nombre: (CATALOGO[personaje]?.nombre || 'Bot').slice(0, 16), personaje, acabado: ['original', 'original', 'noche', 'cromo', 'oro', 'neon'][randomInt(6)], bot: true, socketId: null });
    }
    sala.modo = modo === 'isla' ? 'isla' : 'rummikub';
    const Clase = sala.modo === 'isla' ? Isla : Partida;
    sala.partida = new Clase(sala.jugadores.map(({ id, nombre, personaje, acabado, bot }) => ({ id, nombre, personaje, acabado, bot })), {
      avisar: (ev) => this.io.to(sala.codigo).emit('evento', ev),
      privado: (id, ev) => { const j = sala.jugadores.find((x) => x.id === id); if (j && j.socketId) this.io.to(j.socketId).emit('evento', ev); },
      cambio: () => { this.enviarEstado(sala); this.programarBot(sala); },
      duracion: sala.duracion
    });
    this.enviarEstado(sala);
    this.programarBot(sala);
    return null;
  }

  programarBot(sala) {
    const p = sala.partida;
    if (!p || p.modo === 'isla' || p.fase !== 'jugando' || !p.actual.bot || sala.botTimer || p.parado) return;
    sala.botTimer = setTimeout(() => {
      sala.botTimer = null;
      if (p.parado) return; // al acabar el minijuego, cambio() vuelve a programarlo
      try { turnoBot(p, p.actual); } catch (e) { console.error('Error en bot:', e); p.robarOPasar(p.actual.id); }
    }, 2500 + randomInt(3000));
  }

  // Minijuegos de fin de ronda: avanzan sus fases y los bots juegan
  ticRapido() {
    for (const sala of this.salas.values()) {
      const p = sala.partida;
      if (!p || (!p.fiesta && !p.ultima && p.modo !== 'isla')) continue;
      try {
        if (p.fiesta) for (const j of p.jugadores) if (j.bot) botFiesta(p, j);
        p.ticRapido();
      } catch (e) { console.error('Error en el minijuego:', e); p.acabarFiesta(); }
    }
  }

  tic() {
    for (const sala of this.salas.values()) {
      if (sala.partida) { try { sala.partida.tic(); } catch (e) { console.error('Error en tic:', e); } }
      // borrar salas abandonadas en el lobby más de 1 h
      if (!sala.partida && Date.now() - sala.creada > 60 * 60 * 1000) this.salas.delete(sala.codigo);
    }
  }

  // Miradas: 10 veces por segundo, solo las de esa sala
  enviarMiradas() {
    const t = Date.now();
    for (const sala of this.salas.values()) {
      const p = sala.partida;
      if (!p || p.fase !== 'jugando' || p.modo === 'isla') continue;
      for (const j of p.jugadores) if (j.bot) j.mirada = miradaBot(p, j, t);
      this.io.to(sala.codigo).volatile.emit('miradas', p.jugadores.map((j) => [j.id, +j.mirada.yaw.toFixed(3), +j.mirada.pitch.toFixed(3), +j.mirada.lean.toFixed(2)]));
    }
  }

  enviarSala(sala) {
    this.io.to(sala.codigo).emit('sala', {
      codigo: sala.codigo,
      anfitrion: sala.anfitrion,
      empezada: !!sala.partida, modo: sala.modo, duracion: sala.duracion,
      jugadores: sala.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje, acabado: j.acabado || 'original', bot: j.bot, conectado: !!j.socketId || j.bot }))
    });
  }

  enviarEstado(sala) {
    if (!sala.partida) return;
    for (const j of sala.jugadores) if (j.socketId) this.io.to(j.socketId).emit('estado', sala.partida.vistaPara(j.id));
  }
}
