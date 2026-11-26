// catalogo2d.js — Los clientes de "El Comodín Loco" en 2D: animales y criaturas ORIGINALES,
// con su ropa y accesorios graciosos. Cada ficha la dibuja plastilina2d.js.
export const CATALOGO_2D = {
  morsa: {
    nombre: 'Lord Morsa', bio: 'Bigote de manillar, chistera y monóculo. Hace trampas con mucha clase.',
    piel: '#a8775a', piel2: '#d9b08f', cabeza: { rx: 56, ry: 50 }, orejas: 'ninguna', hocico: 'colmillos', nariz: '#4a2a22',
    ojos: { sep: 22, y: 88, tam: 13, iris: '#5a3a1e' }, boca: { y: 150, ancho: 0.8 }, bigote: '#5a3a26', cejas: '#5a3a26',
    sombrero: { tipo: 'chistera', color: '#2a2228', cinta: '#8a1f2a' }, gafas: 'monoculo',
    ropa: { color: '#7a1f3a', tipo: 'chaleco', chaleco: '#3a2a3a', botones: '#e0b43a', pajarita: '#1a1a1e' }, guantes: '#f4f1ea', pantalon: '#3a2a3a', zapato: '#1a1a1e', objeto: 'cartas'
  },
  paloma: {
    nombre: 'Detective Paloma', bio: 'Gabardina, fedora y cabeceo nervioso. Lo apunta todo en una libreta que no existe.',
    piel: '#9aa3ae', piel2: '#c9ced6', cabeza: { rx: 44, ry: 48 }, orejas: 'ninguna', hocico: 'pico', pico: '#3b3a40',
    ojos: { sep: 22, y: 90, tam: 13, iris: '#e07a1a' }, boca: { y: 152, ancho: 0.55 }, cejas: '#5a6270',
    sombrero: { tipo: 'fedora', color: '#7a5a3a', cinta: '#2a1a10' },
    ropa: { color: '#5f9a86', tipo: 'gabardina', chaleco: '#c9a26a', cinturon: '#5a3a24' }, brazos: 'alas', piernas: 'patasAve', pata: '#e8806a', objeto: 'cartas'
  },
  sapo: {
    nombre: 'Sapo Segurata', bio: 'Chaleco SECURITY, un parche y cero paciencia. Nadie se esconde fichas en su mesa.',
    piel: '#6fb04a', piel2: '#d8d68a', cabeza: { rx: 60, ry: 40 }, orejas: 'ninguna', hocico: 'ninguno', cara: '#d8d68a',
    ojos: { sep: 30, y: 78, tam: 15, iris: '#d9b23a' }, boca: { y: 116, ancho: 1.6 }, cejas: '#3a6a2a', gafas: 'parche',
    manchas: [[-30, -10, 5], [26, -16, 4], [36, 6, 3]],
    ropa: { color: '#2a2a30', tipo: 'liso', texto: 'SECURITY' }, pantalon: '#3a3f4a', zapato: '#1a1a1e'
  },
  rata: {
    nombre: 'Rata Tahúr', bio: 'Chaleco amarillo, guantes rosas y una carta en cada manga. Literalmente.',
    piel: '#8a8c94', piel2: '#c9c4c4', cabeza: { rx: 46, ry: 44 }, orejas: 'grandes', orejaDentro: '#f2a0a8', hocico: 'morroLargo', nariz: '#ff8fa0',
    ojos: { sep: 19, y: 86, tam: 12, iris: '#c9a227' }, boca: { y: 151, ancho: 0.65 }, cejas: '#4a4a52',
    ropa: { color: '#e8e4dc', tipo: 'chaleco', chaleco: '#e8b830', botones: '#7a5a1a' }, guantes: '#f2a0a8', pantalon: '#4a3a30', zapato: '#2a1a10', cola: 'rata', colaColor: '#f2a0a8', objeto: 'cartas'
  },
  tejon: {
    nombre: 'Don Tejón', bio: 'Bombín, traje oscuro y ceño fruncido de serie. Gruñe cuando roba.',
    piel: '#3a3a40', piel2: '#f1efe8', cabeza: { rx: 50, ry: 46 }, orejas: 'redondas', orejaDentro: '#5a5a62', hocico: 'morro', nariz: '#151316', franja: '#f1efe8', cara: '#e8e4dc',
    ojos: { sep: 20, y: 90, tam: 12, iris: '#7b4a1e' }, boca: { y: 142, ancho: 0.75 }, cejas: '#151316', parpado: '#3a3a40',
    sombrero: { tipo: 'bombin', color: '#1d1d22', cinta: '#8a1f2a' },
    ropa: { color: '#2a2a30', tipo: 'chaleco', chaleco: '#1d1d22', corbata: '#8a1f2a' }, pantalon: '#2a2a30', zapato: '#151316', objeto: 'fichas'
  },
  mapache: {
    nombre: 'Mapache Manos Largas', bio: 'Antifaz de nacimiento y bolsa de botín. Jura que esa ficha "ya estaba ahí".',
    piel: '#8a8f99', piel2: '#e8e6e2', cabeza: { rx: 50, ry: 44 }, orejas: 'puntiagudas', hocico: 'morro', nariz: '#151316', antifaz: '#2a2a30', cara: '#e8e6e2',
    ojos: { sep: 21, y: 90, tam: 12, iris: '#3a2410' }, boca: { y: 142, ancho: 0.75 }, cejas: '#2a2a30',
    ropa: { color: '#2a2a30', tipo: 'rayas', raya: '#e8e6e2' }, pantalon: '#2a2a30', zapato: '#151316', cola: 'zorro', colaColor: '#6a6f79', objeto: 'bolsa'
  },
  pulpo: {
    nombre: 'Pulpo Crupier', bio: 'Ocho brazos y gafas de sol. Baraja, reparte y te birla tres fichas a la vez.',
    piel: '#e86f8a', piel2: '#ffc2cf', cabeza: { rx: 54, ry: 58, forma: 'pera' }, orejas: 'ninguna', hocico: 'ninguno',
    ojos: { sep: 22, y: 98, tam: 14, iris: '#3a1a40' }, boca: { y: 136, ancho: 0.8 }, cejas: '#a83a5a', gafas: 'sol',
    manchas: [[-34, -24, 5], [30, -32, 6], [8, -46, 4]],
    ropa: { color: '#f4f1ea', tipo: 'chaleco', chaleco: '#1d1d22', pajarita: '#e8413a' }, brazos: 'tentaculos', piernas: 'tentaculos', objeto: 'fichas'
  },
  pinguino: {
    nombre: 'Pingüino Fedora', bio: 'Va de mafioso pero resbala en cada farol. Siempre lleva hielo en el bolsillo.',
    piel: '#2a2c36', piel2: '#f4f1ea', cabeza: { rx: 46, ry: 48 }, orejas: 'ninguna', hocico: 'pico', pico: '#ffb02e', cara: '#f4f1ea',
    ojos: { sep: 18, y: 90, tam: 12, iris: '#2a3a8a' }, boca: { y: 154, ancho: 0.55 }, cejas: '#151316', parpado: '#2a2c36',
    sombrero: { tipo: 'fedora', color: '#e8e4dc', cinta: '#1d1d22' },
    ropa: { color: '#2a2c36', tipo: 'nada' }, barriga: '#f4f1ea', brazos: 'alas', piernas: 'patasAve', pata: '#ffb02e', objeto: 'dado'
  },
  shiba: {
    nombre: 'Shiba Sospechas', bio: 'Te mira de reojo cada vez que robas. Sospecha de todos. Siempre.',
    piel: '#e8913a', piel2: '#fbe9cf', cabeza: { rx: 52, ry: 46 }, orejas: 'puntiagudas', hocico: 'morro', nariz: '#151316', cara: '#fbe9cf',
    ojos: { sep: 20, y: 90, tam: 11, iris: '#3a2410' }, boca: { y: 142, ancho: 0.75 }, cejas: '#fbe9cf',
    ropa: { color: '#3fb6a8', tipo: 'nada', collar: '#3fb6a8' }, barriga: '#fbe9cf', guantes: '#fbe9cf', pantalon: '#e8913a', zapato: '#fbe9cf', cola: 'rizo', colaColor: '#e8913a'
  },
  gaviota: {
    nombre: 'Gaviota Patatera', bio: 'Roba patatas, roba fichas y roba turnos. Grazna cuando la acusan.',
    piel: '#f6f4ef', piel2: '#c9cdd4', cabeza: { rx: 44, ry: 46 }, orejas: 'ninguna', hocico: 'pico', pico: '#ffcf3a',
    ojos: { sep: 20, y: 88, tam: 11, iris: '#f0c020' }, boca: { y: 154, ancho: 0.55 }, cejas: '#8a8e96',
    ropa: { color: '#3c7bf0', tipo: 'rayas', raya: '#f6f4ef' }, brazos: 'alas', piernas: 'patasAve', pata: '#ffcf3a', objeto: 'patatas'
  },
  cerdo: {
    nombre: 'Cerdito Forzudo', bio: 'Bigote de forzudo de circo y camiseta de tirantes. Levanta la mesa cuando pierde.',
    piel: '#f4a8b4', piel2: '#ffd0d8', cabeza: { rx: 52, ry: 46 }, orejas: 'puntiagudas', hocico: 'morro', nariz: '#e8707f',
    ojos: { sep: 22, y: 86, tam: 11, iris: '#3a2410' }, boca: { y: 142, ancho: 0.9 }, bigote: '#4a2c1c', cejas: '#4a2c1c',
    ropa: { color: '#f4a8b4', tipo: 'tirantes', raya: '#e8413a' }, pantalon: '#3c5aa8', zapato: '#4a2c1c', cola: 'rizo', colaColor: '#f4a8b4', objeto: 'batido'
  },
  ajolote: {
    nombre: 'Ajolote Nervioso', bio: 'Rosa, sudoroso y con pajarita. El peor mentiroso de toda la taberna.',
    piel: '#ffb0c8', piel2: '#ffd8e4', cabeza: { rx: 58, ry: 44 }, orejas: 'branquias', branquias: '#ff5f8f', hocico: 'ninguno',
    ojos: { sep: 30, y: 92, tam: 10, iris: '#2a1a30' }, boca: { y: 124, ancho: 1.2 }, cejas: '#d86a8a',
    ropa: { color: '#2a2a30', tipo: 'chaleco', chaleco: '#2a2a30', pajarita: '#ffd23f' }, barriga: '#ffd8e4', pantalon: '#2a2a30', zapato: '#151316', cola: 'pez', colaColor: '#ffb0c8', objeto: 'cartas'
  }
};
export const CLAVES_2D = Object.keys(CATALOGO_2D);
