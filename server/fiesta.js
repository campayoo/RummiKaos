// fiesta.js — La fiesta de cada ronda: cuando los 4 han jugado su turno, sale un minijuego para todos.
// El servidor lo decide todo (cuándo empieza, quién pulsa, quién gana); el cliente solo lo dibuja en 3D.
//
// Una fiesta tiene estas fases (el reloj del turno está parado todo el rato):
//   presentacion   la ruleta de cartas elige el minijuego y sale su título
//   instrucciones  la pantalla de cómo se juega, como en las fiestas de consola: cada uno pulsa «¡Listo!»
//                  (los bots también); en cuanto están todos, o se acaba el plazo, sigue
//   cuenta         3, 2, 1… con el escenario ya delante
//   juego          los 4 juegan
//   fin            podio y premios; luego sigue el Rummikub con un turno nuevo y entero
//
// Los minijuegos (todos para 4, inspirados en las fiestas de consola):
//   mantequilla  Carrera de mantequilla: machaca para llegar antes a la meta.
//   huevo        Ojo al huevo: pulsa cuando se casque; si te adelantas, quedas el último.
//   tostada      ¡Que salte la tostada!: para tu tostadora lo más cerca posible del dorado.
//   croqueta     Croqueta caliente: pásala al de tu izquierda antes de que explote.
//   patos        Cuenta patos: pulsa una vez por cada pato; gana quien más se acerque.
//   espagueti    Tira y afloja: 2 contra 2 tirando de un espagueti gigante.
//   tarta        La tarta sorpresa: elige una de 5 tartas; dentro hay fresas… o nata en la cara.
//   trileros     Los trileros: sigue la ficha bajo los cubiletes y elige el bueno (el más rápido en acertar gana).
//   globo        Globo explosivo: hincha tu globo todo lo que te atrevas… cada uno revienta en un punto secreto.
//   cronometro   Cuenta hasta 10: el reloj se esconde a los 3 s; pulsa cuando creas que van 10 s.
//   simon        Simón dice: memoriza la secuencia de colores y repítela sin fallar.
//   torre        Torre de fichas: la ficha va y viene; suéltala encima de la torre. Lo que sobresale, se cae.
//   diana        Diana: la mirilla tiembla por la diana; tres dardos, suma la mejor puntuación.
//   topos        Caza topos: salen topos por 5 agujeros; dales con 1-5. ¡A los gatos no!
//   semaforo     Luz roja, luz verde: corre machacando en verde; si te pillan en rojo, vuelves atrás.
//   colores      Colores trampa: sale una palabra de color pintada de otro; elige el color de la tinta.
//
// Premios según el puesto: 1º devuelve 2 fichas al pozo, 2º devuelve 1, 3º nada, 4º roba 1.
// (En el 2 contra 2: los ganadores devuelven 1 cada uno y los perdedores roban 1.)

import { JUEGOS2, MINIJUEGOS2, MS_PULSO } from './fiesta2.js';

export const MINIJUEGOS1 = ['mantequilla', 'huevo', 'tostada', 'croqueta', 'patos', 'espagueti', 'tarta', 'trileros', 'globo', 'cronometro', 'simon', 'torre', 'diana', 'topos', 'semaforo', 'colores'];
export const MINIJUEGOS = [...MINIJUEGOS1, ...MINIJUEGOS2];
// si el minijuego ya se votó (Isla Fiesta), no vuelve a salir la baraja: solo el título
export const MS_PRESENTACION_VOTADO = 1600;
export const MS_PRESENTACION = 4200, MS_INSTRUCCIONES = 16000, MS_CUENTA = 3000;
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
// trileros: se ve la ficha, se mezclan los cubiletes (cada vez más rápido) y luego hay tiempo para elegir
export const MS_ENSENAR = 1400, MS_ELEGIR_TRILEROS = 4500;
// globo: cada globo revienta en un número secreto de bombeos
export const MS_GLOBO = 10000, GLOBO_MIN = 16, GLOBO_MAX = 34;
// cronómetro: objetivo 10 s; el reloj se ve los 3 primeros
export const OBJETIVO_CRONO = 10000, MS_CRONO_VISIBLE = 3000; const MS_CRONO = 16000;
// simón: 5 colores, cada uno se enseña 650 ms
export const LARGO_SIMON = 5, MS_COLOR_SIMON = 650; const MS_RESPONDER_SIMON = 7000;
// torre: la ficha va y viene con este periodo; ancho inicial 1, máximo 8 pisos
export const PERIODO_TORRE = 2200, MAX_PISOS = 8; const MS_TORRE = 16000, AMPLITUD_TORRE = 1.1;
/** Dónde está (de -1,1 por la amplitud) la ficha que va y viene, ms después de soltar la anterior. */
export const posTorre = (ms) => Math.sin((ms / PERIODO_TORRE) * Math.PI * 2 - Math.PI / 2) * AMPLITUD_TORRE;

