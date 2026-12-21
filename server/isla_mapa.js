// isla_mapa.js — El tablero de la Isla Fiesta. Lo comparten el servidor (reglas) y el cliente (dibujo).
// Es un grafo: cada casilla sabe a cuáles lleva (`sig`). En dos sitios el camino se divide y el jugador elige:
//   · en las colinas: el atajo de los molinos (corto, con casillas peligrosas) o la costa (largo y tranquilo)
//   · en el río: el puente rojo (corto y arriesgado) o la playa (largo, con regalos)
// La salida está en el pueblo, junto al puerto, y la meta en la cima del volcán.
//
//   normal   casilla tranquila                     mas       +3 casillas
//   menos    −3 casillas                           dado      tiras otro dado
//   cambio   te cambias con el de delante          tormenta  los demás retroceden 2
//   barco    atajo por el mar                      tobogan   resbalas hacia atrás
//   regalo   te llevas un objeto                   tienda    eliges uno de tres objetos
//   desafio  reto de reflejos: si lo clavas, +4    cofres    tres cofres: uno bueno, uno regular, uno malo
//   pregunta una pregunta: si aciertas +3, si no −2 apuesta  cara o cruz contra otro: 3 casillas en juego
//   canon    un cañón te dispara 6 casillas        tele      teletransporte a una casilla al azar

export const DADOS_POR_PUESTO = [3, 2, 1, 1];
// la duración la elige el anfitrión en la sala
export const DURACIONES = {
  corta: { nombre: 'Corta', rondas: 8, dadoExtra: 1, texto: '8 rondas, un dado más cada ronda' },
  normal: { nombre: 'Normal', rondas: 12, dadoExtra: 0, texto: '12 rondas' },
  larga: { nombre: 'Larga', rondas: 16, dadoExtra: 0, texto: '16 rondas' }
};
export const MAX_RONDAS = DURACIONES.normal.rondas;

// ---- el trazado: cada tramo es una línea por estos puntos (x, z); +z es el sur (hacia la cámara)
export const VOLCAN = { x: 1, z: -1, r: 12.5, alto: 13 };
const TRAMOS = {
  pueblo: { zona: 'pueblo', puntos: [[5, 21], [0, 23], [-6, 22.5], [-11, 20], [-15.5, 16.5], [-19, 12], [-21, 7], [-21.5, 1.5]], tipos: 'S n + g pregunta b n - d n t c apuesta n + desafio d - cofres n' },
  molinos: { zona: 'colinas', puntos: [[-19.5, -1.5], [-16.5, -5], [-14, -9.5], [-11, -13.5], [-9, -16]], tipos: 'canon - desafio v n - cofres + tele n -' },
  costa: { zona: 'colinas', puntos: [[-23.5, -2], [-26, -6.5], [-26.5, -11.5], [-24, -16.5], [-19.5, -20.5], [-14, -21.5], [-10, -19]], tipos: 'n + g n tienda + d n regalo n + pregunta n g n + n n' },
  bosque: { zona: 'bosque', puntos: [[-7.5, -18], [-3, -20], [3, -20.5], [9, -19.5], [14, -16.5], [18, -12.5], [21, -8.5]], tipos: 'n d + c tienda n - t pregunta desafio + n b g apuesta d n' },
  puente: { zona: 'rio', puntos: [[21.3, -5.5], [21.3, -2], [21, 1], [20.3, 4.5], [18.5, 7]], tipos: 'apuesta - n desafio c - v n' },
  playa: { zona: 'rio', puntos: [[23.5, -7.5], [27, -5.5], [29.5, -2], [30, 1.5], [29, 5.5], [26, 9], [22, 10.5], [18.5, 10]], tipos: 'g n + cofres n pregunta g + n tienda n + regalo n d n' },
  volcan: { zona: 'volcan', puntos: [[16.5, 9.5], [12, 11], [6, 11.5], [0, 10.5], [-5, 8], [-8.3, 3], [-8.5, -2.5], [-6, -7], [-1, -8.5], [3.5, -7], [5.5, -3], [4, 0.6], [1, -1]], tipos: 'n + t - desafio n tele + - c n v d - + desafio n - pregunta n M' }
};
const PASO = 2.05; // distancia entre casillas

