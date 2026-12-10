// Isla Fiesta: una partida entera entre bots llega al faro, y las casillas hacen lo que dicen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Isla } from '../isla.js';
import { botFiesta } from '../fiesta.js';
import { CASILLAS, META, SALTOS } from '../isla_mapa.js';

const nueva = (rng) => {
  let t = 0; const ev = [];
  const p = new Isla(['a', 'b', 'c', 'd'].map((id) => ({ id, nombre: id.toUpperCase(), personaje: 'platano', bot: true })), { avisar: (e) => ev.push(e), cambio() {}, ahora: () => t, rng });
  return { p, ev, correr(n = 300000) { let k = 0; while (p.fase === 'jugando' && k++ < n) { if (p.fiesta) p.jugadores.forEach((j) => botFiesta(p, j)); t += 100; p.ticRapido(); } } };
};

test('el tablero tiene salida, meta y saltos dentro del camino', () => {
  assert.equal(CASILLAS[0], 'salida'); assert.equal(CASILLAS[META], 'meta'); assert.equal(CASILLAS.length, META + 1);
  for (const [de, a] of Object.entries(SALTOS)) assert.ok(a > 0 && a < META && a !== Number(de));
});

test('una Isla Fiesta entre bots acaba con alguien en el faro', () => {
  const { p, ev, correr } = nueva();
  correr();
  assert.equal(p.fase, 'terminada');
  assert.ok(p.ganador);
  assert.ok(ev.some((e) => e.tipo === 'fiesta' && e.fase === 'fin' && e.premioTipo === 'dados'));
  const g = p.jugador(p.ganador);
  assert.ok(g.pos === META || p.ronda >= 12);
});

test('el ganador del minijuego tira 3 dados y el último 1 (los empatados, lo mismo)', () => {
  const { p, ev, correr } = nueva();
  let k = 0; while (!ev.some((e) => e.tipo === 'isla' && e.fase === 'tiradas') && k++ < 5000) correr(1);
  const fin = ev.find((e) => e.tipo === 'fiesta' && e.fase === 'fin');
  const tir = ev.find((e) => e.tipo === 'isla' && e.fase === 'tiradas');
  if (!fin.equipos) fin.orden.forEach((id, i) => assert.equal(tir.dados[id], [3, 2, 1, 1][fin.puestos[i] - 1]));
  assert.deepEqual(tir.cola, fin.orden);
  void p;
});

test('votación: el minijuego más votado es el que se juega', () => {
  const { p, ev, correr } = nueva();
  let k = 0; while (!p.voto && k++ < 100) correr(1);
  for (const j of p.jugadores) j.bot = false; // votamos a mano
  const [a, b, c, d] = p.jugadores.map((j) => j.id);
  p.votar(a, 2); p.votar(b, 2); p.votar(c, 0); p.votar(d, 1);
  const el = ev.find((e) => e.tipo === 'isla' && e.fase === 'elegido');
  assert.equal(el.k, 2); assert.equal(el.juego, p.voto.opciones[2]);
  assert.equal(el.empate, false, 'sin empate no hay ruleta');
  assert.equal(ev.filter((e) => e.tipo === 'isla' && e.fase === 'elegido').length, 1, 'se elige una sola vez');
  correr(40);
  const pres = ev.find((e) => e.tipo === 'fiesta' && e.fase === 'presentacion');
  assert.equal(pres.juego, el.juego); assert.equal(pres.votado, true, 'la fiesta no vuelve a barajar');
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

test('objetos: el rayo hace retroceder 4 al primero y la trampa al que cae en ella', () => {
  const { p } = nueva();
  const [a, b] = p.jugadores;
  a.pos = 10; b.pos = 30; a.objetos = ['rayo', 'trampa'];
  p.espera = { id: a.id, hasta: Infinity, usado: null };
  assert.ok(p.usar(a.id, 0));
  assert.equal(b.pos, 26);
  assert.equal(p.usar(a.id, 0), false, 'solo un objeto por turno');
  p.espera.usado = null; assert.ok(p.usar(a.id, 0));
  assert.equal(p.trampas[10], a.id);
  b.pos = 10; let fin = false; p.casilla(b, () => { fin = true; });
  assert.equal(p.trampas[10], undefined);
  void fin;
});

test('duelo: si caes donde hay otro, minijuego 1 contra 1 solo para los dos', () => {
  const { p, ev } = nueva();
  const [a, b] = p.jugadores;
  a.pos = 20; b.pos = 20;
  p.quizaDuelo(a, () => {});
  assert.ok(p.duelo);
  const d = ev.find((e) => e.tipo === 'isla' && e.fase === 'duelo');
  assert.deepEqual([d.a, d.b], [a.id, b.id]);
});

test('eventos: la ola gigante hace retroceder a todos menos al último', () => {
  const { p } = nueva();
  p.jugadores.forEach((j, i) => { j.pos = 10 + i * 5; });
  p.evento('ola');
  assert.deepEqual(p.jugadores.map((j) => j.pos), [10, 13, 18, 23]);
});

test('a prueba de atascos: con cuatro humanos que no tocan nada, la partida avanza sola hasta el final', () => {
  const { p } = nueva();
  for (const j of p.jugadores) j.bot = false;
  let t = 0; const ahora = p.ahora; p.ahora = () => t;
  let k = 0; while (p.fase === 'jugando' && k++ < 400000) { t += 100; p.ticRapido(); }
  void ahora;
  assert.equal(p.fase, 'terminada', `se quedó en la ronda ${p.ronda}, etapa ${p.etapa}`);
  assert.ok(p.ganador);
});
