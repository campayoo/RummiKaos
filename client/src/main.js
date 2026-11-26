// main.js — Une todo: pantallas, red, mundo 3D, HUD y controles de teclado.
// (los estilos se cargan desde index.html)
import { Red } from './red.js';
import { Mundo } from './mundo.js';
import { Tablero, htmlFicha } from './tablero.js';
import { CATALOGO, CLAVES } from './personajes/catalogo.js';
import { LISTA_EMOTES } from './personajes/animador.js';

const $ = (id) => document.getElementById(id);
const retrato = (clave) => `/retratos/${clave}.jpg`;
const EMOTE_NOMBRE = { saludar: '👋 Saludar', reir: '😂 Reír', aplaudir: '👏 Aplaudir', llorar: '😭 Llorar', senalar: '👉 ¡Te pillé!', encoger: '🤷 Ni idea', golpear: '👊 Golpe en la mesa', bailar: '💃 Bailar' };

const red = new Red();
const mundo = new Mundo($('mundo'));
let estado = null;
let sala = null;
let pantallaAnterior = 'p-menu';
const seleccion = mundo.seleccion;

// ---------------- Pantallas ----------------
function ir(id) {
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.toggle('activa', p.id === id || (id === 'p-tablero' && p.id === 'p-juego') || (id === 'p-fin' && p.id === 'p-juego')));
}
document.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => ir(b.dataset.ir); });
document.querySelectorAll('[data-ir-atras]').forEach((b) => { b.onclick = () => ir(pantallaAnterior); });

function narrar(t) { $('texto-narrador').textContent = t; }
let tDestello;
function destello(t, color = '#ffd23f') {
  const d = $('destello');
  d.textContent = t; d.style.color = color; d.classList.add('on');
  clearTimeout(tDestello); tDestello = setTimeout(() => d.classList.remove('on'), 1400);
}

// ---------------- Menú ----------------
let miPersonaje = localStorage.getItem('rummikaos-personaje');
if (!CATALOGO[miPersonaje]) miPersonaje = 'bigoton';
$('in-nombre').value = localStorage.getItem('rummikaos-nombre') || '';
function pintarRetrato() {
  $('img-retrato').src = retrato(miPersonaje);
  $('nombre-personaje').textContent = CATALOGO[miPersonaje].nombre;
}
pintarRetrato();
$('btn-retrato').onclick = () => { pintarRejilla(); ir('p-personajes'); };

function pintarRejilla() {
  const r = $('rejilla-personajes');
  r.replaceChildren();
  for (const k of CLAVES) {
    const b = document.createElement('button');
    b.className = 'carta-personaje' + (k === miPersonaje ? ' elegido' : '');
    const img = document.createElement('img'); img.src = retrato(k); img.alt = ''; img.loading = 'lazy';
    const n = document.createElement('b'); n.textContent = CATALOGO[k].nombre;
    const s = document.createElement('small'); s.textContent = CATALOGO[k].bio;
    b.append(img, n, s);
    b.onclick = () => { miPersonaje = k; localStorage.setItem('rummikaos-personaje', k); pintarRetrato(); ir('p-menu'); };
    r.appendChild(b);
  }
}

function nombre() {
  const v = $('in-nombre').value.trim();
  if (v.length < 2) { $('msg-menu').textContent = 'Escribe un nombre de al menos 2 letras.'; return null; }
  localStorage.setItem('rummikaos-nombre', v);
  return v;
}
$('btn-crear').onclick = async () => {
  const n = nombre(); if (!n) return;
  try { await red.crear(n, miPersonaje); ir('p-sala'); } catch (e) { $('msg-menu').textContent = e.message; }
};
$('btn-unirse').onclick = async () => {
  const n = nombre(); if (!n) return;
  const c = $('in-codigo').value.trim().toUpperCase();
  try { await red.unirse(c, n, miPersonaje); ir('p-sala'); } catch (e) { $('msg-menu').textContent = e.message; }
};
$('in-codigo').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
$('btn-ajustes').onclick = () => { pantallaAnterior = 'p-menu'; ir('p-ajustes'); };
$('sel-calidad').value = mundo.nivel;
$('sel-calidad').onchange = (e) => mundo.ponerCalidad(e.target.value);
$('rng-sens').value = localStorage.getItem('rummikaos-sens') || 1;
$('rng-sens').oninput = (e) => localStorage.setItem('rummikaos-sens', e.target.value);