// curva suave por los puntos (catmull-rom) y casillas repartidas a distancia fija
function curva(pts, n = 24) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function repartir(pts) {
  const c = curva(pts), largos = [0];
  for (let i = 1; i < c.length; i++) largos.push(largos[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = largos[largos.length - 1], n = Math.max(2, Math.round(total / PASO)), out = [];
  for (let k = 0; k <= n; k++) {
    const d = (total * k) / n; let i = 1; while (i < largos.length - 1 && largos[i] < d) i++;
    const u = (d - largos[i - 1]) / Math.max(1e-6, largos[i] - largos[i - 1]);
    out.push([c[i - 1][0] + (c[i][0] - c[i - 1][0]) * u, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * u]);
  }
  return out;
}

const LETRA = { S: 'salida', n: 'normal', '+': 'mas', '-': 'menos', d: 'dado', c: 'cambio', t: 'tormenta', b: 'barco', v: 'tobogan', g: 'regalo', M: 'meta' };
export const NODOS = [];
const tramo = {};
for (const [id, t] of Object.entries(TRAMOS)) {
  const pts = repartir(t.puntos), tipos = t.tipos.split(/\s+/);
  tramo[id] = pts.map((p, i) => {
    const l = tipos[i % tipos.length];
    let tipo = LETRA[l] || l;
    if ((tipo === 'salida' && i) || (tipo === 'meta' && i !== pts.length - 1)) tipo = 'normal';
    if (id === 'volcan' && i === pts.length - 1) tipo = 'meta';
    const n = { id: NODOS.length, x: +p[0].toFixed(2), z: +p[1].toFixed(2), tipo, sig: [], ant: [], tramo: id, zona: t.zona };
    NODOS.push(n); return n;
  });
}
// la primera casilla de un tramo sigue a la anterior; y las uniones de los cruces
const unir = (a, b) => { a.sig.push(b.id); b.ant.push(a.id); };
for (const t of Object.values(tramo)) for (let i = 1; i < t.length; i++) unir(t[i - 1], t[i]);
const ult = (t) => tramo[t][tramo[t].length - 1], pri = (t) => tramo[t][0];
unir(ult('pueblo'), pri('molinos')); unir(ult('pueblo'), pri('costa'));
unir(ult('molinos'), pri('bosque')); unir(ult('costa'), pri('bosque'));
unir(ult('bosque'), pri('puente')); unir(ult('bosque'), pri('playa'));
unir(ult('puente'), pri('volcan')); unir(ult('playa'), pri('volcan'));
// en los cruces no hay casillas especiales (ahí se elige camino)
for (const n of NODOS) if (n.sig.length > 1 || n.ant.length > 1) n.tipo = 'normal';
NODOS[0].tipo = 'salida';

export const SALIDA = 0;
export const META = NODOS.find((n) => n.tipo === 'meta').id;
export const N_CASILLAS = NODOS.length;
export const CASILLAS = NODOS.map((n) => n.tipo);

// distancia (en casillas) de cada casilla a la meta, por el camino más corto
export const DIST = new Array(NODOS.length).fill(Infinity);
{
  DIST[META] = 0; const cola = [META];
  while (cola.length) { const n = NODOS[cola.shift()]; for (const a of n.ant) if (DIST[a] > DIST[n.id] + 1) { DIST[a] = DIST[n.id] + 1; cola.push(a); } }
}
/** Cuánto lleva recorrido, de 0 (salida) a 1 (meta). */
export const progreso = (id) => 1 - DIST[id] / DIST[SALIDA];

// los cruces: qué se elige en cada uno
export const CRUCES = {
  [ult('pueblo').id]: [
    { a: pri('molinos').id, nombre: 'Los molinos', texto: `Atajo: ${tramo.molinos.length} casillas, con cañón y peligros` },
    { a: pri('costa').id, nombre: 'La costa', texto: `Largo: ${tramo.costa.length} casillas, tranquilo y con regalos` }
  ],
  [ult('bosque').id]: [
    { a: pri('puente').id, nombre: 'El puente rojo', texto: `Atajo: ${tramo.puente.length} casillas, arriesgado` },
    { a: pri('playa').id, nombre: 'La playa', texto: `Largo: ${tramo.playa.length} casillas, con tienda y cofres` }
  ]
};

/** El camino más corto desde la salida hasta una casilla (para saber por dónde «se vuelve atrás»). */
export function caminoHasta(id) {
  const prev = new Array(NODOS.length).fill(-1), vistos = new Set([SALIDA]), cola = [SALIDA];
  while (cola.length) { const n = NODOS[cola.shift()]; if (n.id === id) break; for (const s of n.sig) if (!vistos.has(s)) { vistos.add(s); prev[s] = n.id; cola.push(s); } }
  const out = []; for (let k = id; k !== -1 && k !== SALIDA; k = prev[k]) out.unshift(k);
  return [SALIDA, ...out];
}

export const ZONAS = [
  { id: 'pueblo', nombre: 'El Pueblo', color: '#3f8fd6' },
  { id: 'colinas', nombre: 'Las Colinas', color: '#7ac05a' },
  { id: 'bosque', nombre: 'El Bosque', color: '#3f9a5a' },
  { id: 'rio', nombre: 'El Río', color: '#2ab0c8' },
  { id: 'volcan', nombre: 'El Volcán', color: '#e0533f' }
];
export const zonaDe = (id) => ZONAS.find((z) => z.id === NODOS[id]?.zona) || ZONAS[0];

export const TEXTO_CASILLA = {
  salida: 'La salida.',
  normal: 'Casilla tranquila.',
  mas: '¡Supersalto! +3 casillas.',
  menos: '¡Charco! −3 casillas.',
  dado: '¡Dado extra! Tira otra vez.',
  cambio: '¡Cambio! Te cambias el sitio con el de delante.',
  tormenta: '¡Tormenta! Los demás retroceden 2.',
  barco: '¡Al barco! Atajo por el mar.',
  tobogan: '¡Tobogán! Resbalas hacia atrás.',
  regalo: '¡Regalo! Te llevas un objeto.',
  tienda: '¡Tienda! Elige un objeto.',
  desafio: '¡Desafío! Para la aguja en el centro.',
  cofres: '¡Tres cofres! Elige uno.',
  pregunta: '¡Pregunta! Acierta y avanzas.',
  apuesta: '¡Apuesta! Cara o cruz contra otro jugador.',
  canon: '¡Cañón! Sales disparado hacia delante.',
  tele: '¡Teletransporte! A una casilla al azar.',
  meta: '¡Ha llegado a la cima del volcán!'
};
export const COLOR_CASILLA = {
  // tonos apagados: que se distingan bien sin cansar la vista
  salida: '#d6cfc0', normal: '#56789a', mas: '#5a9566', menos: '#b45a50', dado: '#c49a46',
  cambio: '#7a66a2', tormenta: '#bd7646', barco: '#4a92a4', tobogan: '#a46288', regalo: '#b0667e', meta: '#d4ae56',
  tienda: '#c28a48', desafio: '#c26842', cofres: '#9c7a46', pregunta: '#5a8eb0', apuesta: '#4a867c', canon: '#5c5c64', tele: '#86689f'
};
// cuántas casillas avanzan los saltos
export const SALTO = { barco: 7, tobogan: -6, canon: 6 };

// ---- objetos: se ganan en regalos, tiendas y cofres; se usan en tu turno, antes de tirar
export const MAX_OBJETOS = 3;
export const OBJETOS = {
  doble: { nombre: 'Dado extra', texto: 'Tiras un dado más este turno.', icono: '+1' },
  trucado: { nombre: 'Dados trucados', texto: 'Tus dados solo sacan 4, 5 o 6.', icono: '4-6' },
  trampa: { nombre: 'Trampa', texto: 'Dejas una trampa en tu casilla: quien caiga en ella retrocede 5.', icono: 'X' },
  rayo: { nombre: 'Rayo', texto: 'Al que va primero le cae un rayo: retrocede 4.', icono: '⚡' }
};
export const LISTA_OBJETOS = Object.keys(OBJETOS);

// ---- eventos para todos (cada 3 rondas) y retos especiales (rondas en las que el minijuego es por equipos)
export const CADA_EVENTO = 3;
export const EVENTOS = {
  ola: { nombre: '¡Ola gigante!', texto: 'Todos retroceden 2 casillas… menos el último.' },
  viento: { nombre: 'Viento a favor', texto: 'Todos avanzan 2 casillas.' },
  tiburon: { nombre: '¡Tiburón!', texto: 'El que va primero retrocede 4 casillas.' },
  remolino: { nombre: 'Remolino', texto: 'El primero y el último se cambian el sitio.' },
  lluvia: { nombre: 'Lluvia de dados', texto: 'La próxima ronda, todos tiran un dado más.' },
  regalos: { nombre: 'Día de regalos', texto: 'Todos se llevan un objeto.' },
  erupcion: { nombre: '¡El volcán ruge!', texto: 'Los que están en el volcán resbalan 3 casillas.' }
};
export const LISTA_EVENTOS = Object.keys(EVENTOS);
export const RETOS = {
  dos: { nombre: '¡2 contra 2!', texto: 'Por parejas: la pareja que quede mejor tira 3 dados cada uno; la otra, 1.' },
  lider: { nombre: '¡Todos contra el líder!', texto: 'Si el líder gana el minijuego, tira 4 dados. Si no, los demás tiran 2 y el líder 1.' }
};
// minijuegos que se pueden jugar 1 contra 1 en los duelos
export const JUEGOS_DUELO = ['huevo', 'tostada', 'cronometro', 'diana', 'colores', 'sumas', 'mayor', 'pesca', 'aparcar', 'paracaidas', 'salto', 'ruleta', 'cuantas'];

// ---- el desafío de reflejos: una aguja va y viene; hay que pararla en el centro
export const DESAFIO = { periodo: 1400, margen: 90, margenJefe: 70, ms: 9000 };
// ---- preguntas (las de la casilla de pregunta)
export const PREGUNTAS = [
  ['¿Cuántas fichas tiene un Rummikub?', ['104', '106', '108'], 1],
  ['¿Qué planeta es el más grande del sistema solar?', ['Saturno', 'Júpiter', 'Neptuno'], 1],
  ['¿Cuántos lados tiene un hexágono?', ['5', '6', '8'], 1],
  ['¿Cuántas horas tiene un día?', ['12', '24', '48'], 1],
  ['¿Cuál es el río más largo de España?', ['Ebro', 'Tajo', 'Duero'], 1],
  ['¿Cuántos jugadores hay en un equipo de fútbol en el campo?', ['10', '11', '12'], 1],
  ['¿Qué gas respiramos para vivir?', ['Oxígeno', 'Helio', 'Nitrógeno'], 0],
  ['¿Cuántos minutos tiene una hora y media?', ['80', '90', '100'], 1],
  ['¿Cuál de estos es un mamífero?', ['Tiburón', 'Delfín', 'Pingüino'], 1],
  ['¿Qué se celebra el 25 de diciembre?', ['Navidad', 'Reyes', 'Nochevieja'], 0],
  ['¿Cuántas patas tiene una araña?', ['6', '8', '10'], 1],
  ['¿En qué continente está Egipto?', ['Asia', 'África', 'Europa'], 1],
  ['¿Cuánto es 7 × 8?', ['54', '56', '64'], 1],
  ['¿Qué instrumento tiene teclas blancas y negras?', ['Piano', 'Violín', 'Flauta'], 0],
  ['¿Cuál es la capital de Italia?', ['Milán', 'Roma', 'Venecia'], 1],
  ['¿De qué está hecha principalmente la paella valenciana?', ['Arroz', 'Pasta', 'Patata'], 0],
  ['¿Cuántos días tiene un año bisiesto?', ['365', '366', '364'], 1],
  ['¿Qué animal es el más rápido en tierra?', ['León', 'Guepardo', 'Caballo'], 1],
  ['¿Qué color sale de mezclar azul y amarillo?', ['Verde', 'Naranja', 'Morado'], 0],
  ['¿Cuántos ceros tiene un millón?', ['5', '6', '7'], 1],
  ['¿Qué lenguaje se usa en las apps Android modernas?', ['Kotlin', 'COBOL', 'Pascal'], 0],
  ['¿Qué sale del cráter de un volcán?', ['Lava', 'Nieve', 'Arena'], 0],
  ['¿Cuántos colores tiene el arcoíris?', ['6', '7', '8'], 1],
  ['¿Quién va primero en el alfabeto?', ['B', 'A', 'C'], 1],
  ['¿Qué número romano es la X?', ['5', '10', '50'], 1]
];
