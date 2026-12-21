// main.js — Une todo: pantallas, red, mundo 3D, HUD y controles de teclado.
// (los estilos se cargan desde index.html)
import { Red } from './red.js';
import { Mundo } from './mundo.js';
import { htmlFicha } from './tablero.js';
import { Tablero3D } from './tablero3d.js';
import { Fiesta } from './fiesta/fiesta.js';
import { crearIsla } from './isla/isla_ui.js';
import { generarRetratos } from './personajes/retratos3d.js';
import { CATALOGO, CLAVES, GRUPOS, ACABADOS } from './personajes/catalogo.js';
import { progreso, sumar, desbloqueado, siguiente, acabadoDe, ponerAcabado } from './personajes/progreso.js';
import { VistaPrevia } from './personajes/vista_previa.js';
import { LISTA_EMOTES } from './personajes/animador.js';
import { version as VERSION } from '../../package.json';

const $ = (id) => document.getElementById(id);
// fotos: se hacen en el navegador a partir de los modelos 3D (mientras tanto, las imágenes de /retratos)
let RETRATOS = {};
const retrato = (clave) => RETRATOS[clave] || `/retratos/${clave}.jpg`;
const EMOTE_NOMBRE = { saludar: 'Saludar', reir: 'Reírse', aplaudir: 'Aplaudir', llorar: 'Lamentarse', senalar: 'Señalar', encoger: 'Ni idea', golpear: 'Golpe en la mesa', bailar: 'Bailar' };

const red = new Red();
const mundo = new Mundo($('mundo'));
if (location.search.includes('debug')) { window.__mundo = mundo; window.__red = red; }
let estado = null;
let sala = null;
let pantallaAnterior = 'p-menu';
const seleccion = mundo.seleccion;

// ---------------- Pantallas ----------------
let cerrarMesa3D = null; // se rellena cuando existe el tablero 3D
const CAPAS = ['p-pausa', 'p-guia', 'p-ajustes', 'p-fin'];
let actual = 'p-menu';
function ir(id) {
  if (!CAPAS.includes(id)) pantallaAnterior = id;
  actual = id;
  document.body.classList.toggle('en-mesa', id === 'p-tablero');
  if (id !== 'p-tablero' && cerrarMesa3D) cerrarMesa3D();
  const debajo = CAPAS.includes(id) ? (estado ? (estado.modo === 'isla' ? 'p-isla' : 'p-juego') : 'p-menu') : null; // la capa se ve encima de lo que había
  document.querySelectorAll('.pantalla').forEach((p) => p.classList.toggle('activa', p.id === id || p.id === debajo || (id === 'p-tablero' && p.id === 'p-juego')));
  const foco = document.querySelector(`#${id} [autofocus], #${id} .b-grande, #${id} .pestana`);
  if (CAPAS.includes(id) && foco) foco.focus({ preventScroll: true });
}
// las capas vuelven a la pantalla de la que se abrieron
const pilaCapas = [];
function abrirCapa(id) { pilaCapas.push(actual); ir(id); }
function cerrarCapa() { const atras = pilaCapas.pop(); ir(atras && atras !== actual ? atras : pantallaAnterior); }
document.querySelectorAll('[data-ir]').forEach((b) => { b.onclick = () => ir(b.dataset.ir); });
document.querySelectorAll('[data-ir-atras]').forEach((b) => { b.onclick = cerrarCapa; });

// ---------------- Avisos (mensajes cortos que se van solos) ----------------
function avisar(texto, tipo = 'info', ms = 3200) {
  const d = document.createElement('div'); d.className = 'aviso ' + tipo; d.textContent = texto;
  $('avisos').appendChild(d);
  setTimeout(() => d.classList.add('fuera'), ms); setTimeout(() => d.remove(), ms + 400);
  while ($('avisos').children.length > 3) $('avisos').firstChild.remove();
}
const fallo = (e) => avisar(e?.message || String(e), 'mal');

function narrar(t) { $('texto-narrador').textContent = t; }
let tDestello;
function destello(t, color = '#ffd23f') {
  const d = $('destello');
  d.textContent = t; d.style.color = color; d.classList.add('on');
  clearTimeout(tDestello); tDestello = setTimeout(() => d.classList.remove('on'), 1400);
}

// ---------------- Menú ----------------
let miPersonaje = localStorage.getItem('rummikaos-personaje');
if (!CATALOGO[miPersonaje]) miPersonaje = 'platano';
$('in-nombre').value = localStorage.getItem('rummikaos-nombre') || '';
function pintarRetrato() {
  $('img-retrato').src = retrato(miPersonaje);
  $('nombre-personaje').textContent = CATALOGO[miPersonaje].nombre;
  $('bio-personaje').textContent = CATALOGO[miPersonaje].bio;
}
function elegirPersonaje(k) { miPersonaje = k; localStorage.setItem('rummikaos-personaje', k); pintarRetrato(); }
const pasarPersonaje = (d) => elegirPersonaje(CLAVES[(CLAVES.indexOf(miPersonaje) + d + CLAVES.length) % CLAVES.length]);
$('pj-ant').onclick = () => pasarPersonaje(-1);
$('pj-sig').onclick = () => pasarPersonaje(1);
$('version').textContent = VERSION;
pintarRetrato();
generarRetratos(CATALOGO).then((r) => {
  RETRATOS = r;
  pintarRetrato();
  if ($('p-personajes').classList.contains('activa')) pintarRejilla();
  if (estado) pintarHud();
}).catch((e) => console.warn('Retratos:', e));
$('btn-retrato').onclick = () => { ir('p-personajes'); pintarRejilla(); };

