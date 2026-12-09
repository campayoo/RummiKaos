// app.js — Lo que se mueve en la web de documentación: lluvia de fichas, menú del móvil,
// el reparto de personajes, el probador de jugadas y las secciones que aparecen al bajar.

const $ = (s) => document.querySelector(s);

// ---------- lluvia de fichas en la portada
const COLORES = ['r', 'b', 'o', 'k'];
const lluvia = $('.lluvia');
if (lluvia && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (let i = 0; i < 16; i++) {
    const f = document.createElement('span');
    const c = COLORES[i % 4];
    f.className = 'ficha ' + c;
    f.textContent = 1 + ((i * 7) % 13);
    f.style.left = `${(i * 6.3 + 2) % 98}%`;
    f.style.animationDuration = `${9 + (i % 5) * 2.3}s`;
    f.style.animationDelay = `${-i * 1.7}s`;
    f.style.setProperty('--giro', `${(i % 2 ? 1 : -1) * (120 + i * 20)}deg`);
    f.style.color = { r: '#d7262d', b: '#1f5fc4', o: '#e8841a', k: '#1b1720' }[c];
    lluvia.appendChild(f);
  }
}

// ---------- menú del móvil
const nav = $('#nav'), botonMenu = $('.menu-movil');
botonMenu.addEventListener('click', () => { const abrir = !nav.classList.contains('abierto'); nav.classList.toggle('abierto', abrir); botonMenu.setAttribute('aria-expanded', String(abrir)); });
nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') { nav.classList.remove('abierto'); botonMenu.setAttribute('aria-expanded', 'false'); } });