// ---------------- Sala ----------------
red.on('sala', (s) => {
  sala = s;
  $('codigo-sala').textContent = s.codigo;
  const ul = $('lista-sala');
  ul.replaceChildren();
  s.jugadores.forEach((j) => {
    const li = document.createElement('li');
    const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = '';
    const d = document.createElement('div');
    const n = document.createElement('b'); n.textContent = j.nombre + (j.id === red.id ? ' (tú)' : '');
    const a = document.createElement('span'); a.className = 'anfitrion'; a.textContent = j.id === s.anfitrion ? 'ANFITRIÓN' : (j.bot ? 'BOT' : '');
    d.append(n, a); li.append(img, d); ul.appendChild(li);
  });
  $('btn-empezar').disabled = s.anfitrion !== red.id;
  $('btn-empezar').textContent = s.anfitrion === red.id ? 'EMPEZAR' : 'ESPERANDO…';
  if (!s.empezada) mundo.colocarJugadores(s.jugadores.concat(Array.from({ length: Math.max(0, 4 - s.jugadores.length) }, (_, i) => ({ id: 'hueco' + i, personaje: ['huesitos', 'tejon', 'llama'][i] || 'rata' }))).slice(0, 4), red.id);
});
$('btn-empezar').onclick = async () => { try { await red.empezar(); } catch (e) { $('msg-sala').textContent = e.message; } };
$('btn-salir-sala').onclick = () => { red.olvidar(); location.reload(); };

// ---------------- Partida ----------------
const tablero = new Tablero({
  alConfirmar: async (mesa) => {
    try { await red.jugar(mesa); ir('p-juego'); mundo.quiereArriba = false; } catch (e) { narrar(e.message); }
  },
  alRobar: () => red.robar().then(() => { ir('p-juego'); mundo.quiereArriba = false; }).catch((e) => narrar(e.message)),
  avisar: (t) => { $('aviso-tablero').textContent = t; },
  retrato
});
const tableroAbierto = () => $('p-tablero').classList.contains('activa');

red.on('estado', (e) => {
  const primera = !estado;
  estado = e;
  mundo.colocarJugadores(e.jugadores, red.id);
  for (const id of [...seleccion]) if (!e.mano.some((f) => f.id === id)) seleccion.delete(id);
  mundo.pintar(e);
  pintarHud();
  if (tableroAbierto()) tablero.actualizar(e);
  if (primera) { ir('p-juego'); narrar('¡Empieza la partida! Mueve la cámara arrastrando y toca tus fichas.'); }
  if (e.fase === 'terminada') mostrarFin();
});

function miTurno() { return estado && estado.turno === red.id && estado.fase === 'jugando'; }

function pintarHud() {
  const e = estado;
  const cont = $('hud-jugadores');
  cont.replaceChildren();
  e.jugadores.forEach((j) => {
    const d = document.createElement('div');
    d.className = 'jug' + (j.id === e.turno ? ' turno' : '');
    const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = '';
    const n = document.createElement('span'); n.textContent = (j.id === red.id ? 'Tú' : j.nombre) + (j.conectado ? '' : ' 💤');
    const f = document.createElement('span'); f.className = 'n'; f.textContent = j.fichas;
    d.append(img, n, f); cont.appendChild(d);
  });
  const actual = e.jugadores.find((j) => j.id === e.turno);
  $('turno-de').textContent = miTurno() ? 'TU TURNO' : 'TURNO DE ' + (actual ? actual.nombre.toUpperCase() : '');
  // atril DOM (grande y cómodo en móvil)
  const atril = $('atril-dom');
  atril.replaceChildren();
  e.mano.forEach((f) => {
    const b = htmlFicha(f, seleccion.has(f.id) ? 'sel' : '');
    b.onclick = () => alternarFicha(f.id);
    atril.appendChild(b);
  });
  $('manga-dom').hidden = !e.manga.length;
  const manga = $('manga-fichas');
  manga.replaceChildren();
  e.manga.forEach((f) => { const b = htmlFicha(f); b.title = 'Sacar de la manga'; b.onclick = () => red.sacar(f.id).catch((x) => narrar(x.message)); manga.appendChild(b); });
  $('btn-robar').disabled = !miTurno();
  $('txt-tablero').textContent = miTurno() ? 'Mover fichas' : 'Ver la mesa';
}

function alternarFicha(id) {
  if (seleccion.has(id)) seleccion.delete(id); else seleccion.add(id);
  if (estado) { mundo.pintar(estado); pintarHud(); }
}