// ---------------- Catálogo: escaparate 3D, filtros y acabados ----------------
let vista = null, mirando = null, filtro = 'todos', acabadoVisto = 'original';
const nombreGrupo = (id) => GRUPOS.find((g) => g.id === id)?.nombre || '';
function pintarNivel() {
  const p = progreso(), sig = siguiente(p), prev = [...ACABADOS].reverse().find((a) => a.puntos <= p.puntos);
  $('nivel-puntos').textContent = p.puntos;
  $('nivel-barra').style.width = sig ? `${Math.round(((p.puntos - prev.puntos) / (sig.puntos - prev.puntos)) * 100)}%` : '100%';
  $('nivel-sig').textContent = sig ? `${sig.puntos - p.puntos} para el acabado ${sig.nombre}` : 'Todos los acabados desbloqueados';
}
function pintarAcabados(k) {
  const caja = $('acabados-pj'); caja.replaceChildren();
  const p = progreso();
  for (const a of ACABADOS) {
    const b = document.createElement('button');
    const libre = desbloqueado(a.id, p);
    b.className = `acabado ac-${a.id}`; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(a.id === acabadoVisto));
    b.disabled = !libre; b.title = libre ? a.nombre : `${a.nombre}: se desbloquea con ${a.puntos} puntos`;
    b.innerHTML = `<i aria-hidden="true"></i><span>${a.nombre}</span>${libre ? '' : `<small>${a.puntos}</small>`}`;
    b.onclick = () => { acabadoVisto = a.id; pintarAcabados(k); vista?.mostrar(k, CATALOGO[k].modelo, a.id); };
    caja.appendChild(b);
  }
  const a = ACABADOS.find((x) => x.id === acabadoVisto);
  $('acabado-texto').textContent = a ? a.texto : '';
}
function mirar(k, conAcabado) {
  mirando = k;
  const p = CATALOGO[k];
  acabadoVisto = conAcabado || acabadoDe(k);
  $('pj-nombre').textContent = p.nombre; $('pj-bio').textContent = p.bio; $('pj-grupo').textContent = nombreGrupo(p.grupo);
  $('btn-elegir-pj').textContent = k === miPersonaje ? 'Es el tuyo · guardar acabado' : 'Elegir';
  document.querySelectorAll('.mini-pj').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pj === k)));
  pintarAcabados(k);
  vista?.mostrar(k, p.modelo, acabadoVisto);
}
function pintarChips() {
  const c = $('chips-pj'); c.replaceChildren();
  for (const g of [{ id: 'todos', nombre: 'Todos' }, ...GRUPOS]) {
    if (g.id !== 'todos' && !CLAVES.some((k) => CATALOGO[k].grupo === g.id)) continue;
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = g.nombre; b.setAttribute('aria-pressed', String(filtro === g.id));
    b.onclick = () => { filtro = g.id; pintarChips(); pintarEstantes(); };
    c.appendChild(b);
  }
}
function pintarEstantes() {
  const r = $('rejilla-personajes');
  r.replaceChildren();
  const q = ($('buscar-pj').value || '').trim().toLowerCase();
  let n = 0;
  for (const g of GRUPOS) {
    if (filtro !== 'todos' && filtro !== g.id) continue;
    const claves = CLAVES.filter((k) => CATALOGO[k].grupo === g.id && (!q || CATALOGO[k].nombre.toLowerCase().includes(q) || CATALOGO[k].bio.toLowerCase().includes(q)));
    if (!claves.length) continue;
    const h = document.createElement('h3'); h.textContent = g.nombre;
    const sm = document.createElement('small'); sm.textContent = g.texto; h.appendChild(sm);
    const estante = document.createElement('div'); estante.className = 'estante';
    for (const k of claves) {
      const b = document.createElement('button');
      b.className = 'mini-pj'; b.dataset.pj = k; b.setAttribute('aria-label', CATALOGO[k].nombre);
      b.style.setProperty('--retraso', `${n++ * 20}ms`);
      const img = document.createElement('img'); img.src = retrato(k); img.alt = ''; img.loading = 'lazy';
      const nb = document.createElement('b'); nb.textContent = CATALOGO[k].nombre;
      b.append(img, nb);
      const ac = acabadoDe(k);
      if (ac !== 'original') b.append(Object.assign(document.createElement('span'), { className: `marca-acabado ac-${ac}`, title: `Acabado ${ac}` }));
      if (k === miPersonaje) b.append(Object.assign(document.createElement('span'), { className: 'sello', textContent: 'TÚ' }));
      else if (CATALOGO[k].nuevo) b.append(Object.assign(document.createElement('span'), { className: 'sello nuevo', textContent: 'NUEVO' }));
      b.onclick = () => mirar(k);
      b.ondblclick = () => { mirar(k); $('btn-elegir-pj').click(); };
      estante.appendChild(b);
    }
    r.append(h, estante);
  }
  if (!r.children.length) r.append(Object.assign(document.createElement('p'), { className: 'vacio', textContent: 'Nadie se llama así en esta taberna.' }));
  document.querySelectorAll('.mini-pj').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.pj === mirando)));
}
function pintarRejilla() {
  if (!vista) { try { vista = new VistaPrevia($('vitrina')); } catch (e) { console.warn('Sin vista previa 3D:', e); } }
  if (vista) vista.visible = true;
  $('cuenta-pj').textContent = `${CLAVES.length} personajes · ${ACABADOS.length} acabados`;
  pintarNivel(); pintarChips(); pintarEstantes();
  mirar(mirando && CATALOGO[mirando] ? mirando : miPersonaje);
}
$('buscar-pj').oninput = () => pintarEstantes();
document.querySelectorAll('.gestos-pj [data-gesto]').forEach((b) => { b.onclick = () => vista?.gesto(b.dataset.gesto); });
$('btn-elegir-pj').onclick = () => { ponerAcabado(mirando, acabadoVisto); elegirPersonaje(mirando); if (vista) vista.visible = false; ir('p-menu'); };
document.querySelector('#p-personajes .volver').addEventListener('click', () => { if (vista) vista.visible = false; });
// las flechas del teclado pasan de personaje dentro del catálogo
addEventListener('keydown', (e) => {
  if (!$('p-personajes').classList.contains('activa') || e.target.tagName === 'INPUT') return;
  const visibles = [...document.querySelectorAll('.mini-pj')].map((b) => b.dataset.pj);
  const i = visibles.indexOf(mirando);
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); mirar(visibles[(i + 1) % visibles.length]); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); mirar(visibles[(i - 1 + visibles.length) % visibles.length]); }
  if (e.key === 'Enter') $('btn-elegir-pj').click();
});
/** Suma puntos de taberna y avisa si se desbloquea un acabado. */
function premiar(que) {
  for (const a of sumar(que)) avisar(`Acabado desbloqueado: ${a.nombre}. Pruébalo en Personajes.`, 'ok', 4000);
}

