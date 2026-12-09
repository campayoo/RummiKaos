// fiesta2.js — La segunda tanda de minijuegos (17 a 32). Mismo sistema que fiesta.js: el servidor lo decide todo.
// Cada minijuego es un objeto con:
//   empezar(p, f, t, extra)        prepara el estado y lo que el cliente necesita para dibujarlo (en `extra`)
//   pulsar(p, f, id, t, valor, pulso) / elegir(p, f, id, t, k)   lo que hace un jugador; true si cuenta
//   tic(p, f, t)                   (opcional) avisos con el tiempo
//   resultado(p, f, t)             { orden, detalle, extra?, equipos? }
//   bot(p, f, id, b, t, rng)       lo que hace un bot
//
//   machacar  cohete      Cohete de gaseosa: agita la botella; la que más se agite, más alto llega.
//             comilona    Comilona de churros: come sin parar… pero no con la guindilla a la vista.
//             caracoles   Carrera de caracoles: a buen ritmo; si pulsas demasiado rápido, resbalas.
//             remo        Regata de barreños: 2 contra 2 remando juntos.
//   una       pesca       Pesca rápida: el corcho se hunde tres veces; tira en cuanto se hunda.
//             aparcar     Aparca el carrito: frena lo más cerca de la pared sin chocar.
//             paracaidas  Paracaídas: ábrelo lo más tarde posible… sin estamparte.
//             bolos       Bolos de botellas: dos tiradas con la flecha que va y viene.
//             salto       Salto de rana: bate justo antes de la línea; si la pisas, nulo.
//             ruleta      La ruleta: para tu ruleta y que la suerte decida.
//   números   puertas     Tres puertas: tres rondas; tras una puerta hay una trampa.
//             sumas       Cuentas de taberna: la suma buena entre cuatro.
//             sombras     ¿De quién es la sombra?: adivina qué cliente de la taberna es.
//             cuantas     ¿Cuántas fichas?: un montón aparece un momento; ¿cuántas había?
//             mayor       Mayor o menor: ¿la siguiente carta será mayor o menor?
//             falta       ¿Quién falta?: cinco clientes; uno se va. ¿Quién?
import { CATALOGO } from '../client/src/personajes/catalogo.js';

export const MS_PULSO = 60;
const mezclar = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rng() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
/** Ordena de mejor a peor y apunta el valor de cada uno (fiesta.js lo usa para los empates). */
const porValor = (p, ids, val) => { const v = Object.fromEntries(ids.map((id) => [id, val(id)])); if (p.fiesta) p.fiesta.valores = v; return ids.slice().sort((a, b) => v[a] - v[b] || p.rng() - 0.5); };
/** Tiempo de la jugada que dice el cliente (para que no cuente el retraso de la red), si cuadra con el del servidor. */
const msCliente = (est, valor) => (Number.isFinite(valor) ? Math.min(est, Math.max(est - 300, valor)) : est);

// ---- funciones que comparten servidor y cliente (el cliente dibuja lo mismo que calcula el servidor)
export const MS_CARRO = 3000;
export const posCarro = (ms) => Math.min(1.4, (ms / MS_CARRO) ** 2);
export const finalCarro = (ms) => posCarro(ms) + ((2 * ms) / MS_CARRO ** 2) * 120;
export const MS_CAIDA = 4500;
export const alturaCaida = (ms) => Math.max(0, 1 - (ms / MS_CAIDA) ** 2);
export const PERIODO_BOLOS = 1300;
export const posBolos = (ms, fase = 0) => Math.sin((ms / PERIODO_BOLOS) * Math.PI * 2 + fase);
export const bolosDerribados = (x) => Math.max(0, 10 - Math.round(Math.abs(x) * 13));
export const MS_CARRERA_RANA = 2200;
export const saltoRana = (ms) => { const q = ms / MS_CARRERA_RANA; return q > 1 ? null : +(3 + 5 * Math.max(0, 1 - (1 - q) * 4)).toFixed(2); };
export const GIRO_RULETA = (Math.PI * 2) / 900; // radianes por ms
export const SECTORES_RULETA = 8;
export const META_CARACOL = 30, MS_RESBALA = 150, META_REMO = 80;

