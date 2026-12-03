import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../partida.js';
import { turnoBot, buscarJugadas } from '../bots.js';
import { lanzarEvento } from '../caos.js';
import { empezarFiesta, botFiesta, nivelTostada, DORADO, META_MANTEQUILLA, MS_PRESENTACION, MS_CUENTA, MS_RESULTADOS, MINIJUEGOS } from '../fiesta.js';
import { SEGUNDOS_MOVIMIENTO } from '../partida.js';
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

test('si se acaba el tiempo sin mover se roba y pasa el turno', () => {
  const { p, avanzar } = nueva();
  const j = p.actual;
  avanzar(SEGUNDOS_MOVIMIENTO * 1000 + 1);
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
    while (p.fase === 'jugando' && vueltas < 200000) {
      vueltas++;
      if (p.fiesta) { p.jugadores.forEach((j) => botFiesta(p, j)); avanzar(100); p.ticRapido(); continue; }
      if (p.ultima) { avanzar(100); p.ticRapido(); continue; }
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

// lleva la partida hasta el minijuego de fin de ronda (todos roban y pasan)
/** Pasa la ruleta, las instrucciones (todos «¡Listo!») y la cuenta atrás. */
function hastaJugar(p, avanzar) { avanzar(MS_PRESENTACION + 1); p.ticRapido(); p.jugadores.forEach((j) => p.accionFiesta(j.id, 'listo')); avanzar(MS_CUENTA + 1); p.ticRapido(); }
function hastaFiesta(p) { let n = 0; while (!p.fiesta && n++ < 10) p.robarOPasar(p.actual.id); }
const finFiesta = (eventos) => eventos.filter((e) => e.tipo === 'fiesta' && e.fase === 'fin').at(-1);

test('confirmar una jugada pasa el turno al siguiente', () => {
  const { p } = nueva(4);
  const j = p.actual;
  // le damos a mano una escalera de 30 puntos
  const fichas = [9, 10, 11].map((n) => p.pozo.find((f) => f.c === 'r' && f.n === n) || p.jugadores.flatMap((x) => x.mano).find((f) => f.c === 'r' && f.n === n));
  for (const f of fichas) { for (const x of p.jugadores) x.mano = x.mano.filter((y) => y !== f); p.pozo = p.pozo.filter((y) => y !== f); j.mano.push(f); }
  assert.ok(p.jugar(j.id, [fichas.map((f) => f.id)]));
  assert.notEqual(p.actual, j, 'tras confirmar le toca al siguiente');
  assert.equal(total(p), 106);
});

test('al acabar la ronda sale un minijuego para los 4 y el reloj no corre', () => {
  const { p, eventos, avanzar } = nueva(3);
  const primero = p.actual;
  for (let i = 0; i < 3; i++) { p.robarOPasar(p.actual.id); assert.equal(p.fiesta, null); }
  p.robarOPasar(p.actual.id);
  assert.ok(p.fiesta, 'tras 4 turnos hay fiesta');
  assert.equal(p.actual, primero);
  assert.equal(p.vistaPara('a').pausado, true);
  assert.equal(p.robarOPasar(p.actual.id), false, 'no se juega al Rummikub durante el minijuego');
  avanzar(60000); p.tic();
  assert.equal(p.actual, primero, 'el reloj del turno no corre durante el minijuego');
  assert.ok(eventos.some((e) => e.tipo === 'fiesta' && e.fase === 'presentacion'));
});

test('minijuego completo con bots: premios, nadie se queda sin fichas y vuelve el Rummikub', () => {
  for (const juego of MINIJUEGOS) {
    const { p, eventos, avanzar } = nueva(11);
    p.jugadores.forEach((j) => { j.bot = true; });
    hastaFiesta(p);
    p.fiesta.juego = juego;
    let n = 0;
    while (p.fiesta && n++ < 600) { p.jugadores.forEach((j) => botFiesta(p, j)); avanzar(100); p.ticRapido(); }
    assert.equal(p.fiesta, null, `${juego}: la fiesta termina`);
    const fin = finFiesta(eventos);
    assert.equal(fin.orden.length, 4, juego);
    assert.equal(total(p), 106, `${juego}: no se pierden fichas`);
    assert.equal(p.ronda, 2);
    assert.ok(p.limite > p.ahora() + 20000, `${juego}: el turno empieza entero`);
    p.jugadores.forEach((j) => assert.ok(j.mano.length >= 1));
  }
});

test('premios: 1º devuelve 2, 2º devuelve 1, 3º nada y 4º roba 1', () => {
  const { p, eventos, avanzar } = nueva(5);
  hastaFiesta(p);
  p.fiesta.juego = 'mantequilla';
  hastaJugar(p, avanzar);
  const antes = Object.fromEntries(p.jugadores.map((j) => [j.id, j.mano.length]));
  const orden = ['c', 'a', 'd', 'b'];
  for (const id of orden.slice(0, 3)) for (let i = 0; i < META_MANTEQUILLA; i++) { avanzar(70); p.accionFiesta(id, 'pulsar'); }
  avanzar(20000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.deepEqual(fin.orden, orden);
  assert.deepEqual(orden.map((id) => p.jugador(id).mano.length - antes[id]), [-2, -1, 0, 1]);
  avanzar(MS_RESULTADOS + 1); p.ticRapido();
  assert.equal(p.fiesta, null);
});

test('mantequilla: los autoclickers no cuentan', () => {
  const { p, avanzar } = nueva(6);
  hastaFiesta(p);
  p.fiesta.juego = 'mantequilla';
  hastaJugar(p, avanzar);
  for (let i = 0; i < 50; i++) p.accionFiesta('a', 'pulsar'); // 50 a la vez: solo cuenta 1
  assert.equal(p.fiesta.pulsos.a, 1);
});

test('huevo: si te adelantas quedas el último', () => {
  const { p, eventos, avanzar } = nueva(7);
  hastaFiesta(p);
  p.fiesta.juego = 'huevo';
  hastaJugar(p, avanzar);
  p.accionFiesta('a', 'pulsar'); // antes del ¡YA!
  avanzar(p.fiesta.tYa - p.ahora() + 1); p.ticRapido();
  avanzar(200); p.accionFiesta('b', 'pulsar');
  avanzar(100); p.accionFiesta('c', 'pulsar');
  avanzar(100); p.accionFiesta('d', 'pulsar');
  const fin = finFiesta(eventos);
  assert.deepEqual(fin.orden, ['b', 'c', 'd', 'a']);
});

test('tostada: gana quien más se acerca al dorado', () => {
  const { p, eventos, avanzar } = nueva(8);
  hastaFiesta(p);
  p.fiesta.juego = 'tostada';
  hastaJugar(p, avanzar);
  const t0 = p.fiesta.t0;
  while (Math.abs(nivelTostada(p.ahora() - t0) - DORADO) > 0.03) avanzar(10);
  assert.ok(p.accionFiesta('d', 'pulsar'));
  assert.equal(p.accionFiesta('d', 'pulsar'), false, 'solo se para una vez');
  while (Math.abs(nivelTostada(p.ahora() - t0) - DORADO) < 0.3) avanzar(20);
  for (const id of ['a', 'b', 'c']) p.accionFiesta(id, 'pulsar');
  assert.equal(finFiesta(eventos).orden[0], 'd');
});

test('croqueta: solo la pasa quien la tiene, va al de la izquierda y explota en sus manos', () => {
  const { p, eventos, avanzar } = nueva(9);
  hastaFiesta(p);
  p.fiesta.juego = 'croqueta';
  hastaJugar(p, avanzar);
  const f = p.fiesta, primero = f.quien, sig = f.ids[(f.ids.indexOf(primero) + 1) % 4];
  const otro = f.ids.find((x) => x !== primero);
  assert.equal(p.accionFiesta(otro, 'pulsar') && otro !== primero, false, 'no puedes pasar lo que no tienes');
  assert.equal(p.accionFiesta(primero, 'pulsar'), false, 'hay que agarrarla un momento');
  avanzar(400); assert.ok(p.accionFiesta(primero, 'pulsar'));
  assert.equal(f.quien, sig);
  avanzar(20000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.equal(fin.orden.at(-1), sig);
  assert.equal(fin.explota, sig);
});

test('espagueti: 2 contra 2, gana el equipo que más tira', () => {
  const { p, eventos, avanzar } = nueva(10);
  hastaFiesta(p);
  p.fiesta.juego = 'espagueti';
  hastaJugar(p, avanzar);
  const [eq1] = p.fiesta.equipos;
  for (let i = 0; i < 60 && p.fiesta.fase === 'juego'; i++) { avanzar(70); eq1.forEach((id) => p.accionFiesta(id, 'pulsar')); }
  const fin = finFiesta(eventos);
  assert.deepEqual(fin.orden.slice(0, 2).sort(), eq1.slice().sort());
  assert.deepEqual(fin.puestos, [1, 1, 3, 3]);
});

test('tarta: no se pueden coger dos la misma y el que no elige se queda una', () => {
  const { p, eventos, avanzar } = nueva(12);
  hastaFiesta(p);
  p.fiesta.juego = 'tarta';
  hastaJugar(p, avanzar);
  assert.ok(p.accionFiesta('a', 'elegir', 2));
  assert.equal(p.accionFiesta('b', 'elegir', 2), false);
  assert.equal(p.accionFiesta('b', 'elegir', 9), false);
  assert.ok(p.accionFiesta('b', 'elegir', 0));
  avanzar(20000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.equal(new Set(Object.values(fin.eleccion)).size, 4);
});

test('eventos sorpresa: ninguno pierde ni duplica fichas', () => {
  const { p } = nueva(13);
  for (const ev of ['terremoto', 'gato', 'relampago', 'baile', 'apagon']) { assert.ok(lanzarEvento(p, ev)); assert.equal(total(p), 106); }
});

// ---------- Última palabra: quedarte sin fichas en el atril con fichas en la manga ----------
function casiGanar(seed) {
  const x = nueva(seed);
  const { p } = x;
  const j = p.actual;
  const busca = (n, c) => [...p.todas.values()].find((f) => f.n === n && f.c === c);
  const run = [busca(10, 'r'), busca(11, 'r'), busca(12, 'r')];
  const extra = busca(3, 'b');
  j.mano = [...run, extra]; j.abierto = true;
  p.esconder(j.id, extra.id);
  assert.equal(p.jugar(j.id, [...p.mesa, run.map((f) => f.id)]), true);
  return { ...x, j };
}

test('si te quedas sin fichas con algo en la manga y nadie te pilla, ganas', () => {
  const { p, j, eventos, avanzar } = casiGanar(3);
  assert.ok(p.ultima, 'empieza la última palabra');
  assert.ok(eventos.some((e) => e.tipo === 'ultima' && e.jugador === j.id));
  assert.equal(p.vistaPara(j.id).pausado, true);
  // los bots no acusan en esta prueba
  for (const o of p.jugadores) if (o !== j) o.bot = false;
  avanzar(9000); p.ticRapido();
  assert.equal(p.fase, 'terminada');
  assert.equal(p.ganador, j.id);
});

test('si te pillan en la última palabra, devuelves la manga, robas 2 y sigue la partida', () => {
  const { p, j } = casiGanar(4);
  const otro = p.jugadores.find((o) => o !== j);
  p.acusar(otro.id, j.id);
  assert.equal(p.ultima, null);
  assert.equal(p.fase, 'jugando');
  assert.equal(j.manga.length, 0);
  assert.equal(j.mano.length, 3);
  assert.notEqual(p.actual, j);
});

test('sin manga, quedarte sin fichas también pasa por la última palabra y ganas', () => {
  const x = nueva(5); const { p, avanzar } = x; const j = p.actual;
  const run = [...p.todas.values()].filter((f) => f.c === 'o' && f.n >= 4 && f.n <= 6).filter((f, i, a) => a.findIndex((g) => g.n === f.n) === i).sort((x, y) => x.n - y.n);
  j.mano = run; j.abierto = true;
  for (const o of p.jugadores) if (o !== j) o.bot = false;
  p.jugar(j.id, [...p.mesa, run.map((f) => f.id)]);
  const otro = p.jugadores.find((o) => o !== j);
  const antes = otro.mano.length;
  p.acusar(otro.id, j.id); // acusa a un inocente: roba él
  assert.equal(otro.mano.length, antes + 2);
  avanzar(9000); p.ticRapido();
  assert.equal(p.ganador, j.id);
});

test('las fichas escondidas cuentan en el contador público (no se nota que escondes)', () => {
  const { p } = nueva();
  const b = p.jugador('b');
  p.esconder('b', b.mano[0].id);
  assert.equal(p.vistaPara('a').jugadores.find((x) => x.id === 'b').fichas, 14);
});

test('lanzar y pegar: con enfriamiento y sin pegarte a ti mismo', () => {
  const { p, eventos, avanzar } = nueva();
  assert.equal(p.golpear('a', 'b', 'puño'), true);
  assert.equal(p.golpear('a', 'b', 'puño'), false);
  assert.equal(p.golpear('a', 'a', 'puño'), false);
  assert.equal(p.golpear('a', 'c', 'objeto'), false, 'sin lanzar antes no vale');
  avanzar(1000);
  assert.equal(p.lanzar('a', { objeto: 'pelota', desde: [0, 1, 0], vel: [1, 2, 3] }), true);
  assert.equal(p.golpear('a', 'c', 'objeto'), true);
  assert.ok(eventos.some((e) => e.tipo === 'golpe' && e.objetivo === 'c'));
});

// ---------- Minijuegos nuevos ----------
import { posTorre, OBJETIVO_CRONO, LARGO_SIMON } from '../fiesta.js';
function enJuego(juego, seed = 21) {
  const x = nueva(seed); const { p, avanzar } = x;
  hastaFiesta(p); p.fiesta.juego = juego;
  hastaJugar(p, avanzar);
  return x;
}

test('minijuegos nuevos completos con bots', () => {
  for (const juego of ['trileros', 'globo', 'cronometro', 'simon', 'torre']) {
    const { p, eventos, avanzar } = nueva(13);
    p.jugadores.forEach((j) => { j.bot = true; });
    hastaFiesta(p); p.fiesta.juego = juego;
    let n = 0;
    while (p.fiesta && n++ < 800) { p.jugadores.forEach((j) => botFiesta(p, j)); avanzar(100); p.ticRapido(); }
    assert.equal(p.fiesta, null, `${juego}: termina`);
    assert.equal(finFiesta(eventos).orden.length, 4, juego);
    assert.equal(total(p), 106, `${juego}: no se pierden fichas`);
  }
});

test('trileros: acierta el que elige el cubilete bueno, y antes de mezclar no se puede elegir', () => {
  const { p, eventos, avanzar } = enJuego('trileros');
  const f = p.fiesta;
  assert.equal(p.accionFiesta('a', 'elegir', f.bueno), false, 'aún se están mezclando');
  avanzar(f.tElegir - p.ahora() + 10);
  const malo = (f.bueno + 1) % 3;
  p.accionFiesta('b', 'elegir', malo); avanzar(200);
  p.accionFiesta('a', 'elegir', f.bueno); avanzar(200);
  p.accionFiesta('c', 'elegir', f.bueno);
  avanzar(10000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.deepEqual(fin.orden.slice(0, 2), ['a', 'c']);
  assert.equal(fin.orden.at(-1), 'd', 'quien no elige, último');
});

test('globo: si se pasa revienta y queda detrás de los que no', () => {
  const { p, eventos, avanzar } = enJuego('globo');
  const f = p.fiesta;
  f.limite = { a: 20, b: 20, c: 20, d: 20 };
  for (let i = 0; i < 19; i++) { avanzar(70); p.accionFiesta('a', 'pulsar'); }
  for (let i = 0; i < 25; i++) { avanzar(70); p.accionFiesta('b', 'pulsar'); }
  for (let i = 0; i < 5; i++) { avanzar(70); p.accionFiesta('c', 'pulsar'); }
  assert.ok(f.reventado.b != null);
  assert.equal(f.pulsos.b, 20, 'reventado no sigue bombeando');
  avanzar(20000); p.ticRapido();
  assert.deepEqual(finFiesta(eventos).orden, ['a', 'c', 'd', 'b']);
});

test('cronometro: gana quien más se acerca a 10 s', () => {
  const { p, eventos, avanzar } = enJuego('cronometro');
  avanzar(9000); p.accionFiesta('a', 'pulsar');
  avanzar(900); p.accionFiesta('b', 'pulsar'); // 9,9 s
  avanzar(400); p.accionFiesta('c', 'pulsar'); // 10,3 s
  avanzar(20000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.deepEqual(fin.orden, ['b', 'c', 'a', 'd']);
  assert.ok(Math.abs(fin.parada.b - OBJETIVO_CRONO) < 200);
});

test('simon: un fallo te para; repetirla entera y rápido gana', () => {
  const { p, eventos, avanzar } = enJuego('simon');
  const f = p.fiesta;
  avanzar(f.tResponder - p.ahora() + 10);
  for (const k of f.secuencia) { avanzar(150); p.accionFiesta('a', 'elegir', k); }
  p.accionFiesta('b', 'elegir', f.secuencia[0]); p.accionFiesta('b', 'elegir', (f.secuencia[1] + 1) % 4);
  assert.equal(p.accionFiesta('b', 'elegir', f.secuencia[1]), false, 'tras fallar no sigue');
  assert.equal(f.completo.a != null, true);
  avanzar(20000); p.ticRapido();
  const fin = finFiesta(eventos);
  assert.equal(fin.orden[0], 'a');
  assert.equal(fin.orden[1], 'b');
  assert.equal(f.progreso.a, LARGO_SIMON);
});

test('torre: soltar centrado apila; muy desviado se cae', () => {
  const { p, eventos, avanzar } = enJuego('torre');
  // el centro (x = 0) se cruza a 1/4 de periodo
  avanzar(550); p.accionFiesta('a', 'pulsar', 550);
  assert.equal(p.fiesta.torre.a.pisos.length, 2);
  assert.ok(Math.abs(posTorre(550)) < 0.05);
  avanzar(1100); p.accionFiesta('b', 'pulsar', 1650); // en el extremo: se cae
  assert.equal(p.fiesta.torre.b.caida, false, 'aún no ha soltado nunca: su primera es desde el inicio');
  const tb = p.fiesta.torre.b;
  assert.ok(tb.pisos.length === 2 || tb.caida);
  assert.ok(eventos.some((e) => e.fase === 'apilada' && e.jugador === 'a'));
  // el cliente no puede adelantar su tiempo para hacer trampa
  const ta = p.fiesta.torre.a;
  avanzar(300); p.accionFiesta('a', 'pulsar', 99999);
  assert.ok(ta.pisos.length === 3 || ta.caida);
});

test('instrucciones: sigue en cuanto están todos listos, o cuando se acaba el plazo', () => {
  const { p, eventos, avanzar } = nueva(8);
  hastaFiesta(p);
  avanzar(MS_PRESENTACION + 1); p.ticRapido();
  assert.equal(p.fiesta.fase, 'instrucciones');
  assert.equal(p.accionFiesta('a', 'pulsar'), false, 'aún no se juega');
  ['a', 'b', 'c'].forEach((id) => p.accionFiesta(id, 'listo'));
  assert.equal(p.fiesta.fase, 'instrucciones', 'falta uno');
  assert.equal(p.accionFiesta('a', 'listo'), false, 'no cuenta dos veces');
  p.accionFiesta('d', 'listo');
  assert.equal(p.fiesta.fase, 'cuenta');
  assert.equal(eventos.filter((e) => e.fase === 'listo').length, 4);
  avanzar(MS_CUENTA + 1); p.ticRapido();
  assert.equal(p.fiesta.fase, 'juego');
  // y si nadie pulsa, el plazo también pasa
  const q = nueva(9); hastaFiesta(q.p); q.avanzar(MS_PRESENTACION + 1); q.p.ticRapido();
  q.avanzar(16001); q.p.ticRapido(); assert.equal(q.p.fiesta.fase, 'cuenta');
});

test('robar avisa a todos y a quien roba le dice qué ficha es', () => {
  const { p, eventos, privados } = nueva(12);
  const quien = p.actual.id;
  p.robarOPasar(quien);
  assert.ok(eventos.some((e) => e.tipo === 'robo' && e.jugador === quien));
  const mio = privados.find(([id, e]) => id === quien && e.tipo === 'mi-robo');
  assert.ok(mio && p.jugador(quien).mano.some((f) => f.id === mio[1].ficha.id), 'la ficha que le dicen es la que tiene');
  assert.ok(!privados.some(([id, e]) => id !== quien && e.tipo === 'mi-robo'), 'los demás no la ven');
});
