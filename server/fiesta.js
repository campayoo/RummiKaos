// fiesta.js — La fiesta de cada ronda: cuando los 4 han jugado su turno, sale un minijuego para todos.
// El servidor lo decide todo (cuándo empieza, quién pulsa, quién gana); el cliente solo lo dibuja en 3D.
//
// Una fiesta tiene tres fases:
//   presentacion  se barajan las cartas, sale el minijuego y sus reglas (el reloj del turno está parado)
//   juego         los 4 juegan
//   fin           podio y premios; luego sigue el Rummikub con un turno nuevo y entero
//
// Los minijuegos (todos para 4, inspirados en las fiestas de consola):
//   mantequilla  Carrera de mantequilla: machaca para llegar antes a la meta.
//   huevo        Ojo al huevo: pulsa cuando se casque; si te adelantas, quedas el último.
//   tostada      ¡Que salte la tostada!: para tu tostadora lo más cerca posible del dorado.
//   croqueta     Croqueta caliente: pásala al de tu izquierda antes de que explote.
//   patos        Cuenta patos: pulsa una vez por cada pato; gana quien más se acerque.
//   espagueti    Tira y afloja: 2 contra 2 tirando de un espagueti gigante.
//   tarta        La tarta sorpresa: elige una de 5 tartas; dentro hay fresas… o nata en la cara.
//
// Premios según el puesto: 1º devuelve 2 fichas al pozo, 2º devuelve 1, 3º nada, 4º roba 1.
// (En el 2 contra 2: los ganadores devuelven 1 cada uno y los perdedores roban 1.)

export const MINIJUEGOS = ['mantequilla', 'huevo', 'tostada', 'croqueta', 'patos', 'espagueti', 'tarta'];
export const MS_PRESENTACION = 7500;
export const MS_RESULTADOS = 7000;
export const PREMIO_POR_PUESTO = [-2, -1, 0, 1]; // negativo: fichas que devuelves al pozo; positivo: las que robas

const MS_ENTRE_PULSOS = 60; // nadie pulsa más de ~16 veces por segundo: lo demás es un autoclicker
export const META_MANTEQUILLA = 40;
const MS_MANTEQUILLA = 9000;
export const PERIODO_TOSTADA = 520; // nivel de tostado: (sin(t / PERIODO - π/2) + 1) / 2
export const DORADO = 0.57;
const MS_TOSTADA = 7000;
const MS_CROQUETA_MIN = 8000, MS_CROQUETA_MAX = 13000, MS_AGARRE = 350;
export const MS_PATOS = 12000;
const MS_ESPAGUETI = 11000;
export const TIRON = 0.022; // lo que mueve cada pulsación el espagueti (de -1 a 1)
const MS_TARTA = 9000;
const MS_HUEVO_MAX = 3000; // tras el «¡YA!»

export const nivelTostada = (ms) => (Math.sin(ms / PERIODO_TOSTADA - Math.PI / 2) + 1) / 2;

/** Empieza la fiesta de fin de ronda. */
export function empezarFiesta(p, juego = null) {
  const t = p.ahora();
  const ids = p.jugadores.map((j) => j.id);
  juego ??= elegirJuego(p);
  p.fiesta = { juego, fase: 'presentacion', ronda: p.ronda, inicio: t, finFase: t + MS_PRESENTACION, ids, pulsos: Object.fromEntries(ids.map((id) => [id, 0])), ultimoPulso: {}, marcador: 0 };
  if (juego === 'espagueti') { const m = ids.slice().sort(() => p.rng() - 0.5); p.fiesta.equipos = [m.slice(0, 2), m.slice(2)]; }
  p.avisar({ tipo: 'fiesta', fase: 'presentacion', juego, ronda: p.ronda, ms: MS_PRESENTACION, equipos: p.fiesta.equipos || null, texto: `¡Fin de la ronda ${p.ronda}! Hora de minijuego.` });
  p.cambio();
}

// No repite minijuego hasta que hayan salido todos
function elegirJuego(p) {
  p.jugadosFiesta ??= [];
  let libres = MINIJUEGOS.filter((m) => !p.jugadosFiesta.includes(m));
  if (!libres.length) { p.jugadosFiesta = []; libres = MINIJUEGOS; }
  const j = libres[Math.floor(p.rng() * libres.length)];
  p.jugadosFiesta.push(j);
  return j;
}

