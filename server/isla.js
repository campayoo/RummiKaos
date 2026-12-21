// isla.js — El modo Isla Fiesta (al estilo de los tableros de fiesta de consola). El servidor lo decide todo.
// Cada ronda:
//   1. votación: salen 3 minijuegos y cada uno vota el suyo (la ruleta decide los empates)
//      (algunas rondas son un reto especial: 2 contra 2, o todos contra el líder)
//   2. el minijuego: según el puesto, tiras más o menos dados (1º: 3, 2º: 2, 3º y 4º: 1; empate = mismo premio)
//   3. las tiradas: antes de tirar puedes usar un objeto; avanzas (en los cruces eliges camino)
//      y te pasa lo que diga tu casilla: desafíos, cofres, preguntas, tienda, apuestas, cañón, teletransporte…
//      Si caes donde hay otro jugador: ¡duelo! (el que gana avanza 3 y el otro retrocede 3)
//   4. cada 3 rondas, un evento para todos (ola gigante, tiburón, lluvia de dados, el volcán ruge…)
//   5. la última ronda, dados dobles
// Para ganar hay que llegar a la cima del volcán y superar su desafío (si fallas, la lava te hace resbalar).
// Si se acaban las rondas, gana el que esté más cerca de la cima.
// Tiene la misma «forma» que Partida para que fiesta.js funcione igual (avisar, cambio, rng, jugadores…).
import { empezarFiesta, accionFiesta, ticFiesta, MINIJUEGOS } from './fiesta.js';
import { JUEGOS2 } from './fiesta2.js';
import {
  NODOS, SALIDA, META, DIST, CRUCES, caminoHasta, progreso, DADOS_POR_PUESTO, DURACIONES, TEXTO_CASILLA, zonaDe, SALTO,
  OBJETOS, LISTA_OBJETOS, MAX_OBJETOS, EVENTOS, LISTA_EVENTOS, CADA_EVENTO, RETOS, JUEGOS_DUELO, DESAFIO, PREGUNTAS
} from './isla_mapa.js';

export const MS_ESPERA_DADO = 15000; // si no tiras, se tira solo
export const MS_VOTACION = 10000;
export const MS_ELEGIR = 10000; // para elegir camino, cofre, objeto…
const MS_PASO = 300, MS_DADO = 1500, MS_CASILLA = 1700, MS_ENTRE = 700, MS_RULETA = 3600, MS_GANA = 1500, MS_GOLPE = 1600, PREMIO_DUELO = 3;
const MS_COMO = { barco: 2600, canon: 1900, tele: 1700, tobogan: 1300, viento: 900, rayo: 900, cambio: 1300 };

export class Isla {
  constructor(jugadores, opciones) {
    this.modo = 'isla';
    this.rng = opciones.rng || Math.random;
    this.ahora = opciones.ahora || (() => Date.now());
    this.avisar = opciones.avisar; this.cambio = opciones.cambio; this.privado = opciones.privado || (() => {});
    this.duracion = DURACIONES[opciones.duracion] ? opciones.duracion : 'normal';
    this.maxRondas = DURACIONES[this.duracion].rondas;
    this.jugadores = jugadores.map((j) => ({ ...j, conectado: true, pos: SALIDA, hist: [], pref: {}, dados: 1, extra: 0, objetos: [], mirada: { yaw: 0, pitch: 0, lean: 0 } }));
    this.ronda = 1; this.fase = 'jugando'; this.ganador = null; this.fiesta = null;
    this.premioTipo = 'dados';
    this.etapa = 'intro'; // intro · reto · votacion · fiesta · tiradas · duelo · evento · fin
    this.cola = []; this.espera = null; this.agenda = []; this.voto = null; this.duelo = null; this.trampas = {}; this.pide = null; this.reto = null;
    this.preguntasHechas = [];
    this.en(3000, () => this.empezarRonda());
  }