function nombre() {
  const v = $('in-nombre').value.trim();
  if (v.length < 2) { $('msg-menu').textContent = 'Escribe un nombre de al menos 2 letras.'; return null; }
  localStorage.setItem('rummikaos-nombre', v);
  return v;
}
$('btn-crear').onclick = async () => {
  const n = nombre(); if (!n) return;
  $('btn-crear').disabled = true;
  try { await red.crear(n, miPersonaje, acabadoDe(miPersonaje)); ir('p-sala'); } catch (e) { $('msg-menu').textContent = e.message; } finally { $('btn-crear').disabled = false; }
};
$('btn-unirse').onclick = async () => {
  const n = nombre(); if (!n) return;
  const c = $('in-codigo').value.trim().toUpperCase();
  if (c.length !== 4) { $('msg-menu').textContent = 'El código de sala tiene 4 letras.'; $('in-codigo').focus(); return; }
  try { await red.unirse(c, n, miPersonaje, acabadoDe(miPersonaje)); ir('p-sala'); } catch (e) { $('msg-menu').textContent = e.message; }
};
$('in-codigo').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
$('in-codigo').onkeydown = (e) => { if (e.key === 'Enter') $('btn-unirse').click(); };
$('in-nombre').onkeydown = (e) => { if (e.key === 'Enter') $('btn-crear').click(); };
$('btn-ajustes').onclick = () => abrirCapa('p-ajustes');
$('btn-guia').onclick = () => abrirCapa('p-guia');
// enlace de invitación: /?sala=ABCD rellena el código
const salaInvitada = (new URLSearchParams(location.search).get('sala') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
if (salaInvitada.length === 4) { $('in-codigo').value = salaInvitada; $('msg-menu').textContent = `Te han invitado a la sala ${salaInvitada}: escribe tu nombre y pulsa «Unirse».`; }
// pestañas de la guía
document.querySelectorAll('.pestana').forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll('.pestana').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    document.querySelectorAll('.pest').forEach((p) => { p.hidden = p.id !== 'pest-' + b.dataset.pest; });
  };
});
// teclas en los botones
const verTeclas = () => document.body.classList.toggle('sin-teclas', localStorage.getItem('rummikaos-teclas') === 'no');
$('chk-teclas').checked = localStorage.getItem('rummikaos-teclas') !== 'no';
$('chk-teclas').onchange = (e) => { localStorage.setItem('rummikaos-teclas', e.target.checked ? 'si' : 'no'); verTeclas(); };
verTeclas();
$('btn-pantalla').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => avisar('Tu navegador no deja poner pantalla completa.', 'mal')); };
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
  for (let i = 0; i < 4; i++) {
    const j = s.jugadores[i];
    const li = document.createElement('li');
    if (!j) {
      li.className = 'libre';
      const d = document.createElement('div'); const n = document.createElement('b'); n.textContent = 'Sitio libre';
      const a = document.createElement('span'); a.className = 'anfitrion'; a.textContent = 'Si nadie entra, juega un bot';
      d.append(n, a); li.append(Object.assign(document.createElement('span'), { className: 'hueco', textContent: '?' }), d); ul.appendChild(li); continue;
    }
    if (j.id === red.id) li.className = 'yo';
    const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = '';
    const d = document.createElement('div');
    const n = document.createElement('b'); n.textContent = j.nombre + (j.id === red.id ? ' (tú)' : '');
    const a = document.createElement('span'); a.className = 'anfitrion'; a.textContent = j.id === s.anfitrion ? 'ANFITRIÓN' : (j.bot ? 'BOT' : CATALOGO[j.personaje]?.nombre || '');
    d.append(n, a); li.append(img, d); ul.appendChild(li);
  }
  document.querySelectorAll('.modo').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.modo === (s.modo || 'rummikub'))); b.disabled = s.anfitrion !== red.id; });
  $('duraciones').hidden = s.modo !== 'isla';
  document.querySelectorAll('.duracion').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.duracion === (s.duracion || 'normal'))); b.disabled = s.anfitrion !== red.id; });
  $('btn-empezar').disabled = s.anfitrion !== red.id;
  $('btn-empezar').textContent = s.anfitrion === red.id ? 'EMPEZAR' : 'ESPERANDO AL ANFITRIÓN…';
  if (!s.empezada) mundo.colocarJugadores(s.jugadores.concat(Array.from({ length: Math.max(0, 4 - s.jugadores.length) }, (_, i) => ({ id: 'hueco' + i, personaje: ['rosco', 'guindilla', 'calcetin'][i] || 'cactus' }))).slice(0, 4), red.id);
});
document.querySelectorAll('.modo').forEach((b) => { b.onclick = () => red.modo(b.dataset.modo).catch((e) => { $('msg-sala').textContent = e.message; }); });
document.querySelectorAll('.duracion').forEach((b) => { b.onclick = () => red.duracion(b.dataset.duracion).catch((e) => { $('msg-sala').textContent = e.message; }); });
$('btn-empezar').onclick = async () => { try { await red.empezar(); } catch (e) { $('msg-sala').textContent = e.message; } };
// en el propio ordenador del servidor, «localhost» no le sirve a nadie más: se usa la IP de la red local
let origenRed = location.origin;
if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  fetch('/direccion').then((r) => r.json()).then((d) => {
    if (d.ips?.length) { origenRed = `${location.protocol}//${d.ips[0]}${location.port ? ':' + location.port : ''}`; $('dir-red').textContent = origenRed; }
  }).catch(() => {});
}
$('dir-red').textContent = origenRed;
$('btn-copiar-codigo').onclick = async () => {
  const enlace = `${origenRed}/?sala=${sala?.codigo || ''}`;
  try { await navigator.clipboard.writeText(enlace); avisar('Enlace copiado: pásaselo a tus amigos.', 'bien'); } catch { avisar(enlace, 'info', 6000); }
};
$('btn-salir-sala').onclick = () => { red.olvidar(); location.reload(); };