// reloj
setInterval(() => {
  if (!estado || estado.fase !== 'jugando') return;
  const max = estado.segundos || 30;
  if (estado.pausado) { $('segundos').textContent = '⏸'; $('sub-reloj').textContent = 'Reloj parado: ¡duelo!'; return; }
  const s = Math.max(0, Math.ceil((estado.limite - Date.now()) / 1000));
  $('segundos').textContent = '0:' + String(Math.min(max, s)).padStart(2, '0');
  $('segundos').classList.toggle('poco', s <= 8);
  $('barra-tiempo').style.width = (Math.min(max, s) / max) * 100 + '%';
  const av = document.querySelector('.t-jugador.turno .t-av');
  if (av) { av.style.setProperty('--prog', (Math.min(max, s) / max) * 360 + 'deg'); av.classList.toggle('poco', s <= 8); const sg = av.querySelector('.t-seg'); if (sg) sg.textContent = Math.min(max, s); }
  $('sub-reloj').textContent = max === 15 ? '⚡ Ronda relámpago: 15 s' : '30 s por movimiento';
}, 250);

// mirada: mandar la mía y aplicar la de los demás
setInterval(() => { if (estado && estado.fase === 'jugando') { const m = mundo.miMirada; red.mirar(m.yaw, m.pitch, m.lean); } }, 100);
red.on('miradas', (l) => mundo.miradas(l));

const nombreDe = (id) => (estado?.jugadores.find((j) => j.id === id)?.nombre) || '¿?';
red.on('evento', (ev) => {
  switch (ev.tipo) {
    case 'jugada': mundo.animo(ev.jugador, 'juega', 1.6); narrar(`${nombreDe(ev.jugador)} coloca ${ev.fichas} ficha(s).`); break;
    case 'roba': mundo.animo(ev.jugador, 'roba', 1.5); narrar(`${nombreDe(ev.jugador)} roba del pozo.`); break;
    case 'tiempo': narrar(ev.texto); break;
    case 'gesto': mundo.animo(ev.jugador, 'roba', 1); break;
    case 'sospecha': narrar(ev.texto); destello('¡LO HAS VISTO!', '#b893f0'); break;
    case 'acusacion':
      mundo.emote(ev.jugador, 'senalar');
      mundo.animo(ev.objetivo, ev.acierto ? 'pillado' : 'gana', 2.5);
      if (!ev.acierto) mundo.animo(ev.jugador, 'llora', 2.5);
      destello(ev.acierto ? '¡PILLADO!' : 'ERA INOCENTE…', ev.acierto ? '#ffd23f' : '#6ecbff');
      narrar(ev.texto); break;
    case 'espiado': mostrarFichas(`ESPÍAS A ${nombreDe(ev.objetivo).toUpperCase()}`, ev.fichas, 6000); break;
    case 'chivato': mostrarFichas(`LA MANO DE ${nombreDe(ev.objetivo).toUpperCase()}`, ev.fichas, 9000); break;
    case 'duelo': eventoDuelo(ev); break;
    case 'sorpresa': eventoSorpresa(ev); break;
    case 'pillado-espiando': mundo.emote(ev.objetivo, 'senalar'); mundo.animo(ev.jugador, 'pillado', 2); narrar(ev.texto); if (ev.jugador === red.id) destello('¡TE HAN VISTO!', '#ff5a5f'); break;
    case 'emote': mundo.emote(ev.jugador, ev.emote); break;
    case 'error': narrar(ev.texto); break;
    case 'texto': narrar(ev.texto); break;
    case 'fin': destello(ev.texto, '#ffd23f'); break;
    default: break;
  }
});

function mostrarFin() {
  const e = estado;
  for (const j of e.jugadores) mundo.animo(j.id, j.id === e.ganador ? 'gana' : 'llora', 6);
  $('titulo-fin').textContent = e.ganador === red.id ? '¡HAS GANADO!' : `GANA ${nombreDe(e.ganador).toUpperCase()}`;
  const ol = $('lista-fin');
  ol.replaceChildren();
  (e.resultado || []).slice().sort((a, b) => b.puntos - a.puntos).forEach((r) => { const li = document.createElement('li'); li.textContent = `${r.nombre}: ${r.puntos} puntos`; ol.appendChild(li); });
  setTimeout(() => ir('p-fin'), 2500);
}
$('btn-volver-menu').onclick = () => { red.olvidar(); location.reload(); };