// diana: la mirilla dibuja una curva de Lissajous distinta para cada jugador; 3 dardos
export const PER_DIANA = [1500, 1900], DARDOS = 3; const MS_DIANA = 15000;
export const posDiana = (ms, [a, b]) => [Math.sin((ms / PER_DIANA[0]) * Math.PI * 2 + a) * 0.95, Math.sin((ms / PER_DIANA[1]) * Math.PI * 2 + b) * 0.95];
export const puntosDardo = (x, y) => { const r = Math.hypot(x, y); return r < 0.1 ? 50 : r < 0.3 ? 30 : r < 0.55 ? 20 : r < 0.8 ? 10 : 0; };
// topos: 5 agujeros; asoman topos (+1) y gatos (−2); un golpe al aire, −1
export const HOYOS = 5; const MS_TOPOS = 15000, HOLGURA_TOPO = 250;
// semáforo: meta en 36 pulsaciones; si pulsas en rojo retrocedes 8 (con 220 ms de gracia al cambiar)
export const META_SEMAFORO = 36, CASTIGO_SEMAFORO = 8; const MS_SEMAFORO = 20000, GRACIA_ROJO = 220;
// colores: 6 preguntas, cada una 2,4 s, separadas 2,7 s
export const PREGUNTAS_COLORES = 6, MS_PREGUNTA = 2400, MS_ENTRE_PREGUNTAS = 2700, MS_ANTES_COLORES = 900;
/** Luz del semáforo (true = verde) a los `ms` del inicio, según los cambios [[ms, verde], …]. */
export const luzSemaforo = (luces, ms) => { let v = false; for (const [t, verde] of luces) { if (t > ms) break; v = verde; } return v; };

export const nivelTostada = (ms) => (Math.sin(ms / PERIODO_TOSTADA - Math.PI / 2) + 1) / 2;

/** Empieza la fiesta de fin de ronda. */
/** Empieza un minijuego. `ids`: quién juega (todos, o solo dos en los duelos de la Isla Fiesta). */
export function empezarFiesta(p, juego = null, ids = null, texto = null, votado = false) {
  const t = p.ahora();
  ids ??= p.jugadores.map((j) => j.id);
  juego ??= elegirJuego(p);
  p.fiesta = { juego, fase: 'presentacion', ronda: p.ronda, inicio: t, finFase: t + (votado ? MS_PRESENTACION_VOTADO : MS_PRESENTACION), ids, pulsos: Object.fromEntries(ids.map((id) => [id, 0])), ultimoPulso: {}, marcador: 0, listos: {} };
  if ((juego === 'espagueti' || JUEGOS2[juego]?.equipos) && ids.length >= 4) { const m = ids.slice().sort(() => p.rng() - 0.5); p.fiesta.equipos = [m.slice(0, 2), m.slice(2)]; }
  p.avisar({ tipo: 'fiesta', fase: 'presentacion', juego, ronda: p.ronda, ms: votado ? MS_PRESENTACION_VOTADO : MS_PRESENTACION, votado, equipos: p.fiesta.equipos || null, ids: ids.length < p.jugadores.length ? ids : null, texto: texto || `¡Fin de la ronda ${p.ronda}! Hora de minijuego.` });
  p.cambio();
}

// No repite minijuego hasta que hayan salido todos
function elegirJuego(p) {
  p.jugadosFiesta ??= [];
  const todos = p.jugadores.length >= 4 ? MINIJUEGOS : MINIJUEGOS.filter((m) => m !== 'espagueti' && !JUEGOS2[m]?.equipos);
  let libres = todos.filter((m) => !p.jugadosFiesta.includes(m));
  if (!libres.length) { p.jugadosFiesta = []; libres = todos; }
  const j = libres[Math.floor(p.rng() * libres.length)];
  p.jugadosFiesta.push(j);
  return j;
}