// ---------------- Partida ----------------
const tablero = new Tablero3D({
  alConfirmar: async (mesa) => {
    try { await red.jugar(mesa); cerrarTablero(); } catch (e) { fallo(e); }
  },
  alRobar: () => red.robar().then(() => { cerrarTablero(); }).catch(fallo),
  avisar: (t) => { $('aviso-tablero').textContent = t; },
  retrato
}, mundo);
cerrarMesa3D = () => tablero.cerrar();
function cerrarTablero() { tablero.cerrar(); ir('p-juego'); mundo.quiereArriba = false; }
const tableroAbierto = () => $('p-tablero').classList.contains('activa');

let isla = null;
red.on('estado', (e) => {
  const primera = !estado;
  estado = e;
  if (e.modo === 'isla') {
    if (!isla) { isla = crearIsla({ red, retrato, modelo: (p) => CATALOGO[p]?.modelo || 'platano', narrar, avisar }); mundo.pausar(true); if (location.search.includes('debug')) window.__isla = isla; }
    isla.estado(e);
    if (primera) ir('p-isla');
    if (e.fase === 'terminada') mostrarFin();
    return;
  }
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
    const n = document.createElement('span'); n.textContent = (j.id === red.id ? 'Tú' : j.nombre) + (j.conectado ? '' : ' (desconectado)');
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
    b.onclick = () => { if (!b.dataset.arrastrada) alternarFicha(f.id); };
    arrastrableAManga(b, f.id);
    atril.appendChild(b);
  });
  const manga = $('manga-fichas');
  manga.replaceChildren();
  e.manga.forEach((f) => { const b = htmlFicha(f); b.title = 'Sacar de la manga'; b.onclick = () => red.sacar(f.id).catch(fallo); manga.appendChild(b); });
  for (let k = e.manga.length; k < 2; k++) manga.appendChild(Object.assign(document.createElement('i'), { className: 'hueco-manga' }));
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
  const max = estado.segundos || 45;
  if (estado.ultima) {
    const s = Math.max(0, Math.ceil((finUltima - Date.now()) / 1000));
    $('segundos').textContent = '0:' + String(s).padStart(2, '0'); $('sub-reloj').textContent = '⏳ ¡Última palabra!';
    $('ultima-tiempo').style.width = Math.max(0, (finUltima - Date.now()) / (estado.ultima.msTotal || 8000)) * 100 + '%';
    return;
  }
  if (estado.pausado) { $('segundos').textContent = '⏸'; $('sub-reloj').textContent = '⏸ Minijuego de fin de ronda'; return; }
  const s = Math.max(0, Math.ceil((estado.limite - Date.now()) / 1000));
  $('segundos').textContent = '0:' + String(Math.min(max, s)).padStart(2, '0');
  $('segundos').classList.toggle('poco', s <= 8);
  $('barra-tiempo').style.width = (Math.min(max, s) / max) * 100 + '%';
  const av = document.querySelector('.t-jugador.turno .t-av');
  if (av) { av.style.setProperty('--prog', (Math.min(max, s) / max) * 360 + 'deg'); av.classList.toggle('poco', s <= 8); const sg = av.querySelector('.t-seg'); if (sg) sg.textContent = Math.min(max, s); }
  const n = estado.turnosParaFiesta;
  $('sub-reloj').textContent = (max < 45 ? `⚡ Relámpago: ${max} s` : '45 s por turno') + (estado.ronda ? ` · Ronda ${estado.ronda} · ` + (n <= 1 ? '¡minijuego al acabar este turno!' : `minijuego en ${n} turnos`) : '');
}, 250);

