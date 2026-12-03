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
  limon: { nombre: 'Agrio', bio: 'Nunca sonríe. Ni cuando gana. Sobre todo cuando gana.', modelo: 'limon', grupo: 'huerta' },
  berenjena: { nombre: 'Doña Berenjena', bio: 'Juega desde 1962. Os ha ganado a vuestras abuelas.', modelo: 'berenjena', grupo: 'huerta' },
  boleto: { nombre: 'Boleto', bio: 'Vive en la humedad del sótano. Conoce todos los escondites.', modelo: 'boleto', grupo: 'huerta' },
  pizza: { nombre: 'Porción', bio: 'El último trozo. Todos lo quieren y nadie se atreve.', modelo: 'pizza', grupo: 'cocina' },
  churro: { nombre: 'Churro', bio: 'Sale de la feria a las seis de la mañana y viene directo a jugar.', modelo: 'churro', grupo: 'dulces' },
  magdalena: { nombre: 'Magda', bio: 'Apunta todas las jugadas en una libreta. Por si acaso.', modelo: 'magdalena', grupo: 'dulces' },
  buho: { nombre: 'El Búho', bio: 'Camarero del turno de noche. Lo ve todo y no cuenta nada… por un precio.', modelo: 'buho', grupo: 'noche' },
  gata: { nombre: 'La Gata', bio: 'Siete vidas, siete partidas a la vez. Da mala suerte… a los demás.', modelo: 'gata', grupo: 'noche' },
  lata: { nombre: 'Abollada', bio: 'Ha sobrevivido a tres fiestas y a un pisotón. A ti también te va a ganar.', modelo: 'lata', grupo: 'raros' },
  bombilla: { nombre: 'Chispa', bio: 'Siempre tiene una idea. Casi nunca es buena. A veces gana.', modelo: 'bombilla', grupo: 'raros' },
  zanahoria: { nombre: 'Raíz', bio: 'Tuvo un grupo de rock. Ahora toca la mesa con los dedos mientras piensa.', modelo: 'zanahoria', grupo: 'huerta', nuevo: true },
  tomate: { nombre: 'Kétchup', bio: 'Exboxeador. Si pierde una mano, pide la revancha a los puños.', modelo: 'tomate', grupo: 'huerta', nuevo: true },
  cebolla: { nombre: 'Lágrima', bio: 'Llora si pierde, llora si gana y hace llorar a quien se le sienta al lado.', modelo: 'cebolla', grupo: 'huerta', nuevo: true },
  fresa: { nombre: 'Fresi', bio: 'Con los cascos puestos no oye las acusaciones. Qué casualidad.', modelo: 'fresa', grupo: 'huerta', nuevo: true },
  hamburguesa: { nombre: 'Doble', bio: 'Todo lo pide doble: fichas, minijuegos y revancha.', modelo: 'hamburguesa', grupo: 'cocina', nuevo: true },
  huevo: { nombre: 'Yema', bio: 'Sale de la sartén cada mañana. Se rompe con facilidad, pero no pierde.', modelo: 'huevo', grupo: 'cocina', nuevo: true },
  sushi: { nombre: 'Maki', bio: 'Concentración absoluta. Lleva los palillos por si hay que pinchar a alguien.', modelo: 'sushi', grupo: 'cocina', nuevo: true },
  queso: { nombre: 'Gruyère', bio: 'Muy refinado. Tiene más agujeros en la estrategia que en el cuerpo.', modelo: 'queso', grupo: 'cocina', nuevo: true },
  helado: { nombre: 'Cucurucho', bio: 'Se derrite cuando se pone nervioso. O sea, cuando va ganando.', modelo: 'helado', grupo: 'dulces', nuevo: true },
  piruleta: { nombre: 'Remolino', bio: 'Mírale la espiral. Más. Más. Ya te ha cambiado las fichas.', modelo: 'piruleta', grupo: 'dulces', nuevo: true },
  galleta: { nombre: 'Chips', bio: 'Deja migas por toda la mesa. Así sabe por dónde ha pasado cada ficha.', modelo: 'galleta', grupo: 'dulces', nuevo: true },
  palomitas: { nombre: 'Pop', bio: 'Viene a mirar el drama. Si hay acusación, aplaude.', modelo: 'palomitas', grupo: 'dulces', nuevo: true },
  tiburon: { nombre: 'El Tiburón', bio: 'Te presta una ficha. Te pide tres. Siempre sonríe.', modelo: 'tiburon', grupo: 'noche', nuevo: true },
  lobo: { nombre: 'DJ Aullido', bio: 'Pincha música entre turno y turno. Cuando gana, aúlla.', modelo: 'lobo', grupo: 'noche', nuevo: true },
  zorro: { nombre: 'Raposo', bio: 'Trilero de feria. ¿Dónde está la ficha? No donde tú crees.', modelo: 'zorro', grupo: 'noche', nuevo: true },
  oso: { nombre: 'Don Oso', bio: 'El dueño de la taberna. Si rompes algo, lo pagas. Si haces trampa, también.', modelo: 'oso', grupo: 'noche', nuevo: true },
  despertador: { nombre: 'Tictac', bio: 'Te cuenta los segundos del turno en voz alta. Tic. Tac. Tic.', modelo: 'despertador', grupo: 'raros', nuevo: true },
  domino: { nombre: 'Doble Seis', bio: 'Primo lejano del Rummikub. No para de decir que su juego es mejor.', modelo: 'domino', grupo: 'raros', nuevo: true },
  vela: { nombre: 'Mechita', bio: 'La única que trae luz cuando alguien apaga la lámpara.', modelo: 'vela', grupo: 'raros', nuevo: true },
  bola8: { nombre: 'Ocho', bio: 'Siempre se queda para el final. Y entonces gana.', modelo: 'bola8', grupo: 'raros', nuevo: true },
  maceta: { nombre: 'Potus', bio: 'Lleva años en la esquina de la taberna. Lo ha oído todo. Todo.', modelo: 'maceta', grupo: 'raros', nuevo: true }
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
