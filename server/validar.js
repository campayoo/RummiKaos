// validar.js — Todo lo que llega de un cliente se trata como sospechoso.
// Cada mensaje se comprueba aquí antes de tocar la partida.

const PERSONAJES = new Set([
  'bigoton', 'nervioso', 'paloma', 'sapo', 'rata', 'tejon', 'cactus', 'platano', 'ladron2', 'futbolista',
  'huesitos', 'arquera_punk', 'llama', 'ladron', 'chiqui', 'gruni', 'forzudo', 'chaval', 'heroe', 'goblin',
  'barbara', 'alquimista', 'bardo', 'enano', 'ninja', 'mago', 'picaro', 'caballera', 'orco', 'elfa',
  'pirata', 'golem', 'diablilla', 'clerigo',
  'zapatitos', 'michi', 'ciclado', 'toni', 'noob', 'abuela', 'manitas', 'npc', 'streamer', 'zombi', 'alien', 'shiba',
  'gaviota', 'influencer', 'caballero', 'patito'
]);
export const LISTA_PERSONAJES = [...PERSONAJES];

const ID_FICHA = /^([rbok](1[0-3]|[1-9])[ab]|j[12])$/;
const CODIGO = /^[A-HJ-NP-Z2-9]{4}$/;

export function limpiarNombre(v) {
  if (typeof v !== 'string') return null;
  // fuera caracteres de control y etiquetas; solo letras, números, espacios y algo de puntuación
  const limpio = v.normalize('NFC').replace(/[^\p{L}\p{N} _.\-!¡?¿]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  return limpio.length >= 2 ? limpio : null;
}

export const personajeValido = (v) => typeof v === 'string' && PERSONAJES.has(v);
export const codigoValido = (v) => typeof v === 'string' && CODIGO.test(v.toUpperCase());
export const fichaValida = (v) => typeof v === 'string' && ID_FICHA.test(v);

export function mesaValida(v) {
  if (!Array.isArray(v) || v.length > 40) return false;
  let total = 0;
  for (const j of v) {
    if (!Array.isArray(j) || j.length < 3 || j.length > 13) return false;
    for (const id of j) if (!fichaValida(id)) return false;
    total += j.length;
  }
  return total <= 106;
}

export const numero = (v) => typeof v === 'number' && Number.isFinite(v);

// Limitador de mensajes por socket (cubo de fichas): ráfagas cortas sí, inundar no
export function crearLimitador({ capacidad = 20, porSegundo = 10 } = {}) {
  let fichas = capacidad;
  let ultimo = Date.now();
  let avisos = 0;
  return {
    permitir(coste = 1) {
      const t = Date.now();
      fichas = Math.min(capacidad, fichas + ((t - ultimo) / 1000) * porSegundo);
      ultimo = t;
      if (fichas >= coste) { fichas -= coste; return true; }
      avisos++;
      return false;
    },
    get abusando() { return avisos > 200; }
  };
}