function empezarInstrucciones(p) {
  const f = p.fiesta, t = p.ahora();
  f.fase = 'instrucciones'; f.finFase = t + MS_INSTRUCCIONES; f.tInstr = t; f.listos = {};
  p.avisar({ tipo: 'fiesta', fase: 'instrucciones', juego: f.juego, ms: MS_INSTRUCCIONES, equipos: f.equipos || null });
}
function empezarCuenta(p) {
  const f = p.fiesta, t = p.ahora();
  if (f.fase !== 'instrucciones') return;
  f.fase = 'cuenta'; f.finFase = t + MS_CUENTA;
  p.avisar({ tipo: 'fiesta', fase: 'cuenta', ms: MS_CUENTA });
}

function empezarJuego(p) {
  const f = p.fiesta, t = p.ahora();
  f.fase = 'juego'; f.t0 = t;
  const extra = {};
  if (JUEGOS2[f.juego]) JUEGOS2[f.juego].empezar(p, f, t, extra);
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
    case 'trileros': {
      // la ficha empieza bajo un cubilete; cada cambio intercambia dos posiciones (cada vez más rápido)
      const inicio = Math.floor(p.rng() * 3), cambios = [];
      let ms = 0, dur = 520;
      while (ms < 5200) { const a = Math.floor(p.rng() * 3), b = (a + 1 + Math.floor(p.rng() * 2)) % 3; cambios.push([a, b, dur]); ms += dur; dur = Math.max(230, dur * 0.9); }
      let pos = inicio; for (const [a, b] of cambios) pos = pos === a ? b : pos === b ? a : pos;
      f.bueno = pos; f.eleccion = {}; f.cuando = {};
      f.tElegir = t + MS_ENSENAR + ms; f.finFase = f.tElegir + MS_ELEGIR_TRILEROS;
      Object.assign(extra, { inicio, cambios, msEnsenar: MS_ENSENAR });
      break;
    }
    case 'globo':
      f.limite = Object.fromEntries(f.ids.map((id) => [id, GLOBO_MIN + Math.floor(p.rng() * (GLOBO_MAX - GLOBO_MIN + 1))]));
      f.reventado = {}; f.finFase = t + MS_GLOBO;
      break;
    case 'cronometro': f.parada = {}; f.finFase = t + MS_CRONO; extra.visible = MS_CRONO_VISIBLE; break;
    case 'simon': {
      f.secuencia = Array.from({ length: LARGO_SIMON }, () => Math.floor(p.rng() * 4));
      f.tResponder = t + LARGO_SIMON * MS_COLOR_SIMON + 700; f.finFase = f.tResponder + MS_RESPONDER_SIMON;
      f.progreso = Object.fromEntries(f.ids.map((id) => [id, 0])); f.fallo = {}; f.completo = {};
      Object.assign(extra, { secuencia: f.secuencia, msColor: MS_COLOR_SIMON });
      break;
    }
    case 'torre':
      f.torre = Object.fromEntries(f.ids.map((id) => [id, { pisos: [{ x: 0, ancho: 1 }], desde: t, caida: false }]));
      f.finFase = t + MS_TORRE;
      break;
    case 'diana':
      f.diana = Object.fromEntries(f.ids.map((id) => [id, { fase: [+(p.rng() * 6.28).toFixed(3), +(p.rng() * 6.28).toFixed(3)], desde: t, tiros: [] }]));
      f.finFase = t + MS_DIANA;
      extra.fases = Object.fromEntries(f.ids.map((id) => [id, f.diana[id].fase]));
      break;
    case 'topos': {
      // la misma tanda para todos: { t (ms desde el inicio), hoyo, dur, gato }
      const topos = []; let tt = 900;
      while (tt < MS_TOPOS - 1200) {
        const libre = [0, 1, 2, 3, 4].filter((h) => !topos.some((x) => x.hoyo === h && x.t + x.dur > tt - 150));
        if (libre.length) topos.push({ t: tt, hoyo: libre[Math.floor(p.rng() * libre.length)], dur: 650 + Math.floor(p.rng() * 450), gato: p.rng() < 0.22 });
        tt += 260 + Math.floor(p.rng() * 420);
      }
      f.topos = topos; f.puntos = Object.fromEntries(f.ids.map((id) => [id, 0])); f.dado = Object.fromEntries(f.ids.map((id) => [id, {}]));
      f.finFase = t + MS_TOPOS; extra.topos = topos;
      break;
    }
    case 'semaforo': {
      const luces = []; let tt = 0, verde = false;
      while (tt < MS_SEMAFORO) { luces.push([tt, verde]); tt += verde ? 1300 + Math.floor(p.rng() * 2200) : 900 + Math.floor(p.rng() * 1400); verde = !verde; }
      f.luces = luces; f.avance = Object.fromEntries(f.ids.map((id) => [id, 0])); f.llegada = {}; f.pillado = {};
      f.finFase = t + MS_SEMAFORO; extra.luces = luces;
      break;
    }
    case 'colores': {
      const preg = []; for (let i = 0; i < PREGUNTAS_COLORES; i++) { const w = Math.floor(p.rng() * 4); let c = Math.floor(p.rng() * 4); if (c === w && p.rng() < 0.8) c = (c + 1 + Math.floor(p.rng() * 3)) % 4; preg.push([w, c]); }
      f.preguntas = preg; f.respuestas = Object.fromEntries(f.ids.map((id) => [id, {}])); f.puntos = Object.fromEntries(f.ids.map((id) => [id, 0]));
      f.finFase = t + MS_ANTES_COLORES + PREGUNTAS_COLORES * MS_ENTRE_PREGUNTAS; extra.preguntas = preg;
      Object.assign(extra, { msPregunta: MS_PREGUNTA, msEntre: MS_ENTRE_PREGUNTAS, msAntes: MS_ANTES_COLORES });
      break;
    }
  }
  p.avisar({ tipo: 'fiesta', fase: 'juego', juego: f.juego, ms: f.finFase - t, equipos: f.equipos || null, ...extra });
}

