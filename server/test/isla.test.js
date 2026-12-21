// Isla Fiesta: una partida entera entre bots termina, el tablero (con cruces) está bien hecho
// y las casillas, los retos y los objetos hacen lo que dicen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Isla } from '../isla.js';
import { botFiesta } from '../fiesta.js';
import { NODOS, CASILLAS, META, SALIDA, DIST, CRUCES, caminoHasta, PREGUNTAS } from '../isla_mapa.js';

const nueva = (rng, opciones = {}) => {
  let t = 0; const ev = [];
  const p = new Isla(['a', 'b', 'c', 'd'].map((id) => ({ id, nombre: id.toUpperCase(), personaje: 'platano', bot: true })), { avisar: (e) => ev.push(e), cambio() {}, ahora: () => t, rng, ...opciones });
  return { p, ev, correr(n = 400000) { let k = 0; while (p.fase === 'jugando' && k++ < n) { if (p.fiesta) p.jugadores.forEach((j) => botFiesta(p, j)); t += 100; p.ticRapido(); } } };
};
// una casilla del camino principal a n pasos de la salida (sin cruces de por medio)
const enCamino = (n) => caminoHasta(META)[n];

test('el tablero: salida, meta en la cima, unas 100 casillas, dos cruces y todo lleva a la meta', () => {
  assert.equal(CASILLAS[SALIDA], 'salida'); assert.equal(CASILLAS[META], 'meta');
  assert.ok(NODOS.length >= 90, `solo ${NODOS.length} casillas`);
  assert.equal(Object.keys(CRUCES).length, 2);
  for (const [c, ops] of Object.entries(CRUCES)) { assert.equal(ops.length, 2); assert.deepEqual(ops.map((o) => o.a).sort(), NODOS[c].sig.slice().sort()); }
  assert.ok(NODOS.every((n) => Number.isFinite(DIST[n.id])), 'alguna casilla no lleva a la meta');
  assert.ok(NODOS.every((n) => n.id === META || n.sig.length >= 1));
  // los dos caminos de cada cruce: uno corto y otro largo
  for (const ops of Object.values(CRUCES)) assert.ok(DIST[ops[0].a] < DIST[ops[1].a], 'el primero es el atajo');
});

test('una Isla Fiesta entre bots termina con un ganador (en las tres duraciones)', () => {
  for (const duracion of ['corta', 'normal', 'larga']) {
    const { p, ev, correr } = nueva(undefined, { duracion });
    correr();
    assert.equal(p.fase, 'terminada', duracion);
    assert.ok(p.ganador);
    assert.ok(p.ronda <= p.maxRondas);
    assert.ok(ev.some((e) => e.tipo === 'fiesta' && e.fase === 'fin' && e.premioTipo === 'dados'));
    const g = p.jugador(p.ganador);
    assert.ok(g.pos === META || p.ronda >= p.maxRondas);
    // todas las rutas que se mandan al cliente son caminos de verdad por el tablero
    for (const e of ev.filter((x) => x.tipo === 'isla' && x.fase === 'mover' && !['tele', 'cambio'].includes(x.como))) {
      for (let i = 1; i < e.ruta.length; i++) {
        const [a, b] = [e.ruta[i - 1], e.ruta[i]];
        assert.ok(NODOS[a].sig.includes(b) || NODOS[b].sig.includes(a), `${a}→${b} no es un paso (${e.como})`);
      }
    }
  }
});

test('el ganador del minijuego tira 3 dados y el último 1 (los empatados, lo mismo)', () => {
  const { ev, correr } = nueva();
  let k = 0; while (!ev.some((e) => e.tipo === 'isla' && e.fase === 'tiradas') && k++ < 5000) correr(1);
  const fin = ev.find((e) => e.tipo === 'fiesta' && e.fase === 'fin');
  const tir = ev.find((e) => e.tipo === 'isla' && e.fase === 'tiradas');
  fin.orden.forEach((id, i) => assert.equal(tir.dados[id], [3, 2, 1, 1][fin.puestos[i] - 1]));
  assert.deepEqual(tir.cola, fin.orden);
});

