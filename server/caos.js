// caos.js — Lo que hace que RummiKaos no sea un Rummikub normal: retos 1 contra 1 con minijuegos
// y eventos sorpresa. Todo se decide aquí, en el servidor; el cliente solo dibuja.
//
// Un duelo tiene tres fases: «presentacion» (se baraja el minijuego, se enseña el premio y las reglas),
// «juego» (los dos duelistas juegan) y fin. Los minijuegos:
//   reflejos  Ojo al huevo: pulsa cuando se casque; si te adelantas, pierdes.
//   contar    Carrera de mantequilla: el que más pulse en 5 s.
//   ppt       Piedra, papel o tijera.
//   tostada   ¡Que salte la tostada!: para la tostadora lo más cerca posible del dorado.
//   croqueta  Croqueta caliente: pásala antes de que explote (tiene que estar en tus manos un momento).
//   patos     Cuenta patos: pulsa una vez por cada pato que pase; gana quien más se acerque.

export const PREMIOS = ['regalar', 'castigo', 'chivato', 'comodin'];
export const TEXTO_PREMIO = {
  regalar: 'El ganador le endosa 2 fichas suyas al perdedor',
  castigo: 'El perdedor roba 2 del pozo',
  chivato: 'El ganador ve TODA la mano del perdedor',
  comodin: 'El ganador le roba un comodín al perdedor (si tiene)'
};
export const MINIJUEGOS = ['reflejos', 'contar', 'ppt', 'tostada', 'croqueta', 'patos'];
export const RETOS_POR_PARTIDA = 2;
export const MS_PRESENTACION = 7000;
const MS_CONTAR = 5000;
const MS_TOSTADA = 6000;
export const PERIODO_TOSTADA = 520; // el nivel de tostado: (sin(t / PERIODO - π/2) + 1) / 2
export const DORADO = 0.57;
const MS_CROQUETA_MIN = 6000, MS_CROQUETA_MAX = 11000, MS_AGARRE = 350; // no se puede pasar antes de 350 ms
const MS_PATOS = 11500;
const MS_PPT = 6000;
const MS_REFLEJOS_MAX = 4500; // tras el «¡YA!»
const MS_ENTRE_PULSOS = 60; // nadie pulsa más de ~16 veces por segundo: lo demás es un autoclicker
const PPT = ['piedra', 'papel', 'tijera'];
const GANA_A = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' };

export const EVENTOS = ['terremoto', 'apagon', 'gato', 'relampago', 'fiesta', 'duelo'];
export const MS_APAGON = 12000;
export const MS_FIESTA = 9000;

// ------------------------------------------------------------------ RETOS

/** Empieza un duelo. Devuelve un texto de error o null. */
export function empezarDuelo(p, retador, rival, { gratis = false } = {}) {
  if (p.fase !== 'jugando') return 'La partida no está en marcha.';
  if (p.duelo) return 'Ya hay un duelo en marcha.';
  if (!retador || !rival || retador === rival) return 'Elige a otro jugador.';
  if (!gratis) {
    if (retador.retos <= 0) return 'Ya has gastado tus retos de esta partida.';
    retador.retos -= 1;
  }
  const t = p.ahora();
  const juego = MINIJUEGOS[Math.floor(p.rng() * MINIJUEGOS.length)];
  const premio = PREMIOS[Math.floor(p.rng() * PREMIOS.length)];
  p.duelo = {
    retador: retador.id, rival: rival.id, juego, premio,
    fase: 'presentacion', inicio: t, finFase: t + MS_PRESENTACION,
    tYa: null, yaAvisado: false, pulsos: { [retador.id]: 0, [rival.id]: 0 }, ultimoPulso: {}, eleccion: {}, salida: null, marcador: 0
  };
  p.pausarReloj(true);
  p.avisar({ tipo: 'duelo', fase: 'presentacion', retador: retador.id, rival: rival.id, juego, premio, ms: MS_PRESENTACION, texto: `¡${retador.nombre} reta a ${rival.nombre}!` });
  p.cambio();
  return null;
}

