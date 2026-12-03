// progreso.js — Puntos de taberna: se ganan jugando y desbloquean acabados para los personajes.
// Se guardan en este navegador (son solo cosméticos: no cambian la partida).
import { ACABADOS } from './catalogo.js';

const CLAVE = 'rummikaos-progreso-v1';
const CLAVE_ACABADOS = 'rummikaos-acabados-v1';
export const PUNTOS = { partida: 2, victoria: 5, minijuego: 1, pillada: 1 };

function leer() {
  try { return { puntos: 0, partidas: 0, victorias: 0, minijuegos: 0, pilladas: 0, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch { return { puntos: 0, partidas: 0, victorias: 0, minijuegos: 0, pilladas: 0 }; }
}
function guardar(p) { try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin sitio */ } }

export const progreso = () => leer();

/** Suma puntos por algo que ha pasado. Devuelve los acabados que se acaban de desbloquear. */
export function sumar(que) {
  const p = leer(), antes = p.puntos;
  p.puntos += PUNTOS[que] || 0;
  const campo = { partida: 'partidas', victoria: 'victorias', minijuego: 'minijuegos', pillada: 'pilladas' }[que];
  if (campo) p[campo] += 1;
  guardar(p);
  return ACABADOS.filter((a) => a.puntos > antes && a.puntos <= p.puntos);
}

export const desbloqueado = (id, p = leer()) => (ACABADOS.find((a) => a.id === id)?.puntos ?? Infinity) <= p.puntos;
export function siguiente(p = leer()) { return ACABADOS.find((a) => a.puntos > p.puntos) || null; }

// el acabado elegido para cada personaje
export function acabadoDe(clave) {
  try { const a = JSON.parse(localStorage.getItem(CLAVE_ACABADOS))?.[clave]; return a && desbloqueado(a) ? a : 'original'; } catch { return 'original'; }
}
export function ponerAcabado(clave, id) {
  let t = {};
  try { t = JSON.parse(localStorage.getItem(CLAVE_ACABADOS)) || {}; } catch { t = {}; }
  t[clave] = id;
  try { localStorage.setItem(CLAVE_ACABADOS, JSON.stringify(t)); } catch { /* sin sitio */ }
}