/** Lo que hace un jugador en el minijuego. Devuelve true si cuenta. */
export function accionFiesta(p, id, accion, valor) {
  const f = p.fiesta;
  if (!f || !f.ids.includes(id)) return false;
  if (accion === 'listo') {
    if (f.fase !== 'instrucciones' || f.listos[id]) return false;
    f.listos[id] = true;
    p.avisar({ tipo: 'fiesta', fase: 'listo', jugador: id });
    if (f.ids.every((x) => f.listos[x])) empezarCuenta(p);
    return true;
  }
  if (f.fase !== 'juego') return false;
  const t = p.ahora();
  const pulso = () => {
    if (t - (f.ultimoPulso[id] || -Infinity) < MS_ENTRE_PULSOS) return false;
    f.ultimoPulso[id] = t; f.pulsos[id] += 1; return true;
  };
  const J = JUEGOS2[f.juego];
  if (J) {
    const r = accion === 'pulsar' ? J.pulsar?.(p, f, id, t, valor, pulso) : accion === 'elegir' ? J.elegir?.(p, f, id, t, Number(valor)) : false;
    if (r === 'fin') terminarJuego(p);
    return !!r;
  }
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
      case 'globo': {
        if (f.reventado[id] != null || !pulso()) return false;
        if (f.pulsos[id] >= f.limite[id]) { f.reventado[id] = t; p.avisar({ tipo: 'fiesta', fase: 'reventado', jugador: id }); }
        if (f.ids.every((x) => f.reventado[x] != null)) terminarJuego(p);
        return true;
      }
      case 'cronometro':
        if (f.parada[id] != null) return false;
        f.parada[id] = t - f.t0;
        p.avisar({ tipo: 'fiesta', fase: 'parado', jugador: id, valor: null }); // el tiempo, al final (si no, se copian)
        if (f.ids.every((x) => f.parada[x] != null)) terminarJuego(p);
        return true;
      case 'torre': {
        const tr = f.torre[id];
        if (tr.caida || tr.pisos.length > MAX_PISOS || t - tr.desde < 250) return false;
        // el cliente dice cuántos ms llevaba la ficha moviéndose cuando pulsó (para que no cuente el retraso de la red);
        // solo se acepta si cuadra con lo que sabe el servidor
        const est = t - tr.desde, ms = Number.isFinite(valor) ? Math.min(est, Math.max(est - 300, valor)) : est;
        const x = posTorre(ms), arriba = tr.pisos[tr.pisos.length - 1];
        const izq = Math.max(x - arriba.ancho / 2, arriba.x - arriba.ancho / 2), der = Math.min(x + arriba.ancho / 2, arriba.x + arriba.ancho / 2);
        tr.desde = t;
        if (der - izq <= 0.04) { tr.caida = true; p.avisar({ tipo: 'fiesta', fase: 'caida', jugador: id, x: +x.toFixed(3) }); }
        else { tr.pisos.push({ x: (izq + der) / 2, ancho: der - izq }); p.avisar({ tipo: 'fiesta', fase: 'apilada', jugador: id, x: +x.toFixed(3), centro: +((izq + der) / 2).toFixed(3), ancho: +(der - izq).toFixed(3), n: tr.pisos.length - 1 }); }
        if (f.ids.every((x2) => f.torre[x2].caida || f.torre[x2].pisos.length > MAX_PISOS)) terminarJuego(p);
        return true;
      }
      case 'diana': {
        const dn = f.diana[id];
        if (dn.tiros.length >= DARDOS || t - dn.desde < 300) return false;
        // como en la torre: el cliente dice cuántos ms llevaba la mirilla moviéndose (se acepta si cuadra)
        const est = t - dn.desde, ms = Number.isFinite(valor) ? Math.min(est, Math.max(est - 300, valor)) : est;
        const [x, y] = posDiana(ms + dn.tiros.length * 777, dn.fase), pts = puntosDardo(x, y);
        dn.tiros.push(pts); dn.desde = t;
        p.avisar({ tipo: 'fiesta', fase: 'dardo', jugador: id, x: +x.toFixed(3), y: +y.toFixed(3), pts, n: dn.tiros.length });
        if (f.ids.every((x2) => f.diana[x2].tiros.length >= DARDOS)) terminarJuego(p);
        return true;
      }
      case 'semaforo': {
        if (f.llegada[id] != null || !pulso()) return false;
        const ms = t - f.t0;
        // en rojo (pasada la gracia del cambio) te pillan y retrocedes
        const rojo = !luzSemaforo(f.luces, ms) && !luzSemaforo(f.luces, ms - GRACIA_ROJO);
        if (rojo) { f.avance[id] = Math.max(0, f.avance[id] - CASTIGO_SEMAFORO); f.pillado[id] = (f.pillado[id] || 0) + 1; p.avisar({ tipo: 'fiesta', fase: 'pillado', jugador: id, avance: f.avance[id] }); return true; }
        f.avance[id] += 1;
        if (f.avance[id] >= META_SEMAFORO) { f.llegada[id] = t; p.avisar({ tipo: 'fiesta', fase: 'meta', jugador: id }); if (f.ids.every((x) => f.llegada[x] != null)) terminarJuego(p); }
        return true;
      }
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
  if (accion === 'elegir' && f.juego === 'trileros') {
    const k = Number(valor);
    if (!Number.isInteger(k) || k < 0 || k > 2 || f.eleccion[id] != null || t < f.tElegir) return false;
    f.eleccion[id] = k; f.cuando[id] = t - f.tElegir;
    p.avisar({ tipo: 'fiesta', fase: 'elegida', jugador: id, valor: k });
    if (f.ids.every((x) => f.eleccion[x] != null)) terminarJuego(p);
    return true;
  }
  if (accion === 'elegir' && f.juego === 'simon') {
    const k = Number(valor);
    if (!Number.isInteger(k) || k < 0 || k > 3 || t < f.tResponder || f.fallo[id] || f.completo[id] != null) return false;
    const ok = f.secuencia[f.progreso[id]] === k;
    if (ok) f.progreso[id] += 1; else f.fallo[id] = true;
    if (ok && f.progreso[id] === LARGO_SIMON) f.completo[id] = t - f.tResponder;
    p.avisar({ tipo: 'fiesta', fase: 'simon', jugador: id, ok, n: f.progreso[id] });
    if (f.ids.every((x) => f.fallo[x] || f.completo[x] != null)) terminarJuego(p);
    return true;
  }
  if (accion === 'elegir' && f.juego === 'topos') {
    const k = Number(valor);
    if (!Number.isInteger(k) || k < 0 || k >= HOYOS || !pulso()) return false;
    const ms = t - f.t0;
    const topo = f.topos.findIndex((x) => x.hoyo === k && ms >= x.t - 80 && ms <= x.t + x.dur + HOLGURA_TOPO && !f.dado[id][f.topos.indexOf(x)]);
    let pts = -1;
    if (topo >= 0) { f.dado[id][topo] = true; pts = f.topos[topo].gato ? -2 : 1; }
    f.puntos[id] += pts;
    p.avisar({ tipo: 'fiesta', fase: 'golpe', jugador: id, hoyo: k, pts, total: f.puntos[id], topo });
    return true;
  }
  if (accion === 'elegir' && f.juego === 'colores') {
    const k = Number(valor), ms = t - f.t0 - MS_ANTES_COLORES;
    const i = Math.floor(ms / MS_ENTRE_PREGUNTAS), dentro = ms - i * MS_ENTRE_PREGUNTAS;
    if (!Number.isInteger(k) || k < 0 || k > 3 || i < 0 || i >= PREGUNTAS_COLORES || dentro > MS_PREGUNTA + 150 || f.respuestas[id][i] != null) return false;
    const ok = f.preguntas[i][1] === k;
    f.respuestas[id][i] = { k, ms: dentro };
    const pts = ok ? Math.max(20, Math.round(100 - (dentro / MS_PREGUNTA) * 80)) : 0;
    f.puntos[id] += pts;
    p.avisar({ tipo: 'fiesta', fase: 'respuesta', jugador: id, i, ok, pts, total: f.puntos[id] });
    if (i === PREGUNTAS_COLORES - 1 && f.ids.every((x) => f.respuestas[x][i] != null)) terminarJuego(p);
    return true;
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
  const porValor = (val) => { f.valores = Object.fromEntries(f.ids.map((id) => [id, val(id)])); return f.ids.slice().sort((a, b) => f.valores[a] - f.valores[b] || p.rng() - 0.5); };
  f.valores = null;
  if (JUEGOS2[f.juego]) {
    const r = JUEGOS2[f.juego].resultado(p, f, t);
    orden = r.orden; detalle = r.detalle; Object.assign(extra, r.extra || {}); equipos = r.equipos || null;
  }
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
    case 'trileros': {
      orden = porValor((id) => (f.eleccion[id] === f.bueno ? f.cuando[id] : f.eleccion[id] != null ? 1e7 + f.cuando[id] : 1e9));
      orden.forEach((id) => { detalle[id] = f.eleccion[id] == null ? 'no eligió' : f.eleccion[id] === f.bueno ? `¡acertó en ${(f.cuando[id] / 1000).toFixed(1)} s!` : 'cubilete vacío'; });
      Object.assign(extra, { bueno: f.bueno, eleccion: f.eleccion });
      break;
    }
    case 'globo':
      orden = porValor((id) => (f.reventado[id] != null ? 1e9 - f.pulsos[id] : -f.pulsos[id]));
      orden.forEach((id) => { detalle[id] = f.reventado[id] != null ? `¡PUM! (aguantaba ${f.limite[id] - 1})` : `${f.pulsos[id]} bombeos (aguantaba ${f.limite[id] - 1})`; });
      extra.limite = f.limite;
      break;
    case 'cronometro': {
      const dist = (id) => (f.parada[id] == null ? 1e9 : Math.abs(f.parada[id] - OBJETIVO_CRONO));
      orden = porValor(dist);
      orden.forEach((id) => { detalle[id] = f.parada[id] == null ? 'no paró' : `${(f.parada[id] / 1000).toFixed(2)} s`; });
      extra.parada = f.parada;
      break;
    }
    case 'simon':
      orden = porValor((id) => (f.completo[id] != null ? f.completo[id] : 1e8 - f.progreso[id] * 1e6));
      orden.forEach((id) => { detalle[id] = f.completo[id] != null ? `¡perfecto en ${(f.completo[id] / 1000).toFixed(1)} s!` : `${f.progreso[id]} de ${LARGO_SIMON}`; });
      extra.secuencia = f.secuencia;
      break;
    case 'diana': {
      const total = (id) => f.diana[id].tiros.reduce((a, b) => a + b, 0);
      orden = porValor((id) => -total(id));
      orden.forEach((id) => { detalle[id] = `${total(id)} puntos (${f.diana[id].tiros.join(' + ') || 'sin tirar'})`; });
      break;
    }
    case 'topos':
      orden = porValor((id) => -f.puntos[id]);
      orden.forEach((id) => { detalle[id] = `${f.puntos[id]} punto${Math.abs(f.puntos[id]) === 1 ? '' : 's'}`; });
      break;
    case 'semaforo':
      orden = porValor((id) => (f.llegada[id] != null ? f.llegada[id] - 1e13 : -f.avance[id]));
      orden.forEach((id) => { detalle[id] = (f.llegada[id] != null ? `meta en ${((f.llegada[id] - f.t0) / 1000).toFixed(1)} s` : `${Math.round((f.avance[id] / META_SEMAFORO) * 100)} % del camino`) + (f.pillado[id] ? ` · pillado ${f.pillado[id]}×` : ''); });
      break;
    case 'colores':
      orden = porValor((id) => -f.puntos[id]);
      orden.forEach((id) => { const bien = Object.entries(f.respuestas[id]).filter(([i2, r]) => f.preguntas[i2][1] === r.k).length; detalle[id] = `${f.puntos[id]} puntos · ${bien}/${PREGUNTAS_COLORES} bien`; });
      break;
    case 'torre': {
      const pisos = (id) => f.torre[id].pisos.length - 1;
      const ancho = (id) => f.torre[id].pisos.slice(1).reduce((s, x) => s + x.ancho, 0);
      orden = porValor((id) => -pisos(id) * 100 - ancho(id));
      orden.forEach((id) => { detalle[id] = `${pisos(id)} piso${pisos(id) === 1 ? '' : 's'}`; });
      break;
    }
  }
  // premios
  const premio = {};
  // empates: mismo resultado = mismo puesto y mismo premio (nada de sorteos que nadie entiende)
  const v = f.valores, empate = (a, b) => v && v[a] != null && v[a] === v[b];
  const puestos = [];
  if (equipos) orden.forEach((id) => puestos.push(equipos.ganan.includes(id) ? 1 : 3));
  else orden.forEach((id, i) => puestos.push(i && empate(id, orden[i - 1]) ? puestos[i - 1] : i + 1));
  const empatados = equipos ? [] : orden.filter((id, i) => orden.some((o, k) => k !== i && puestos[k] === puestos[i]));
  if (equipos) { equipos.ganan.forEach((id) => { premio[id] = -1; }); equipos.pierden.forEach((id) => { premio[id] = 1; }); }
  else orden.forEach((id, i) => { premio[id] = PREMIO_POR_PUESTO[puestos[i] - 1] ?? 0; });
  f.puestosDe = Object.fromEntries(orden.map((id, i) => [id, puestos[i]])); // los retos por equipos de la isla necesitan verlos todos
  orden.forEach((id, i) => { const r = aplicarPremio(p, p.jugador(id), premio[id], puestos[i]); if (r !== undefined) premio[id] = r; });
  f.fase = 'fin'; f.finFase = t + MS_RESULTADOS; f.orden = orden;
  const ganador = orden[0];
  p.avisar({
    tipo: 'fiesta', fase: 'fin', juego: f.juego, orden, puestos, empatados, detalle, premio, premioTipo: p.premioTipo || 'fichas', ...extra,
    texto: equipos ? `¡Ganan ${equipos.ganan.map(nombre).join(' y ')}!` : puestos[1] === 1 ? `¡Empate! Ganan ${orden.filter((_, i) => puestos[i] === 1).map(nombre).join(' y ')}` : `¡${nombre(ganador)} gana el minijuego!`
  });
  p.cambio();
}