function empezarJuego(p) {
  const f = p.fiesta, t = p.ahora();
  f.fase = 'juego'; f.t0 = t;
  const extra = {};
  switch (f.juego) {
    case 'mantequilla': f.finFase = t + MS_MANTEQUILLA; f.llegada = {}; break;
    case 'huevo': f.tYa = t + 1500 + Math.floor(p.rng() * 3500); f.finFase = f.tYa + MS_HUEVO_MAX; f.reaccion = {}; f.falso = {}; break;
    case 'tostada': f.finFase = t + MS_TOSTADA; f.nivel = {}; break;
    case 'croqueta':
      f.quien = f.ids[Math.floor(p.rng() * f.ids.length)]; f.desde = t; f.tenido = Object.fromEntries(f.ids.map((id) => [id, 0]));
      f.finFase = t + MS_CROQUETA_MIN + Math.floor(p.rng() * (MS_CROQUETA_MAX - MS_CROQUETA_MIN));
      extra.quien = f.quien;
      break;
    case 'patos': {
      // la misma bandada para todos: { t (ms desde el inicio), pato, cosa, dir, carril (0..1), v (unidades/s) }
      const cosas = []; let tt = 1200; f.real = 0;
      while (tt < MS_PATOS - 1800) {
        const pato = p.rng() < 0.7;
        cosas.push({ t: tt, pato, cosa: pato ? 0 : 1 + Math.floor(p.rng() * 4), dir: p.rng() < 0.5 ? 1 : -1, carril: +p.rng().toFixed(3), v: +(2.2 + p.rng() * 2.4).toFixed(2) });
        if (pato) f.real++;
        tt += p.rng() < 0.2 ? 120 : 380 + Math.floor(p.rng() * 650);
      }
      f.finFase = t + MS_PATOS; extra.cosas = cosas;
      break;
    }
    case 'espagueti':
      if (!f.equipos) { const m = f.ids.slice().sort(() => p.rng() - 0.5); f.equipos = [m.slice(0, 2), m.slice(2)]; }
      f.finFase = t + MS_ESPAGUETI; f.pos = 0; break;
    case 'tarta': {
      f.contenido = [5, 3, 2, 1, 'nata'].sort(() => p.rng() - 0.5);
      f.eleccion = {}; f.finFase = t + MS_TARTA;
      break;
    }
  }
  p.avisar({ tipo: 'fiesta', fase: 'juego', juego: f.juego, ms: f.finFase - t, equipos: f.equipos || null, ...extra });
}

/** Lo que hace un jugador en el minijuego. Devuelve true si cuenta. */
export function accionFiesta(p, id, accion, valor) {
  const f = p.fiesta;
  if (!f || f.fase !== 'juego' || !f.ids.includes(id)) return false;
  const t = p.ahora();
  const pulso = () => {
    if (t - (f.ultimoPulso[id] || -Infinity) < MS_ENTRE_PULSOS) return false;
    f.ultimoPulso[id] = t; f.pulsos[id] += 1; return true;
  };
  if (accion === 'pulsar') {
    switch (f.juego) {
      case 'mantequilla':
        if (f.llegada[id] != null || !pulso()) return false;
        if (f.pulsos[id] >= META_MANTEQUILLA) { f.llegada[id] = t; p.avisar({ tipo: 'fiesta', fase: 'meta', jugador: id }); if (f.ids.every((x) => f.llegada[x] != null)) terminarJuego(p); }
        return true;
      case 'patos': return pulso();
      case 'espagueti': {
        if (!pulso()) return false;
        f.pos += (f.equipos[0].includes(id) ? -1 : 1) * TIRON;
        if (Math.abs(f.pos) >= 1) terminarJuego(p);
        return true;
      }
      case 'huevo':
        if (f.reaccion[id] != null || f.falso[id]) return false;
        if (t < f.tYa) { f.falso[id] = true; p.avisar({ tipo: 'fiesta', fase: 'falso', jugador: id }); }
        else { f.reaccion[id] = t - f.tYa; p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: f.reaccion[id] }); }
        if (f.ids.every((x) => f.reaccion[x] != null || f.falso[x])) terminarJuego(p);
        return true;
      case 'tostada':
        if (f.nivel[id] != null) return false;
        f.nivel[id] = nivelTostada(t - f.t0);
        p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: +f.nivel[id].toFixed(3) });
        if (f.ids.every((x) => f.nivel[x] != null)) terminarJuego(p);
        return true;
      case 'croqueta': {
        if (f.quien !== id || t - f.desde < MS_AGARRE) return false;
        f.tenido[id] += t - f.desde;
        const sig = f.ids[(f.ids.indexOf(id) + 1) % f.ids.length];
        f.quien = sig; f.desde = t;
        p.avisar({ tipo: 'fiesta', fase: 'pase', de: id, quien: sig });
        return true;
      }
      default: return false;
    }
  }
  if (accion === 'elegir' && f.juego === 'tarta') {
    const k = Number(valor);
    if (!Number.isInteger(k) || k < 0 || k > 4 || f.eleccion[id] != null || Object.values(f.eleccion).includes(k)) return false;
    f.eleccion[id] = k;
    p.avisar({ tipo: 'fiesta', fase: 'elegida', jugador: id, valor: k });
    if (f.ids.every((x) => f.eleccion[x] != null)) terminarJuego(p);
    return true;
  }
  return false;
}

