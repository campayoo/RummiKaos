// catalogo.js — Los clientes de la taberna. Todos son modelos 3D esculpidos (client/public/models/<modelo>.glb),
// generados con herramientas/escultura/chibi/generar.mjs.
export const CATALOGO = {
  platano: { nombre: 'Don Plátano', bio: 'Gafas de sol día y noche. Si pierde, se resbala.', modelo: 'platano', grupo: 'huerta' },
  cactus: { nombre: 'Pincho', bio: 'Cactus vaquero. Abrazos no, gracias. Fichas sí.', modelo: 'cactus', grupo: 'huerta' },
  tostada: { nombre: 'Tostadín', bio: 'Siempre cae del lado de la mantequilla. Y de las fichas buenas.', modelo: 'tostada', grupo: 'cocina' },
  aguacate: { nombre: 'Guaca', bio: 'Tiene un hueso en la barriga y un as en la manga.', modelo: 'aguacate', grupo: 'huerta' },
  pato: { nombre: 'Cuac', bio: 'Pato de goma con flotador. Se cree el rey de la bañera. Y de la mesa.', modelo: 'pato', grupo: 'raros' },
  ficha: { nombre: 'Trece', bio: 'Una ficha de Rummikub con patas. Nadie la juega nunca y está harta.', modelo: 'ficha', grupo: 'raros', sudaSiempre: true },
  croqueta: { nombre: 'Capitán Croqueta', bio: 'Rebozado y valiente. Su superpoder: estar siempre crujiente.', modelo: 'croqueta', grupo: 'cocina' },
  gelatina: { nombre: 'Tembleque', bio: 'Flan de gelatina con su guinda. Tiembla cuando miente. O sea, siempre.', modelo: 'gelatina', grupo: 'dulces' },
  brocoli: { nombre: 'Brocolino', bio: 'Va de duro con sus gafas y su cadena, pero llora con la cebolla.', modelo: 'brocoli', grupo: 'huerta' },
  rosco: { nombre: 'Rosco', bio: 'Dónut de fresa al que le falta un mordisco. Culpa a todo el mundo.', modelo: 'rosco', grupo: 'dulces' },
  calcetin: { nombre: 'Tufo', bio: 'Calcetín desparejado con moscas de mascota. Perdió a su pareja en la lavadora.', modelo: 'calcetin', grupo: 'raros' },
  guindilla: { nombre: 'Guindi', bio: 'Pica tanto que suda y echa fuego. Se enfada si pierde. Y si gana.', modelo: 'guindilla', grupo: 'huerta' },
  gorila: { nombre: 'El Gorila', bio: 'Portero de la taberna. Si no estás en la lista, no juegas.', modelo: 'gorila', grupo: 'noche' },
  cannoli: { nombre: 'Don Cannoli', bio: 'Te hace una oferta que no puedes rechazar: robar dos fichas.', modelo: 'cannoli', grupo: 'cocina' },
  cobra: { nombre: 'La Cobra', bio: 'Crupier de casino de toda la vida. Nunca parpadea. Nunca pierde.', modelo: 'cobra', grupo: 'noche' },
  dado: { nombre: 'Seis', bio: 'Dado veterano de mil partidas. Jura que siempre le sale un seis.', modelo: 'dado', grupo: 'raros' },
  crt: { nombre: 'CRT', bio: 'Salió de una recreativa de 1987 y se acuerda de todas las partidas.', modelo: 'crt', grupo: 'raros' },
  mapache: { nombre: 'Rata de Bar', bio: 'Si te falta una ficha, mírale las manos. Y la manga. Y la capucha.', modelo: 'mapache', grupo: 'noche' },
  catrin: { nombre: 'El Catrín', bio: 'Ya jugaba aquí antes de que existiera el juego. Y no piensa irse.', modelo: 'catrin', grupo: 'noche' },
  limon: { nombre: 'Agrio', bio: 'Nunca sonríe. Ni cuando gana. Sobre todo cuando gana.', modelo: 'limon', grupo: 'huerta', nuevo: true },
  berenjena: { nombre: 'Doña Berenjena', bio: 'Juega desde 1962. Os ha ganado a vuestras abuelas.', modelo: 'berenjena', grupo: 'huerta', nuevo: true },
  boleto: { nombre: 'Boleto', bio: 'Vive en la humedad del sótano. Conoce todos los escondites.', modelo: 'boleto', grupo: 'huerta', nuevo: true },
  pizza: { nombre: 'Porción', bio: 'El último trozo. Todos lo quieren y nadie se atreve.', modelo: 'pizza', grupo: 'cocina', nuevo: true },
  churro: { nombre: 'Churro', bio: 'Sale de la feria a las seis de la mañana y viene directo a jugar.', modelo: 'churro', grupo: 'dulces', nuevo: true },
  magdalena: { nombre: 'Magda', bio: 'Apunta todas las jugadas en una libreta. Por si acaso.', modelo: 'magdalena', grupo: 'dulces', nuevo: true },
  buho: { nombre: 'El Búho', bio: 'Camarero del turno de noche. Lo ve todo y no cuenta nada… por un precio.', modelo: 'buho', grupo: 'noche', nuevo: true },
  gata: { nombre: 'La Gata', bio: 'Siete vidas, siete partidas a la vez. Da mala suerte… a los demás.', modelo: 'gata', grupo: 'noche', nuevo: true },
  lata: { nombre: 'Abollada', bio: 'Ha sobrevivido a tres fiestas y a un pisotón. A ti también te va a ganar.', modelo: 'lata', grupo: 'raros', nuevo: true },
  bombilla: { nombre: 'Chispa', bio: 'Siempre tiene una idea. Casi nunca es buena. A veces gana.', modelo: 'bombilla', grupo: 'raros', nuevo: true }
};

export const CLAVES = Object.keys(CATALOGO);
// cómo se ordenan en el catálogo
export const GRUPOS = [
  { id: 'noche', nombre: 'Gente de la noche', texto: 'Los que nunca se van los primeros' },
  { id: 'huerta', nombre: 'De la huerta', texto: 'Frutas y verduras con mucha personalidad' },
  { id: 'cocina', nombre: 'De la cocina', texto: 'Recién salidos de la sartén' },
  { id: 'dulces', nombre: 'Dulces', texto: 'Para los golosos' },
  { id: 'raros', nombre: 'Cosas raras', texto: 'Nadie sabe cómo han llegado a la taberna' }
];
export const POR_DEFECTO = 'platano';

// Acabados: se desbloquean con los puntos de taberna (jugar, ganar, acertar acusaciones…) y valen para cualquier personaje
export const ACABADOS = [
  { id: 'original', nombre: 'Original', puntos: 0, texto: 'Como salió del taller.' },
  { id: 'noche', nombre: 'Noche', puntos: 4, texto: 'Colores apagados y un filo de luz fría.' },
  { id: 'cromo', nombre: 'Cromo', puntos: 10, texto: 'Metal pulido de arriba abajo.' },
  { id: 'oro', nombre: 'Oro', puntos: 20, texto: 'Para los que ya no necesitan presentarse.' },
  { id: 'neon', nombre: 'Neón', puntos: 35, texto: 'Negro mate con el contorno encendido.' }
];
export const ACABADO_IDS = ACABADOS.map((a) => a.id);