// Devolver fichas al pozo (nunca te quedas sin ninguna: el minijuego no puede darte la partida) o robar
function aplicarPremio(p, j, n, puesto) {
  if (p.premioFiesta) return p.premioFiesta(j, n, puesto);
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
  if (f.fase === 'presentacion') { if (t >= f.finFase) empezarInstrucciones(p); return; }
  if (f.fase === 'instrucciones') { if (t >= f.finFase) empezarCuenta(p); return; }
  if (f.fase === 'cuenta') { if (t >= f.finFase) empezarJuego(p); return; }
  if (f.fase === 'fin') { if (t >= f.finFase) p.acabarFiesta(); return; }
  if (JUEGOS2[f.juego]?.tic && JUEGOS2[f.juego].tic(p, f, t) === 'fin') return terminarJuego(p);
  if (f.juego === 'huevo' && !f.yaAvisado && t >= f.tYa) { f.yaAvisado = true; p.avisar({ tipo: 'fiesta', fase: 'ya' }); }
  if ((f.juego === 'mantequilla' || f.juego === 'espagueti' || f.juego === 'globo' || f.juego === 'semaforo') && t - f.marcador >= 200) {
    f.marcador = t;
    p.avisar({ tipo: 'fiesta', fase: 'marcador', pulsos: f.juego === 'semaforo' ? { ...f.avance } : { ...f.pulsos }, pos: f.pos ?? null });
  }
  if (t >= f.finFase) terminarJuego(p);
}

