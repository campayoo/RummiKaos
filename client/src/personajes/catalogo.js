// catalogo.js — Los clientes de la taberna. Cada ficha describe cómo construir el personaje.
// Basados en los diseños de Pablo (las imágenes están en /retratos/<clave>.jpg).
export const CATALOGO = {
  bigoton: {
    nombre: 'Don Bigotón', bio: 'Mago de feria con chistera y monóculo. Saca comodines de la chistera.',
    cabezaTipo: 'humano', piel: '#f2b994', colorNariz: '#e88a78', nariz: 1.5, ojos: 1.15, cabeza: 1.05,
    pelo: { estilo: 'corto', color: '#4a2c1c' }, sombrero: { tipo: 'chistera', color: '#2a2228', cinta: '#7a1f3d' },
    cara: { bigote: 'bigoton', gafas: 'monoculo' },
    ropa: { torso: '#6e1f3a', mangas: '#6e1f3a', pantalon: '#3a2a2a', abrigo: 'levita', abrigoColor: '#6e1f3a', chaleco: '#4a3a2a', cuello: 'corbata', cuelloColor: '#3a2a5a' }
  },
  nervioso: {
    nombre: 'Ramón el Nervioso', bio: 'Suda en cuanto alguien le mira. El peor mentiroso del bar.', sudaSiempre: true,
    cabezaTipo: 'humano', piel: '#f4cbb0', colorNariz: '#f0a090', nariz: 1.1, ojos: 1.3, cabeza: 1.12, ancho: 0.85,
    pelo: { estilo: 'corto', color: '#4a2e1c' }, cara: { sudor: true },
    ropa: { torso: '#1d1d24', pantalon: '#1d1d24', cuello: 'pajarita', pajaritaGrande: true, cuelloColor: '#111114', chaleco: '#f4f1ea' }, mano: 'cartas'
  },
  paloma: {
    nombre: 'Detective Paloma', bio: 'Gabardina, cartas en la mano y mirada perdida. Lo apunta todo… en su cabeza.',
    cabezaTipo: 'paloma', piel: '#8a93a6', guantes: '#7a8396',
    ropa: { torso: '#b59a6a', pantalon: '#4a4038', abrigo: 'gabardina', abrigoColor: '#b59a6a', zapatos: '#d07a6a' }, mano: 'cartas'
  },
  sapo: {
    nombre: 'Sapo Segurata', bio: 'Parche en el ojo y chaleco de seguridad. Con un ojo le basta para vigilar.',
    cabezaTipo: 'sapo', piel: '#6fae4a', piel2: '#d8d68a', ancho: 1.25, barriga: 1.2, brazos: 1.2,
    cara: { gafas: 'parche' },
    ropa: { torso: '#6fae4a', mangas: '#6fae4a', pantalon: '#6fae4a', chaleco: '#17171b', texto: 'SECURITY', zapatos: '#5f9a3a' }
  },
  rata: {
    nombre: 'Rata Tahúr', bio: 'Profesional de las cartas marcadas. Ahora prueba con fichas.', cola: true,
    cabezaTipo: 'rata', piel: '#6e6870', ancho: 0.85, guantes: '#e8a0a8',
    ropa: { torso: '#f0e6d0', pantalon: '#4a3a30', chaleco: '#c9a227', zapatos: '#e8a0a8' }, mano: 'cartas'
  },
  tejon: {
    nombre: 'Tejón Bombín', bio: 'Gruñón y elegante. Odia perder y odia ganar sin trampas.',
    cabezaTipo: 'tejon', piel: '#3a3a40', ancho: 1.2, barriga: 1.15, guantes: '#3a3a40',
    sombrero: { tipo: 'bombin', color: '#1e1e22', cinta: '#5a1a22' },
    ropa: { torso: '#3a3a40', pantalon: '#2a2a2e', mangas: '#3a3a40' }, mano: 'cartas'
  },
  ladron: {
    nombre: 'Manolo el Ladrón', bio: 'Antifaz, traje y bolsa con el símbolo del dólar. Roba fichas del pozo.',
    cabezaTipo: 'humano', piel: '#f0c4a0', colorNariz: '#e89a88', nariz: 1.3, ojos: 1.2, cabeza: 1.1,
    pelo: { estilo: 'corto', color: '#5a3a24' }, cara: { gafas: 'antifaz', sudor: true },
    ropa: { torso: '#2b2b33', pantalon: '#2b2b33', cuello: 'corbata', cuelloColor: '#1a1a1e' }, mano: 'bolsa'
  },
  huesitos: {
    nombre: 'Huesitos', bio: 'Esqueleto pirata con una bomba. No tiene estómago para perder.',
    cabezaTipo: 'calavera', piel: '#ece4d0', ancho: 0.75, brazos: 0.55, piernas: 0.55,
    sombrero: { tipo: 'pañuelo', color: '#3b3f4a' },
    ropa: { torso: '#ece4d0', mangas: '#ece4d0', pantalon: '#ece4d0', zapatos: '#ece4d0' }, mano: 'bomba'
  },
  llama: {
    nombre: 'Llamarada', bio: 'Llama con poncho de colores. Escupe cuando la acusan.',
    cabezaTipo: 'llama', piel: '#d9b27a', guantes: '#d9b27a',
    ropa: { torso: '#d9b27a', mangas: '#d9b27a', pantalon: '#d9b27a', poncho: ['#e0393e', '#ffd23f', '#2f6fd6', '#3ad6c5', '#f08a24'], zapatos: '#5a3a24' }
  },
  chiqui: {
    nombre: 'Chiqui el Llorón', bio: 'Futbolista que se tira al suelo en cuanto pierde un reto.',
    cabezaTipo: 'humano', piel: '#c98b62', colorNariz: '#b87452', nariz: 1.1, ojos: 1.15,
    pelo: { estilo: 'afro', color: '#3a2214' },
    ropa: { torso: '#e0393e', mangas: '#2f6fd6', pantalon: '#2f6fd6', zapatos: '#1a1a1a' }
  },
  forzudo: {
    nombre: 'El Forzudo', bio: 'Gana todos los pulsos. Pierde en todas las sumas.',
    cabezaTipo: 'humano', piel: '#c9875a', colorNariz: '#b87452', nariz: 1.4, ojos: 1.1, ancho: 1.35, brazos: 1.7,
    pelo: { estilo: 'corto', color: '#2a1a10' }, sombrero: { tipo: 'cinta', color: '#efe6d4' }, cara: { bigote: 'bigoton' },
    ropa: { torso: '#c9875a', musculos: true, pantalon: '#e0393e', zapatos: '#5a3a24' }
  },
  chaval: {
    nombre: 'El Chaval', bio: 'Capucha, gorra y billetes en la mano. Nadie sabe de dónde los saca.',
    cabezaTipo: 'humano', piel: '#e9b893', colorNariz: '#e09a80', nariz: 1.1, ojos: 1.35, cabeza: 1.12, ancho: 0.85,
    pelo: { estilo: 'despeinado', color: '#5a3a24' }, sombrero: { tipo: 'capucha', color: '#3a4256' }, cara: { sudor: true },
    ropa: { torso: '#3a4256', pantalon: '#2a3244', zapatos: '#d8d2c8' }, mano: 'billetes'
  },
  cactus: {
    nombre: 'Pincho', bio: 'Cactus vaquero. Si le acusas sin pruebas, pincha.',
    cabezaTipo: 'humano', piel: '#4f9a3a', nariz: 0, ojos: 1.2, sombrero: { tipo: 'fedora', color: '#7a5032', cinta: '#3a2418' },
    ropa: { torso: '#4f9a3a', mangas: '#4f9a3a', pantalon: '#4f9a3a', chaleco: '#7a5032', zapatos: '#5a3a24' }
  },
  platano: {
    nombre: 'Plátano Guay', bio: 'Gafas de sol día y noche. Si pierde, se resbala.',
    cabezaTipo: 'humano', piel: '#f2d23a', nariz: 0, ojos: 1, cabeza: 1.1, ancho: 0.8,
    cara: { gafas: 'sol' }, ropa: { torso: '#f2d23a', mangas: '#f2d23a', pantalon: '#e0c02a', zapatos: '#6a4a2a' }
  },
  ladron2: {
    nombre: 'El del Chándal', bio: 'Ladrón de barrio con bolsa de dinero. Siempre huye de los retos.',
    cabezaTipo: 'humano', piel: '#f0c4a0', nariz: 1.2, ojos: 1.4, cabeza: 1.1, pelo: { estilo: 'despeinado', color: '#3a2418' },
    ropa: { torso: '#1d1d24', pantalon: '#1d1d24', mangas: '#1d1d24', zapatos: '#f4f1ea' }, mano: 'bolsa'
  },
  futbolista: {
    nombre: 'El Hincha', bio: 'Viene con su balón dorado. Celebra cada jugada como un gol.',
    cabezaTipo: 'humano', piel: '#f2c6a8', nariz: 1.2, ojos: 1.4, pelo: { estilo: 'despeinado', color: '#5a3a24' },
    ropa: { rayas: ['#e0393e', '#f4f1ea'], mangas: '#e0393e', pantalon: '#e0393e', zapatos: '#1a1a1a' }, mano: 'balon'
  },
  arquera_punk: {
    nombre: 'Flecha Loca', bio: 'Pelo morado y arco cargado. Dispara antes de preguntar.',
    cabezaTipo: 'humano', piel: '#f2c6a8', nariz: 0.9, ojos: 1.35, pelo: { estilo: 'despeinado', color: '#8e3ad6' },
    ropa: { torso: '#7a5032', pantalon: '#5a3a24', chaleco: '#4a3020' }
  },
  gruni: {
    nombre: 'Gruñi', bio: 'Goblin con sonrisa de oreja a oreja. Muerde las fichas para ver si son de verdad.',
    cabezaTipo: 'humano', piel: '#7aa64a', orejas: 'goblin', nariz: 1.3, narizLarga: true, ojos: 1.15, dientes: true,
    ropa: { torso: '#5a4a36', pantalon: '#3a3028' }
  },
  heroe: {
    nombre: 'Capitán Dado', bio: 'Superhéroe con un dado de 20 caras. Su poder: tener suerte.',
    cabezaTipo: 'humano', piel: '#e8b48f', nariz: 1, ojos: 1.4, pelo: { estilo: 'despeinado', color: '#c03a6a' }, cara: { gafas: 'antifaz' }, guantes: '#4a6ab8',
    ropa: { torso: '#e0b23a', pantalon: '#e0b23a', zapatos: '#c0303a', capa: '#c0303a' }, mano: 'dado'
  },
  goblin: { nombre: 'Gob', bio: 'Goblin con cartas escondidas por todas partes.', cabezaTipo: 'humano', piel: '#6a8a3a', orejas: 'goblin', nariz: 1.4, narizLarga: true, ojos: 1.1, ropa: { torso: '#5a4030', pantalon: '#3a2a20' }, mano: 'cartas' },
  barbara: { nombre: 'Bárbara', bio: 'Bárbara con maza. Resuelve las discusiones a golpes en la mesa.', cabezaTipo: 'humano', piel: '#d9956a', nariz: 1.1, ojos: 1, brazos: 1.4, ancho: 1.15, pelo: { estilo: 'trenzas', color: '#b8452a' }, ropa: { torso: '#7a5032', mangas: '#d9956a', pantalon: '#5a3a24' } },
  alquimista: { nombre: 'Pócimas', bio: 'Alquimista despistado. Mezcla pociones y fichas.', cabezaTipo: 'humano', piel: '#f0c7a6', nariz: 1.3, ojos: 1.3, pelo: { estilo: 'despeinado', color: '#5a3a24' }, ropa: { torso: '#5a3a7a', pantalon: '#3a2a4a', abrigo: 'gabardina', abrigoColor: '#5a3a7a' } },
  bardo: { nombre: 'Bardo Desafinado', bio: 'Toca el laúd cada vez que alguien hace trampa.', cabezaTipo: 'humano', piel: '#f2c6a8', nariz: 1.1, ojos: 1.1, pelo: { estilo: 'largo', color: '#7a4a24' }, sombrero: { tipo: 'fedora', color: '#7a2a4a', cinta: '#e0b23a' }, ropa: { torso: '#7a2a4a', pantalon: '#3a5a3a' } },
  enano: { nombre: 'Barbacana', bio: 'Enano con hacha y barba trenzada. Cuenta fichas como si fueran oro.', cabezaTipo: 'humano', piel: '#e0a882', nariz: 1.4, ojos: 1, ancho: 1.2, escala: 0.9, pelo: { estilo: 'corto', color: '#b8452a' }, sombrero: { tipo: 'vikingo', color: '#8a8f99' }, cara: { barba: 'trenzada' }, ropa: { torso: '#6b4a2e', pantalon: '#3a2a20' } },
  ninja: { nombre: 'Sombra', bio: 'Ninja silencioso. Esconde fichas sin que nadie le vea.', cabezaTipo: 'humano', piel: '#e8b48f', nariz: 0.8, ojos: 1, sombrero: { tipo: 'capucha', color: '#1f2238' }, cara: { gafas: 'antifaz' }, guantes: '#1f2238', ropa: { torso: '#1f2238', pantalon: '#1f2238', zapatos: '#1f2238' } },
  mago: { nombre: 'Abuelo Mago', bio: 'Convierte un 3 en un 8. O eso dice.', cabezaTipo: 'humano', piel: '#f0c7a6', nariz: 1.3, ojos: 1, pelo: { estilo: 'corto', color: '#e8e6e0' }, sombrero: { tipo: 'mago', color: '#3a3f6b' }, cara: { barba: 'larga', bigote: 'normal' }, ropa: { torso: '#3a3f6b', pantalon: '#2a2d4a', abrigo: 'gabardina', abrigoColor: '#3a3f6b' } },
  picaro: { nombre: 'El Pícaro', bio: 'Encapuchado con dos dagas y una sonrisa muy fea.', cabezaTipo: 'humano', piel: '#e8b48f', nariz: 1.2, ojos: 1.3, dientes: true, sombrero: { tipo: 'capucha', color: '#2f4a2a' }, ropa: { torso: '#2f4a2a', pantalon: '#3a3020' } },
  caballera: { nombre: 'Sir Lata', bio: 'Caballera con armadura y escudo. Jura juego limpio (mentira).', cabezaTipo: 'humano', piel: '#f0c7a6', nariz: 0.9, ojos: 1.1, pelo: { estilo: 'largo', color: '#d9a54a' }, ropa: { torso: '#a6adb8', mangas: '#a6adb8', pantalon: '#6b7280', capa: '#2f4fa0' } },
  orco: { nombre: 'Grog el Chamán', bio: 'Orco con calavera en el bastón. Maldice a quien le gana.', cabezaTipo: 'humano', piel: '#5f8a3a', orejas: 'elfo', nariz: 1.2, ojos: 0.9, ancho: 1.25, brazos: 1.3, cara: { colmillos: true }, ropa: { torso: '#4a3a2a', pantalon: '#2a2018' } },
  elfa: { nombre: 'Arquera Elfa', bio: 'Vista de elfa: ve tus fichas desde la otra punta del bar.', cabezaTipo: 'humano', piel: '#f0c7a6', orejas: 'elfo', nariz: 0.8, ojos: 1.1, pelo: { estilo: 'largo', color: '#e0c070' }, ropa: { torso: '#4a6a3a', pantalon: '#3a4a2a' } },
  pirata: { nombre: 'Capitán Ron', bio: 'Pirata con tricornio y sable. Esconde fichas en la barba.', cabezaTipo: 'humano', piel: '#d9a07a', nariz: 1.4, ojos: 1.1, pelo: { estilo: 'largo', color: '#1c1410' }, sombrero: { tipo: 'tricornio', color: '#1e1a1a' }, cara: { barba: 'corta', gafas: 'parche' }, ropa: { torso: '#7a1f2a', pantalon: '#2a2020', abrigo: 'levita', abrigoColor: '#7a1f2a' } },
  golem: { nombre: 'Pedrolo', bio: 'Gólem de piedra. Lento, pero nadie se atreve a acusarle.', cabezaTipo: 'roca', piel: '#7d7a76', ancho: 1.4, brazos: 1.8, piernas: 1.4, guantes: '#6a6763', ropa: { torso: '#7d7a76', mangas: '#7d7a76', pantalon: '#6a6763', zapatos: '#6a6763' } },
  diablilla: { nombre: 'Diablilla', bio: 'Fuego en una mano y comodines en la otra.', cabezaTipo: 'humano', piel: '#b0508a', orejas: 'elfo', nariz: 0.8, ojos: 1.2, pelo: { estilo: 'largo', color: '#2a1a3a' }, sombrero: { tipo: 'cuernos', color: '#3a1a2a' }, ropa: { torso: '#4a2a5a', pantalon: '#2a1a3a' } },
  clerigo: { nombre: 'Hermano Dado', bio: 'Clérigo que bendice sus fichas antes de cada jugada.', cabezaTipo: 'humano', piel: '#f0c7a6', nariz: 1.2, ojos: 1, pelo: { estilo: 'corto', color: '#a8a4a0' }, ropa: { torso: '#e8e0c8', pantalon: '#c8b88a', abrigo: 'gabardina', abrigoColor: '#e8e0c8' } },
  // ---------------- Parodias nuevas (originales, con el chiste del arquetipo) ----------------
  zapatitos: { nombre: 'Zapatitos', bio: 'Tirillas con zapatones el triple de grandes que su cabeza. Hace globos de chicle cuando va de farol.', cabezaTipo: 'humano', piel: '#f2c6a8', escala: 0.85, ancho: 0.7, brazos: 0.6, piernas: 0.6, pies: 2.2, ojos: 1.3, nariz: 0.9, dientes: true, pelo: { estilo: 'despeinado', color: '#e0a030' }, ropa: { torso: '#7ad3ff', pantalon: '#3c7bf0', zapatos: '#e8413a', suela: '#ffffff' } },
  michi: { nombre: 'Michi-Lata', bio: 'Gato robot rechoncho hecho con una lata de galletas. Se asusta de todo y le suenan las tuercas.', cabezaTipo: 'gatobot', piel: '#c8733a', ancho: 1.25, barriga: 1.25, brazos: 0.9, piernas: 0.7, guantes: '#bfeee6', cola: true, colaColor: '#c8733a', ropa: { torso: '#c8733a', mangas: '#c8733a', pantalon: '#c8733a', zapatos: '#bfeee6', suela: '#8a8f99' } },
  ciclado: { nombre: 'Marcos Ciclado', bio: 'Torso de armario y piernas de pollo. Si pierde, llora haciendo curl con el batido.', cabezaTipo: 'humano', piel: '#d99a6c', nariz: 1.3, ojos: 1.0, ancho: 1.45, brazos: 1.9, piernas: 0.6, pelo: { estilo: 'corto', color: '#2a1a10' }, cara: { bigote: 'bigoton' }, ropa: { tirantes: '#1d1d24', texto: 'NO PAIN', pantalon: '#3c3f4a', zapatos: '#f4f1ea' }, mano: 'batido' },
  toni: { nombre: 'Toni Sudadera', bio: 'El colega del barrio: gorra hacia atrás, cadenita y sudor hasta en las cejas.', cabezaTipo: 'humano', piel: '#8a5a3c', ojos: 1.15, nariz: 1.2, sudaSiempre: true, cadena: true, sombrero: { tipo: 'gorra', color: '#e8413a' }, cara: { sudor: true }, ropa: { torso: '#3f9a55', sudadera: true, pantalon: '#2a2a30', zapatos: '#f4f1ea' }, mano: 'movil' },
  noob: { nombre: 'El Noob', bio: 'Casco de obra y espada de madera. Pregunta cuántas fichas hay que tener. Cada turno.', cabezaTipo: 'humano', piel: '#f2c6a8', ojos: 1.25, nariz: 1.0, sombrero: { tipo: 'casco', color: '#ffc93c' }, ropa: { torso: '#ff8a2a', camisa: '#3c7bf0', pantalon: '#3c5a8a', zapatos: '#5a3a24' }, mano: 'espada' },
  abuela: { nombre: 'Abuela Tahúr', bio: 'Rulos, bata de flores y mirada de tiburón. Nunca ha perdido una partida (que se sepa).', cabezaTipo: 'humano', piel: '#f0c4a8', nariz: 1.3, ojos: 1.0, pelo: { estilo: 'moño', color: '#d8d6e0' }, sombrero: { tipo: 'rulos' }, cara: { gafas: 'culo' }, ropa: { torso: '#e86fa0', bata: true, pantalon: '#e86fa0', abrigo: 'gabardina', abrigoColor: '#e86fa0', zapatos: '#7a4a8a' }, mano: 'cartas' },
  manitas: { nombre: 'El Manitas', bio: 'Viene a arreglar la tele y se queda a jugar. Desatasca jugadas imposibles.', cabezaTipo: 'humano', piel: '#e8b48f', nariz: 1.4, ojos: 1.0, ancho: 1.2, barriga: 1.35, pelo: { estilo: 'corto', color: '#4a2c1c' }, cara: { bigote: 'normal' }, ropa: { tirantes: '#f4f1ea', pantalon: '#3c5a8a', cinturon: '#7a4a28', zapatos: '#5a3a24' }, mano: 'desatascador' },
  npc: { nombre: 'NPC Gris', bio: 'Repite siempre la misma frase. Si le pillas, se cuelga en pose rara.', cabezaTipo: 'humano', piel: '#a8acb4', nariz: 0, ojos: 0.75, iris: '#2a2a30', bocaRecta: true, pelo: { estilo: 'corto', color: '#8a8e96' }, ropa: { torso: '#8a8e96', pantalon: '#6a6e76', zapatos: '#5a5e66' } },
  streamer: { nombre: 'Streamer Gritón', bio: 'Cascos gigantes, gafas de luces y un chat imaginario al que le cuenta todas tus fichas.', cabezaTipo: 'humano', piel: '#f0c7a6', ojos: 1.3, nariz: 1.0, dientes: true, pelo: { estilo: 'despeinado', color: '#7c4dbe' }, sombrero: { tipo: 'cascos', color: '#ff3f8a' }, cara: { gafas: 'luces' }, ropa: { torso: '#1d1d24', sudadera: true, pantalon: '#2a2a30', zapatos: '#ff3f8a' }, mano: 'movil' },
  zombi: { nombre: 'Zombi Oficinista', bio: 'Lunes por la mañana en forma de persona. Juega lentísimo, pero juega.', cabezaTipo: 'humano', piel: '#9cc48a', parpado: '#7aa06a', ojos: 1.1, iris: '#d8d070', nariz: 1.1, pelo: { estilo: 'despeinado', color: '#3a3a2a' }, ropa: { torso: '#d8d8c8', cuello: 'corbata', cuelloColor: '#8a1f2a', pantalon: '#3a3f4a', zapatos: '#2a2020' }, mano: 'cafe' },
  alien: { nombre: 'Alien de Feria', bio: 'Tres ojos, antenas y chándal morado. Dice que lee la mente. No lee la mente.', cabezaTipo: 'alien', piel: '#9be564', ancho: 0.85, guantes: '#9be564', ropa: { torso: '#7c4dbe', mangas: '#7c4dbe', pantalon: '#7c4dbe', camisa: '#ffffff', zapatos: '#f4f1ea' } },
  shiba: { nombre: 'Shiba Dudoso', bio: 'Te mira de reojo cada vez que robas. Sospecha de todos. Siempre.', cabezaTipo: 'perro', piel: '#e8913a', guantes: '#fbe9cf', ancho: 1.05, barriga: 1.15, cola: true, colaColor: '#e8913a', ropa: { torso: '#e8913a', mangas: '#e8913a', pantalon: '#e8913a', zapatos: '#fbe9cf', bufanda: '#3fb6a8' } },
  gaviota: { nombre: 'Gaviota Ladrona', bio: 'Roba patatas, roba fichas y roba turnos. Grazna cuando la acusan.', cabezaTipo: 'gaviota', piel: '#f6f4ef', guantes: '#ffcf3a', alas: '#c9cdd4', piernas: 0.7, ropa: { torso: '#f6f4ef', mangas: '#c9cdd4', pantalon: '#f6f4ef', zapatos: '#ffcf3a', suela: '#e8b030' }, mano: 'patatas' },
  influencer: { nombre: 'La Influencer', bio: 'Selfie con morritos en cada jugada. Si pierde, llora sin estropear el maquillaje.', cabezaTipo: 'humano', piel: '#f2c6a8', ojos: 1.2, nariz: 0.8, pelo: { estilo: 'moño', color: '#e0a85a' }, ropa: { torso: '#ff8fb1', pantalon: '#f4f1ea', zapatos: '#ff3f8a' }, mano: 'selfie' },
  caballero: { nombre: 'Caballero Rodante', bio: 'Armadura de cubo abollada. Hace volteretas inútiles y siempre acaba en el suelo.', cabezaTipo: 'humano', piel: '#f0c7a6', ojos: 0.9, nariz: 0, sombrero: { tipo: 'cubo', color: '#a6adb8' }, guantes: '#8a909a', ropa: { torso: '#a6adb8', mangas: '#a6adb8', pantalon: '#8a909a', zapatos: '#8a909a', capa: '#2f4fa0' }, mano: 'espada' },
  patito: { nombre: 'Capitán Patito', bio: 'La mascota de la taberna. Pita cada vez que alguien se mueve.', cabezaTipo: 'pato', piel: '#ffd23f', ancho: 1.2, barriga: 1.3, brazos: 0.7, piernas: 0.6, guantes: '#ffd23f', sombrero: { tipo: 'marinero' }, ropa: { torso: '#ffd23f', mangas: '#ffd23f', pantalon: '#ffd23f', zapatos: '#ff8a2a', cuello: 'pajarita', cuelloColor: '#2a4ab0' } }
};

export const CLAVES = Object.keys(CATALOGO);
