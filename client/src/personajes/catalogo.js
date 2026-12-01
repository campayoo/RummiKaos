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
  gelatina: { nombre: 'Tembleque', bio: 'Flan de gelatina con su guinda. Tiembla cuando miente. O sea, siempre.', modelo: 'gelatina', grupo: 'dulces', nuevo: true },
  brocoli: { nombre: 'Brocolino', bio: 'Va de duro con sus gafas y su cadena, pero llora con la cebolla.', modelo: 'brocoli', grupo: 'huerta', nuevo: true },
  rosco: { nombre: 'Rosco', bio: 'Dónut de fresa al que le falta un mordisco. Culpa a todo el mundo.', modelo: 'rosco', grupo: 'dulces', nuevo: true },
  calcetin: { nombre: 'Tufo', bio: 'Calcetín desparejado con moscas de mascota. Perdió a su pareja en la lavadora.', modelo: 'calcetin', grupo: 'raros', nuevo: true },
  guindilla: { nombre: 'Guindi', bio: 'Pica tanto que suda y echa fuego. Se enfada si pierde. Y si gana.', modelo: 'guindilla', grupo: 'huerta', nuevo: true }
};

export const CLAVES = Object.keys(CATALOGO);
// cómo se ordenan en el catálogo
export const GRUPOS = [
  { id: 'huerta', nombre: 'De la huerta', texto: 'Frutas y verduras con mucha personalidad' },
  { id: 'cocina', nombre: 'De la cocina', texto: 'Recién salidos de la sartén' },
  { id: 'dulces', nombre: 'Dulces', texto: 'Para los golosos' },
  { id: 'raros', nombre: 'Cosas raras', texto: 'Nadie sabe cómo han llegado a la taberna' }
];
export const POR_DEFECTO = 'platano';