// Ordena a los jugadores y reparte premios
function terminarJuego(p) {
  const f = p.fiesta;
  if (!f || f.fase !== 'juego') return;
  const t = p.ahora();
  const nombre = (id) => p.jugador(id)?.nombre || '';
  let orden = [], detalle = {}, extra = {}, equipos = null;
  const porValor = (val) => f.ids.slice().sort((a, b) => val(a) - val(b) || p.rng() - 0.5);
  switch (f.juego) {
    case 'mantequilla':
      orden = porValor((id) => (f.llegada[id] != null ? f.llegada[id] - 1e13 : -f.pulsos[id]));
      orden.forEach((id) => { detalle[id] = f.llegada[id] != null ? `meta en ${((f.llegada[id] - f.t0) / 1000).toFixed(1)} s` : `${Math.round((f.pulsos[id] / META_MANTEQUILLA) * 100)} % del camino`; });
      break;
    case 'huevo':
      orden = porValor((id) => (f.falso[id] ? 1e9 : f.reaccion[id] ?? 1e8));
      orden.forEach((id) => { detalle[id] = f.falso[id] ? 'se adelantó' : f.reaccion[id] != null ? `${f.reaccion[id]} ms` : 'no pulsó'; });
      break;
    case 'tostada': {
      const dist = (id) => (f.nivel[id] == null ? 9 : Math.abs(f.nivel[id] - DORADO));
      orden = porValor(dist);
      orden.forEach((id) => { detalle[id] = f.nivel[id] == null ? 'cruda (no la paró)' : `${Math.max(0, Math.round(100 - dist(id) * 200))} puntos`; });
      break;
    }
    case 'croqueta': {
      f.tenido[f.quien] += t - f.desde;
      const quemado = f.quien;
      orden = porValor((id) => (id === quemado ? 1e12 : f.tenido[id]));
      orden.forEach((id) => { detalle[id] = id === quemado ? '¡BUM! Le explotó' : `la tuvo ${(f.tenido[id] / 1000).toFixed(1)} s`; });
      extra.explota = quemado;
      break;
    }
    case 'patos': {
      const dist = (id) => Math.abs(f.pulsos[id] - f.real);
      orden = porValor(dist);
      orden.forEach((id) => { detalle[id] = `contó ${f.pulsos[id]}`; });
      extra.real = f.real;
      break;
    }
    case 'espagueti': {
      const ganan = f.pos <= 0 ? f.equipos[0] : f.equipos[1];
      const pierden = f.pos <= 0 ? f.equipos[1] : f.equipos[0];
      orden = [...ganan, ...pierden];
      equipos = { ganan, pierden };
      orden.forEach((id) => { detalle[id] = ganan.includes(id) ? 'secos y contentos' : 'a la salsa'; });
      extra.pos = f.pos;
      break;
    }
    case 'tarta': {
      // a quien no eligió le toca una de las que quedan
      const libres = [0, 1, 2, 3, 4].filter((k) => !Object.values(f.eleccion).includes(k)).sort(() => p.rng() - 0.5);
      f.ids.forEach((id) => { if (f.eleccion[id] == null) f.eleccion[id] = libres.pop(); });
      const pts = (id) => { const c = f.contenido[f.eleccion[id]]; return c === 'nata' ? -1 : c; };
      orden = porValor((id) => -pts(id));
      orden.forEach((id) => { const c = f.contenido[f.eleccion[id]]; detalle[id] = c === 'nata' ? '¡nata en la cara!' : `${c} fresas`; });
      extra.contenido = f.contenido; extra.eleccion = f.eleccion;
      break;
    }
  }
  // premios
  const premio = {};
  if (equipos) { equipos.ganan.forEach((id) => { premio[id] = -1; }); equipos.pierden.forEach((id) => { premio[id] = 1; }); }
  else orden.forEach((id, i) => { premio[id] = PREMIO_POR_PUESTO[i] ?? 0; });
  for (const id of orden) aplicarPremio(p, p.jugador(id), premio[id]);
  const puestos = equipos ? orden.map((id) => (equipos.ganan.includes(id) ? 1 : 3)) : orden.map((_, i) => i + 1);
  f.fase = 'fin'; f.finFase = t + MS_RESULTADOS; f.orden = orden;
  const ganador = orden[0];
  p.avisar({
    tipo: 'fiesta', fase: 'fin', juego: f.juego, orden, puestos, detalle, premio, ...extra,
    texto: equipos ? `¡Ganan ${equipos.ganan.map(nombre).join(' y ')}!` : `¡${nombre(ganador)} gana el minijuego!`
  });
  p.cambio();
}