function quiz(f, t, extra, preguntas, { msPregunta, msEntre, msAntes = 900, msBloqueo = 0 }) {
  f.preguntas = preguntas; f.q = { msPregunta, msEntre, msAntes, msBloqueo };
  f.respuestas = Object.fromEntries(f.ids.map((id) => [id, {}])); f.puntos = Object.fromEntries(f.ids.map((id) => [id, 0]));
  f.finFase = t + msAntes + preguntas.length * msEntre;
  Object.assign(extra, { preguntas, msPregunta, msEntre, msAntes, msBloqueo });
}
function quizElegir(p, f, id, t, k) {
  const { msPregunta, msEntre, msAntes, msBloqueo } = f.q;
  const ms = t - f.t0 - msAntes, i = Math.floor(ms / msEntre), dentro = ms - i * msEntre;
  if (i < 0 || i >= f.preguntas.length) return false;
  const pq = f.preguntas[i];
  if (!Number.isInteger(k) || k < 0 || k >= pq.opc.length || dentro < msBloqueo || dentro > msPregunta + 150 || f.respuestas[id][i] != null) return false;
  const ok = pq.ok === k, resp = Math.max(1, msPregunta - msBloqueo);
  f.respuestas[id][i] = { k, ms: dentro };
  const pts = ok ? Math.max(20, Math.round(100 - ((dentro - msBloqueo) / resp) * 80)) : 0;
  f.puntos[id] += pts;
  p.avisar({ tipo: 'fiesta', fase: 'respuesta', jugador: id, i, ok, pts, total: f.puntos[id], k });
  if (i === f.preguntas.length - 1 && f.ids.every((x) => f.respuestas[x][i] != null)) return 'fin';
  return true;
}
function quizResultado(p, f) {
  const orden = porValor(p, f.ids, (id) => -f.puntos[id]), detalle = {};
  orden.forEach((id) => { const bien = Object.entries(f.respuestas[id]).filter(([i, r]) => f.preguntas[i].ok === r.k).length; detalle[id] = `${f.puntos[id]} puntos · ${bien}/${f.preguntas.length} bien`; });
  return { orden, detalle };
}
function quizBot(p, f, id, b, t, rng, acierto = 0.75) {
  const { msPregunta, msEntre, msAntes, msBloqueo } = f.q;
  const ms = t - f.t0 - msAntes, i = Math.floor(ms / msEntre), dentro = ms - i * msEntre;
  if (i < 0 || i >= f.preguntas.length || f.respuestas[id][i] != null) return;
  if (dentro > msBloqueo + 600 + b.reaccion * 1.6 && dentro < msPregunta) {
    const pq = f.preguntas[i];
    return rng() < acierto ? pq.ok : Math.floor(rng() * pq.opc.length);
  }
}
const marcadorPulsos = (p, f, t, valores = f.pulsos, pos = null) => {
  if (t - f.marcador < 200) return;
  f.marcador = t; p.avisar({ tipo: 'fiesta', fase: 'marcador', pulsos: { ...valores }, pos });
};
const COMIDA = () => Object.keys(CATALOGO).filter((k) => ['huerta', 'cocina', 'dulces'].includes(CATALOGO[k].grupo));