// ---------- marcar en el menú la sección que se está leyendo
const enlaces = [...nav.querySelectorAll('a[href^="#"]')];
const vigia = new IntersectionObserver((entradas) => {
  for (const e of entradas) if (e.isIntersecting) enlaces.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach((s) => vigia.observe(s));

// ---------- reparto (los mismos textos que client/src/personajes/catalogo.js)
const REPARTO = [
  ['platano', 'Don Plátano', 'Gafas de sol día y noche. Si pierde, se resbala.'],
  ['cactus', 'Pincho', 'Cactus vaquero. Abrazos no, gracias. Fichas sí.'],
  ['tostada', 'Tostadín', 'Siempre cae del lado de la mantequilla. Y de las fichas buenas.'],
  ['aguacate', 'Guaca', 'Tiene un hueso en la barriga y un as en la manga.'],
  ['pato', 'Cuac', 'Pato de goma con flotador. Se cree el rey de la bañera. Y de la mesa.'],
  ['ficha', 'Trece', 'Una ficha de Rummikub con patas. Nadie la juega nunca y está harta.'],
  ['croqueta', 'Capitán Croqueta', 'Rebozado y valiente. Su superpoder: estar siempre crujiente.'],
  ['gelatina', 'Tembleque', 'Flan de gelatina con su guinda. Tiembla cuando miente. O sea, siempre.'],
  ['brocoli', 'Brocolino', 'Va de duro con sus gafas y su cadena, pero llora con la cebolla.'],
  ['rosco', 'Rosco', 'Dónut de fresa al que le falta un mordisco. Culpa a todo el mundo.'],
  ['calcetin', 'Tufo', 'Calcetín desparejado con moscas de mascota. Perdió a su pareja en la lavadora.'],
  ['guindilla', 'Guindi', 'Pica tanto que suda y echa fuego. Se enfada si pierde. Y si gana.'],
  ['gorila', 'El Gorila', 'Portero de la taberna. Si no estás en la lista, no juegas.'],
  ['cannoli', 'Don Cannoli', 'Te hace una oferta que no puedes rechazar: robar dos fichas.'],
  ['cobra', 'La Cobra', 'Crupier de casino de toda la vida. Nunca parpadea. Nunca pierde.'],
  ['dado', 'Seis', 'Dado veterano de mil partidas. Jura que siempre le sale un seis.'],
  ['crt', 'CRT', 'Salió de una recreativa de 1987 y se acuerda de todas las partidas.'],
  ['mapache', 'Rata de Bar', 'Si te falta una ficha, mírale las manos. Y la manga. Y la capucha.'],
  ['catrin', 'El Catrín', 'Ya jugaba aquí antes de que existiera el juego. Y no piensa irse.'],
  ['limon', 'Agrio', 'Nunca sonríe. Ni cuando gana. Sobre todo cuando gana.'],
  ['berenjena', 'Doña Berenjena', 'Juega desde 1962. Os ha ganado a vuestras abuelas.'],
  ['boleto', 'Boleto', 'Vive en la humedad del sótano. Conoce todos los escondites.'],
  ['pizza', 'Porción', 'El último trozo. Todos lo quieren y nadie se atreve.'],
  ['churro', 'Churro', 'Sale de la feria a las seis de la mañana y viene directo a jugar.'],
  ['magdalena', 'Magda', 'Apunta todas las jugadas en una libreta. Por si acaso.'],
  ['buho', 'El Búho', 'Camarero del turno de noche. Lo ve todo y no cuenta nada… por un precio.'],
  ['gata', 'La Gata', 'Siete vidas, siete partidas a la vez. Da mala suerte… a los demás.'],
  ['lata', 'Abollada', 'Ha sobrevivido a tres fiestas y a un pisotón. A ti también te va a ganar.'],
  ['bombilla', 'Chispa', 'Siempre tiene una idea. Casi nunca es buena. A veces gana.'],
  ['zanahoria', 'Raíz', 'Tuvo un grupo de rock. Ahora toca la mesa con los dedos mientras piensa.'],
  ['tomate', 'Kétchup', 'Exboxeador. Si pierde una mano, pide la revancha a los puños.'],
  ['cebolla', 'Lágrima', 'Llora si pierde, llora si gana y hace llorar a quien se le sienta al lado.'],
  ['fresa', 'Fresi', 'Con los cascos puestos no oye las acusaciones. Qué casualidad.'],
  ['hamburguesa', 'Doble', 'Todo lo pide doble: fichas, minijuegos y revancha.'],
  ['huevo', 'Yema', 'Sale de la sartén cada mañana. Se rompe con facilidad, pero no pierde.'],
  ['sushi', 'Maki', 'Concentración absoluta. Lleva los palillos por si hay que pinchar a alguien.'],
  ['queso', 'Gruyère', 'Muy refinado. Tiene más agujeros en la estrategia que en el cuerpo.'],
  ['helado', 'Cucurucho', 'Se derrite cuando se pone nervioso. O sea, cuando va ganando.'],
  ['piruleta', 'Remolino', 'Mírale la espiral. Más. Más. Ya te ha cambiado las fichas.'],
  ['galleta', 'Chips', 'Deja migas por toda la mesa. Así sabe por dónde ha pasado cada ficha.'],
  ['palomitas', 'Pop', 'Viene a mirar el drama. Si hay acusación, aplaude.'],
  ['tiburon', 'El Tiburón', 'Te presta una ficha. Te pide tres. Siempre sonríe.'],
  ['lobo', 'DJ Aullido', 'Pincha música entre turno y turno. Cuando gana, aúlla.'],
  ['zorro', 'Raposo', 'Trilero de feria. ¿Dónde está la ficha? No donde tú crees.'],
  ['oso', 'Don Oso', 'El dueño de la taberna. Si rompes algo, lo pagas. Si haces trampa, también.'],
  ['despertador', 'Tictac', 'Te cuenta los segundos del turno en voz alta. Tic. Tac. Tic.'],
  ['domino', 'Doble Seis', 'Primo lejano del Rummikub. No para de decir que su juego es mejor.'],
  ['vela', 'Mechita', 'La única que trae luz cuando alguien apaga la lámpara.'],
  ['bola8', 'Ocho', 'Siempre se queda para el final. Y entonces gana.'],
  ['maceta', 'Potus', 'Lleva años en la esquina de la taberna. Lo ha oído todo. Todo.'],
  ['conejo', 'Saltarín', 'Reparte las fichas a toda velocidad. Si le miras fijo, se le cae una.'],
  ['cerdo', 'Don Tocino', 'Presta fichas a quien se las pida. Con intereses. Muchos intereses.'],
  ['rana', 'Croac', 'Canta boleros entre ronda y ronda. Nadie se lo ha pedido nunca.'],
  ['pinguino', 'Frac', 'Camarero de etiqueta. No derrama una gota. Tampoco deja propina.'],
  ['leon', 'Melenas', 'Campeón de 1987. Te lo contará. Dos veces por partida.'],
  ['vaca', 'Lechera', 'Tarda cinco minutos en cada turno. Rumia la jugada. Literalmente.'],
  ['koala', 'Modorro', 'Parece dormido toda la partida. Luego cierra con una escalera de trece.'],
  ['raton', 'Queso Gris', 'Apunta cada punto de cada jugador. Y se equivoca a su favor.'],
  ['sandia', 'Rajita', 'Juega en bañador aunque sea diciembre. Escupe las pepitas cuando pierde.'],
  ['pina', 'Tropi', 'Se cree la reina de la mesa por llevar corona. Pincha si la tocas.'],
  ['aceituna', 'Rellena', 'Va de dura, pero por dentro es puro pimiento.'],
  ['cereza', 'Gemelas', 'Dos cabezas, un turno. Discuten cada jugada entre ellas.'],
  ['pepino', 'Fresquito', 'Nada le altera. Ni perder. Ni ganar. Ni que le roben fichas.'],
  ['ajo', 'Don Ajo', 'Nadie quiere sentarse a su lado. A él le parece perfecto.'],
  ['patata', 'Brava', 'Parece tranquila hasta que pica. Y siempre acaba picando.'],
  ['tortilla', 'La Cuajada', 'Con cebolla. No se discute. Ni en la mesa ni fuera de ella.'],
  ['taza', 'Cortado', 'Lleva despierto desde 2019. Juega rapidísimo. Demasiado.'],
  ['jarra', 'Espumosa', 'Brinda por todo. Por ganar, por perder y por la ficha que se le cayó.'],
  ['dardos', 'Puntería', 'Tiene un dardo en la frente desde 1998. Dice que le da suerte.'],
  ['naipe', 'As de Oros', 'Vale once en el tute y lo dice cada vez que puede.'],
  ['tetera', 'Doña Infusión', 'Muy educada. Hasta que hierve. Entonces pita.'],
  ['arena', 'Tic-Tac', '«¿Vas a tirar ya?» Lo dice cada tres segundos.'],
  ['cubilete', 'Agitado', 'No puede estarse quieto. Se le oye llegar: cloc, cloc, cloc.'],
  ['chef', 'Monsieur Gratín', 'Critica cómo colocas las fichas. «¡Sin alma! ¡Sin sabor!»'],
  ['bombero', 'Manguera', 'Si alguien va ganando mucho, ella apaga el fuego. Como sea.'],
  ['astronauta', 'Órbita', 'Dice que en gravedad cero las fichas no se le caen. Aquí sí.'],
  ['pirata', 'Capitana Ancla', 'Llama «tesoro» a cada ficha. Y entierra las que no usa.'],
  ['detective', 'Sabueso', 'Acusa de trampa a todo el mundo. Acierta una de cada diez.'],
  ['cartero', 'Certificada', 'Siempre trae noticias. Normalmente que te toca robar ficha.'],
  ['mago', 'Abracadabra', 'Hace desaparecer fichas. Luego no sabe hacerlas volver.']
];
$('#reparto').append(...REPARTO.map(([id, nombre, bio]) => {
  const a = document.createElement('article'); a.className = 'pj aparece';
  const img = document.createElement('img'); img.src = `img/personajes/${id}.jpg`; img.alt = `Retrato de ${nombre}`; img.loading = 'lazy'; img.width = img.height = 320;
  const h = document.createElement('h3'); h.textContent = nombre;
  const p = document.createElement('p'); p.textContent = bio;
  a.append(img, h, p); return a;
}));

// ---------- probador de jugadas (copia de esGrupo, esEscalera y puntosJugada de server/reglas.js)
const esComodin = (f) => f.n === 0;
function esGrupo(fs) {
  if (fs.length < 3 || fs.length > 4) return false;
  const normales = fs.filter((f) => !esComodin(f)); if (!normales.length) return true;
  const n = normales[0].n; if (normales.some((f) => f.n !== n)) return false;
  return new Set(normales.map((f) => f.c)).size === normales.length;
}
function esEscalera(fs) {
  if (fs.length < 3 || fs.length > 13) return false;
  const idx = fs.findIndex((f) => !esComodin(f)); if (idx === -1) return true;
  const color = fs[idx].c, inicio = fs[idx].n - idx;
  if (inicio < 1 || inicio + fs.length - 1 > 13) return false;
  return fs.every((f, i) => esComodin(f) || (f.c === color && f.n === inicio + i));
}
function puntos(fs) {
  if (esEscalera(fs)) { const idx = fs.findIndex((f) => !esComodin(f)); if (idx === -1) return 0; const ini = fs[idx].n - idx; return fs.reduce((s, _f, i) => s + ini + i, 0); }
  if (esGrupo(fs)) { const f = fs.find((x) => !esComodin(x)); return f ? f.n * fs.length : 0; }
  return 0;
}
let atril = [], mesa = [];
function repartir() {
  const n = 4 + Math.floor(Math.random() * 7), c = COLORES[Math.floor(Math.random() * 4)];
  // siempre hay al menos una escalera y un grupo posibles
  atril = [{ n, c }, { n: n + 1, c }, { n: n + 2, c }, { n, c: COLORES[(COLORES.indexOf(c) + 1) % 4] }, { n, c: COLORES[(COLORES.indexOf(c) + 2) % 4] }, { n: 0, c: 'j' }];
  for (let i = 0; i < 4; i++) atril.push({ n: 1 + Math.floor(Math.random() * 13), c: COLORES[Math.floor(Math.random() * 4)] });
  atril = atril.map((f, i) => ({ ...f, id: i })).sort(() => Math.random() - 0.5);
  mesa = []; pintar();
}
function boton(f, alTocar) {
  const b = document.createElement('button'); b.className = `ficha ${f.c}`; b.textContent = f.n ? f.n : '☺';
  b.setAttribute('aria-label', f.n ? `${f.n} ${{ r: 'rojo', b: 'azul', o: 'naranja', k: 'negro' }[f.c]}` : 'comodín');
  b.addEventListener('click', alTocar); return b;
}
function pintar() {
  $('#p-atril').replaceChildren(...atril.map((f) => boton(f, () => { atril = atril.filter((x) => x !== f); mesa.push(f); pintar(); })));
  $('#p-jugada').replaceChildren(...mesa.map((f) => boton(f, () => { mesa = mesa.filter((x) => x !== f); atril.push(f); pintar(); })));
  const v = $('#p-veredicto');
  if (!mesa.length) { v.textContent = 'Toca fichas para empezar.'; v.className = 'veredicto'; return; }
  if (mesa.length < 3) { v.textContent = `Llevas ${mesa.length}. Hacen falta al menos 3.`; v.className = 'veredicto'; return; }
  const ok = esGrupo(mesa) ? 'un grupo' : esEscalera(mesa) ? 'una escalera' : null;
  v.textContent = ok ? `¡Vale! Es ${ok} de ${puntos(mesa)} puntos${puntos(mesa) >= 30 ? ': te serviría para la primera bajada.' : '.'}` : 'No vale: no es ni grupo ni escalera (en las escaleras importa el orden).';
  v.className = 'veredicto ' + (ok ? 'bien' : 'mal');
}
$('#p-vaciar').addEventListener('click', () => { atril.push(...mesa); mesa = []; pintar(); });
$('#p-otra').addEventListener('click', repartir);
repartir();

// ---------- las tarjetas aparecen al bajar
const vistas = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); vistas.unobserve(e.target); } }), { threshold: 0.12 });
document.querySelectorAll('.tarjeta, .pasos li, .galeria figure, .tabla-caja, .diagrama, .pj').forEach((el) => { el.classList.add('aparece'); vistas.observe(el); });
