import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMazo, esGrupo, esEscalera, esJugadaValida, puntosJugada, comprobarTurno } from '../reglas.js';

const F = (n, c, id = `${c}${n}a`) => ({ id, n, c });
const J = (id = 'j1') => ({ id, n: 0, c: 'j' });

test('el mazo tiene 106 fichas únicas', () => {
  const m = crearMazo();
  assert.equal(m.length, 106);
  assert.equal(new Set(m.map((f) => f.id)).size, 106);
  assert.equal(m.filter((f) => f.n === 0).length, 2);
});

test('grupos', () => {
  assert.ok(esGrupo([F(7, 'r'), F(7, 'b'), F(7, 'k')]));
  assert.ok(esGrupo([F(7, 'r'), F(7, 'b'), J(), F(7, 'o')]));
  assert.ok(!esGrupo([F(7, 'r'), F(7, 'r', 'r7b'), F(7, 'k')]));
  assert.ok(!esGrupo([F(7, 'r'), F(8, 'b'), F(7, 'k')]));
  assert.ok(!esGrupo([F(7, 'r'), F(7, 'b'), F(7, 'k'), F(7, 'o'), J()]));
});

test('escaleras en orden', () => {
  assert.ok(esEscalera([F(3, 'r'), F(4, 'r'), F(5, 'r')]));
  assert.ok(esEscalera([F(3, 'r'), J(), F(5, 'r')]));
  assert.ok(esEscalera([F(11, 'b'), F(12, 'b'), F(13, 'b')]));
  assert.ok(!esEscalera([F(12, 'b'), F(13, 'b'), J()]));      // no hay 14
  assert.ok(esEscalera([J(), F(12, 'b'), F(13, 'b')]));
  assert.ok(!esEscalera([J(), F(1, 'o'), F(2, 'o')]));        // no hay 0
  assert.ok(!esEscalera([F(3, 'r'), F(5, 'r'), F(4, 'r')]));  // desordenada
  assert.ok(!esEscalera([F(3, 'r'), F(4, 'b'), F(5, 'r')]));
});

test('puntos', () => {
  assert.equal(puntosJugada([F(10, 'r'), F(11, 'r'), F(12, 'r')]), 33);
  assert.equal(puntosJugada([J(), F(12, 'b'), F(13, 'b')]), 36);
  assert.equal(puntosJugada([F(9, 'r'), F(9, 'b'), J()]), 27);
});

function mapa(...fichas) { return new Map(fichas.map((f) => [f.id, f])); }

test('primera bajada exige 30 puntos y solo fichas propias', () => {
  const mano = [F(10, 'r'), F(11, 'r'), F(12, 'r'), F(1, 'b'), F(2, 'b'), F(3, 'b')];
  const todas = mapa(...mano);
  assert.ok(comprobarTurno([], [['r10a', 'r11a', 'r12a']], mano, todas, false).ok);
  assert.equal(comprobarTurno([], [['b1a', 'b2a', 'b3a']], mano, todas, false).ok, false);
});

test('no se puede usar fichas ajenas ni quitar fichas de la mesa', () => {
  const mesa = [['k5a', 'k6a', 'k7a']];
  const mano = [F(8, 'k')];
  const todas = mapa(F(5, 'k'), F(6, 'k'), F(7, 'k'), F(8, 'k'), F(9, 'k'));
  assert.ok(comprobarTurno(mesa, [['k5a', 'k6a', 'k7a', 'k8a']], mano, todas, true).ok);
  assert.equal(comprobarTurno(mesa, [['k5a', 'k6a', 'k7a', 'k8a', 'k9a']], mano, todas, true).ok, false); // k9 no es suya
  assert.equal(comprobarTurno(mesa, [['k6a', 'k7a', 'k8a']], mano, todas, true).ok, false); // quita k5
  assert.equal(comprobarTurno(mesa, [['k5a', 'k6a', 'k7a', 'k8a', 'k8a']], mano, todas, true).ok, false); // repetida
});

test('reorganizar la mesa es válido si todo queda bien', () => {
  const mesa = [['r3a', 'r4a', 'r5a', 'r6a']];
  const mano = [F(6, 'b'), F(6, 'k')];
  const todas = mapa(F(3, 'r'), F(4, 'r'), F(5, 'r'), F(6, 'r'), F(6, 'b'), F(6, 'k'));
  const r = comprobarTurno(mesa, [['r3a', 'r4a', 'r5a'], ['r6a', 'b6a', 'k6a']], mano, todas, true);
  assert.ok(r.ok);
  assert.deepEqual(r.usadas.sort(), ['b6a', 'k6a']);
});

test('esJugadaValida', () => {
  assert.ok(esJugadaValida([J(), J('j2'), F(5, 'r')]));
});