function empezarJuego(p) {
  const d = p.duelo;
  const t = p.ahora();
  d.fase = 'juego';
  if (d.juego === 'reflejos') { d.tYa = t + 1500 + Math.floor(p.rng() * 2500); d.finFase = d.tYa + MS_REFLEJOS_MAX; }
  if (d.juego === 'contar') d.finFase = t + MS_CONTAR;
  if (d.juego === 'ppt') d.finFase = t + MS_PPT;
  const extra = {};
  if (d.juego === 'tostada') { d.t0 = t; d.finFase = t + MS_TOSTADA; d.nivel = {}; }
  if (d.juego === 'croqueta') {
    d.quien = p.rng() < 0.5 ? d.retador : d.rival; d.desde = t;
    d.finFase = t + MS_CROQUETA_MIN + Math.floor(p.rng() * (MS_CROQUETA_MAX - MS_CROQUETA_MIN));
    extra.quien = d.quien;
  }
  if (d.juego === 'patos') {
    // la misma bandada para los dos: { t (ms desde el inicio), pato, dir, y (0..1), v (px/s en un lienzo de 960) }
    const cosas = []; let tt = 1200; d.real = 0;
    while (tt < MS_PATOS - 1500) {
      const pato = p.rng() < 0.7;
      cosas.push({ t: tt, pato, cosa: pato ? 0 : 1 + Math.floor(p.rng() * 4), dir: p.rng() < 0.5 ? 1 : -1, y: +(0.25 + p.rng() * 0.45).toFixed(3), v: 330 + Math.floor(p.rng() * 380) });
      if (pato) d.real++;
      tt += p.rng() < 0.2 ? 90 : 320 + Math.floor(p.rng() * 640);
    }
    d.finFase = t + MS_PATOS; extra.cosas = cosas;
  }
  p.avisar({ tipo: 'duelo', fase: 'juego', juego: d.juego, retador: d.retador, rival: d.rival, ms: d.finFase - t, ...extra });
}

/** Una acción de un participante: {accion:'pulsar'} o {accion:'ppt', valor} */
export function accionDuelo(p, id, accion, valor) {
  const d = p.duelo;
  if (!d || d.fase !== 'juego' || (id !== d.retador && id !== d.rival)) return false;
  const t = p.ahora();
  const otro = id === d.retador ? d.rival : d.retador;
  if (d.juego === 'reflejos' && accion === 'pulsar') {
    if (t < d.tYa) { // salida en falso: pierde
      p.avisar({ tipo: 'texto', texto: `¡${p.jugador(id).nombre} se ha precipitado!` });
      return terminarDuelo(p, otro, id);
    }
    return terminarDuelo(p, id, otro, `${t - d.tYa} ms`);
  }
  if ((d.juego === 'contar' || d.juego === 'patos') && accion === 'pulsar') {
    if (t - (d.ultimoPulso[id] || -Infinity) < MS_ENTRE_PULSOS) return false;
    d.ultimoPulso[id] = t;
    d.pulsos[id] += 1;
    return true;
  }
  if (d.juego === 'tostada' && accion === 'pulsar') {
    if (d.nivel[id] != null) return false;
    d.nivel[id] = nivelTostada(t - d.t0);
    p.avisar({ tipo: 'duelo', fase: 'parado', jugador: id, nivel: +d.nivel[id].toFixed(3) });
    if (d.nivel[otro] != null) resolverTostada(p);
    return true;
  }
  if (d.juego === 'croqueta' && accion === 'pulsar') {
    if (d.quien !== id || t - d.desde < MS_AGARRE) return false;
    d.quien = otro; d.desde = t;
    p.avisar({ tipo: 'duelo', fase: 'pase', quien: otro });
    return true;
  }
  if (d.juego === 'ppt' && accion === 'ppt' && PPT.includes(valor) && !d.eleccion[id]) {
    d.eleccion[id] = valor;
    if (d.eleccion[otro]) resolverPpt(p);
    return true;
  }
  return false;
}

