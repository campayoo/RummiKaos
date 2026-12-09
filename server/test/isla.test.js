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

test('el ganador del minijuego tira 3 dados y el último 1', () => {
  const { p, ev, correr } = nueva();
  let k = 0; while (!ev.some((e) => e.tipo === 'isla' && e.fase === 'tiradas') && k++ < 5000) correr(1);
  const fin = ev.find((e) => e.tipo === 'fiesta' && e.fase === 'fin');
  const tir = ev.find((e) => e.tipo === 'isla' && e.fase === 'tiradas');
  if (!fin.equipos) { assert.equal(tir.dados[fin.orden[0]], 3); assert.equal(tir.dados[fin.orden[3]], 1); }
  assert.deepEqual(tir.cola, fin.orden);
  void p;
});