// mirada: mandar la mía y aplicar la de los demás
setInterval(() => { if (estado && estado.fase === 'jugando') { const m = mundo.miMirada; red.mirar(m.yaw, m.pitch, m.lean); } }, 100);
red.on('miradas', (l) => mundo.miradas(l));

const nombreDe = (id) => (estado?.jugadores.find((j) => j.id === id)?.nombre) || '¿?';
red.on('evento', (ev) => {
  switch (ev.tipo) {
    case 'jugada': mundo.animo(ev.jugador, 'juega', 1.6); narrar(`${nombreDe(ev.jugador)} coloca ${ev.fichas} ficha(s).`); break;
    case 'roba': mundo.animo(ev.jugador, 'roba', 1.5); narrar(`${nombreDe(ev.jugador)} roba del pozo.`); break;
    case 'robo': mundo.robo(ev.jugador); break;
    case 'mi-robo': fichaRobada(ev.ficha); break;
    case 'tiempo': narrar(ev.texto); break;
    case 'gesto': mundo.animo(ev.jugador, ev.gesto === 'manga' ? (Math.random() < 0.5 ? 'esconde' : 'guarda') : 'roba', ev.gesto === 'manga' ? 2.6 : 1); break;
    case 'sospecha': narrar(ev.texto); destello('Lo has visto', '#b9a6ff'); break;
    case 'acusacion':
      mundo.emote(ev.jugador, 'senalar');
      mundo.animo(ev.objetivo, ev.acierto ? 'pillado' : 'gana', 2.5);
      if (!ev.acierto) mundo.animo(ev.jugador, 'llora', 2.5);
      if (ev.acierto && ev.jugador === red.id) premiar('pillada');
      destello(ev.acierto ? 'Pillado' : 'Era inocente', ev.acierto ? '#e3a33b' : '#8fc3e8');
      narrar(ev.texto); break;
    case 'espiado': mostrarFichas(`ESPÍAS A ${nombreDe(ev.objetivo).toUpperCase()}`, ev.fichas, 6000); break;
    case 'chivato': mostrarFichas(`LA MANO DE ${nombreDe(ev.objetivo).toUpperCase()}`, ev.fichas, 9000); break;
    case 'fiesta': eventoFiesta(ev); break;
    case 'isla': try { isla?.evento(ev); } catch (err) { console.error('Isla:', err); } break;
    case 'sorpresa': eventoSorpresa(ev); break;
    case 'pillado-espiando': mundo.emote(ev.objetivo, 'senalar'); mundo.animo(ev.jugador, 'pillado', 2); narrar(ev.texto); if (ev.jugador === red.id) destello('Te han visto', '#e0533f'); break;
    case 'emote': mundo.emote(ev.jugador, ev.emote); break;
    case 'lanzar': mundo.pelea.remoto(ev); break;
    case 'golpe': mundo.pelea.golpe(ev); if (ev.objetivo === red.id) narrar(`¡${nombreDe(ev.jugador)} te ha dado${ev.como === 'puño' ? ' un guantazo' : ' con algo'}!`); else if (ev.jugador === red.id && ev.como === 'objeto') narrar(`¡Le has dado a ${nombreDe(ev.objetivo)}!`); break;
    case 'ultima': eventoUltima(ev); break;
    case 'error': narrar(ev.texto); avisar(ev.texto, 'mal'); break;
    case 'texto': narrar(ev.texto); break;
    case 'fin': destello(ev.texto, '#e3a33b'); break;
    default: break;
  }
});

