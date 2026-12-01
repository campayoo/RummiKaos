// bots.js — Jugadores controlados por el servidor. Juegan con las mismas reglas que los humanos
// (llaman a los mismos métodos de Partida), así que no pueden hacer nada que un humano no pueda.
import { nivelTostada, DORADO } from './caos.js';
import { esJugadaValida, puntosJugada, esComodin, COLORES } from './reglas.js';

// Busca grupos y escaleras dentro de una mano (voraz, suficiente para un bot divertido)
export function buscarJugadas(mano) {
  const usadas = new Set();
  const jugadas = [];
  const libres = () => mano.filter((f) => !usadas.has(f.id));
  // escaleras por color
  for (const c of COLORES) {
    const porNumero = new Map();
    libres().filter((f) => f.c === c).forEach((f) => { if (!porNumero.has(f.n)) porNumero.set(f.n, f); });
    let racha = [];
    for (let n = 1; n <= 14; n++) {
      const f = porNumero.get(n);
      if (f) racha.push(f);
      else {
        if (racha.length >= 3) { jugadas.push(racha); racha.forEach((x) => usadas.add(x.id)); }
        racha = [];
      }
    }
  }
  // grupos por número
  for (let n = 13; n >= 1; n--) {
    const porColor = new Map();
    libres().filter((f) => f.n === n).forEach((f) => { if (!porColor.has(f.c)) porColor.set(f.c, f); });
    if (porColor.size >= 3) { const g = [...porColor.values()].slice(0, 4); jugadas.push(g); g.forEach((x) => usadas.add(x.id)); }
  }
  // usar un comodín para completar una pareja (2 seguidas del mismo color)
  const comodin = libres().find(esComodin);
  if (comodin) {
    const resto = libres().filter((f) => !esComodin(f)).sort((a, b) => a.c.localeCompare(b.c) || a.n - b.n);
    for (let i = 0; i < resto.length - 1; i++) {
      const a = resto[i], b = resto[i + 1];
      if (a.c === b.c && b.n === a.n + 1) {
        const cand = b.n < 13 ? [a, b, comodin] : [comodin, a, b];
        if (esJugadaValida(cand)) { jugadas.push(cand); [a, b, comodin].forEach((x) => usadas.add(x.id)); break; }
      }
    }
  }
  return jugadas;
}

// Intenta añadir fichas sueltas a jugadas de la mesa (por los extremos)
function ampliarMesa(mesa, mano, todas) {
  const nueva = mesa.map((j) => j.slice());
  const usadas = [];
  for (const f of mano) {
    for (const jug of nueva) {
      const fichas = jug.map((id) => todas.get(id));
      const alFinal = fichas.concat([f]);
      const alPrincipio = [f].concat(fichas);
      if (esJugadaValida(alFinal)) { jug.push(f.id); usadas.push(f.id); break; }
      if (esJugadaValida(alPrincipio)) { jug.unshift(f.id); usadas.push(f.id); break; }
    }
  }
  return { nueva, usadas };
}

export function turnoBot(partida, bot) {
  if (partida.fase !== 'jugando' || partida.actual !== bot) return;
  const rng = partida.rng;
  // Trampa ocasional
  if (rng() < 0.18 && bot.mano.length > 4 && bot.manga.length < 1) {
    const f = bot.mano[Math.floor(rng() * bot.mano.length)];
    partida.esconder(bot.id, f.id);
  }
  // Acusar a veces a alguien sospechoso (más si es humano y hay fichas en su manga… pero el bot NO lo sabe: acusa al azar)
  if (rng() < 0.12) {
    const otros = partida.jugadores.filter((j) => j !== bot);
    partida.acusar(bot.id, otros[Math.floor(rng() * otros.length)].id);
  }
  // Retar a alguien de vez en cuando (si el duelo empieza, el turno sigue cuando acabe)
  if (rng() < 0.08 && bot.retos > 0 && !partida.duelo) {
    const otros = partida.jugadores.filter((j) => j !== bot);
    partida.retar(bot.id, otros[Math.floor(rng() * otros.length)].id);
    if (partida.duelo) return 'duelo';
  }
  const jugadas = buscarJugadas(bot.mano);
  let mesa = partida.mesa.map((j) => j.slice());
  const ids = (jug) => jug.map((f) => f.id);
  if (!bot.abierto) {
    const pts = jugadas.reduce((s, j) => s + puntosJugada(j), 0);
    if (pts >= 30) partida.jugar(bot.id, mesa.concat(jugadas.map(ids)));
  } else {
    mesa = mesa.concat(jugadas.map(ids));
    const enMesa = new Set(mesa.flat());
    const sueltas = bot.mano.filter((f) => !enMesa.has(f.id));
    const { nueva } = ampliarMesa(mesa, sueltas, partida.todas);
    if (nueva.flat().length > partida.mesa.flat().length) partida.jugar(bot.id, nueva);
  }
  if (partida.fase === 'jugando' && partida.actual === bot) partida.robarOPasar(bot.id);
}