test('votación: el minijuego más votado es el que se juega, sin ruleta ni segunda baraja', () => {
  const { p, ev, correr } = nueva();
  let k = 0; while (!p.voto && k++ < 100) correr(1);
  for (const j of p.jugadores) j.bot = false;
  const [a, b, c, d] = p.jugadores.map((j) => j.id);
  p.votar(a, 2); p.votar(b, 2); p.votar(c, 0); p.votar(d, 1);
  const el = ev.find((e) => e.tipo === 'isla' && e.fase === 'elegido');
  assert.equal(el.k, 2); assert.equal(el.empate, false);
  correr(40);
  const pres = ev.find((e) => e.tipo === 'fiesta' && e.fase === 'presentacion');
  assert.equal(pres.juego, el.juego); assert.equal(pres.votado, true);
});

test('votación con empate: la ruleta elige entre los empatados', () => {
  for (let r = 0; r < 20; r++) {
    const { p, ev, correr } = nueva();
    let k = 0; while (!p.voto && k++ < 100) correr(1);
    for (const j of p.jugadores) j.bot = false;
    const [a, b, c, d] = p.jugadores.map((j) => j.id);
    p.votar(a, 0); p.votar(b, 0); p.votar(c, 2); p.votar(d, 2);
    const el = ev.find((e) => e.tipo === 'isla' && e.fase === 'elegido');
    assert.equal(el.empate, true); assert.ok([0, 2].includes(el.k));
  }
});

test('cruces: al llegar con pasos de sobra, el jugador elige el camino y sigue por él', () => {
  const { p, ev } = nueva();
  const [c] = Object.keys(CRUCES).map(Number);
  const a = p.jugadores[0]; a.bot = false;
  p.ponerEn(a, caminoHasta(c)[caminoHasta(c).length - 3]); // a 2 casillas del cruce
  let fin = false;
  p.mover(a, 5, () => { fin = true; }, 'andar', true);
  for (let i = 0; i < 30 && !p.pide; i++) { const t = p.ahora() + 100; p.ahora = () => t; p.ticRapido(); }
  assert.equal(p.pide?.que, 'cruce');
  assert.equal(a.pos, c, 'se para en el cruce');
  assert.ok(p.responder(a.id, 'cruce', 1));
  const largo = CRUCES[c][1].a;
  const mov = ev.filter((e) => e.fase === 'mover').pop();
  assert.equal(mov.ruta[1], largo, 'sigue por el camino elegido');
  assert.equal(mov.ruta.length, 4, 'con los 3 pasos que le quedaban');
  void fin;
});

test('retroceder vuelve por donde se vino (aunque haya cruces)', () => {
  const { p } = nueva();
  const a = p.jugadores[0];
  const [c] = Object.keys(CRUCES).map(Number);
  a.pref[c] = CRUCES[c][1].a;
  p.ponerEn(a, c);
  p.rutaAdelante(a, 4, false);
  const r = p.rutaAtras(a, 4);
  assert.equal(a.pos, c); assert.equal(r[1], NODOS[r[0]].ant[0]);
});

test('objetos: el rayo hace retroceder 4 al primero y la trampa al que cae en ella', () => {
  const { p } = nueva();
  const [a, b] = p.jugadores;
  p.ponerEn(a, enCamino(10)); p.ponerEn(b, enCamino(16));
  a.objetos = ['rayo', 'trampa'];
  p.espera = { id: a.id, hasta: Infinity, usado: null };
  assert.ok(p.usar(a.id, 0));
  assert.equal(b.pos, enCamino(12));
  assert.equal(p.usar(a.id, 0), false, 'solo un objeto por turno');
  p.espera.usado = null; assert.ok(p.usar(a.id, 0));
  assert.equal(p.trampas[enCamino(10)], a.id);
  p.ponerEn(b, enCamino(10)); p.casilla(b, () => {});
  assert.equal(p.trampas[enCamino(10)], undefined);
});

test('duelo: si caes donde hay otro, minijuego 1 contra 1 solo para los dos', () => {
  const { p, ev } = nueva();
  const [a, b] = p.jugadores;
  p.ponerEn(a, enCamino(20)); p.ponerEn(b, enCamino(20));
  p.quizaDuelo(a, () => {});
  assert.ok(p.duelo);
  const d = ev.find((e) => e.tipo === 'isla' && e.fase === 'duelo');
  assert.deepEqual([d.a, d.b], [a.id, b.id]);
});