let finPremiado = null;
function mostrarFin() {
  const e = estado;
  if (finPremiado !== e.ganador + e.jugadores.map((j) => j.id).join()) { finPremiado = e.ganador + e.jugadores.map((j) => j.id).join(); premiar('partida'); if (e.ganador === red.id) premiar('victoria'); }
  if (e.modo !== 'isla') for (const j of e.jugadores) mundo.animo(j.id, j.id === e.ganador ? 'gana' : 'llora', 6);
  $('titulo-fin').textContent = e.ganador === red.id ? '¡HAS GANADO!' : `GANA ${nombreDe(e.ganador).toUpperCase()}`;
  const orden = (e.resultado || []).slice().sort((a, b) => b.puntos - a.puntos);
  const podio = $('podio-fin'); podio.replaceChildren();
  [1, 0, 2].forEach((pos) => {
    const r = orden[pos]; if (!r) return;
    const j = e.jugadores.find((x) => x.id === r.id);
    const d = document.createElement('div'); d.className = 'escalon p' + (pos + 1);
    const img = document.createElement('img'); img.src = retrato(j?.personaje || 'platano'); img.alt = '';
    const n = document.createElement('b'); n.textContent = (r.id === red.id ? 'Tú' : r.nombre);
    const c = document.createElement('div'); c.className = 'cajon'; c.textContent = pos + 1;
    d.append(img, n, c); podio.appendChild(d);
  });
  const ol = $('lista-fin');
  ol.replaceChildren();
  orden.forEach((r) => { const li = document.createElement('li'); li.textContent = `${r.id === red.id ? 'Tú' : r.nombre}: ${e.modo === 'isla' ? (r.puntos >= 100 ? 'conquistó el volcán' : `${r.puntos} % del camino`) : r.puntos === 0 ? 'sin fichas' : `${r.puntos} puntos`}`; ol.appendChild(li); });
  setTimeout(() => ir('p-fin'), e.modo === 'isla' ? 4200 : 2500);
}
$('btn-volver-menu').onclick = () => { red.olvidar(); location.reload(); };
$('btn-pausa').onclick = () => abrirCapa('p-pausa');
$('btn-pausa-isla').onclick = () => abrirCapa('p-pausa');
$('btn-seguir').onclick = cerrarCapa;
$('btn-guia-pausa').onclick = () => abrirCapa('p-guia');
$('btn-ajustes-pausa').onclick = () => abrirCapa('p-ajustes');
let seguroSalir = 0;
$('btn-abandonar').onclick = () => {
  if (Date.now() - seguroSalir > 3000) { seguroSalir = Date.now(); $('btn-abandonar').textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { $('btn-abandonar').textContent = 'Salir de la partida'; }, 3000); return; }
  red.olvidar(); location.reload();
};