// ---------------- Acciones ----------------
function abrirTablero() {
  if (!estado) return;
  tablero.abrir(estado, red.id); // fuera de tu turno se puede mirar la mesa, pero no tocar
  mundo.quiereArriba = true;
  ir('p-tablero');
}
$('btn-tablero').onclick = abrirTablero;
$('btn-cerrar-tablero').onclick = () => { ir('p-juego'); mundo.quiereArriba = false; };
$('btn-robar').onclick = () => red.robar().catch((e) => narrar(e.message));
$('btn-esconder').onclick = () => {
  const id = [...seleccion][0];
  if (!id) return narrar('Selecciona primero en tu atril la ficha que quieres esconder.');
  seleccion.delete(id);
  red.esconder(id).then(() => destello('SHHH…', '#b893f0')).catch((e) => narrar(e.message));
};
// Solo un panel flotante abierto a la vez
const PANELES = ['elegir-acusado', 'emotes', 'vistas'];
function cerrarPaneles(menos) { PANELES.forEach((id) => { if (id !== menos) $(id).hidden = true; }); }
function elegirJugador(titulo, clase, accion) {
  if (!estado) return;
  cerrarPaneles('elegir-acusado');
  $('titulo-elegir').textContent = titulo;
  const l = $('lista-acusar');
  l.replaceChildren();
  estado.jugadores.filter((j) => j.id !== red.id).forEach((j) => {
    const b = document.createElement('button'); b.className = 'b ' + clase;
    const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = '';
    const n = document.createElement('span'); n.textContent = j.nombre;
    b.append(img, n);
    b.onclick = () => { $('elegir-acusado').hidden = true; accion(j.id); };
    l.appendChild(b);
  });
  $('elegir-acusado').hidden = false;
}
$('btn-acusar').onclick = () => elegirJugador('¿A QUIÉN ACUSAS?', 'b-coral', (id) => red.acusar(id).catch((e) => narrar(e.message)));
$('btn-retar').onclick = () => {
  if (estado && !estado.retos) return narrar('Ya has gastado tus 2 retos de esta partida.');
  elegirJugador(`¿A QUIÉN RETAS? (te quedan ${estado?.retos ?? 0})`, 'b-turquesa', (id) => red.retar(id).catch((e) => narrar(e.message)));
};
document.querySelector('#elegir-acusado .cerrar').onclick = () => { $('elegir-acusado').hidden = true; };
function espiar(lado) {
  if (!estado) return;
  const l = mundo.inclinar(lado);
  if (l) red.espiar(lado).catch((e) => narrar(e.message));
}
$('btn-espiar-i').onclick = () => espiar(-1);
$('btn-espiar-d').onclick = () => espiar(1);
const panelEmotes = $('emotes');
LISTA_EMOTES.forEach((em, i) => {
  const b = document.createElement('button'); b.className = 'b b-claro'; b.textContent = `${i + 1} ${EMOTE_NOMBRE[em]}`;
  b.onclick = () => { panelEmotes.hidden = true; lanzarEmote(em); };
  panelEmotes.appendChild(b);
});
$('btn-emotes').onclick = () => { const abrir = panelEmotes.hidden; cerrarPaneles(); panelEmotes.hidden = !abrir; };
function lanzarEmote(em) { red.emote(em).catch(() => {}); }

// clics en el mundo 3D
mundo.alClicar = (tipo, dato) => {
  if (tipo === 'ficha' && estado && estado.mano.some((f) => f.id === dato)) alternarFicha(dato);
  if (tipo === 'jugador' && estado) narrar(`Miras fijamente a ${nombreDe(dato)}. Pulsa «Acusar» si sospechas.`);
  const FRASES = { tele: 'Cambias de canal. No hay nada bueno.', nevera: 'Abres la nevera… solo hay Cola Loca.', sofa: 'El sofá cruje. Huele a patatas.', espejo: 'Te miras al espejo: qué cara de farol tienes.', pato: '¡Cuac! El patito pita.', cuco: '¡Cucú! ¡Cucú!', alce: 'El alce te mira con sus gafas de sol.', gramola: '¡Suena la música!', planta: 'Riegas la planta con tu bebida.', flor: 'Hueles la flor. Achís.', cartel: 'EL COMODÍN LOCO: aquí se hacen trampas desde 1987.', pelota: '¡Pelotazo! A ver a quién le da…', vela: 'Juegas con la vela.', lampara: 'Empujas la lámpara: las sombras bailan.', dado: 'Tiras el dado por aburrimiento.', gato: 'El gato salta y te mira con desprecio.', diana: '¡Dardo! Se clava en la diana.', barril: 'Golpeas el barril. Suena hueco.', botella: 'Las botellas tintinean.', vaso: 'Brindas con nadie.', poker: 'Haces una torre con las fichas de póker.' };
  if (tipo === 'objeto' && FRASES[dato]) narrar(FRASES[dato]);
};
mundo.alGolpear = (id) => { narrar(`¡PUM! La pelota le da en la cabeza a ${nombreDe(id)}.`); destello('¡PUM!', '#ff8f92'); };

