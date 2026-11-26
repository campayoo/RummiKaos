// reglas.js — Reglas puras de Rummikub. Sin red, sin tiempo, sin azar escondido: fácil de probar.
// Una ficha es { id, n, c }: n = 1..13 (0 = comodín), c = 'r' rojo | 'b' azul | 'o' naranja | 'k' negro | 'j' comodín

export const COLORES = ['r', 'b', 'o', 'k'];
export const FICHAS_INICIALES = 14;
export const PUNTOS_PRIMERA_BAJADA = 30;

export const esComodin = (f) => f.n === 0;

// Mezcla de Fisher-Yates con un generador que se puede inyectar (para tests)
export function barajar(lista, rng = Math.random) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function crearMazo(rng = Math.random) {
  const mazo = [];
  for (const copia of ['a', 'b']) {
    for (const c of COLORES) for (let n = 1; n <= 13; n++) mazo.push({ id: `${c}${n}${copia}`, n, c });
  }
  mazo.push({ id: 'j1', n: 0, c: 'j' }, { id: 'j2', n: 0, c: 'j' });
  return barajar(mazo, rng);
}

// Grupo: mismo número, colores distintos, 3 o 4 fichas
export function esGrupo(fichas) {
  if (fichas.length < 3 || fichas.length > 4) return false;
  const normales = fichas.filter((f) => !esComodin(f));
  if (normales.length === 0) return true;
  const n = normales[0].n;
  if (normales.some((f) => f.n !== n)) return false;
  return new Set(normales.map((f) => f.c)).size === normales.length;
}

// Escalera: mismo color, números seguidos (los comodines rellenan huecos o alargan), entre 1 y 13
// Se evalúa en el ORDEN en que el jugador la coloca, como en la mesa real.
export function esEscalera(fichas) {
  if (fichas.length < 3 || fichas.length > 13) return false;
  const idx = fichas.findIndex((f) => !esComodin(f));
  if (idx === -1) return true;
  const color = fichas[idx].c;
  const inicio = fichas[idx].n - idx;
  if (inicio < 1 || inicio + fichas.length - 1 > 13) return false;
  return fichas.every((f, i) => esComodin(f) || (f.c === color && f.n === inicio + i));
}

export const esJugadaValida = (fichas) => esGrupo(fichas) || esEscalera(fichas);

// Puntos de una jugada (los comodines valen lo que sustituyen)
export function puntosJugada(fichas) {
  if (esEscalera(fichas)) {
    const idx = fichas.findIndex((f) => !esComodin(f));
    if (idx === -1) return 0;
    const inicio = fichas[idx].n - idx;
    return fichas.reduce((s, _f, i) => s + inicio + i, 0);
  }
  if (esGrupo(fichas)) {
    const normal = fichas.find((f) => !esComodin(f));
    return normal ? normal.n * fichas.length : 0;
  }
  return 0;
}

// Puntos que resta una mano al acabar (comodín = 30)
export const puntosMano = (mano) => mano.reduce((s, f) => s + (esComodin(f) ? 30 : f.n), 0);

/**
 * Comprueba una jugada de turno completa: el jugador manda cómo quiere que quede la mesa.
 * @param {Array<Array<string>>} mesaAntes  ids por jugada
 * @param {Array<Array<string>>} mesaNueva  ids por jugada (propuesta del jugador)
 * @param {Array<object>} mano            fichas del jugador
 * @param {Map<string,object>} todas      id -> ficha (todas las del juego)
 * @param {boolean} abierto               si ya hizo su primera bajada
 * @returns {{ok:true, usadas:string[]} | {ok:false, motivo:string}}
 */
export function comprobarTurno(mesaAntes, mesaNueva, mano, todas, abierto) {
  if (!Array.isArray(mesaNueva)) return { ok: false, motivo: 'Mesa no válida.' };
  const antes = new Set(mesaAntes.flat());
  const enMano = new Set(mano.map((f) => f.id));
  const vistas = new Set();
  const usadas = [];

  for (const jugada of mesaNueva) {
    if (!Array.isArray(jugada) || jugada.length < 3) return { ok: false, motivo: 'Cada jugada necesita al menos 3 fichas.' };
    for (const id of jugada) {
      if (typeof id !== 'string' || !todas.has(id)) return { ok: false, motivo: 'Ficha desconocida.' };
      if (vistas.has(id)) return { ok: false, motivo: 'Ficha repetida.' };
      vistas.add(id);
      if (!antes.has(id)) {
        if (!enMano.has(id)) return { ok: false, motivo: 'Esa ficha no es tuya.' };
        usadas.push(id);
      }
    }
    if (!esJugadaValida(jugada.map((id) => todas.get(id)))) return { ok: false, motivo: 'Hay una jugada que no es ni grupo ni escalera.' };
  }
  for (const id of antes) if (!vistas.has(id)) return { ok: false, motivo: 'No puedes quitar fichas de la mesa.' };
  if (usadas.length === 0) return { ok: false, motivo: 'Tienes que poner al menos una ficha tuya.' };

  if (!abierto) {
    // Primera bajada: no se toca la mesa y las jugadas nuevas, solo con fichas propias, suman 30
    const firmas = new Set(mesaAntes.map((j) => j.join(',')));
    const nuevas = mesaNueva.filter((j) => !firmas.has(j.join(',')));
    if (mesaNueva.length - nuevas.length !== mesaAntes.length) return { ok: false, motivo: 'En tu primera bajada no puedes mover las fichas de la mesa.' };
    if (nuevas.some((j) => j.some((id) => antes.has(id)))) return { ok: false, motivo: 'En tu primera bajada solo puedes usar fichas tuyas.' };
    const pts = nuevas.reduce((s, j) => s + puntosJugada(j.map((id) => todas.get(id))), 0);
    if (pts < PUNTOS_PRIMERA_BAJADA) return { ok: false, motivo: `Tu primera bajada debe sumar ${PUNTOS_PRIMERA_BAJADA} puntos (llevas ${pts}).` };
  }
  return { ok: true, usadas };
}