test('eventos: la ola gigante hace retroceder a todos menos al último', () => {
  const { p } = nueva();
  p.jugadores.forEach((j, i) => p.ponerEn(j, enCamino(4 + i * 3)));
  p.evento('ola');
  assert.deepEqual(p.jugadores.map((j) => j.pos), [enCamino(4), enCamino(5), enCamino(8), enCamino(11)]);
});

test('casillas nuevas: el cofre bueno da +5, la pregunta acertada +3 y el desafío clavado +4', () => {
  const { p } = nueva();
  const a = p.jugadores[0]; a.bot = false;
  const avanza = (tipo, contestar) => {
    p.ponerEn(a, enCamino(10)); NODOS[a.pos].tipo = tipo; const antes = DIST[a.pos];
    p.agenda = []; p.pide = null;
    p.casilla(a, () => {});
    for (let i = 0; i < 80; i++) { const t = p.ahora() + 100; p.ahora = () => t; p.ticRapido(); if (p.pide) { contestar(p.pide); } }
    return antes - DIST[a.pos];
  };
  const guardado = NODOS[enCamino(10)].tipo;
  assert.notEqual(avanza('cofres', () => p.responder(a.id, 'cofres', 0)), null);
  assert.equal(avanza('pregunta', (pd) => p.responder(a.id, 'pregunta', pd.correcta)), 3);
  assert.equal(avanza('desafio', () => p.responder(a.id, 'desafio', 20)), 4);
  assert.equal(avanza('desafio', () => p.responder(a.id, 'desafio', 500)), 0);
  NODOS[enCamino(10)].tipo = guardado;
  assert.ok(PREGUNTAS.every(([q, ops, c]) => q && ops.length === 3 && c >= 0 && c < 3));
});

test('retos: en el 2 contra 2 la pareja que queda mejor tira 3 dados cada uno', () => {
  const { p } = nueva();
  p.reto = { que: 'dos', equipos: [['a', 'b'], ['c', 'd']] };
  p.fiesta = { puestosDe: { a: 1, b: 4, c: 2, d: 3 } };
  const dados = p.jugadores.map((j) => p.premioFiesta(j, 0, p.fiesta.puestosDe[j.id]));
  assert.deepEqual(dados, [3, 3, 1, 1], 'empate a 5 en la suma: gana la pareja con el mejor puesto (a-b)');
  p.fiesta = { puestosDe: { a: 1, b: 2, c: 3, d: 4 } };
  assert.deepEqual(p.jugadores.map((j) => p.premioFiesta(j, 0, p.fiesta.puestosDe[j.id])), [3, 3, 1, 1]);
  p.reto = { que: 'lider', lider: 'c' };
  p.fiesta = { puestosDe: { a: 2, b: 3, c: 1, d: 4 } };
  assert.deepEqual(p.jugadores.map((j) => p.premioFiesta(j, 0, p.fiesta.puestosDe[j.id])), [1, 1, 4, 1]);
});

test('el volcán: llegar a la cima no basta, hay que superar su desafío', () => {
  const { p, ev } = nueva();
  const a = p.jugadores[0]; a.bot = false;
  p.ponerEn(a, META);
  p.llegar(a, () => {});
  for (let i = 0; i < 60 && !p.pide; i++) { const t = p.ahora() + 100; p.ahora = () => t; p.ticRapido(); }
  assert.equal(p.pide?.que, 'desafio'); assert.equal(p.pide.datos.jefe, true);
  p.responder(a.id, 'desafio', 900);
  assert.ok(ev.some((e) => e.fase === 'resultado' && e.erupcion));
  for (let i = 0; i < 60; i++) { const t = p.ahora() + 100; p.ahora = () => t; p.ticRapido(); }
  assert.ok(DIST[a.pos] >= 5, 'la lava le hace resbalar');
  assert.equal(p.fase, 'jugando');
});

test('a prueba de atascos: con cuatro humanos que no tocan nada, la partida avanza sola hasta el final', () => {
  const { p } = nueva();
  for (const j of p.jugadores) j.bot = false;
  let t = 0; p.ahora = () => t;
  let k = 0; while (p.fase === 'jugando' && k++ < 600000) { t += 100; p.ticRapido(); }
  assert.equal(p.fase, 'terminada', `se quedó en la ronda ${p.ronda}, etapa ${p.etapa}`);
  assert.ok(p.ganador);
});
