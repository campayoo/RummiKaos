import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../partida.js';
import { turnoBot, buscarJugadas, botDuelo } from '../bots.js';
import { lanzarEvento, nivelTostada, DORADO } from '../caos.js';
import { mesaValida, limpiarNombre, crearLimitador } from '../validar.js';

function nueva(seed = 1) {
  let s = seed;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  let t = 0;
  const eventos = [];
  const privados = [];
  const p = new Partida(
    [{ id: 'a', nombre: 'Ana', personaje: 'sapo', bot: false }, { id: 'b', nombre: 'Bea', personaje: 'rata', bot: true },
      { id: 'c', nombre: 'Cris', personaje: 'paloma', bot: true }, { id: 'd', nombre: 'Dani', personaje: 'tejon', bot: true }],
    { rng, ahora: () => t, avisar: (e) => eventos.push(e), privado: (id, e) => privados.push([id, e]), cambio: () => {} }
  );
  return { p, eventos, privados, avanzar: (ms) => { t += ms; } };
}

test('cada jugador empieza con 14 fichas y el pozo con 50', () => {
  const { p } = nueva();
  p.jugadores.forEach((j) => assert.equal(j.mano.length, 14));
  assert.equal(p.pozo.length, 50);
});

test('la vista de un jugador NO contiene las fichas de los demás', () => {
  const { p } = nueva();
  const v = p.vistaPara('a');
  assert.equal(v.mano.length, 14);
  const json = JSON.stringify(v);
  for (const otro of p.jugadores.slice(1)) for (const f of otro.mano) assert.ok(!json.includes(`"${f.id}"`), 'se filtra una ficha ajena');
  v.jugadores.forEach((j) => assert.equal(j.mano, undefined));
});

test('no puedes jugar fuera de tu turno', () => {
  const { p, privados } = nueva();
  const otro = p.jugadores.find((j) => j !== p.actual);
  assert.equal(p.jugar(otro.id, []), false);
  assert.match(privados.at(-1)[1].texto, /turno/);
});

test('a los 30 s sin mover se roba y pasa el turno', () => {
  const { p, avanzar } = nueva();
  const j = p.actual;
  avanzar(30001);
  p.tic();
  assert.equal(j.mano.length, 15);
  assert.notEqual(p.actual, j);
});

test('acusar: acierto devuelve la manga y roba 2; fallo hace robar al acusador', () => {
  const { p } = nueva();
  const [a, b] = p.jugadores;
  p.esconder('b', b.mano[0].id);
  assert.equal(b.manga.length, 1);
  p.acusar('a', 'b');
  assert.equal(b.manga.length, 0);
  assert.equal(b.mano.length, 16);
  p.empezarTurno();
  p.acusar('a', 'c');
  assert.equal(a.mano.length, 16);
});

test('no se puede acusar dos veces en el mismo turno ni a uno mismo', () => {
  const { p } = nueva();
  assert.equal(p.acusar('a', 'a'), false);
  p.acusar('a', 'b');
  assert.equal(p.acusar('a', 'c'), false);
});

test('emotes: solo los de la lista y con enfriamiento', () => {
  const { p, avanzar } = nueva();
  avanzar(5000);
  assert.ok(p.emote('a', 'saludar'));
  assert.equal(p.emote('a', 'saludar'), false);
  avanzar(2000);
  assert.ok(p.emote('a', 'bailar'));
  assert.equal(p.emote('a', '<script>'), false);
});

test('la mirada se limita a giros posibles', () => {
  const { p } = nueva();
  p.mirar('a', 99, -99, 5);
  assert.deepEqual(p.jugadores[0].mirada, { yaw: 1.3, pitch: -0.9, lean: 1 });
  p.mirar('a', NaN, Infinity, 'x');
  assert.deepEqual(p.jugadores[0].mirada, { yaw: 0, pitch: 0, lean: 0 });
});