// teclado (ordenador)
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (!estado) return;
  if (k === 'v') { if ($('p-tablero').classList.contains('activa')) { ir('p-juego'); mundo.quiereArriba = false; } else abrirTablero(); }
  if (k === 'd') $('btn-robar').click();
  if (k === 'h') $('btn-esconder').click();
  if (k === 'a') $('btn-acusar').click();
  if (k === 'q') espiar(-1);
  if (k === 'e') espiar(1);
  if (k === 'r') $('btn-retar').click();
  if (k === ' ' && duelo.activo) { e.preventDefault(); pulsarDuelo(); }
  if (k === 'escape') cerrarPaneles();
  const n = Number(k);
  if (n >= 1 && n <= LISTA_EMOTES.length) lanzarEmote(LISTA_EMOTES[n - 1]);
});

// ---------------- Arranque ----------------
red.on('connect', async () => {
  if (red.sesion && !red.enSala) {
    try { await red.reconectar(); narrar('Has vuelto a la partida.'); } catch { red.olvidar(); }
  }
});
red.on('disconnect', () => narrar('Conexión perdida… reconectando.'));

// ---------------- Fichas vistas (espiar / chivato) ----------------
let tVistas;
function mostrarFichas(titulo, fichas, ms) {
  cerrarPaneles('vistas');
  $('vistas-titulo').textContent = titulo;
  const c = $('vistas-fichas');
  c.replaceChildren(...fichas.map((f) => htmlFicha(f)));
  $('vistas').hidden = false;
  clearTimeout(tVistas); tVistas = setTimeout(() => { $('vistas').hidden = true; }, ms);
}