function resolverPpt(p) {
  const d = p.duelo;
  const a = d.eleccion[d.retador], b = d.eleccion[d.rival];
  let ganador;
  if (a && !b) ganador = d.retador;
  else if (b && !a) ganador = d.rival;
  else if (!a && !b) ganador = p.rng() < 0.5 ? d.retador : d.rival;
  else if (GANA_A[a] === b) ganador = d.retador;
  else if (GANA_A[b] === a) ganador = d.rival;
  else ganador = p.rng() < 0.5 ? d.retador : d.rival; // empate: lo decide una moneda
  const perdedor = ganador === d.retador ? d.rival : d.retador;
  const empate = a && a === b;
  terminarDuelo(p, ganador, perdedor, a && b ? `${a} contra ${b}${empate ? ' (empate: moneda)' : ''}` : 'no eligió a tiempo');
}

export const nivelTostada = (ms) => (Math.sin(ms / PERIODO_TOSTADA - Math.PI / 2) + 1) / 2;
const notaTostada = (n) => (n == null ? 'cruda (no la paró)' : `${Math.max(0, Math.round(100 - Math.abs(n - DORADO) * 200))} puntos`);
function resolverTostada(p) {
  const d = p.duelo;
  const dist = (id) => (d.nivel[id] == null ? 9 : Math.abs(d.nivel[id] - DORADO));
  const a = dist(d.retador), b = dist(d.rival);
  const g = a === b ? (p.rng() < 0.5 ? d.retador : d.rival) : (a < b ? d.retador : d.rival);
  terminarDuelo(p, g, g === d.retador ? d.rival : d.retador, `${notaTostada(d.nivel[g])} contra ${notaTostada(d.nivel[g === d.retador ? d.rival : d.retador])}`);
}

function terminarDuelo(p, ganadorId, perdedorId, detalle = '') {
  const d = p.duelo;
  const g = p.jugador(ganadorId), l = p.jugador(perdedorId);
  let texto = `¡${g.nombre} gana el duelo!`;
  switch (d.premio) {
    case 'regalar': {
      let n = 0;
      for (let i = 0; i < 2 && g.mano.length > 1; i++) { l.mano.push(g.mano.splice(Math.floor(p.rng() * g.mano.length), 1)[0]); n++; }
      texto += ` Le endosa ${n} ficha(s) a ${l.nombre}.`;
      break;
    }
    case 'castigo': {
      let n = 0;
      for (let i = 0; i < 2; i++) if (p.robar(l)) n++;
      texto += ` ${l.nombre} roba ${n} del pozo.`;
      break;
    }
    case 'chivato':
      p.privado(g.id, { tipo: 'chivato', objetivo: l.id, fichas: l.mano.map((f) => ({ id: f.id, n: f.n, c: f.c })) });
      texto += ` Ahora conoce la mano entera de ${l.nombre}.`;
      break;
    case 'comodin': {
      const i = l.mano.findIndex((f) => f.n === 0);
      if (i >= 0) { g.mano.push(l.mano.splice(i, 1)[0]); texto += ` ¡Le roba un comodín a ${l.nombre}!`; }
      else if (p.robar(l)) texto += ` ${l.nombre} no tenía comodín: roba 1 del pozo.`;
      break;
    }
    default: break;
  }
  p.avisar({ tipo: 'duelo', fase: 'fin', ganador: g.id, perdedor: l.id, premio: d.premio, detalle, pulsos: d.juego === 'contar' || d.juego === 'patos' ? d.pulsos : null, real: d.real ?? null, juego: d.juego, texto });
  p.duelo = null;
  p.pausarReloj(false);
  p.cambio();
  return true;
}