test('una partida solo de bots termina sin errores y la mesa siempre es válida', () => {
  for (let seed = 1; seed <= 15; seed++) {
    const { p, avanzar } = nueva(seed);
    p.jugadores.forEach((j) => { j.bot = true; });
    let vueltas = 0;
    while (p.fase === 'jugando' && vueltas < 5000) {
      vueltas++;
      if (p.duelo) { p.jugadores.forEach((j) => botDuelo(p, j)); avanzar(100); p.ticRapido(); continue; }
      turnoBot(p, p.actual);
    }
    assert.equal(p.fase, 'terminada');
    const fichasMesa = p.mesa.flat();
    assert.equal(new Set(fichasMesa).size, fichasMesa.length);
    const total = fichasMesa.length + p.pozo.length + p.jugadores.reduce((s, j) => s + j.mano.length + j.manga.length, 0);
    assert.equal(total, 106, 'se han perdido o duplicado fichas');
  }
});

test('buscarJugadas encuentra una escalera y un grupo', () => {
  const m = [{ id: 'r1a', n: 1, c: 'r' }, { id: 'r2a', n: 2, c: 'r' }, { id: 'r3a', n: 3, c: 'r' }, { id: 'b9a', n: 9, c: 'b' }, { id: 'k9a', n: 9, c: 'k' }, { id: 'o9a', n: 9, c: 'o' }];
  assert.equal(buscarJugadas(m).length, 2);
});

test('validación de entradas', () => {
  assert.equal(mesaValida([['r1a', 'r2a']]), false);
  assert.equal(mesaValida([['r1a', 'r2a', 'r3a']]), true);
  assert.equal(mesaValida([['r1a', 'r2a', '<img>']]), false);
  assert.equal(mesaValida('hola'), false);
  assert.equal(limpiarNombre('<b>Pablo</b>'), 'bPablob');
  assert.equal(limpiarNombre('a'), null);
  assert.equal(limpiarNombre('Pablo 😎 Campayo Viñes de Torrent'), 'Pablo Campayo Vi');
  const l = crearLimitador({ capacidad: 3, porSegundo: 0 });
  assert.ok(l.permitir()); assert.ok(l.permitir()); assert.ok(l.permitir()); assert.equal(l.permitir(), false);
});

const total = (p) => p.mesa.flat().length + p.pozo.length + p.jugadores.reduce((s, j) => s + j.mano.length + j.manga.length, 0);

test('reto 1v1: presentación, minijuego de reflejos y premio', () => {
  const { p, eventos, avanzar } = nueva(3);
  assert.ok(p.retar('a', 'b'));
  assert.equal(p.jugadores[0].retos, 1);
  assert.equal(p.retar('c', 'd'), false, 'solo un duelo a la vez');
  assert.equal(p.vistaPara('c').duelo.fase, 'presentacion');
  p.duelo.juego = 'reflejos';
  avanzar(7100); p.ticRapido();
  assert.equal(p.duelo.fase, 'juego');
  // pulsar antes del ¡YA! es perder
  assert.ok(p.accionDuelo('b', 'pulsar'));
  assert.equal(p.duelo, null);
  const fin = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1);
  assert.equal(fin.ganador, 'a');
  assert.equal(total(p), 106);
});

test('reto: contar pulsaciones ignora los autoclickers y no se juega durante un duelo', () => {
  const { p, eventos, avanzar } = nueva(4);
  const turno = p.actual;
  const otro = p.jugadores.find((j) => j !== turno);
  p.retar(otro.id, turno.id);
  p.duelo.juego = 'contar';
  avanzar(7100); p.ticRapido();
  assert.equal(p.jugar(turno.id, []), false);
  for (let i = 0; i < 50; i++) p.accionDuelo(turno.id, 'pulsar'); // 50 a la vez: solo cuenta 1
  for (let i = 0; i < 5; i++) { avanzar(100); p.accionDuelo(otro.id, 'pulsar'); }
  avanzar(5000); p.ticRapido();
  const fin = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1);
  assert.equal(fin.ganador, otro.id);
  assert.ok(p.limite > p.ahora() + 7000, 'el reloj del turno se recupera tras el duelo');
});