// ---------------- Acciones ----------------
function abrirTablero() {
  if (!estado) return;
  tablero.abrir(estado, red.id); // fuera de tu turno se puede mirar la mesa, pero no tocar
  mundo.quiereArriba = true;
  ir('p-tablero');
}
$('btn-tablero').onclick = abrirTablero;
$('btn-cerrar-tablero').onclick = () => { cerrarTablero(); };
$('btn-robar').onclick = () => red.robar().catch(fallo);
// Esconder: arrastrando la ficha a la manga, o eligiéndola y pulsando el botón (o la H)
function esconderFicha(id) {
  if (!estado || !id) return;
  if (estado.manga.length >= 2) return avisar('Ya tienes 2 fichas en la manga: saca una antes (tócala).', 'mal');
  if (!estado.mano.some((f) => f.id === id)) return avisar('Esa ficha no está en tu mano.', 'mal');
  seleccion.delete(id);
  if (tableroAbierto()) tablero.sel = null;
  mundo.fichas.aManga.add(id); // en 3D se va hacia ti, no al pozo
  red.esconder(id).then((r) => { if (r.ok) { destello('Escondida', '#b9a6ff'); navigator.vibrate?.(25); } }).catch(fallo);
}
$('btn-esconder').onclick = () => {
  if (!estado) return;
  const enMano = (id) => id && estado.mano.some((f) => f.id === id);
  const id = tableroAbierto() && enMano(tablero.sel?.id) ? tablero.sel.id : [...seleccion].reverse().find(enMano);
  if (!id) return avisar('Arrastra una ficha de tu atril a la manga (abajo a la izquierda), o tócala y pulsa Esconder.');
  esconderFicha(id);
};
tablero.alEsconder = esconderFicha;
// arrastrar una ficha del atril 3D de la taberna hasta la manga
let fantManga = null;
mundo.alArrastrarFicha = (fase, id, e) => {
  const f = estado?.mano.find((x) => x.id === id);
  if (!f || fiesta.activo) return false;
  const sobre = !!document.elementFromPoint(e.clientX, e.clientY)?.closest('#manga-dom');
  if (fase === 'empezar') { fantManga = htmlFicha(f, 'arrastre-manga'); document.body.appendChild(fantManga); }
  if (fantManga) fantManga.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%) rotate(-5deg) scale(1.2)`;
  $('manga-dom').classList.toggle('destino', fase !== 'soltar' && sobre);
  if (fase === 'soltar') { fantManga?.remove(); fantManga = null; if (sobre) esconderFicha(id); }
  return true;
};
tablero.alSacar = (id) => red.sacar(id).catch(fallo);
/** Fichas del atril de la taberna: se pueden arrastrar a la manga. */
function arrastrableAManga(b, id) {
  b.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const x0 = e.clientX, y0 = e.clientY; let fant = null;
    const sobre = (ev) => !!document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#manga-dom');
    const mover = (ev) => {
      if (!fant && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      if (!fant) { fant = b.cloneNode(true); fant.classList.add('arrastre-manga'); document.body.appendChild(fant); b.style.opacity = '.35'; b.dataset.arrastrada = '1'; }
      fant.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) translate(-50%, -60%) rotate(-5deg) scale(1.15)`;
      $('manga-dom').classList.toggle('destino', sobre(ev));
    };
    const fin = (ev) => {
      removeEventListener('pointermove', mover); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin);
      $('manga-dom').classList.remove('destino');
      if (!fant) return;
      fant.remove(); b.style.opacity = '';
      if (ev.type === 'pointerup' && sobre(ev)) esconderFicha(id);
      setTimeout(() => { delete b.dataset.arrastrada; }, 0);
    };
    addEventListener('pointermove', mover); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  });
}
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
$('btn-acusar').onclick = () => elegirJugador('¿A QUIÉN ACUSAS?', 'b-coral', (id) => red.acusar(id).catch(fallo));
document.querySelector('#elegir-acusado .cerrar').onclick = () => { $('elegir-acusado').hidden = true; };
// Espiar: te inclinas un momento y vuelves solo (antes te quedabas torcido)
let tEspiar;
function espiar(lado) {
  if (!estado || fiesta.activo) return;
  if (mundo.lean === lado) { clearTimeout(tEspiar); mundo.lean = 0; return; }
  mundo.lean = lado;
  clearTimeout(tEspiar); tEspiar = setTimeout(() => { mundo.lean = 0; }, 2200);
  red.espiar(lado).catch(fallo);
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
// pelearse: lanzar cosas y guantazos
mundo.pelea.alLanzar = (d) => red.lanzar(d);
mundo.pelea.alDar = (id, como) => red.golpe(id, como);
mundo.alCoger = (si, como) => { if (si) avisar(como === 'der' ? '¡Lo tienes! Apunta y suelta el clic derecho; cuanto más lo mantengas, más fuerte.' : '¡Lo tienes! Apunta y suelta para lanzarlo.', 'ok', 2000); };
mundo.alRecibir = (id) => { if (id === red.id) { mundo.temblor(0.45); document.body.classList.remove('golpeado'); void document.body.offsetWidth; document.body.classList.add('golpeado'); } };

// teclado (ordenador)
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase();
  if (k === 'escape' && CAPAS.includes(actual) && actual !== 'p-fin') { cerrarCapa(); return; }
  if (!estado) return;
  if (fiesta.activo && fiesta.tecla(k, e)) return; // durante el minijuego, el teclado es para el minijuego
  if (CAPAS.includes(actual)) return; // con la pausa abierta, el teclado no mueve la partida
  if (estado.modo === 'isla') { if (k === 'escape') abrirCapa('p-pausa'); else isla?.tecla(k, e); return; }
  if (k === 'escape') { const abierto = PANELES.some((id) => !$(id).hidden); if (abierto) cerrarPaneles(); else if (!tableroAbierto()) abrirCapa('p-pausa'); }
  if (k === 'v') { if ($('p-tablero').classList.contains('activa')) { cerrarTablero(); } else abrirTablero(); }
  if (k === 'd') $('btn-robar').click();
  if (k === 'h') $('btn-esconder').click();
  if (k === 'a') $('btn-acusar').click();
  if (k === 'q') espiar(-1);
  if (k === 'e') espiar(1);
  if (k === 'f') { const id = mundo.personajeMirado(); if (id) mundo.pelea.pegar(id); else avisar('Mira a alguien para darle un guantazo (F o clic derecho).'); }
  const n = Number(k);
  if (n >= 1 && n <= LISTA_EMOTES.length) lanzarEmote(LISTA_EMOTES[n - 1]);
});

// ---------------- Arranque ----------------
let conexionPerdida = false;
red.on('connect', async () => {
  if (conexionPerdida) { conexionPerdida = false; document.querySelectorAll('#avisos .aviso.mal').forEach((d) => d.remove()); avisar('Conectado de nuevo.', 'bien', 2000); }
  if (red.sesion && !red.enSala) {
    try { await red.reconectar(); narrar('Has vuelto a la partida.'); } catch { red.olvidar(); }
  }
});
red.on('disconnect', () => { conexionPerdida = true; narrar('Conexión perdida… reconectando.'); avisar('Se ha perdido la conexión. Reconectando…', 'mal', 5000); });

// ---------------- Fichas vistas (espiar / chivato) ----------------
let tVistas;
// Al robar: una carta con la ficha que te ha tocado (si robas varias, se van sumando)
let robadas = [], tRobadas = 0;
function fichaRobada(f) {
  const caja = $('robo');
  robadas = performance.now() - tRobadas < 1400 ? [...robadas, f] : [f];
  tRobadas = performance.now();
  $('robo-titulo').textContent = robadas.length > 1 ? `Has robado ${robadas.length}` : 'Has robado';
  $('robo-fichas').replaceChildren(...robadas.map((x, i) => { const b = htmlFicha(x); b.style.animationDelay = `${i * 70}ms`; return b; }));
  caja.classList.remove('sale'); void caja.offsetWidth; caja.classList.add('sale');
  clearTimeout(caja._t); caja._t = setTimeout(() => caja.classList.remove('sale'), 2200);
}

