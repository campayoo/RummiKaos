// isla_ui.js — La pantalla de la Isla Fiesta: rótulos, pista de progreso, botón de tirar, mensajes,
// la votación del minijuego y los paneles para elegir (camino, cofre, objeto, respuesta, cara o cruz)
// y para el desafío de reflejos. Recibe el estado y los eventos «isla» del servidor y se los pasa a la isla 3D.
import { Isla3D } from './isla3d.js';
import { COLORES_JUGADOR } from '../fiesta/escenario.js';
import { NODOS, META, ZONAS, zonaDe, TEXTO_CASILLA, OBJETOS, DIST, SALIDA, caminoHasta, progreso } from '../../../server/isla_mapa.js';
import { MINIJUEGOS } from '../fiesta/fiesta.js';

const CONTROL = { machacar: 'Machacar', una: 'En el momento justo', 'numeros:2': 'Elegir', 'numeros:3': 'Elegir', 'numeros:4': 'Elegir', 'numeros:5': 'Elegir' };
const NOMBRE_CASILLA = { mas: '¡Supersalto!', menos: 'Charco', dado: 'Dado extra', cambio: 'Cambio de sitio', tormenta: 'Tormenta', barco: 'Al barco', tobogan: 'Tobogán', canon: '¡Cañón!', tele: 'Teletransporte', tienda: 'Tienda', cofres: 'Tres cofres', pregunta: 'Pregunta', apuesta: 'Apuesta', desafio: 'Desafío', regalo: 'Regalo' };
const COLOR_EVENTO = { ola: '#3f8fd6', viento: '#7ad0a0', tiburon: '#5a6a7a', remolino: '#8a5ac8', lluvia: '#e8b830', regalos: '#e85a9a', erupcion: '#e0533f' };

const $ = (id) => document.getElementById(id);
const el = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };

export function crearIsla({ red, retrato, modelo, narrar = () => {}, avisar = () => {} }) {
  const isla = new Isla3D($('isla-3d'), { modelo });
  if (location.search.includes('debug')) window.__isla3d = isla;
  let e = null, tMsg = 0, turno = null, montada = false;
  const nombre = (id) => (id === red.id ? 'Tú' : e?.jugadores.find((j) => j.id === id)?.nombre || '¿?');
  const color = (id) => COLORES_JUGADOR[Math.max(0, e?.jugadores.findIndex((j) => j.id === id))];
  const jugador = (id) => e?.jugadores.find((j) => j.id === id);

  function mensaje(titulo, texto = '', ms = 2600) {
    const m = $('isla-mensaje');
    m.replaceChildren();
    m.appendChild(el('b', null, titulo));
    if (texto) m.appendChild(document.createTextNode(texto));
    m.classList.remove('on', 'pop'); void m.offsetWidth; m.classList.add('on', 'pop'); clearTimeout(tMsg); tMsg = setTimeout(() => m.classList.remove('on'), ms);
  }

  // ---- la pista de arriba: de la salida a la cima, con la cara de cada uno
  function pintarPista() {
    const p = $('isla-pista');
    if (!p.dataset.hecha) {
      p.dataset.hecha = '1';
      // los tramos de color: las zonas, en el camino más corto
      const camino = caminoHasta(META);
      ZONAS.forEach((z) => {
        const ids = camino.filter((id) => NODOS[id].zona === z.id); if (!ids.length) return;
        const a = progreso(ids[0]), b = progreso(ids[ids.length - 1]);
        const t = el('i', 'tramo'); t.title = z.nombre;
        t.style.left = `calc(22px + (100% - 64px) * ${a})`; t.style.width = `calc((100% - 64px) * ${Math.max(0.02, b - a)} - 2px)`; t.style.background = z.color;
        p.appendChild(t);
      });
      p.appendChild(el('span', 'faro-pista', 'CIMA'));
    }
    for (const [k, j] of e.jugadores.entries()) {
      let d = p.querySelector(`[data-id="${j.id}"]`);
      if (!d) { d = el('span', 'ficha-pista'); d.dataset.id = j.id; d.style.borderColor = COLORES_JUGADOR[k]; const img = el('img'); img.alt = ''; d.appendChild(img); p.appendChild(d); }
      d.querySelector('img').src = retrato(j.personaje);
      d.style.left = `calc(22px + (100% - 64px) * ${progreso(j.pos)})`;
      d.style.zIndex = j.id === red.id ? 3 : 2;
      d.title = `${nombre(j.id)}: le faltan ${DIST[j.pos]} casillas`;
    }
  }

  // ---- la lista de jugadores (ordenada por quién va primero)
  function pintarJugadores() {
    const c = $('isla-jugadores'); c.replaceChildren();
    e.jugadores.slice().sort((a, b) => DIST[a.pos] - DIST[b.pos]).forEach((j, n) => {
      const d = el('div', 'jug' + (j.id === turno ? ' turno' : ''));
      const img = el('img'); img.src = retrato(j.personaje); img.alt = ''; img.style.boxShadow = `0 0 0 2px ${color(j.id)}`;
      const nm = el('span', 'nom', (n === 0 && j.pos !== SALIDA ? '1º · ' : '') + nombre(j.id) + (j.conectado ? '' : ' (bot)'));
      if (n === 0 && j.pos !== SALIDA) d.classList.add('lider');
      nm.appendChild(el('small', null, j.pos === META ? '¡En la cima!' : `Faltan ${DIST[j.pos]} · ${zonaDe(j.pos).nombre}`));
      const dd = el('span', 'dd'); dd.title = `${j.dados} dado${j.dados > 1 ? 's' : ''} esta ronda`;
      for (let k = 0; k < Math.min(8, j.dados); k++) dd.appendChild(el('i'));
      if (j.objetos?.length) { const o = el('span', 'obj'); j.objetos.forEach((x) => { const i = el('i', null, OBJETOS[x]?.icono || '?'); i.title = OBJETOS[x]?.nombre || ''; o.appendChild(i); }); nm.appendChild(o); }
      d.append(img, nm, dd); c.appendChild(d);
    });
  }

  function pintar() {
    if (!e) return;
    const yo = jugador(red.id);
    $('isla-ronda-txt').textContent = `RONDA ${e.ronda} DE ${e.maxRondas}${e.ronda >= e.maxRondas ? ' · ÚLTIMA' : ''}`;
    $('isla-zona').textContent = yo ? `Vas por ${zonaDe(yo.pos).nombre}` : zonaDe(SALIDA).nombre;
    pintarPista(); pintarJugadores();
    const mio = e.turno === red.id && e.fase === 'jugando';
    $('btn-tirar').hidden = !mio;
    if (mio && yo) $('txt-tirar').textContent = `TIRAR ${yo.dados} DADO${yo.dados > 1 ? 'S' : ''}`;
    // tus objetos: se pueden usar en tu turno, antes de tirar (uno por turno)
    const ob = $('isla-objetos'); ob.replaceChildren();
    ob.hidden = !(mio && yo?.objetos?.length && !e.usado);
    (yo?.objetos || []).forEach((x, k) => {
      const b = el('button'); b.title = `${OBJETOS[x].nombre}: ${OBJETOS[x].texto}`;
      b.append(OBJETOS[x].icono, el('small', null, OBJETOS[x].nombre));
      b.onclick = () => usar(k); ob.appendChild(b);
    });
    isla.ponerTrampas(e.trampas || {});
  }

  // ---- los nombres encima de las cabezas, las barras de tiempo y la aguja del desafío
  let finEspera = 0, totalEspera = 12000;
  (function bucle() {
    requestAnimationFrame(bucle);
    if (!e || !montada || !$('p-isla').classList.contains('activa')) return;
    const c = $('isla-nombres');
    for (const j of e.jugadores) {
      let s = c.querySelector(`[data-id="${j.id}"]`);
      if (!s) { s = el('span'); s.dataset.id = j.id; const i = el('i'); i.style.background = color(j.id); s.append(i, document.createTextNode(nombre(j.id))); if (j.id === red.id) s.className = 'yo'; c.appendChild(s); }
      const p = isla.enPantalla(j.id);
      s.style.display = p ? '' : 'none';
      if (p) { s.style.left = `${p.x * 100}%`; s.style.top = `${p.y * 100}%`; }
    }
    const ahora = performance.now();
    if (!$('isla-voto').hidden) $('voto-tiempo').style.width = `${Math.max(0, (finVoto - ahora) / totalVoto) * 100}%`;
    if (!$('btn-tirar').hidden) $('barra-tirar').style.width = `${Math.max(0, (finEspera - ahora) / totalEspera) * 100}%`;
    if (pide) {
      $('pide-tiempo').style.width = `${Math.max(0, (pide.fin - ahora) / pide.ms) * 100}%`;
      if (pide.que === 'desafio' && pide.aguja && !pide.parado) { const x = agujaEn(ahora - pide.t0, pide.periodo); pide.aguja.style.left = `${x * 100}%`; }
    }
  })();

  // la tirada: cada dado aparece de uno en uno y luego el total
  let tTirada = 0;
  function tirada(ev) {
    const c = $('isla-tirada');
    clearTimeout(tTirada);
    c.replaceChildren(); c.className = 'isla-tirada';
    c.appendChild(el('small', null, ev.jugador === red.id ? (ev.extra ? 'Tu dado extra' : 'Tu tirada') : (ev.extra ? `Dado extra de ${nombre(ev.jugador)}` : `Tirada de ${nombre(ev.jugador)}`)));
    const fila = el('div', 'valores');
    ev.valores.forEach((v, k) => { const b = el('b', v === 6 ? 'seis' : '', v); b.style.animationDelay = `${420 + k * 120}ms`; fila.appendChild(b); });
    if (ev.valores.length > 1) { const t = el('span', 'total', ev.total); t.style.animationDelay = `${480 + ev.valores.length * 120}ms`; fila.appendChild(t); }
    c.appendChild(fila);
    c.style.setProperty('--color', color(ev.jugador));
    void c.offsetWidth; c.classList.add('on');
    tTirada = setTimeout(() => c.classList.add('fuera'), 1700);
  }

  function usar(k) {
    $('isla-objetos').hidden = true;
    red.isla('usar', k).catch((err) => { avisar(err.message, 'mal'); pintar(); });
  }

  // ---- votación del minijuego: tres cartas, y una ruleta solo si hay empate
  let voto = null;
  function pintarVoto(v) {
    voto = { ...v, votos: v.votos || {} };
    $('voto-ronda').textContent = `RONDA ${e?.ronda || 1} · ELIGE EL MINIJUEGO`;
    $('voto-titulo').textContent = v.reto ? `${{ dos: '2 contra 2', lider: 'Todos contra el líder' }[v.reto.que]}: ¿a qué jugamos?` : '¿A qué jugamos?';
    const c = $('voto-cartas'); c.replaceChildren(); c.classList.remove('cerrada');
    v.opciones.forEach((j, k) => {
      const m = MINIJUEGOS[j] || {};
      const b = el('button', 'voto-carta'); b.style.setProperty('--color', m.color || '#e3a33b');
      b.append(el('span', 'num', k + 1), el('span', 'n', `MINIJUEGO ${String(m.n || 0).padStart(2, '0')} · ${(CONTROL[m.control] || '').toUpperCase()}`), el('b', null, m.nombre || j), el('small', null, m.reglas || ''), el('span', 'votantes'));
      b.onclick = () => votar(k);
      c.appendChild(b);
    });
    for (const [id, k] of Object.entries(voto.votos)) ponerVoto(id, k);
    $('isla-voto').hidden = false;
    finVoto = performance.now() + (v.ms || 10000); totalVoto = v.ms || 10000;
  }
  let finVoto = 0, totalVoto = 10000;
  function ponerVoto(id, k) {
    const cartas = $('voto-cartas').children;
    [...cartas].forEach((c) => c.querySelector(`[data-id="${id}"]`)?.remove());
    const j = jugador(id); if (!j || !cartas[k]) return;
    const img = el('img'); img.src = retrato(j.personaje); img.alt = ''; img.dataset.id = id; img.title = nombre(id); img.style.boxShadow = `0 0 0 2px ${color(id)}`;
    cartas[k].querySelector('.votantes').appendChild(img);
    if (id === red.id) [...cartas].forEach((c, i) => c.classList.toggle('mio', i === k));
  }
  function votar(k) {
    if (!voto || voto.cerrada) return;
    ponerVoto(red.id, k);
    red.isla('votar', k).catch(() => {});
  }
  function cerrarVoto(ev) {
    if (!voto) return; voto.cerrada = true;
    const { k, empate, ms = 1500 } = ev;
    const c = $('voto-cartas'), cartas = [...c.children]; c.classList.add('cerrada');
    cartas.forEach((x, n) => { const cu = ev.cuenta?.[n] ?? 0; x.querySelector('.cuenta')?.remove(); x.appendChild(el('span', 'cuenta', cu === 1 ? '1 voto' : `${cu} votos`)); });
    $('voto-titulo').textContent = empate ? '¡Empate! Decide la ruleta' : '¡Elegido!';
    const fijar = () => cartas.forEach((x, n) => { x.classList.remove('foco'); x.classList.toggle('elegida', n === k); });
    if (!empate) { fijar(); setTimeout(() => { $('isla-voto').hidden = true; voto = null; }, ms - 100); return; }
    const pasos = []; let t = 250, paso = 70;
    while (paso < 330) { pasos.push(t); t += paso; paso *= 1.14; }
    const total = pasos.length, inicio = ((k - (total - 1)) % 3 + 3) % 3;
    pasos.forEach((cuando, i) => setTimeout(() => cartas.forEach((x, n) => x.classList.toggle('foco', n === (inicio + i) % 3)), cuando));
    setTimeout(fijar, t);
    setTimeout(() => { $('isla-voto').hidden = true; voto = null; }, Math.max(t + 900, ms - 100));
  }

  // ---- banners grandes (duelo, eventos, retos, el volcán)
  function banner(titulo, texto, { colorB = '#e3a33b', vs = null, equipos = null } = {}) {
    const b = $('isla-banner'); b.replaceChildren(); b.className = 'isla-banner'; b.style.setProperty('--color', colorB);
    const cara = (id) => { const img = el('img'); img.src = retrato(jugador(id)?.personaje || 'platano'); img.alt = ''; img.style.borderColor = color(id); return img; };
    if (vs) { const fila = el('div', 'vs'); vs.forEach((id, i) => { fila.appendChild(cara(id)); if (!i) fila.appendChild(el('span', null, 'VS')); }); b.appendChild(fila); }
    if (equipos) { const fila = el('div', 'vs'); equipos.forEach((eq, i) => { const g = el('span', 'equipo'); eq.forEach((id) => g.appendChild(cara(id))); fila.appendChild(g); if (!i) fila.appendChild(el('span', null, 'VS')); }); b.appendChild(fila); }
    b.appendChild(el('h2', null, titulo));
    if (texto) b.appendChild(el('p', null, texto));
    void b.offsetWidth; b.classList.add('on');
  }

  // ---- el panel de elegir: camino, tienda, cofres, pregunta, apuesta, desafío
  let pide = null;
  /** Posición de la aguja (0-1) a los `t` ms; va y viene. El centro (0.5) se cruza en periodo/4 + k·periodo/2. */
  const agujaEn = (t, periodo) => (1 - Math.cos((2 * Math.PI * t) / periodo)) / 2;
  const errorAguja = (t, periodo) => { const m = periodo / 2, r = (((t - periodo / 4) % m) + m) % m; return Math.round(Math.min(r, m - r)); };
  function abrirPide(ev) {
    const mio = ev.jugador === red.id;
    pide = { ...ev, mio, fin: performance.now() + (ev.ms || 10000), ms: ev.ms || 10000, t0: performance.now() };
    const panel = $('isla-pide'), cuerpo = $('pide-cuerpo');
    panel.className = `isla-pide panel que-${ev.que}`; panel.style.setProperty('--color', color(ev.jugador));
    cuerpo.replaceChildren();
    $('pide-quien').textContent = mio ? 'TE TOCA ELEGIR' : `ELIGE ${nombre(ev.jugador).toUpperCase()}`;
    const titulo = { cruce: '¿Por dónde sigues?', tienda: 'La tienda', cofres: 'Elige un cofre', pregunta: 'Pregunta', apuesta: '¿Cara o cruz?', desafio: ev.jefe ? '¡El desafío del volcán!' : 'Desafío de reflejos' }[ev.que] || '';
    const texto = { cruce: 'El camino se divide.', tienda: 'Llévate uno gratis.', cofres: 'Uno da +5, otro un objeto… y otro esconde un cangrejo.', apuesta: `3 casillas en juego contra ${nombre(ev.rival)}.`, desafio: `Para la aguja en la zona verde (${mio ? 'Espacio o toca' : 'a ver si lo clava'}). ${ev.jefe ? 'Si fallas, la lava te hace resbalar.' : 'Si lo clavas, +4.'}` }[ev.que] || '';
    $('pide-titulo').textContent = titulo; $('pide-texto').textContent = ev.que === 'pregunta' ? ev.pregunta : texto;
    const botones = (items, clase = '') => {
      const fila = el('div', 'pide-opciones ' + clase);
      items.forEach(([tit, sub], k) => {
        const b = el('button', 'pide-op'); b.append(el('span', 'num', k + 1), el('b', null, tit)); if (sub) b.appendChild(el('small', null, sub));
        b.disabled = !mio; b.onclick = () => responder(k); fila.appendChild(b);
      });
      cuerpo.appendChild(fila);
    };
    if (ev.que === 'cruce') { botones(ev.opciones.map((o) => [o.nombre, o.texto]), 'dos'); isla.flechas(ev.casilla, ev.opciones); isla.seguir(ev.jugador); }
    if (ev.que === 'tienda') botones(ev.oferta.map((o) => [`${OBJETOS[o].icono} ${OBJETOS[o].nombre}`, OBJETOS[o].texto]));
    if (ev.que === 'cofres') botones([['?', 'Cofre 1'], ['?', 'Cofre 2'], ['?', 'Cofre 3']], 'cofres');
    if (ev.que === 'pregunta') botones(ev.opciones.map((o) => [o, '']));
    if (ev.que === 'apuesta') { botones([['Cara', ''], ['Cruz', '']], 'dos'); cuerpo.appendChild(el('div', 'moneda', '½')); }
    if (ev.que === 'desafio') {
      const barra = el('div', 'aguja-barra'), zona = el('i', 'aguja-zona'), aguja = el('i', 'aguja');
      // la zona verde mide lo que recorre la aguja en ±margen ms, pasando por el centro
      const ancho = ((ev.margen * Math.PI) / ev.periodo) * 100 * 2;
      zona.style.width = `${ancho}%`; zona.style.left = `${50 - ancho / 2}%`;
      barra.append(zona, aguja); cuerpo.appendChild(barra);
      if (mio) { const b = el('button', 'b b-amarillo pide-parar', '¡PARA!'); b.onclick = () => parar(); cuerpo.appendChild(b); }
      pide.aguja = aguja; pide.periodo = ev.periodo;
    }
    panel.hidden = false;
    if (mio) narrar(`${titulo} ${texto}`);
  }
  function responder(k) {
    if (!pide?.mio || pide.enviado) return;
    pide.enviado = true;
    [...$('pide-cuerpo').querySelectorAll('.pide-op')].forEach((b, i) => { b.disabled = true; b.classList.toggle('mio', i === k); });
    red.isla('responder', k, pide.que).catch(() => { pide.enviado = false; });
  }
  function parar() {
    if (!pide?.mio || pide.que !== 'desafio' || pide.enviado) return;
    const t = performance.now() - pide.t0, err = errorAguja(t, pide.periodo);
    pide.enviado = true; pide.parado = true;
    pide.aguja.style.left = `${agujaEn(t, pide.periodo) * 100}%`;
    pide.aguja.classList.add(err <= pide.margen ? 'bien' : 'mal');
    red.isla('responder', err, 'desafio').catch(() => {});
  }
  function cerrarPide(ms = 0) { const p = pide; if (p) p.cerrando = true; setTimeout(() => { if (pide === p) { $('isla-pide').hidden = true; pide = null; } }, ms); }
  /** El resultado de lo que se eligió: se enseña en el mismo panel un momento y se cierra. */
  function resultado(ev) {
    const cuerpo = $('pide-cuerpo'), ops = [...cuerpo.querySelectorAll('.pide-op')];
    if (pide?.que === 'cofres' && ev.premios) ops.forEach((b, i) => { b.querySelector('b').textContent = { mas5: '+5', objeto: 'Objeto', menos3: '−3' }[ev.premios[i]]; b.classList.toggle('elegida', i === ev.k); b.classList.add('abierto'); });
    if (pide?.que === 'pregunta' && ev.correcta != null) ops.forEach((b, i) => { b.classList.toggle('bien', i === ev.correcta); b.classList.toggle('mal', i === ev.k && !ev.bien); });
    if (pide?.que === 'apuesta' && ev.sale != null) { const m = cuerpo.querySelector('.moneda'); if (m) { m.classList.add('gira'); setTimeout(() => { m.textContent = ev.sale ? 'CRUZ' : 'CARA'; m.classList.add(ev.gana ? 'bien' : 'mal'); }, 900); } }
    if (pide?.que === 'desafio' && pide.aguja) { pide.parado = true; pide.aguja.classList.add(ev.bien ? 'bien' : 'mal'); if (!pide.mio && ev.error != null && ev.error < 9999) pide.aguja.style.left = `${50 + Math.min(48, ev.error / pide.periodo * 100 * Math.PI)}%`; }
    $('pide-texto').textContent = ev.texto;
    mensaje(ev.bien === false || ev.erupcion ? '¡Oh, no!' : '¡Bien!', ev.texto, 2600);
    if (ev.erupcion) { isla.volcan(true); banner('¡ERUPCIÓN!', ev.texto, { colorB: '#e0533f' }); }
    if (ev.objeto) isla.efectoObjeto(ev.jugador, ev.objeto);
    isla.animo(ev.jugador, ev.bien === false || ev.erupcion || ev.premios?.[ev.k] === 'menos3' ? 'llorar' : 'celebrar', 1.8);
    cerrarPide(ev.sale != null ? 2400 : 1700);
  }

  function tirar() {
    if ($('btn-tirar').hidden) return;
    $('btn-tirar').hidden = true;
    red.isla('tirar').catch(() => { $('btn-tirar').hidden = false; });
  }
  $('btn-tirar').onclick = tirar;
  $('btn-vista-isla').onclick = () => { const m = isla.alternarVista(); $('btn-vista-isla').firstChild.textContent = m === 'vista' ? 'Seguir al que juega ' : 'Ver toda la isla '; };
  $('isla-pide').addEventListener('pointerdown', (ev) => { if (pide?.que === 'desafio' && ev.target.closest('.aguja-barra')) parar(); });

  document.addEventListener('visibilitychange', () => { if (!document.hidden && montada) { try { isla.ponerAlDia(); if (e) isla.sincronizar(e.jugadores); } catch { /* nada */ } } });
  const moverDe = (ev) => isla.mover(ev.jugador, ev.ruta, ev.como, ev.ms, ev.atras);
  return {
    isla,
    estado(nuevo) {
      e = nuevo; turno = e.turno;
      if (!montada) { montada = true; isla.montar(e.jugadores); isla.pausar(false); if (e.ronda === 1 && e.etapa === 'intro') mensaje('¡Bienvenidos a la Isla Fiesta!', 'Hay que subir al volcán y superar su desafío. Antes de cada tirada, un minijuego.', 3400); }
      isla.sincronizar(e.jugadores);
      if (e.voto && !e.voto.cerrada && !voto) pintarVoto(e.voto);
      if (!e.voto && voto && !voto.cerrada) { $('isla-voto').hidden = true; voto = null; }
      // si se recarga la página en mitad de una elección, el panel vuelve
      if (e.pide && !pide) abrirPide({ ...e.pide, jugador: e.pide.jugador });
      if (!e.pide && pide && !pide.enviado && !pide.parado && !pide.cerrando) { $('isla-pide').hidden = true; pide = null; isla.quitarFlechas(); }
      pintar();
    },
    pausar(si) { isla.pausar(si); },
    evento(ev) {
      switch (ev.fase) {
        case 'tiradas': {
          isla.vista(); isla.turno(null);
          const quien = ev.cola[0];
          const extra = ev.reto?.que === 'dos' ? (ev.reto.gana >= 0 ? ` La pareja de ${ev.reto.equipos[ev.reto.gana].map(nombre).join(' y ')} tira 3 cada uno.` : ' Empate entre parejas.') : ev.reto?.que === 'lider' ? (ev.reto.ganaLider ? ` ¡El líder aguanta: tira 4!` : ' ¡Han tumbado al líder!') : '';
          mensaje('¡A tirar los dados!', (quien === red.id ? `Has ganado el minijuego: tiras ${ev.dados[quien]} dados.` : `${nombre(quien)} ganó el minijuego: tira ${ev.dados[quien]} dado${ev.dados[quien] > 1 ? 's' : ''}.`) + extra, 2800);
          break;
        }
        case 'turno':
          turno = ev.jugador; isla.seguir(ev.jugador); isla.turno(ev.jugador); isla.dadosGirando(ev.jugador, ev.dados);
          finEspera = performance.now() + ev.ms; totalEspera = ev.ms;
          if (ev.jugador === red.id) mensaje('¡Te toca!', `Pulsa Espacio o el botón para tirar ${ev.dados} dado${ev.dados > 1 ? 's' : ''}.`, 2400);
          narrar(`Turno de ${nombre(ev.jugador)}.`);
          pintar();
          break;
        case 'dados':
          isla.seguir(ev.jugador); isla.dadosSacados(ev.jugador, ev.valores, ev.total);
          tirada(ev);
          if (ev.extra) mensaje('¡Dado extra!', ev.jugador === red.id ? `Sacas un ${ev.total}.` : `${nombre(ev.jugador)} saca un ${ev.total}.`, 1800);
          $('btn-tirar').hidden = true;
          break;
        case 'mover': {
          moverDe(ev);
          if (ev.como !== 'viento') isla.seguir(ev.jugador);
          const hasta = ev.ruta[ev.ruta.length - 1], desde = ev.ruta[0];
          // la cara de la pista de arriba avanza al mismo ritmo que el personaje
          { const f = $('isla-pista').querySelector(`[data-id="${ev.jugador}"]`); if (f) f.style.transitionDuration = `${Math.max(300, (ev.ms || 600) + (ev.atras ? 1600 : 0))}ms`; }
          const j = jugador(ev.jugador); if (j) { j.pos = hasta; j.dist = DIST[hasta]; pintarPista(); pintarJugadores(); isla.sincronizar(e.jugadores); }
          if (!ev.atras && zonaDe(desde).id !== zonaDe(hasta).id) setTimeout(() => mensaje(zonaDe(hasta).nombre, ev.jugador === red.id ? 'Entras en una zona nueva.' : `${nombre(ev.jugador)} entra en una zona nueva.`, 1800), ev.ms);
          break;
        }
        case 'casilla': {
          isla.efectoCasilla(ev.casilla, ev.que);
          const t = NOMBRE_CASILLA[ev.que];
          if (t) { mensaje(t, ev.texto?.replace(/^[^:]*: /, '') || '', 2200); isla.animo(ev.jugador, ['menos', 'tobogan'].includes(ev.que) ? 'llorar' : 'celebrar', 1.6); }
          if (ev.que === 'trampa') mensaje('¡Trampa!', ev.texto, 2200);
          if (ev.que === 'tormenta') e?.jugadores.forEach((j) => { if (j.id !== ev.jugador) isla.animo(j.id, 'caer', 1.4); });
          break;
        }
        case 'pide': abrirPide(ev); break;
        case 'elegido-camino': {
          const k = pide?.opciones?.findIndex((o) => o.a === ev.a) ?? -1;
          if (pide?.que === 'cruce') { [...$('pide-cuerpo').querySelectorAll('.pide-op')].forEach((b, i) => b.classList.toggle('elegida', i === k)); }
          isla.flechas(ev.casilla, pide?.opciones || [], k >= 0 ? k : null);
          setTimeout(() => isla.quitarFlechas(), 900);
          mensaje(ev.nombre, ev.texto, 1600);
          cerrarPide(700);
          break;
        }
        case 'resultado': resultado(ev); break;
        case 'cambio':
          isla.mover(ev.a, [ev.posB, ev.posA], 'cambio', 1100); isla.mover(ev.b, [ev.posA, ev.posB], 'cambio', 1100);
          break;
        case 'jefe':
          isla.meta(ev.jugador, false); isla.volcan(false);
          banner('¡EL VOLCÁN DESPIERTA!', ev.jugador === red.id ? 'Para la aguja en el centro para ganar la partida.' : `${nombre(ev.jugador)} tiene que superar el desafío del volcán.`, { colorB: '#e0533f' });
          narrar(ev.texto);
          break;
        case 'meta':
          isla.meta(ev.jugador, true); isla.fuegos(); isla.animo(ev.jugador, 'celebrar', 8);
          banner(ev.jugador === red.id ? '¡HAS CONQUISTADO EL VOLCÁN!' : `¡${nombre(ev.jugador).toUpperCase()} CONQUISTA EL VOLCÁN!`, '', { colorB: '#ffd25a' });
          break;
        case 'votacion': isla.vista(); isla.turno(null); pintarVoto(ev); narrar('Elegid el minijuego.'); break;
        case 'voto': if (voto) { voto.votos[ev.jugador] = ev.k; ponerVoto(ev.jugador, ev.k); } break;
        case 'elegido': cerrarVoto(ev); narrar(`Se juega: ${MINIJUEGOS[ev.juego]?.nombre || ev.juego}${ev.empate ? ' (desempata la ruleta)' : ''}.`); break;
        case 'reto':
          isla.vista();
          banner(ev.titulo, ev.texto, { colorB: ev.que === 'dos' ? '#3ab0e8' : '#ffd25a', equipos: ev.que === 'dos' ? ev.equipos : null, vs: ev.que === 'lider' ? [ev.lider, ...e.jugadores.filter((j) => j.id !== ev.lider).map((j) => j.id)].slice(0, 2) : null });
          narrar(`${ev.titulo} ${ev.texto}`);
          break;
        case 'anuncio': banner(ev.titulo, ev.texto, { colorB: '#e0533f' }); narrar(`${ev.titulo} ${ev.texto}`); break;
        case 'objeto':
          mensaje(OBJETOS[ev.que]?.nombre || 'Objeto', ev.texto, 2400);
          isla.efectoObjeto(ev.jugador, ev.que, ev.casilla);
          break;
        case 'duelo':
          isla.seguir(ev.a);
          banner('¡DUELO!', `${MINIJUEGOS[ev.juego]?.nombre || ''} · el que gane avanza 3, el otro retrocede 3`, { colorB: '#e0533f', vs: [ev.a, ev.b] });
          isla.animo(ev.a, 'celebrar', 2); isla.animo(ev.b, 'celebrar', 2);
          break;
        case 'duelo-fin': mensaje(ev.empate ? 'Empate' : '¡Duelo ganado!', ev.texto, 2600); if (ev.ganador) { isla.animo(ev.ganador, 'celebrar', 2.5); isla.animo(ev.perdedor, 'llorar', 2.5); } break;
        case 'evento':
          isla.vista();
          banner(ev.nombre, ev.texto, { colorB: COLOR_EVENTO[ev.que] });
          isla.efectoEvento(ev.que, ev.primero);
          setTimeout(() => (ev.movs || []).forEach((m) => isla.mover(m.jugador, m.ruta, m.salto ? 'cambio' : ev.que === 'viento' ? 'super' : 'viento', 900, m.atras)), 1400);
          narrar(`${ev.nombre} ${ev.texto}`);
          break;
        case 'ronda': isla.vista(); isla.celebrarRonda(); mensaje(`Ronda ${ev.ronda}`, ev.ronda === ev.max ? '¡Última ronda!' : 'Ahora, un minijuego.', 1800); break;
        case 'ultima': mensaje('Se acabaron las rondas', ev.texto, 2600); break;
        default: break;
      }
    },
    tecla(k, ev) {
      const n = Number(k);
      if (pide?.mio && !pide.enviado) {
        if (pide.que === 'desafio' && (k === ' ' || k === 'enter')) { ev.preventDefault(); parar(); return true; }
        if (pide.que !== 'desafio' && n >= 1 && n <= $('pide-cuerpo').querySelectorAll('.pide-op').length) { responder(n - 1); return true; }
      }
      if (voto && !voto.cerrada && n >= 1 && n <= 3) { votar(n - 1); return true; }
      if (!$('isla-objetos').hidden && n >= 1 && n <= 3) { if ($('isla-objetos').children[n - 1]) usar(n - 1); return true; }
      if (k === ' ' || k === 'enter') { ev.preventDefault(); tirar(); return true; }
      if (k === 'v') { $('btn-vista-isla').click(); return true; }
      return false;
    }
  };
}