// Hacia dónde mira un bot: al que juega, o de vez en cuando a otro
export function miradaBot(partida, bot, t) {
  const n = partida.jugadores.length;
  const yo = partida.jugadores.indexOf(bot);
  const objetivo = partida.jugadores.indexOf(partida.actual);
  if (objetivo === yo) return { yaw: Math.sin(t / 1300) * 0.15, pitch: -0.5, lean: 0 }; // mira sus fichas
  const pos = (k) => { const a = (2 * Math.PI * k) / n; return [Math.sin(a), Math.cos(a)]; };
  const [ox, oz] = pos(yo), [jx, jz] = pos(objetivo);
  let rel = Math.atan2(jx - ox, jz - oz) - Math.atan2(-ox, -oz);
  while (rel > Math.PI) rel -= 2 * Math.PI;
  while (rel < -Math.PI) rel += 2 * Math.PI;
  return { yaw: rel + Math.sin(t / 900 + yo) * 0.08, pitch: -0.1, lean: 0 };
}

// Lo que hace un bot durante un minijuego (se llama cada 100 ms)
export function botDuelo(partida, bot) {
  const d = partida.duelo;
  if (!d || d.fase !== 'juego' || (bot.id !== d.retador && bot.id !== d.rival)) return;
  const t = partida.ahora();
  const rng = partida.rng;
  d.reaccionBot ??= {};
  if (d.reaccionBot[bot.id] == null) d.reaccionBot[bot.id] = 280 + Math.floor(rng() * 500);
  if (d.juego === 'reflejos' && d.yaAvisado && t >= d.tYa + d.reaccionBot[bot.id]) partida.accionDuelo(bot.id, 'pulsar');
  else if (d.juego === 'contar' && rng() < 0.72) partida.accionDuelo(bot.id, 'pulsar');
  else if (d.juego === 'ppt' && !d.eleccion[bot.id] && rng() < 0.15) partida.accionDuelo(bot.id, 'ppt', ['piedra', 'papel', 'tijera'][Math.floor(rng() * 3)]);
  else if (d.juego === 'tostada' && d.nivel[bot.id] == null) {
    // el bot espera a que se acerque al dorado (a veces se pasa o se queda corto)
    d.objetivoBot ??= {};
    d.objetivoBot[bot.id] ??= DORADO + (rng() - 0.5) * 0.3;
    const ms = t - d.t0, n = nivelTostada(ms), subiendo = nivelTostada(ms + 30) > n;
    if (ms > 600 && subiendo && n >= d.objetivoBot[bot.id]) partida.accionDuelo(bot.id, 'pulsar');
  }
  else if (d.juego === 'croqueta' && d.quien === bot.id && t - d.desde > d.reaccionBot[bot.id] + 200) partida.accionDuelo(bot.id, 'pulsar');
  else if (d.juego === 'patos') {
    // cuenta los patos que ya han salido, con algún despiste
    d.cuentaBot ??= {};
    if (d.cuentaBot[bot.id] == null) d.cuentaBot[bot.id] = Math.max(0, d.real + Math.round((rng() - 0.5) * 5));
    const quiere = Math.round(d.cuentaBot[bot.id] * Math.min(1, (t - (d.finFase - 11500)) / 9500));
    if (d.pulsos[bot.id] < quiere) partida.accionDuelo(bot.id, 'pulsar');
  }
}