// Devolver fichas al pozo (nunca te quedas sin ninguna: el minijuego no puede darte la partida) o robar
function aplicarPremio(p, j, n) {
  if (!j || !n) return;
  if (n > 0) { for (let i = 0; i < n; i++) p.robar(j); return; }
  for (let i = 0; i < -n && j.mano.length > 1; i++) {
    const k = Math.floor(p.rng() * j.mano.length);
    const [ficha] = j.mano.splice(k, 1);
    p.pozo.splice(Math.floor(p.rng() * (p.pozo.length + 1)), 0, ficha);
  }
}

/** Avanza la fiesta (cada 100 ms). */
export function ticFiesta(p) {
  const f = p.fiesta;
  if (!f) return;
  const t = p.ahora();
  if (f.fase === 'presentacion') { if (t >= f.finFase) empezarJuego(p); return; }
  if (f.fase === 'fin') { if (t >= f.finFase) p.acabarFiesta(); return; }
  if (f.juego === 'huevo' && !f.yaAvisado && t >= f.tYa) { f.yaAvisado = true; p.avisar({ tipo: 'fiesta', fase: 'ya' }); }
  if ((f.juego === 'mantequilla' || f.juego === 'espagueti') && t - f.marcador >= 200) {
    f.marcador = t;
    p.avisar({ tipo: 'fiesta', fase: 'marcador', pulsos: { ...f.pulsos }, pos: f.pos ?? null });
  }
  if (t >= f.finFase) terminarJuego(p);
}

/** Lo que hace un bot durante el minijuego (cada 100 ms). */
export function botFiesta(p, bot) {
  const f = p.fiesta;
  if (!f || f.fase !== 'juego') return;
  const t = p.ahora(), rng = p.rng, id = bot.id;
  f.bot ??= {};
  const b = (f.bot[id] ??= { reaccion: 260 + Math.floor(rng() * 420), objetivo: DORADO + (rng() - 0.5) * 0.3, fuerza: 0.55 + rng() * 0.3, cuenta: null, espera: 300 + rng() * 900 });
  switch (f.juego) {
    case 'mantequilla': case 'espagueti': if (rng() < b.fuerza) accionFiesta(p, id, 'pulsar'); break;
    case 'huevo':
      if (f.yaAvisado && t >= f.tYa + b.reaccion) accionFiesta(p, id, 'pulsar');
      else if (!f.yaAvisado && rng() < 0.0015) accionFiesta(p, id, 'pulsar'); // a veces se adelanta, como cualquiera
      break;
    case 'tostada': {
      if (f.nivel[id] != null) break;
      const ms = t - f.t0, n = nivelTostada(ms);
      if (ms > 600 && nivelTostada(ms + 30) > n && n >= b.objetivo) accionFiesta(p, id, 'pulsar');
      break;
    }
    case 'croqueta': if (f.quien === id && t - f.desde > b.reaccion + 250 + rng() * 400) accionFiesta(p, id, 'pulsar'); break;
    case 'patos': {
      if (b.cuenta == null) b.cuenta = Math.max(0, f.real + Math.round((rng() - 0.5) * 5));
      const quiere = Math.round(b.cuenta * Math.min(1, (t - f.t0) / (MS_PATOS - 2000)));
      if (f.pulsos[id] < quiere) accionFiesta(p, id, 'pulsar');
      break;
    }
    case 'tarta':
      if (f.eleccion[id] == null && t - f.t0 > b.espera + 800) {
        const libres = [0, 1, 2, 3, 4].filter((k) => !Object.values(f.eleccion).includes(k));
        accionFiesta(p, id, 'elegir', libres[Math.floor(rng() * libres.length)]);
      }
      break;
  }
}
