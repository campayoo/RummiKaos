// isla_mapa.js — El tablero de la Isla Fiesta. Lo comparten el servidor (reglas) y el cliente (dibujo).
// Un camino de 52 casillas (0 = salida, 51 = faro, la meta) por cuatro zonas de la isla.
//   normal  casilla tranquila                     mas      +3 casillas
//   menos   -3 casillas                           dado     tiras otro dado
//   cambio  cambias el sitio con el de delante    tormenta los demás retroceden 2
//   barco   atajo: un barco te lleva más adelante tobogan  resbalas hacia atrás
export const META = 51;
export const MAX_RONDAS = 12;
export const DADOS_POR_PUESTO = [3, 2, 1, 1];

export const ZONAS = [
  { id: 'muelle', nombre: 'El Muelle', desde: 0, color: '#3f8fd6' },
  { id: 'mercado', nombre: 'El Mercado', desde: 13, color: '#e3a33b' },
  { id: 'taberna', nombre: 'La Taberna', desde: 26, color: '#c8502a' },
  { id: 'faro', nombre: 'El Faro', desde: 39, color: '#e8e2d6' }
];
export const zonaDe = (i) => [...ZONAS].reverse().find((z) => i >= z.desde);

// las casillas, una a una (n = normal, + = mas, - = menos, d = dado, c = cambio, t = tormenta, b = barco, v = tobogán)
const TRAZA = 'S n + n d n - n b n c n + ' + // 0-12   muelle
              'n t n - n d n + n v n c n ' + // 13-25  mercado
              'n + n - d n b n t n - c n ' + // 26-38  taberna
              'n d - n t n + n v n - n M';   // 39-51  faro
const LETRA = { S: 'salida', n: 'normal', '+': 'mas', '-': 'menos', d: 'dado', c: 'cambio', t: 'tormenta', b: 'barco', v: 'tobogan', M: 'meta' };
export const CASILLAS = TRAZA.trim().split(/\s+/).map((l) => LETRA[l]);
// a dónde llevan los barcos y los toboganes
export const SALTOS = {};
CASILLAS.forEach((t, i) => {
  if (t === 'barco') SALTOS[i] = Math.min(META - 3, i + 7);
  if (t === 'tobogan') SALTOS[i] = Math.max(1, i - 6);
});

export const TEXTO_CASILLA = {
  normal: 'Casilla tranquila.',
  mas: '¡Viento a favor! +3 casillas.',
  menos: '¡Charco! −3 casillas.',
  dado: '¡Dado extra! Tira otra vez.',
  cambio: '¡Cambio! Te cambias el sitio con el de delante.',
  tormenta: '¡Tormenta! Los demás retroceden 2.',
  barco: '¡Al barco! Atajo hacia delante.',
  tobogan: '¡Tobogán! Resbalas hacia atrás.',
  meta: '¡Ha llegado al faro!'
};
export const COLOR_CASILLA = {
  salida: '#e8e2d6', normal: '#4a7ab8', mas: '#3aa84a', menos: '#d8453a', dado: '#e8b830',
  cambio: '#8a5ac8', tormenta: '#e07a2a', barco: '#2ab0c8', tobogan: '#c84a8a', meta: '#ffd25a'
};