test('reto: piedra, papel o tijera', () => {
  const { p, eventos, avanzar } = nueva(5);
  p.retar('a', 'c');
  p.duelo.juego = 'ppt';
  avanzar(7100); p.ticRapido();
  assert.equal(p.accionDuelo('a', 'ppt', 'lanzallamas'), false);
  p.accionDuelo('a', 'ppt', 'papel');
  p.accionDuelo('c', 'ppt', 'piedra');
  assert.equal(eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1).ganador, 'a');
});

test('eventos sorpresa conservan las fichas y el apagón impide ver la manga', () => {
  const { p, privados } = nueva(6);
  for (const ev of ['terremoto', 'gato', 'relampago', 'fiesta']) { assert.ok(lanzarEvento(p, ev)); assert.equal(total(p), 106); }
  assert.equal(p.segundosMovimiento(), 15);
  lanzarEvento(p, 'apagon');
  p.jugadores.forEach((j) => { j.mirada.yaw = 0; });
  const antes = privados.length;
  for (let i = 0; i < 20; i++) { const b = p.jugadores[1]; p.esconder('b', b.mano[0].id); p.sacarDeLaManga('b', b.manga[0].id); }
  assert.equal(privados.filter((x) => x[1].tipo === 'sospecha').length, privados.slice(0, antes).filter((x) => x[1].tipo === 'sospecha').length);
});

test('reto: la tostada gana quien más se acerque al dorado', () => {
  const { p, eventos, avanzar } = nueva(7);
  p.retar('a', 'b');
  p.duelo.juego = 'tostada';
  avanzar(7100); p.ticRapido();
  const t0 = p.duelo.t0;
  // a para cerca del dorado; b, cruda
  let ms = 0; while (Math.abs(nivelTostada(ms) - DORADO) > 0.03) ms += 10;
  avanzar(ms - (p.ahora() - t0)); assert.ok(p.accionDuelo('a', 'pulsar'));
  assert.equal(p.accionDuelo('a', 'pulsar'), false, 'solo se para una vez');
  while (Math.abs(nivelTostada(p.ahora() - t0) - DORADO) < 0.3) avanzar(20);
  p.accionDuelo('b', 'pulsar');
  assert.ok(eventos.some((e) => e.fase === 'parado'));
  const fin = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1);
  assert.equal(fin.ganador, 'a');
});

test('reto: croqueta caliente, solo la pasa quien la tiene y explota en sus manos', () => {
  const { p, eventos, avanzar } = nueva(8);
  p.retar('a', 'b');
  p.duelo.juego = 'croqueta';
  avanzar(7100); p.ticRapido();
  const primero = p.duelo.quien, otro = primero === 'a' ? 'b' : 'a';
  assert.equal(p.accionDuelo(otro, 'pulsar'), false, 'no puedes pasar lo que no tienes');
  assert.equal(p.accionDuelo(primero, 'pulsar'), false, 'hay que agarrarla un momento');
  avanzar(400); assert.ok(p.accionDuelo(primero, 'pulsar'));
  assert.equal(p.duelo.quien, otro);
  avanzar(20000); p.ticRapido();
  const fin = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1);
  assert.equal(fin.perdedor, otro);
  assert.equal(total(p), 106);
});

test('reto: cuenta patos gana quien más se acerque', () => {
  const { p, eventos, avanzar } = nueva(9);
  p.retar('a', 'b');
  p.duelo.juego = 'patos';
  avanzar(7100); p.ticRapido();
  const juego = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'juego').at(-1);
  const real = juego.cosas.filter((c) => c.pato).length;
  for (let i = 0; i < real; i++) { avanzar(100); p.accionDuelo('a', 'pulsar'); }
  avanzar(20000); p.ticRapido();
  const fin = eventos.filter((e) => e.tipo === 'duelo' && e.fase === 'fin').at(-1);
  assert.equal(fin.ganador, 'a');
  assert.equal(fin.real, real);
});