/** Lo que hace un bot durante el minijuego (cada 100 ms). */
export function botFiesta(p, bot) {
  const f = p.fiesta;
  if (!f || !f.ids.includes(bot.id)) return;
  const t = p.ahora(), rng = p.rng, id = bot.id;
  f.bot ??= {};
  const b = (f.bot[id] ??= { reaccion: 260 + Math.floor(rng() * 420), objetivo: DORADO + (rng() - 0.5) * 0.3, fuerza: 0.55 + rng() * 0.3, cuenta: null, espera: 300 + rng() * 900, listo: 1400 + Math.floor(rng() * 2600) });
  // en la pantalla de instrucciones, el bot «lee» un poco y pulsa «¡Listo!»
  if (f.fase === 'instrucciones') { if (t - f.tInstr >= b.listo) accionFiesta(p, id, 'listo'); return; }
  if (f.fase !== 'juego') return;
  if (JUEGOS2[f.juego]) { const a = JUEGOS2[f.juego].bot(p, f, id, b, t, rng); if (a) accionFiesta(p, id, a[0], a[1]); return; }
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
    case 'trileros':
      // a veces se lían siguiendo los cubiletes
      if (f.eleccion[id] == null && t >= f.tElegir + b.reaccion * 2) accionFiesta(p, id, 'elegir', rng() < 0.6 ? f.bueno : Math.floor(rng() * 3));
      break;
    case 'globo':
      b.meta ??= 12 + Math.floor(rng() * 16);
      if (f.reventado[id] == null && f.pulsos[id] < b.meta && rng() < 0.55) accionFiesta(p, id, 'pulsar');
      break;
    case 'cronometro':
      b.crono ??= OBJETIVO_CRONO + (rng() - 0.5) * 2400;
      if (f.parada[id] == null && t - f.t0 >= b.crono) accionFiesta(p, id, 'pulsar');
      break;
    case 'simon':
      if (t >= f.tResponder + b.espera && !f.fallo[id] && f.completo[id] == null && rng() < 0.3) {
        const bien = f.secuencia[f.progreso[id]];
        accionFiesta(p, id, 'elegir', rng() < 0.9 ? bien : (bien + 1) % 4);
      }
      break;
    case 'torre': {
      const tr = f.torre[id];
      if (tr.caida || tr.pisos.length > MAX_PISOS) break;
      const arriba = tr.pisos[tr.pisos.length - 1], ms = t - tr.desde;
      // suelta cuando la ficha pasa cerca del centro de la torre (con algo de puntería)
      b.tol ??= 0.08 + rng() * 0.22;
      if (ms > 400 && Math.abs(posTorre(ms) - arriba.x) < b.tol && rng() < 0.5) accionFiesta(p, id, 'pulsar');
      break;
    }
    case 'diana': {
      const dn = f.diana[id];
      if (dn.tiros.length >= DARDOS) break;
      b.tol ??= 0.12 + rng() * 0.35;
      const [x, y] = posDiana(t - dn.desde + dn.tiros.length * 777, dn.fase);
      if (t - dn.desde > 700 && (Math.hypot(x, y) < b.tol || t - dn.desde > 4200) && rng() < 0.5) accionFiesta(p, id, 'pulsar', t - dn.desde);
      break;
    }
    case 'topos': {
      const ms = t - f.t0;
      const visible = f.topos.findIndex((x) => ms >= x.t + b.reaccion && ms <= x.t + x.dur && !f.dado[id][f.topos.indexOf(x)]);
      if (visible >= 0 && rng() < 0.35) { const x = f.topos[visible]; if (!x.gato || rng() < 0.15) accionFiesta(p, id, 'elegir', x.hoyo); }
      break;
    }
    case 'semaforo': {
      const ms = t - f.t0, verde = luzSemaforo(f.luces, ms), hace = luzSemaforo(f.luces, ms - b.reaccion * 0.6);
      // reacciona un pelín tarde a los cambios (a veces le pillan) y no siempre pulsa
      if ((verde ? hace : hace && rng() < 0.3) && rng() < b.fuerza) accionFiesta(p, id, 'pulsar');
      break;
    }
    case 'colores': {
      const ms = t - f.t0 - MS_ANTES_COLORES, i = Math.floor(ms / MS_ENTRE_PREGUNTAS), dentro = ms - i * MS_ENTRE_PREGUNTAS;
      if (i >= 0 && i < PREGUNTAS_COLORES && f.respuestas[id][i] == null && dentro > 650 + b.reaccion && dentro < MS_PREGUNTA) {
        const bien = f.preguntas[i][1]; // se lía con la palabra a veces
        accionFiesta(p, id, 'elegir', rng() < 0.78 ? bien : f.preguntas[i][0]);
      }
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