  jugador(id) { return this.jugadores.find((j) => j.id === id); }
  get parado() { return !!this.fiesta; }
  get actual() { return this.jugador(this.espera?.id) || this.jugadores[0]; }
  en(ms, fn) { this.agenda.push({ t: this.ahora() + ms, fn }); }
  nombre(id) { return this.jugador(id)?.nombre || ''; }
  azar(lista) { return lista[Math.floor(this.rng() * lista.length)]; }
  /** De más adelantado (menos casillas hasta la cima) a más atrasado. */
  porCarrera() { return this.jugadores.slice().sort((a, b) => DIST[a.pos] - DIST[b.pos] || this.rng() - 0.5); }
  get ultimaRonda() { return this.ronda >= this.maxRondas; }

  // ================================================================ 1. votación del minijuego (y retos especiales)
  empezarRonda() {
    if (this.fase !== 'jugando') return;
    this.reto = null;
    const n = this.jugadores.length;
    if (this.ultimaRonda) {
      this.avisar({ tipo: 'isla', fase: 'anuncio', que: 'ultima', titulo: '¡Última ronda!', texto: 'Dados dobles para todos: es ahora o nunca.' });
      return this.en(2600, () => this.votacion());
    }
    if (this.ronda % 4 === 2 && n >= 4) {
      const ids = this.jugadores.map((j) => j.id).sort(() => this.rng() - 0.5);
      this.reto = { que: 'dos', equipos: [ids.slice(0, 2), ids.slice(2, 4)] };
    } else if (this.ronda % 4 === 0 && n >= 3) {
      this.reto = { que: 'lider', lider: this.porCarrera()[0].id };
    }
    if (!this.reto) return this.votacion();
    this.etapa = 'reto';
    this.avisar({ tipo: 'isla', fase: 'reto', ...this.reto, titulo: RETOS[this.reto.que].nombre, texto: RETOS[this.reto.que].texto });
    this.cambio();
    this.en(3600, () => this.votacion());
  }
  votacion() {
    if (this.fase !== 'jugando') return;
    this.jugadosFiesta ??= [];
    let libres = MINIJUEGOS.filter((m) => !this.jugadosFiesta.includes(m) && !JUEGOS2[m]?.equipos);
    if (libres.length < 3) { this.jugadosFiesta = []; libres = MINIJUEGOS.filter((m) => !JUEGOS2[m]?.equipos); }
    const opciones = [];
    while (opciones.length < 3) opciones.push(libres.splice(Math.floor(this.rng() * libres.length), 1)[0]);
    this.etapa = 'votacion';
    this.voto = { opciones, votos: {}, hasta: this.ahora() + MS_VOTACION, bots: {} };
    for (const j of this.jugadores) if (j.bot) this.voto.bots[j.id] = this.ahora() + 1200 + this.rng() * 4000;
    this.avisar({ tipo: 'isla', fase: 'votacion', opciones, ms: MS_VOTACION, ronda: this.ronda, reto: this.reto });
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
    const k = empate ? this.azar(empatados) : empatados[0], juego = v.opciones[k];
    const ms = empate ? MS_RULETA : MS_GANA;
    this.jugadosFiesta.push(juego);
    this.avisar({ tipo: 'isla', fase: 'elegido', k, juego, cuenta, empate, empatados, ms });
    this.en(ms, () => { this.voto = null; this.etapa = 'fiesta'; empezarFiesta(this, juego, null, this.reto ? RETOS[this.reto.que].nombre : `Ronda ${this.ronda}: ¡a jugar!`, true); });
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
    let dados = DADOS_POR_PUESTO[puesto - 1] ?? 1;
    const r = this.reto, P = this.fiesta?.puestosDe || {};
    if (r?.que === 'dos') {
      const nota = (eq) => [eq.reduce((s, id) => s + (P[id] ?? 4), 0), Math.min(...eq.map((id) => P[id] ?? 4))];
      const [a, b] = r.equipos.map(nota);
      const gana = a[0] !== b[0] ? (a[0] < b[0] ? 0 : 1) : a[1] !== b[1] ? (a[1] < b[1] ? 0 : 1) : -1;
      r.gana = gana;
      dados = gana < 0 ? 2 : r.equipos[gana].includes(j.id) ? 3 : 1;
    } else if (r?.que === 'lider') {
      r.ganaLider = P[r.lider] === 1;
      dados = r.ganaLider ? (j.id === r.lider ? 4 : 1) : (j.id === r.lider ? 1 : 2);
    }
    j.dados = dados + (j.extra || 0) + DURACIONES[this.duracion].dadoExtra;
    if (this.ultimaRonda) j.dados *= 2;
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
    this.avisar({ tipo: 'isla', fase: 'tiradas', cola: this.cola, dados: Object.fromEntries(this.jugadores.map((j) => [j.id, j.dados])), reto: this.reto });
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
    if (que === 'trampa') { if (j.pos !== SALIDA && j.pos !== META) { this.trampas[j.pos] = j.id; texto = `${j.nombre} deja una trampa en su casilla.`; } }
    if (que === 'rayo') {
      const primero = this.porCarrera().find((o) => o !== j);
      if (primero && primero.pos !== SALIDA) {
        const mov = this.moverYa(primero, -4);
        texto = `¡A ${primero.nombre} le cae un rayo! Retrocede 4.`;
        if (mov) this.avisar({ tipo: 'isla', fase: 'mover', jugador: primero.id, ruta: mov.ruta, atras: true, como: 'rayo', ms: 900 });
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
    this.en(MS_DADO, () => this.mover(j, total, () => this.casilla(j, () => this.quizaDuelo(j, () => this.en(MS_ENTRE, () => this.siguiente()))), 'andar', true));
    this.cambio();
    return true;
  }

  // ------------------------------------------------ moverse por el grafo
  /** Calcula (y aplica) n pasos hacia delante. Si `elegir` y llega a un cruce con pasos de sobra, se para ahí. */
  rutaAdelante(j, n, elegir, primero = null) {
    const ruta = [j.pos]; let q = n;
    while (q > 0 && j.pos !== META) {
      const sig = NODOS[j.pos].sig; if (!sig.length) break;
      let s;
      if (sig.length > 1) {
        if (primero != null && sig.includes(primero)) { s = primero; primero = null; }
        else if (elegir) return { ruta, quedan: q, cruce: j.pos };
        else s = sig.includes(j.pref[j.pos]) ? j.pref[j.pos] : this.azar(sig);
      } else s = sig[0];
      j.hist.push(j.pos); j.pos = s; ruta.push(s); q--;
    }
    return { ruta, quedan: 0, cruce: null };
  }
  /** n pasos hacia atrás, por donde vino. */
  rutaAtras(j, n) {
    const ruta = [j.pos];
    for (let k = 0; k < n && j.pos !== SALIDA; k++) {
      j.pos = j.hist.length ? j.hist.pop() : (NODOS[j.pos].ant[0] ?? SALIDA);
      ruta.push(j.pos);
    }
    return ruta;
  }
  /** Lo pone en una casilla cualquiera (teletransporte, cambios): su «camino» pasa a ser el más corto hasta allí. */
  ponerEn(j, id) {
    const i = j.hist.indexOf(id);
    j.hist = i >= 0 ? j.hist.slice(0, i) : caminoHasta(id).slice(0, -1);
    j.pos = id;
  }
  /** Movimiento inmediato (para eventos y castigos): sin cruces que elegir; nunca llega a la meta. */
  moverYa(j, n) {
    const desde = j.pos;
    const ruta = n > 0 ? this.rutaAdelante(j, n, false).ruta : this.rutaAtras(j, -n);
    if (j.pos === META) { j.pos = ruta[ruta.length - 2] ?? desde; j.hist.pop(); ruta.pop(); }
    return j.pos !== desde ? { jugador: j.id, ruta, atras: n < 0 } : null;
  }
  /** Mueve casilla a casilla (n puede ser negativo) y luego llama a `luego`. En los cruces pregunta por dónde. */
  mover(j, n, luego, como = 'andar', elegir = false, primero = null) {
    if (!n) return luego();
    const atras = n < 0;
    const { ruta, quedan, cruce } = atras ? { ruta: this.rutaAtras(j, -n), quedan: 0, cruce: null } : this.rutaAdelante(j, n, elegir, primero);
    const pasos = ruta.length - 1;
    const salto = MS_COMO[como] && como !== 'viento' && como !== 'rayo';
    const ms = salto ? MS_COMO[como] : pasos * MS_PASO + 200;
    if (pasos) this.avisar({ tipo: 'isla', fase: 'mover', jugador: j.id, ruta, atras, como, ms, zona: zonaDe(j.pos).id });
    this.cambio();
    // retroceder lleva su animación (golpe al empezar y mareo al acabar): se le da ese tiempo
    const espera = pasos ? ms + 150 + (atras && como !== 'cambio' ? MS_GOLPE : 0) : 0;
    this.en(espera, () => {
      if (j.pos === META) return this.llegar(j, luego);
      if (cruce != null) return this.pedirCruce(j, cruce, (k) => this.mover(j, quedan, luego, como, true, k));
      luego();
    });
  }
  darObjeto(j, que = this.azar(LISTA_OBJETOS)) {
    if (j.objetos.length >= MAX_OBJETOS) return null;
    j.objetos.push(que); return que;
  }

  // ------------------------------------------------ elegir: camino, cofre, objeto, respuesta, cara o cruz, desafío
  /** Le pide algo a un jugador. Los bots contestan solos; si un humano no contesta a tiempo, se elige por él. */
  pedir(j, que, datos, resolver, ms = MS_ELEGIR) {
    this.pide = { id: j.id, que, datos, resolver, hasta: this.ahora() + (j.bot ? 1100 + this.rng() * 1300 : ms), ms };
    this.avisar({ tipo: 'isla', fase: 'pide', que, jugador: j.id, ms, ...datos });
    this.cambio();
  }
  responder(id, que, valor) {
    const p = this.pide;
    if (!p || p.id !== id || p.que !== que) return false;
    this.pide = null;
    p.resolver(valor);
    this.cambio();
    return true;
  }
  /** Lo que «elige» un bot (o el tiempo, si un humano no contesta). */
  eleccionAuto(p, bot) {
    switch (p.que) {
      case 'cruce': return bot && this.rng() < 0.6 ? 0 : Math.floor(this.rng() * 2); // a los bots les gustan los atajos
      case 'desafio': return bot ? Math.floor(this.rng() * (p.datos.margen * 2.6)) : 9999;
      case 'pregunta': return bot ? (this.rng() < 0.65 ? p.correcta : (p.correcta + 1) % 3) : -1;
      case 'apuesta': return Math.floor(this.rng() * 2);
      default: return Math.floor(this.rng() * 3);
    }
  }
  pedirCruce(j, cruce, luego) {
    const opciones = CRUCES[cruce] || NODOS[cruce].sig.map((a) => ({ a, nombre: 'Camino', texto: '' }));
    this.pedir(j, 'cruce', { casilla: cruce, opciones }, (k) => {
      const op = opciones[Number.isInteger(k) && opciones[k] ? k : 0];
      j.pref[cruce] = op.a;
      this.avisar({ tipo: 'isla', fase: 'elegido-camino', jugador: j.id, casilla: cruce, a: op.a, nombre: op.nombre, texto: `${j.nombre} va por ${op.nombre.toLowerCase()}.` });
      luego(op.a);
    });
  }
  /** El desafío de reflejos: hay que parar una aguja en el centro. `jefe` = el del volcán, más difícil. */
  desafio(j, jefe, luego) {
    const margen = jefe ? DESAFIO.margenJefe : DESAFIO.margen;
    this.pedir(j, 'desafio', { periodo: jefe ? DESAFIO.periodo * 0.8 : DESAFIO.periodo, margen, jefe }, (v) => {
      const error = Number.isFinite(v) ? Math.max(0, Math.round(v)) : 9999;
      luego(error <= margen, error);
    }, DESAFIO.ms);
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
    const tipo = NODOS[j.pos].tipo, aviso = (extra = {}) => this.avisar({ tipo: 'isla', fase: 'casilla', jugador: j.id, casilla: j.pos, que: tipo, texto: `${j.nombre}: ${TEXTO_CASILLA[tipo] || ''}`, ...extra });
    const despues = (fn) => this.en(MS_CASILLA, fn);
    const resultado = (texto, extra = {}) => this.avisar({ tipo: 'isla', fase: 'resultado', jugador: j.id, texto, ...extra });
    switch (tipo) {
      case 'mas': aviso(); return despues(() => this.mover(j, 3, luego, 'super'));
      case 'menos': aviso(); return despues(() => this.mover(j, -3, luego));
      case 'barco': case 'canon': aviso(); return despues(() => this.mover(j, SALTO[tipo], luego, tipo));
      case 'tobogan': aviso(); return despues(() => this.mover(j, SALTO.tobogan, luego, 'tobogan'));
      case 'regalo': {
        const que = this.darObjeto(j);
        aviso({ objeto: que, texto: que ? `${j.nombre} se lleva: ${OBJETOS[que].nombre}.` : `${j.nombre} ya lleva ${MAX_OBJETOS} objetos: no le cabe más.` });
        this.cambio();
        return despues(luego);
      }
      case 'tienda': {
        if (j.objetos.length >= MAX_OBJETOS) { aviso({ texto: `${j.nombre} ya lleva ${MAX_OBJETOS} objetos: no le cabe más.` }); return despues(luego); }
        const oferta = LISTA_OBJETOS.slice().sort(() => this.rng() - 0.5).slice(0, 3);
        aviso();
        return despues(() => this.pedir(j, 'tienda', { oferta }, (k) => {
          const que = this.darObjeto(j, oferta[Number.isInteger(k) && oferta[k] ? k : 0]);
          resultado(`${j.nombre} se lleva: ${OBJETOS[que]?.nombre || 'nada'}.`, { objeto: que });
          this.en(1400, luego);
        }));
      }
      case 'cofres': {
        const premios = ['mas5', 'objeto', 'menos3'].sort(() => this.rng() - 0.5);
        aviso();
        return despues(() => this.pedir(j, 'cofres', {}, (k) => {
          const i = Number.isInteger(k) && k >= 0 && k <= 2 ? k : 0, que = premios[i];
          const obj = que === 'objeto' ? this.darObjeto(j) : null;
          const texto = que === 'mas5' ? `¡${j.nombre} abre el cofre bueno! +5 casillas.` : que === 'objeto' ? (obj ? `${j.nombre} encuentra: ${OBJETOS[obj].nombre}.` : `Un objeto… pero a ${j.nombre} no le cabe.`) : `¡Un cangrejo! ${j.nombre} retrocede 3.`;
          resultado(texto, { k: i, premios, objeto: obj });
          this.en(2200, () => (que === 'mas5' ? this.mover(j, 5, luego, 'super') : que === 'menos3' ? this.mover(j, -3, luego) : luego()));
        }));
      }
      case 'pregunta': {
        let libres = PREGUNTAS.map((_, i) => i).filter((i) => !this.preguntasHechas.includes(i));
        if (!libres.length) { this.preguntasHechas = []; libres = PREGUNTAS.map((_, i) => i); }
        const n = this.azar(libres); this.preguntasHechas.push(n);
        const [texto, opciones, correcta] = PREGUNTAS[n];
        aviso();
        return despues(() => {
          this.pedir(j, 'pregunta', { pregunta: texto, opciones }, (k) => {
            const bien = k === correcta;
            resultado(bien ? `¡Correcto! ${j.nombre} avanza 3.` : `¡Fallo! Era «${opciones[correcta]}». ${j.nombre} retrocede 2.`, { bien, correcta, k });
            this.en(2000, () => this.mover(j, bien ? 3 : -2, luego, bien ? 'super' : 'andar'));
          });
          this.pide.correcta = correcta; // solo lo sabe el servidor (para los bots)
        });
      }
      case 'apuesta': {
        const rival = this.azar(this.jugadores.filter((o) => o !== j));
        if (!rival) { aviso(); return despues(luego); }
        aviso({ con: rival.id, texto: `${j.nombre} apuesta 3 casillas contra ${rival.nombre}: ¿cara o cruz?` });
        return despues(() => this.pedir(j, 'apuesta', { rival: rival.id }, (k) => {
          const pide = k === 1 ? 1 : 0, sale = this.rng() < 0.5 ? 0 : 1, gana = pide === sale;
          const [g, p] = gana ? [j, rival] : [rival, j];
          resultado(`Sale ${sale ? 'cruz' : 'cara'}: ¡gana ${g.nombre}! Avanza 3 y ${p.nombre} retrocede 3.`, { sale, pide, gana, rival: rival.id });
          this.en(2600, () => {
            const mov = this.moverYa(p, -3);
            if (mov) this.avisar({ tipo: 'isla', fase: 'mover', jugador: p.id, ...mov, como: 'viento', ms: 900 });
            this.cambio();
            this.en(1200, () => {
              if (g === j) return this.mover(j, 3, luego, 'super');
              const m = this.moverYa(g, 3);
              if (m) this.avisar({ tipo: 'isla', fase: 'mover', ...m, como: 'super', ms: 1100 });
              this.cambio(); this.en(1300, luego);
            });
          });
        }));
      }
      case 'desafio': {
        aviso();
        return despues(() => this.desafio(j, false, (bien, error) => {
          resultado(bien ? `¡Clavado! (${error} ms) ${j.nombre} avanza 4.` : `Casi… (${error >= 9999 ? 'no paró' : error + ' ms'}). Se queda donde está.`, { bien, error });
          this.en(1800, () => (bien ? this.mover(j, 4, luego, 'super') : luego()));
        }));
      }
      case 'tele': {
        const opciones = NODOS.filter((n) => n.id !== META && n.id !== j.pos && DIST[n.id] >= 6 && n.tipo !== 'tele').map((n) => n.id);
        const a = this.azar(opciones), desde = j.pos;
        aviso();
        return despues(() => {
          this.ponerEn(j, a);
          this.avisar({ tipo: 'isla', fase: 'mover', jugador: j.id, ruta: [desde, a], atras: DIST[a] > DIST[desde], como: 'tele', ms: MS_COMO.tele, zona: zonaDe(a).id });
          this.cambio();
          this.en(MS_COMO.tele + 300, luego);
        });
      }
      case 'dado': {
        const v = 1 + Math.floor(this.rng() * 6);
        aviso({ valores: [v] });
        return despues(() => { this.avisar({ tipo: 'isla', fase: 'dados', jugador: j.id, valores: [v], total: v, extra: true }); this.en(MS_DADO, () => this.mover(j, v, luego, 'andar', true)); });
      }
      case 'cambio': {
        const delante = this.jugadores.filter((o) => o !== j && DIST[o.pos] < DIST[j.pos]).sort((a, b) => DIST[b.pos] - DIST[a.pos])[0];
        if (!delante) { aviso({ texto: `${j.nombre} va primero: no hay nadie con quien cambiarse.` }); return despues(luego); }
        aviso({ con: delante.id });
        return despues(() => {
          const [pa, ha] = [j.pos, j.hist], [pb, hb] = [delante.pos, delante.hist];
          j.pos = pb; j.hist = hb.slice(); delante.pos = pa; delante.hist = ha.slice();
          this.avisar({ tipo: 'isla', fase: 'cambio', a: j.id, b: delante.id, posA: j.pos, posB: delante.pos });
          this.cambio();
          this.en(1600, luego);
        });
      }
      case 'tormenta': {
        aviso();
        return despues(() => {
          const movs = this.jugadores.filter((o) => o !== j).map((o) => this.moverYa(o, -2)).filter(Boolean);
          for (const m of movs) this.avisar({ tipo: 'isla', fase: 'mover', ...m, como: 'viento', ms: 800 });
          this.cambio();
          this.en(movs.length ? 1300 : 200, luego);
        });
      }
      default: aviso(); return this.en(500, luego);
    }
  }

  // ------------------------------------------------ duelos: caes donde hay otro
  quizaDuelo(j, luego) {
    if (this.fase !== 'jugando') return;
    const otro = j.pos !== SALIDA && j.pos !== META && this.jugadores.find((o) => o !== j && o.pos === j.pos);
    if (!otro) return luego();
    const libres = JUEGOS_DUELO.filter((m) => !JUEGOS2[m]?.equipos && m !== this.ultimoDuelo);
    const juego = this.azar(libres);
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
    // primero retrocede el que pierde y luego avanza el que gana (si llega a la cima, le toca el desafío del volcán)
    this.en(1400, () => {
      const mov = this.moverYa(p, -PREMIO_DUELO);
      if (mov) this.avisar({ tipo: 'isla', fase: 'mover', ...mov, como: 'viento', ms: 800 });
      this.cambio();
      this.en(1000, () => this.mover(g, PREMIO_DUELO, d.luego, 'super'));
    });
  }

  /** Llega a la cima: el volcán despierta. Si supera su desafío, gana; si no, la lava le hace resbalar. */
  llegar(j, luego) {
    if (this.fase !== 'jugando') return;
    this.avisar({ tipo: 'isla', fase: 'jefe', jugador: j.id, texto: `¡${j.nombre} llega a la cima y el volcán despierta! Para la aguja en el centro para ganar.` });
    this.cambio();
    this.en(2400, () => this.desafio(j, true, (bien, error) => {
      if (bien) {
        this.avisar({ tipo: 'isla', fase: 'meta', jugador: j.id, error });
        return this.en(3400, () => this.terminar(j));
      }
      this.avisar({ tipo: 'isla', fase: 'resultado', jugador: j.id, bien: false, error, erupcion: true, texto: `¡Erupción! ${j.nombre} falla (${error >= 9999 ? 'no paró' : error + ' ms'}) y la lava le hace resbalar 5 casillas.` });
      this.cambio();
      this.en(2000, () => this.mover(j, -5, luego, 'tobogan'));
    }));
  }

  // ================================================================ 4. fin de ronda y eventos
  finRonda() {
    if (this.ultimaRonda) {
      const primero = this.porCarrera()[0];
      this.avisar({ tipo: 'isla', fase: 'ultima', texto: `Se acabaron las ${this.maxRondas} rondas: gana quien está más cerca de la cima.` });
      return this.en(2200, () => this.terminar(primero));
    }
    this.ronda += 1;
    this.avisar({ tipo: 'isla', fase: 'ronda', ronda: this.ronda, max: this.maxRondas, lider: this.porCarrera()[0].id });
    this.cambio();
    if ((this.ronda - 1) % CADA_EVENTO === 0) return this.en(1800, () => this.evento());
    this.en(1800, () => this.empezarRonda());
  }
  evento(que = this.azar(LISTA_EVENTOS)) {
    if (this.fase !== 'jugando') return;
    this.etapa = 'evento';
    const orden = this.porCarrera();
    const primero = orden[0], ultimo = orden[orden.length - 1];
    const movs = [];
    const mover = (j, n) => { const m = this.moverYa(j, n); if (m) movs.push(m); };
    if (que === 'ola') orden.slice(0, -1).forEach((j) => mover(j, -2));
    if (que === 'viento') orden.forEach((j) => mover(j, 2));
    if (que === 'tiburon') mover(primero, -4);
    if (que === 'erupcion') this.jugadores.filter((j) => NODOS[j.pos].zona === 'volcan').forEach((j) => mover(j, -3));
    if (que === 'remolino' && primero.pos !== ultimo.pos) {
      const [pa, ha] = [primero.pos, primero.hist], [pb, hb] = [ultimo.pos, ultimo.hist];
      primero.pos = pb; primero.hist = hb.slice(); ultimo.pos = pa; ultimo.hist = ha.slice();
      movs.push({ jugador: primero.id, ruta: [pa, pb], atras: true, salto: true }, { jugador: ultimo.id, ruta: [pb, pa], atras: false, salto: true });
    }
    if (que === 'lluvia') this.jugadores.forEach((j) => { j.extra = (j.extra || 0) + 1; });
    const regalos = {};
    if (que === 'regalos') this.jugadores.forEach((j) => { regalos[j.id] = this.darObjeto(j); });
    this.avisar({ tipo: 'isla', fase: 'evento', que, nombre: EVENTOS[que].nombre, texto: EVENTOS[que].texto, movs, regalos, primero: primero.id });
    this.cambio();
    this.en(5200, () => this.empezarRonda());
  }
  terminar(ganador) {
    if (this.fase !== 'jugando') return;
    this.fase = 'terminada'; this.etapa = 'fin'; this.fiesta = null; this.espera = null; this.agenda = []; this.voto = null; this.duelo = null; this.pide = null;
    this.ganador = ganador.id;
    const orden = this.jugadores.slice().sort((a, b) => (b === ganador) - (a === ganador) || DIST[a.pos] - DIST[b.pos]);
    this.resultado = orden.map((j) => ({ id: j.id, nombre: j.nombre, puntos: Math.round(progreso(j.pos) * 100) }));
    this.avisar({ tipo: 'fin', ganador: ganador.id, texto: ganador.pos === META ? `¡${ganador.nombre} conquista el volcán y gana la Isla Fiesta!` : `¡${ganador.nombre} es quien llega más alto y gana la Isla Fiesta!` });
    this.cambio();
  }

  // ================================================================ el reloj (cada 100 ms)
  ticRapido() {
    ticFiesta(this);
    if (this.fase !== 'jugando') return;
    const t = this.ahora();
    // bots: votan, eligen y usan objetos
    const v = this.voto;
    if (v && !v.cerrada) {
      for (const [id, cuando] of Object.entries(v.bots)) if (t >= cuando && v.votos[id] == null) this.votar(id, Math.floor(this.rng() * 3));
      if (t >= v.hasta) this.cerrarVotacion();
    }
    const p = this.pide;
    if (p && t >= p.hasta) { const bot = !!this.jugador(p.id)?.bot; this.responder(p.id, p.que, this.eleccionAuto(p, bot)); }
    const e = this.espera;
    if (e) {
      const j = this.jugador(e.id);
      if (j?.bot && !e.usado && !e.pensado && j.objetos.length) {
        e.pensado = true;
        const k = j.objetos.findIndex((o) => o !== 'trampa' || this.jugadores.some((x) => x !== j && DIST[x.pos] > DIST[j.pos] && DIST[x.pos] - DIST[j.pos] <= 8));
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
    const ocupada = this.fiesta || this.espera || this.pide || this.agenda.length || (this.voto && !this.voto.cerrada);
    if (ocupada) { this.quieta = null; return; }
    this.quieta ??= t;
    if (t - this.quieta > 6000) { this.quieta = null; console.warn('Isla Fiesta parada: se sigue con la siguiente tirada.'); if (this.duelo) this.acabarDuelo(); else if (this.cola.length) this.siguiente(); else this.finRonda(); }
  }
  tic() {}
  emote() { return false; }

  vistaPara(id) {
    const p = this.pide;
    return {
      modo: 'isla', fase: this.fase, etapa: this.etapa, ronda: this.ronda, maxRondas: this.maxRondas, duracion: this.duracion,
      pausado: this.parado, fiesta: this.fiesta ? { juego: this.fiesta.juego, fase: this.fiesta.fase } : null,
      turno: this.espera?.id || null, espera: this.espera ? Math.max(0, this.espera.hasta - this.ahora()) : 0, usado: this.espera?.usado || null,
      voto: this.voto ? { opciones: this.voto.opciones, votos: this.voto.votos, ms: Math.max(0, this.voto.hasta - this.ahora()), cerrada: !!this.voto.cerrada } : null,
      duelo: this.duelo ? { a: this.duelo.a, b: this.duelo.b, juego: this.duelo.juego } : null,
      pide: p ? { que: p.que, jugador: p.id, ms: Math.max(0, p.hasta - this.ahora()), ...p.datos } : null,
      reto: this.reto, trampas: this.trampas, cola: this.cola,
      jugadores: this.jugadores.map((j) => ({ id: j.id, nombre: j.nombre, personaje: j.personaje, acabado: j.acabado || 'original', bot: j.bot, conectado: j.conectado, pos: j.pos, dist: DIST[j.pos], dados: j.dados, extra: j.extra || 0, objetos: j.objetos })),
      yo: id, ganador: this.ganador, resultado: this.resultado || null
    };
  }
}