function mostrarFichas(titulo, fichas, ms) {
  cerrarPaneles('vistas');
  $('vistas-titulo').textContent = titulo;
  const c = $('vistas-fichas');
  c.replaceChildren(...fichas.map((f) => htmlFicha(f)));
  $('vistas').hidden = false;
  clearTimeout(tVistas); tVistas = setTimeout(() => { $('vistas').hidden = true; }, ms);
}

// ---------------- Última palabra: atril vacío, ¿le acusas antes de que gane? ----------------
let finUltima = 0;
function eventoUltima(ev) {
  finUltima = Date.now() + ev.ms;
  narrar(ev.texto);
  if (tableroAbierto()) cerrarTablero();
  const yo = ev.jugador === red.id;
  const j = estado?.jugadores.find((x) => x.id === ev.jugador);
  $('ultima-retrato').src = retrato(j?.personaje || 'platano');
  $('ultima-titulo').textContent = yo ? 'Te has quedado sin fichas' : `${j?.nombre || '¿?'} se ha quedado sin fichas`;
  $('ultima-texto').textContent = yo ? 'Aguanta el tipo: si nadie te acusa con razón, ganas.' : '¿Tendrá algo escondido en la manga? Acúsale antes de que gane.';
  $('btn-acusar-ultima').hidden = yo;
  $('btn-acusar-ultima').onclick = () => { $('btn-acusar-ultima').disabled = true; red.acusar(ev.jugador).catch(fallo); };
  $('btn-acusar-ultima').disabled = false;
  $('ultima').hidden = false;
  mundo.animo(ev.jugador, yo ? 'normal' : 'piensa', 8);
  destello(yo ? 'Aguanta' : 'Última palabra', '#e0533f');
}
red.on('estado', (e) => { if (!e.ultima) $('ultima').hidden = true; else if (e.ultima) e.ultima.msTotal = 8000; });

// ---------------- Minijuego de fin de ronda (ver fiesta/) ----------------
const fiesta = new Fiesta({
  capa: $('fiesta'), lienzo3d: $('fiesta-3d'), lienzoHud: $('fiesta-hud'), boton: $('fiesta-pulsa'), red, retrato,
  jugadores: () => estado?.jugadores || [],
  yo: () => red.id,
  modelo: (p) => CATALOGO[p]?.modelo || 'platano',
  alAbrir: () => { cerrarPaneles(); if (tableroAbierto()) cerrarTablero(); mundo.pausar?.(true); isla?.pausar(true); },
  alCerrar: () => { if (estado?.modo === 'isla') isla?.pausar(false); else mundo.pausar?.(false); }
});
if (location.search.includes('debug')) window.__fiesta = fiesta;
document.body.appendChild($('fiesta')); // la capa del minijuego se ve encima de cualquier pantalla (también en la isla)
fiesta.textoPremios = (d) => (estado?.modo === 'isla' ? (d.equipos ? 'Los que ganen tiran 2 dados · los que pierdan, 1' : '1º tira 3 dados · 2º tira 2 · 3º y 4º tiran 1') : null);
function eventoFiesta(ev) {
  fiesta.evento(ev);
  if (ev.fase === 'presentacion') narrar(ev.texto);
  if (ev.fase === 'fin') {
    narrar(ev.texto);
    if (ev.puestos[ev.orden.indexOf(red.id)] === 1) premiar('minijuego');
    if (estado?.modo !== 'isla') ev.orden.forEach((id, i) => mundo.animo(id, ev.puestos[i] === 1 ? 'gana' : i === ev.orden.length - 1 ? 'llora' : 'juega', 3));
  }
}
// si la fiesta acaba (o te reconectas sin ella), se cierra la capa
red.on('estado', (e) => { if (fiesta.activo && !e.pausado && fiesta.d?.fase !== 'fin') fiesta.cerrar(); });

// ---------------- Eventos sorpresa ----------------
function eventoSorpresa(ev) {
  const TITULO = { terremoto: 'Terremoto', apagon: 'Apagón', gato: 'El gato', relampago: 'Ronda relámpago', baile: 'Baile' };
  destello(TITULO[ev.evento] || 'Sorpresa', ev.evento === 'apagon' ? '#b9a6ff' : '#e3a33b');
  narrar(ev.texto);
  if (ev.evento === 'terremoto') mundo.temblor(1.6);
  if (ev.evento === 'apagon') mundo.apagon(ev.ms || 12000);
  if (ev.evento === 'baile') mundo.fiesta(ev.ms || 9000);
  if (ev.evento === 'gato') { mundo.taberna.saltarGato(); if (ev.jugador) mundo.animo(ev.jugador, 'pillado', 2); }
}

// Aviso mientras la plastilina sale del horno
let cargados = 0;
const quitarCarga = () => { $('carga').classList.add('fuera'); setTimeout(() => $('carga').remove(), 600); };
mundo.alCargar = () => {
  cargados++;
  if ($('carga')) { $('carga-progreso').style.width = Math.min(100, 20 + cargados * 20) + '%'; if (cargados >= 4) quitarCarga(); }
};
setTimeout(() => { if ($('carga')) quitarCarga(); }, 15000);