export const JUEGOS2 = {
  // ================================================================ machacar
  cohete: {
    empezar(p, f, t) { f.finFase = t + 7000; },
    pulsar(p, f, id, t, v, pulso) { return pulso(); },
    tic(p, f, t) { marcadorPulsos(p, f, t); },
    resultado(p, f) {
      const orden = porValor(p, f.ids, (id) => -f.pulsos[id]), detalle = {};
      orden.forEach((id) => { detalle[id] = `${f.pulsos[id] * 6} metros`; });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) { if (rng() < b.fuerza) return ['pulsar']; }
  },
  comilona: {
    empezar(p, f, t, extra) {
      const pic = []; let tt = 1600;
      while (tt < 11000) { const dur = 900 + Math.floor(p.rng() * 500); pic.push([tt, dur]); tt += dur + 1500 + Math.floor(p.rng() * 1800); }
      f.picantes = pic; f.atasco = {}; f.enchilado = {}; f.finFase = t + 12000; extra.picantes = pic;
    },
    pulsar(p, f, id, t, v, pulso) {
      if (t < (f.atasco[id] || 0)) return false;
      const ms = t - f.t0;
      if (f.picantes.some(([a, d]) => ms >= a + 150 && ms <= a + d)) {
        f.atasco[id] = t + 1500; f.enchilado[id] = (f.enchilado[id] || 0) + 1;
        p.avisar({ tipo: 'fiesta', fase: 'picante', jugador: id, ms: 1500 });
        return true;
      }
      return pulso();
    },
    tic(p, f, t) { marcadorPulsos(p, f, t); },
    resultado(p, f) {
      const orden = porValor(p, f.ids, (id) => -f.pulsos[id]), detalle = {};
      orden.forEach((id) => { detalle[id] = `${Math.floor(f.pulsos[id] / 5)} churros` + (f.enchilado[id] ? ` · enchilado ${f.enchilado[id]}×` : ''); });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      const ms = t - f.t0, viene = f.picantes.some(([a, d]) => ms >= a - 100 + b.reaccion * 0.3 && ms <= a + d + 60);
      if ((!viene || rng() < 0.04) && rng() < b.fuerza) return ['pulsar'];
    }
  },
  caracoles: {
    empezar(p, f, t) { f.finFase = t + 15000; f.llegada = {}; f.cansado = {}; f.ultimoC = {}; f.resbalones = {}; },
    pulsar(p, f, id, t) {
      if (f.llegada[id] != null || t < (f.cansado[id] || 0)) return false;
      if (t - (f.ultimoC[id] || -1e9) < MS_RESBALA) {
        f.cansado[id] = t + 900; f.resbalones[id] = (f.resbalones[id] || 0) + 1; f.ultimoC[id] = t;
        p.avisar({ tipo: 'fiesta', fase: 'resbala', jugador: id, ms: 900 });
        return true;
      }
      f.ultimoC[id] = t; f.pulsos[id] += 1;
      if (f.pulsos[id] >= META_CARACOL) { f.llegada[id] = t; p.avisar({ tipo: 'fiesta', fase: 'meta', jugador: id }); if (f.ids.every((x) => f.llegada[x] != null)) return 'fin'; }
      return true;
    },
    tic(p, f, t) { marcadorPulsos(p, f, t); },
    resultado(p, f) {
      const orden = porValor(p, f.ids, (id) => (f.llegada[id] != null ? f.llegada[id] - 1e13 : -f.pulsos[id])), detalle = {};
      orden.forEach((id) => { detalle[id] = (f.llegada[id] != null ? `meta en ${((f.llegada[id] - f.t0) / 1000).toFixed(1)} s` : `${Math.round((f.pulsos[id] / META_CARACOL) * 100)} % del camino`) + (f.resbalones[id] ? ` · resbaló ${f.resbalones[id]}×` : ''); });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      b.ritmo ??= 175 + Math.floor(rng() * 90);
      if (t - (f.ultimoC[id] || 0) >= b.ritmo + (rng() < 0.08 ? -60 : 0)) return ['pulsar'];
    }
  },
  remo: {
    equipos: true,
    empezar(p, f, t) {
      if (!f.equipos) { const m = mezclar(f.ids.slice(), p.rng); f.equipos = [m.slice(0, 2), m.slice(2)]; }
      f.finFase = t + 14000; f.barca = [0, 0];
    },
    pulsar(p, f, id, t, v, pulso) {
      if (!pulso()) return false;
      const e = f.equipos[0].includes(id) ? 0 : 1;
      f.barca[e] += 1;
      if (f.barca[e] >= META_REMO) return 'fin';
      return true;
    },
    tic(p, f, t) { marcadorPulsos(p, f, t, f.pulsos, [...f.barca]); },
    resultado(p, f) {
      const g = f.barca[0] === f.barca[1] ? (p.rng() < 0.5 ? 0 : 1) : f.barca[0] > f.barca[1] ? 0 : 1;
      const ganan = f.equipos[g], pierden = f.equipos[1 - g], detalle = {};
      [...ganan, ...pierden].forEach((id) => { detalle[id] = `${f.pulsos[id]} paladas`; });
      return { orden: [...ganan, ...pierden], detalle, equipos: { ganan, pierden }, extra: { barca: f.barca } };
    },
    bot(p, f, id, b, t, rng) { if (rng() < b.fuerza) return ['pulsar']; }
  },

  // ================================================================ una vez (en el momento justo)
  pesca: {
    empezar(p, f, t, extra) {
      const pic = []; let tt = 1800 + Math.floor(p.rng() * 1500);
      for (let i = 0; i < 3; i++) { pic.push(tt); tt += 2600 + Math.floor(p.rng() * 1800); }
      f.picadas = pic; f.capturas = Object.fromEntries(f.ids.map((id) => [id, {}])); f.enganches = {}; f.bloqueo = {}; f.avisadas = 0;
      f.finFase = t + pic[2] + 1900; extra.picadas = pic;
    },
    pulsar(p, f, id, t) {
      if (t < (f.bloqueo[id] || 0)) return false;
      const ms = t - f.t0, i = f.picadas.findIndex((a) => ms >= a && ms <= a + 1500);
      if (i >= 0 && f.capturas[id][i] == null) {
        f.capturas[id][i] = ms - f.picadas[i];
        p.avisar({ tipo: 'fiesta', fase: 'pescado', jugador: id, i, valor: f.capturas[id][i] });
      } else {
        f.bloqueo[id] = t + 800; f.enganches[id] = (f.enganches[id] || 0) + 1;
        p.avisar({ tipo: 'fiesta', fase: 'falso', jugador: id });
      }
      return true;
    },
    tic(p, f, t) { const ms = t - f.t0; while (f.avisadas < 3 && ms >= f.picadas[f.avisadas]) p.avisar({ tipo: 'fiesta', fase: 'pica', i: f.avisadas++ }); },
    resultado(p, f) {
      const total = (id) => [0, 1, 2].reduce((s, i) => s + (f.capturas[id][i] ?? 1500), 0) + (f.enganches[id] || 0) * 400;
      const orden = porValor(p, f.ids, total), detalle = {};
      orden.forEach((id) => { const n = Object.keys(f.capturas[id]).length; detalle[id] = `${n} ${n === 1 ? "pez" : "peces"} · ${(total(id) / 1000).toFixed(2)} s`; });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      const ms = t - f.t0, i = f.picadas.findIndex((a) => ms >= a + b.reaccion && ms <= a + 1500);
      if (i >= 0 && f.capturas[id][i] == null) return ['pulsar'];
      if (rng() < 0.002) return ['pulsar'];
    }
  },
  aparcar: {
    empezar(p, f, t) { f.final = {}; f.finFase = t + 5200; },
    pulsar(p, f, id, t, valor) {
      if (f.final[id] != null) return false;
      const ms = msCliente(t - f.t0, valor);
      f.final[id] = +Math.min(1.4, finalCarro(ms)).toFixed(4);
      p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: f.final[id], ms });
      if (f.ids.every((x) => f.final[x] != null)) return 'fin';
      return true;
    },
    resultado(p, f) {
      const d = (id) => (f.final[id] == null || f.final[id] > 1 ? 1e9 + (f.final[id] || 0) : 1 - f.final[id]);
      const orden = porValor(p, f.ids, d), detalle = {};
      orden.forEach((id) => { detalle[id] = f.final[id] == null ? 'no frenó: ¡crash!' : f.final[id] > 1 ? '¡crash!' : `a ${Math.round((1 - f.final[id]) * 300)} cm de la pared`; });
      return { orden, detalle, extra: { final: f.final } };
    },
    bot(p, f, id, b, t, rng) {
      b.meta ??= 0.9 + rng() * 0.12;
      if (f.final[id] == null && finalCarro(t - f.t0 + 120) >= b.meta) return ['pulsar', t - f.t0];
    }
  },
  paracaidas: {
    empezar(p, f, t) { f.abre = {}; f.finFase = t + MS_CAIDA + 1500; },
    pulsar(p, f, id, t, valor) {
      if (f.abre[id] != null) return false;
      const ms = msCliente(t - f.t0, valor);
      f.abre[id] = +alturaCaida(ms).toFixed(4);
      p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: f.abre[id], ms });
      if (f.ids.every((x) => f.abre[x] != null)) return 'fin';
      return true;
    },
    resultado(p, f) {
      const d = (id) => (f.abre[id] == null || f.abre[id] < 0.05 ? 1e9 : f.abre[id]);
      const orden = porValor(p, f.ids, d), detalle = {};
      orden.forEach((id) => { detalle[id] = f.abre[id] == null ? 'no lo abrió: ¡chof!' : f.abre[id] < 0.05 ? 'demasiado tarde: ¡chof!' : `abrió a ${Math.round(f.abre[id] * 1000)} m`; });
      return { orden, detalle, extra: { abre: f.abre } };
    },
    bot(p, f, id, b, t, rng) {
      b.meta ??= 0.07 + rng() * 0.2;
      if (f.abre[id] == null && alturaCaida(t - f.t0 + 80) <= b.meta) return ['pulsar', t - f.t0];
    }
  },
  bolos: {
    empezar(p, f, t, extra) {
      f.bolos = Object.fromEntries(f.ids.map((id) => [id, { fase: +(p.rng() * 6.28).toFixed(3), desde: t, tiros: [] }]));
      f.finFase = t + 12000; extra.fases = Object.fromEntries(f.ids.map((id) => [id, f.bolos[id].fase]));
    },
    pulsar(p, f, id, t, valor) {
      const bo = f.bolos[id];
      if (bo.tiros.length >= 2 || t - bo.desde < 300) return false;
      const ms = msCliente(t - bo.desde, valor), x = posBolos(ms, bo.fase), n = bolosDerribados(x);
      bo.tiros.push(n); bo.desde = t;
      p.avisar({ tipo: 'fiesta', fase: 'tiro', jugador: id, x: +x.toFixed(3), n, tiro: bo.tiros.length });
      if (f.ids.every((x2) => f.bolos[x2].tiros.length >= 2)) return 'fin';
      return true;
    },
    resultado(p, f) {
      const tot = (id) => f.bolos[id].tiros.reduce((a, b) => a + b, 0);
      const orden = porValor(p, f.ids, (id) => -tot(id)), detalle = {};
      orden.forEach((id) => { detalle[id] = `${tot(id)} bolos (${f.bolos[id].tiros.join(' + ') || 'sin tirar'})`; });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      const bo = f.bolos[id];
      if (bo.tiros.length >= 2) return;
      b.tol ??= 0.06 + rng() * 0.3;
      const x = posBolos(t - bo.desde, bo.fase);
      if (t - bo.desde > 700 && (Math.abs(x) < b.tol || t - bo.desde > 4500) && rng() < 0.5) return ['pulsar', t - bo.desde];
    }
  },
  salto: {
    empezar(p, f, t) { f.salto = {}; f.finFase = t + MS_CARRERA_RANA + 1800; },
    pulsar(p, f, id, t, valor) {
      if (f.salto[id] !== undefined) return false;
      const ms = msCliente(t - f.t0, valor);
      f.salto[id] = saltoRana(ms);
      p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: f.salto[id], ms });
      if (f.ids.every((x) => f.salto[x] !== undefined)) return 'fin';
      return true;
    },
    resultado(p, f) {
      const orden = porValor(p, f.ids, (id) => -(f.salto[id] ?? -1)), detalle = {};
      orden.forEach((id) => { detalle[id] = f.salto[id] == null ? 'nulo: pisó la línea' : `${f.salto[id].toFixed(2)} m`; });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      b.meta ??= MS_CARRERA_RANA * (0.86 + rng() * 0.16);
      if (f.salto[id] === undefined && t - f.t0 >= b.meta) return ['pulsar', t - f.t0];
    }
  },
  ruleta: {
    empezar(p, f, t, extra) {
      const vals = [5, 10, 15, 20, 30, 40, 60, 100];
      f.ruedas = Object.fromEntries(f.ids.map((id) => [id, mezclar(vals.slice(), p.rng)]));
      f.giro = {}; f.finFase = t + 9000; extra.ruedas = f.ruedas;
    },
    pulsar(p, f, id, t, valor) {
      if (f.giro[id]) return false;
      const ms = msCliente(t - f.t0, valor), dur = 1400 + Math.floor(p.rng() * 1800);
      const ang = (ms + dur / 2) * GIRO_RULETA, paso = (Math.PI * 2) / SECTORES_RULETA;
      const sector = Math.floor((((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / paso);
      f.giro[id] = { ms, dur, sector, valor: f.ruedas[id][sector], fin: t + dur };
      p.avisar({ tipo: 'fiesta', fase: 'ruleta', jugador: id, ms, dur, sector, valor: f.giro[id].valor });
      return true;
    },
    tic(p, f, t) { if (f.ids.every((x) => f.giro[x] && t >= f.giro[x].fin + 700)) return 'fin'; },
    resultado(p, f) {
      const v = (id) => f.giro[id]?.valor ?? 0;
      const orden = porValor(p, f.ids, (id) => -v(id)), detalle = {};
      orden.forEach((id) => { detalle[id] = f.giro[id] ? `${v(id)} puntos` : 'no la paró'; });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) { if (!f.giro[id] && t - f.t0 > b.espera + 800 && rng() < 0.2) return ['pulsar', t - f.t0]; }
  },

  // ================================================================ elegir (números)
  puertas: {
    n: 3,
    empezar(p, f, t, extra) {
      f.rondas = [0, 1, 2].map(() => mezclar(['trampa', 1, 3], p.rng));
      f.eleccionP = Object.fromEntries(f.ids.map((id) => [id, {}])); f.puntos = Object.fromEntries(f.ids.map((id) => [id, 0]));
      f.reveladas = 0; f.finFase = t + 600 + 3 * 4600;
      Object.assign(extra, { msRonda: 4600, msElegir: 3300, msAntes: 600 });
    },
    elegir(p, f, id, t, k) {
      const ms = t - f.t0 - 600, r = Math.floor(ms / 4600), dentro = ms - r * 4600;
      if (r < 0 || r > 2 || dentro > 3300 || !Number.isInteger(k) || k < 0 || k > 2 || f.eleccionP[id][r] != null) return false;
      f.eleccionP[id][r] = k;
      p.avisar({ tipo: 'fiesta', fase: 'elegida', jugador: id, valor: k, ronda: r });
      return true;
    },
    tic(p, f, t) {
      const ms = t - f.t0 - 600;
      while (f.reveladas < 3 && ms >= f.reveladas * 4600 + 3300) {
        const r = f.reveladas++, tras = f.rondas[r];
        for (const id of f.ids) { const k = f.eleccionP[id][r]; const c = k == null ? 0 : tras[k]; f.puntos[id] += c === 'trampa' ? 0 : c; }
        p.avisar({ tipo: 'fiesta', fase: 'puertas', ronda: r, tras, eleccion: Object.fromEntries(f.ids.map((id) => [id, f.eleccionP[id][r] ?? null])), puntos: { ...f.puntos } });
      }
    },
    resultado(p, f) {
      const orden = porValor(p, f.ids, (id) => -f.puntos[id]), detalle = {};
      orden.forEach((id) => { const tr = [0, 1, 2].filter((r) => f.rondas[r][f.eleccionP[id][r]] === 'trampa').length; detalle[id] = `${f.puntos[id]} puntos` + (tr ? ` · ${tr} trampa${tr > 1 ? 's' : ''}` : ''); });
      return { orden, detalle };
    },
    bot(p, f, id, b, t, rng) {
      const ms = t - f.t0 - 600, r = Math.floor(ms / 4600), dentro = ms - r * 4600;
      if (r >= 0 && r < 3 && f.eleccionP[id][r] == null && dentro > 700 + b.reaccion * 2 && dentro < 3200) return ['elegir', Math.floor(rng() * 3)];
    }
  },
  sumas: {
    n: 4,
    empezar(p, f, t, extra) {
      const pre = [];
      for (let i = 0; i < 6; i++) {
        const por = i >= 3 && p.rng() < 0.6;
        const a = por ? 2 + Math.floor(p.rng() * 8) : 4 + Math.floor(p.rng() * 30), b = por ? 2 + Math.floor(p.rng() * 8) : 3 + Math.floor(p.rng() * 25);
        const r = por ? a * b : a + b, opc = new Set([r]);
        while (opc.size < 4) { const d = (1 + Math.floor(p.rng() * 4)) * (p.rng() < 0.5 ? -1 : 1) * (por && p.rng() < 0.5 ? a : 1); if (r + d > 0) opc.add(r + d); }
        const lista = mezclar([...opc], p.rng);
        pre.push({ a, b, op: por ? '×' : '+', opc: lista, ok: lista.indexOf(r) });
      }
      quiz(f, t, extra, pre, { msPregunta: 3600, msEntre: 4200 });
    },
    elegir(p, f, id, t, k) { return quizElegir(p, f, id, t, k); },
    resultado: quizResultado,
    bot(p, f, id, b, t, rng) { const k = quizBot(p, f, id, b, t, rng, 0.72); if (k != null) return ['elegir', k]; }
  },
  sombras: {
    n: 4,
    empezar(p, f, t, extra) {
      const todos = mezclar(Object.keys(CATALOGO), p.rng), pre = [];
      for (let i = 0; i < 5; i++) {
        const bueno = todos[i], otros = mezclar(todos.slice(5).filter((x) => x !== bueno), p.rng).slice(0, 3);
        const opc = mezclar([bueno, ...otros], p.rng);
        pre.push({ opc, ok: opc.indexOf(bueno), giro: +(p.rng() * 1.2 - 0.6).toFixed(2) });
      }
      quiz(f, t, extra, pre, { msPregunta: 3800, msEntre: 4500 });
    },
    elegir(p, f, id, t, k) { return quizElegir(p, f, id, t, k); },
    resultado: quizResultado,
    bot(p, f, id, b, t, rng) { const k = quizBot(p, f, id, b, t, rng, 0.62); if (k != null) return ['elegir', k]; }
  },
  cuantas: {
    n: 4,
    empezar(p, f, t, extra) {
      const pre = [];
      for (let i = 0; i < 5; i++) {
        const n = 5 + Math.floor(p.rng() * (6 + i * 2)), base = n - Math.floor(p.rng() * 4);
        const opc = [0, 1, 2, 3].map((k) => base + k).filter((x) => x > 0);
        while (opc.length < 4) opc.push(opc[opc.length - 1] + 1);
        pre.push({ n, opc, ok: opc.indexOf(n), semilla: Math.floor(p.rng() * 1e6) });
      }
      quiz(f, t, extra, pre, { msPregunta: 4200, msEntre: 4900 });
      extra.msVisible = 1700;
    },
    elegir(p, f, id, t, k) { return quizElegir(p, f, id, t, k); },
    resultado: quizResultado,
    bot(p, f, id, b, t, rng) { const k = quizBot(p, f, id, b, t, rng, 0.5); if (k != null) return ['elegir', k]; }
  },
  mayor: {
    n: 2,
    empezar(p, f, t, extra) {
      const pre = []; let a = 2 + Math.floor(p.rng() * 9);
      for (let i = 0; i < 6; i++) {
        let b; do b = 1 + Math.floor(p.rng() * 12); while (b === a);
        pre.push({ a, b, opc: ['mayor', 'menor'], ok: b > a ? 0 : 1 });
        a = b;
      }
      quiz(f, t, extra, pre, { msPregunta: 2600, msEntre: 3400 });
    },
    elegir(p, f, id, t, k) { return quizElegir(p, f, id, t, k); },
    resultado: quizResultado,
    bot(p, f, id, b, t, rng) {
      const { msPregunta, msEntre, msAntes } = f.q, ms = t - f.t0 - msAntes, i = Math.floor(ms / msEntre), dentro = ms - i * msEntre;
      if (i < 0 || i >= f.preguntas.length || f.respuestas[id][i] != null || dentro < 500 + b.reaccion || dentro > msPregunta) return;
      return ['elegir', f.preguntas[i].a <= 6 ? 0 : 1]; // lo lógico (aunque no siempre acierta)
    }
  },
  falta: {
    n: 4,
    empezar(p, f, t, extra) {
      const pre = [];
      for (let i = 0; i < 5; i++) {
        const cinco = mezclar(COMIDA(), p.rng).slice(0, 5), quien = Math.floor(p.rng() * 5);
        const otros = mezclar(cinco.filter((_, k) => k !== quien), p.rng).slice(0, 3);
        const opc = mezclar([cinco[quien], ...otros], p.rng);
        pre.push({ cinco, quien, opc, ok: opc.indexOf(cinco[quien]) });
      }
      quiz(f, t, extra, pre, { msPregunta: 5000, msEntre: 5600, msBloqueo: 2200 });
    },
    elegir(p, f, id, t, k) { return quizElegir(p, f, id, t, k); },
    resultado: quizResultado,
    bot(p, f, id, b, t, rng) { const k = quizBot(p, f, id, b, t, rng, 0.6); if (k != null) return ['elegir', k]; }
  }
};
export const MINIJUEGOS2 = Object.keys(JUEGOS2);