// ---------------- Duelos 1 contra 1: ruleta + minijuego ----------------
const NOMBRE_JUEGO = { reflejos: '⚡ Reflejos: pulsa cuando se ponga VERDE', contar: '👆 Machaca el botón: quien más pulse en 5 s', ppt: '✊✋✌️ Piedra, papel o tijera' };
const PREMIOS_TXT = { regalar: 'Ganador endosa 2 fichas', castigo: 'Perdedor roba 2', chivato: 'Ganador ve la mano', comodin: 'Ganador roba comodín' };
const PREMIOS_ORDEN = ['regalar', 'castigo', 'chivato', 'comodin'];
const duelo = { activo: false, yo: false, juego: null, pulsos: 0, giro: 0 };
(function montarRuleta() {
  const r = $('ruleta');
  PREMIOS_ORDEN.forEach((p, i) => {
    const sp = document.createElement('span');
    sp.textContent = PREMIOS_TXT[p];
    const a = i * 90 + 45;
    sp.style.transform = `rotate(${a}deg) translateY(-48px) rotate(${-a}deg)`;
    sp.style.marginTop = '-7px';
    r.appendChild(sp);
  });
})();
function pulsarDuelo() {
  if (!duelo.activo || !duelo.yo) return;
  red.duelo('pulsar');
  if (duelo.juego === 'contar') { duelo.pulsos++; const b = $('duelo-zona').querySelector('.boton-gordo'); if (b) b.textContent = `¡PULSA! ${duelo.pulsos}`; }
}
function eventoDuelo(ev) {
  const panel = $('duelo');
  if (ev.fase === 'ruleta') {
    cerrarPaneles();
    if (tableroAbierto()) { ir('p-juego'); mundo.quiereArriba = false; }
    duelo.activo = true; duelo.yo = ev.retador === red.id || ev.rival === red.id; duelo.juego = ev.juego; duelo.pulsos = 0;
    const a = estado?.jugadores.find((j) => j.id === ev.retador), b = estado?.jugadores.find((j) => j.id === ev.rival);
    $('duelo-a').textContent = a?.nombre || '¿?'; $('duelo-b').textContent = b?.nombre || '¿?';
    $('duelo-img-a').src = retrato(a?.personaje || 'bigoton'); $('duelo-img-b').src = retrato(b?.personaje || 'bigoton');
    $('duelo-juego').textContent = NOMBRE_JUEGO[ev.juego];
    $('duelo-ruleta').hidden = false; $('duelo-premio').textContent = '';
    $('duelo-zona').replaceChildren(); $('duelo-texto').textContent = duelo.yo ? '¡Te toca! Prepárate…' : 'Mira el duelo…';
    // la ruleta gira y se para en el premio que ha decidido el servidor
    const i = PREMIOS_ORDEN.indexOf(ev.premio);
    duelo.giro += 360 * 4 + ((360 - (i * 90 + 45)) - (duelo.giro % 360) + 360) % 360;
    $('ruleta').style.transform = `rotate(${duelo.giro}deg)`;
    setTimeout(() => { $('duelo-premio').textContent = '🎁 ' + PREMIOS_TXT[ev.premio]; }, 3200);
    panel.hidden = false;
    mundo.emote(ev.retador, 'senalar');
    narrar(ev.texto);
  }
  if (ev.fase === 'juego') {
    $('duelo-ruleta').hidden = true;
    const zona = $('duelo-zona');
    zona.replaceChildren();
    if (!duelo.yo) { $('duelo-texto').textContent = 'Los duelistas están jugando…'; return; }
    if (ev.juego === 'ppt') {
      zona.className = 'duelo-zona ppt';
      [['piedra', '✊'], ['papel', '✋'], ['tijera', '✌️']].forEach(([v, ico]) => {
        const b = document.createElement('button'); b.className = 'b b-claro'; b.textContent = ico; b.setAttribute('aria-label', v);
        b.onclick = () => { red.duelo('ppt', v); zona.querySelectorAll('button').forEach((x) => { x.disabled = true; }); b.classList.add('elegido'); $('duelo-texto').textContent = 'Esperando al rival…'; };
        zona.appendChild(b);
      });
      $('duelo-texto').textContent = 'Elige rápido (6 s)';
    } else {
      zona.className = 'duelo-zona';
      const b = document.createElement('button');
      b.className = 'b boton-gordo ' + (ev.juego === 'reflejos' ? 'espera' : 'b-amarillo');
      b.textContent = ev.juego === 'reflejos' ? 'ESPERA…' : '¡PULSA!';
      b.onpointerdown = (e) => { e.preventDefault(); pulsarDuelo(); };
      zona.appendChild(b);
      $('duelo-texto').textContent = ev.juego === 'reflejos' ? 'Si pulsas antes de tiempo, pierdes' : 'Espacio o toca el botón';
    }
  }
  if (ev.fase === 'ya') {
    const b = $('duelo-zona').querySelector('.boton-gordo');
    if (b) { b.classList.remove('espera'); b.classList.add('ya'); b.textContent = '¡¡YA!!'; }
  }
  if (ev.fase === 'fin') {
    duelo.activo = false;
    $('duelo-zona').replaceChildren();
    $('duelo-texto').textContent = ev.texto + (ev.detalle ? ` (${ev.detalle})` : '');
    mundo.animo(ev.ganador, 'gana', 3); mundo.animo(ev.perdedor, 'llora', 3);
    destello(ev.ganador === red.id ? '¡GANAS EL DUELO!' : (ev.perdedor === red.id ? '¡PIERDES EL DUELO!' : '¡DUELO!'), ev.ganador === red.id ? '#4cc96a' : '#ff5a5f');
    narrar(ev.texto);
    setTimeout(() => { if (!duelo.activo) panel.hidden = true; }, 3200);
  }
}

// ---------------- Eventos sorpresa ----------------
function eventoSorpresa(ev) {
  const TITULO = { terremoto: '¡TERREMOTO!', apagon: '¡APAGÓN!', gato: '¡EL GATO!', relampago: '¡RONDA RELÁMPAGO!', fiesta: '¡FIESTA!', duelo: '¡DUELO SORPRESA!' };
  destello(TITULO[ev.evento] || '¡SORPRESA!', ev.evento === 'apagon' ? '#b893f0' : '#ffd23f');
  narrar(ev.texto);
  if (ev.evento === 'terremoto') mundo.temblor(1.6);
  if (ev.evento === 'apagon') mundo.apagon(ev.ms || 12000);
  if (ev.evento === 'fiesta') mundo.fiesta(ev.ms || 9000);
  if (ev.evento === 'gato') { mundo.taberna.saltarGato(); if (ev.jugador) mundo.animo(ev.jugador, 'pillado', 2); }
}

// Aviso mientras la plastilina sale del horno
let cargados = 0;
mundo.alCargar = () => { cargados++; };