/** Avanza el duelo según el reloj. Lo llama el servidor cada 100 ms. */
export function ticDuelo(p) {
  const d = p.duelo;
  if (!d || p.fase !== 'jugando') return;
  const t = p.ahora();
  if (d.fase === 'presentacion' && t >= d.finFase) return empezarJuego(p);
  if (d.fase !== 'juego') return;
  if (d.juego === 'reflejos' && !d.yaAvisado && t >= d.tYa) { d.yaAvisado = true; p.avisar({ tipo: 'duelo', fase: 'ya' }); }
  // en la carrera, los dos ven cómo va el otro
  if (d.juego === 'contar' && t - d.marcador >= 250) { d.marcador = t; p.avisar({ tipo: 'duelo', fase: 'marcador', pulsos: { ...d.pulsos } }); }
  if (t < d.finFase) return;
  if (d.juego === 'tostada') return resolverTostada(p);
  if (d.juego === 'croqueta') { const l = d.quien; return terminarDuelo(p, l === d.retador ? d.rival : d.retador, l, '¡BUM! Le explotó en las manos'); }
  if (d.juego === 'patos') {
    const a = Math.abs(d.pulsos[d.retador] - d.real), b = Math.abs(d.pulsos[d.rival] - d.real);
    const g = a === b ? (p.rng() < 0.5 ? d.retador : d.rival) : (a < b ? d.retador : d.rival);
    return terminarDuelo(p, g, g === d.retador ? d.rival : d.retador, `había ${d.real} patos: ${d.pulsos[g]} contra ${d.pulsos[g === d.retador ? d.rival : d.retador]}`);
  }
  if (d.juego === 'reflejos') { const g = p.rng() < 0.5 ? d.retador : d.rival; terminarDuelo(p, g, g === d.retador ? d.rival : d.retador, 'nadie pulsó: moneda'); }
  if (d.juego === 'contar') {
    const a = d.pulsos[d.retador], b = d.pulsos[d.rival];
    const g = a === b ? (p.rng() < 0.5 ? d.retador : d.rival) : (a > b ? d.retador : d.rival);
    terminarDuelo(p, g, g === d.retador ? d.rival : d.retador, `${a} a ${b} pulsaciones`);
  }
  if (d.juego === 'ppt') resolverPpt(p);
}

// ------------------------------------------------------------------ EVENTOS SORPRESA

export function quizaEvento(p) {
  p.turnosHastaEvento = (p.turnosHastaEvento ?? 5) - 1;
  if (p.turnosHastaEvento > 0 || p.duelo) return;
  p.turnosHastaEvento = 4 + Math.floor(p.rng() * 4);
  lanzarEvento(p, EVENTOS[Math.floor(p.rng() * EVENTOS.length)]);
}

export function lanzarEvento(p, tipo) {
  const js = p.jugadores;
  const t = p.ahora();
  switch (tipo) {
    case 'terremoto': {
      // cada uno pasa una ficha al azar al de su izquierda
      const pasan = js.map((j) => (j.mano.length > 1 ? j.mano.splice(Math.floor(p.rng() * j.mano.length), 1)[0] : null));
      pasan.forEach((f, i) => { if (f) js[(i + 1) % js.length].mano.push(f); });
      p.avisar({ tipo: 'sorpresa', evento: 'terremoto', texto: '¡TERREMOTO! Todos pasan una ficha al de su izquierda.' });
      break;
    }
    case 'apagon':
      p.apagonHasta = t + MS_APAGON;
      p.avisar({ tipo: 'sorpresa', evento: 'apagon', ms: MS_APAGON, texto: '¡APAGÓN! Nadie ve nada… momento perfecto para hacer trampas.' });
      break;
    case 'gato': {
      // el gato le trae una ficha del pozo a quien va ganando (el que menos tiene)
      const lider = js.slice().sort((a, b) => a.mano.length - b.mano.length)[0];
      const f = p.robar(lider);
      p.avisar({ tipo: 'sorpresa', evento: 'gato', jugador: lider.id, texto: f ? `El gato le trae un «regalo» a ${lider.nombre}: +1 ficha.` : 'El gato no encuentra nada que traer.' });
      break;
    }
    case 'relampago':
      p.relampago = js.length; // una vuelta entera con 15 s por movimiento
      p.avisar({ tipo: 'sorpresa', evento: 'relampago', texto: '¡RONDA RELÁMPAGO! Una vuelta con solo 15 segundos por movimiento.' });
      break;
    case 'fiesta':
      p.avisar({ tipo: 'sorpresa', evento: 'fiesta', ms: MS_FIESTA, texto: '¡FIESTA! Suena la gramola y todo el mundo baila.' });
      break;
    case 'duelo': {
      const a = js[Math.floor(p.rng() * js.length)];
      const otros = js.filter((j) => j !== a);
      const b = otros[Math.floor(p.rng() * otros.length)];
      p.avisar({ tipo: 'sorpresa', evento: 'duelo', texto: '¡DUELO SORPRESA! La taberna elige a dos jugadores…' });
      empezarDuelo(p, a, b, { gratis: true });
      break;
    }
    default: return false;
  }
  p.cambio();
  return true;
}
