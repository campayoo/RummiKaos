// caos.js — Los eventos sorpresa que hacen que RummiKaos no sea un Rummikub normal.
// (Los minijuegos de cada ronda están en fiesta.js.) Todo se decide aquí, en el servidor.

export const EVENTOS = ['terremoto', 'apagon', 'gato', 'relampago', 'baile'];
export const MS_APAGON = 12000;
export const MS_BAILE = 9000;

// ------------------------------------------------------------------ EVENTOS SORPRESA

export function quizaEvento(p) {
  p.turnosHastaEvento = (p.turnosHastaEvento ?? 5) - 1;
  if (p.turnosHastaEvento > 0 || p.fiesta) return;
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
    case 'baile':
      p.avisar({ tipo: 'sorpresa', evento: 'baile', ms: MS_BAILE, texto: '¡A BAILAR! Suena la gramola y todo el mundo baila.' });
      break;
    default: return false;
  }
  p.cambio();
  return true;
}
