// isla_ui.js — La pantalla de la Isla Fiesta: rótulos, pista de progreso, botón de tirar y mensajes.
// Recibe el estado y los eventos «isla» del servidor y se los pasa a la isla 3D.
import { Isla3D } from './isla3d.js';
import { COLORES_JUGADOR } from '../fiesta/escenario.js';
import { META, ZONAS, zonaDe, TEXTO_CASILLA, OBJETOS } from '../../../server/isla_mapa.js';
import { MINIJUEGOS } from '../fiesta/fiesta.js';

const CONTROL = { machacar: 'Machacar', una: 'En el momento justo', 'numeros:2': 'Elegir', 'numeros:3': 'Elegir', 'numeros:4': 'Elegir', 'numeros:5': 'Elegir' };

const $ = (id) => document.getElementById(id);

export function crearIsla({ red, retrato, modelo, narrar = () => {}, avisar = () => {} }) {
  const isla = new Isla3D($('isla-3d'), { modelo });
  if (location.search.includes('debug')) window.__isla3d = isla;
  let e = null, tMsg = 0, turno = null, montada = false;
  const nombre = (id) => (id === red.id ? 'Tú' : e?.jugadores.find((j) => j.id === id)?.nombre || '¿?');
  const color = (id) => COLORES_JUGADOR[Math.max(0, e?.jugadores.findIndex((j) => j.id === id))];

  function mensaje(titulo, texto = '', ms = 2600) {
    const m = $('isla-mensaje');
    m.replaceChildren();
    const b = document.createElement('b'); b.textContent = titulo; m.appendChild(b);
    if (texto) m.appendChild(document.createTextNode(texto));
    m.classList.remove('on', 'pop'); void m.offsetWidth; m.classList.add('on', 'pop'); clearTimeout(tMsg); tMsg = setTimeout(() => m.classList.remove('on'), ms);
  }

  // ---- la pista de arriba: del muelle al faro, con la cara de cada uno
  function pintarPista() {
    const p = $('isla-pista');
    if (!p.dataset.hecha) {
      p.dataset.hecha = '1';
      ZONAS.forEach((z, k) => {
        const fin = ZONAS[k + 1]?.desde ?? META;
        const t = document.createElement('i'); t.className = 'tramo';
        t.style.left = `calc(22px + (100% - 64px) * ${z.desde / META})`; t.style.width = `calc((100% - 64px) * ${(fin - z.desde) / META} - 3px)`; t.style.background = z.color;
        p.appendChild(t);
      });
      const f = document.createElement('span'); f.className = 'faro-pista'; f.textContent = 'FARO'; p.appendChild(f);
    }
    for (const [k, j] of e.jugadores.entries()) {
      let d = p.querySelector(`[data-id="${j.id}"]`);
      if (!d) { d = document.createElement('span'); d.className = 'ficha-pista'; d.dataset.id = j.id; d.style.borderColor = COLORES_JUGADOR[k]; const img = document.createElement('img'); img.alt = ''; d.appendChild(img); p.appendChild(d); }
      d.querySelector('img').src = retrato(j.personaje);
      d.style.left = `calc(22px + (100% - 64px) * ${j.pos / META})`;
      d.style.zIndex = j.id === red.id ? 3 : 2;
      d.title = `${nombre(j.id)}: casilla ${j.pos}`;
    }
  }

  // ---- la lista de jugadores (ordenada por quién va primero)
  function pintarJugadores() {
    const c = $('isla-jugadores'); c.replaceChildren();
    e.jugadores.slice().sort((a, b) => b.pos - a.pos).forEach((j) => {
      const d = document.createElement('div'); d.className = 'jug' + (j.id === turno ? ' turno' : '');
      const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = ''; img.style.boxShadow = `0 0 0 2px ${color(j.id)}`;
      const n = document.createElement('span'); n.className = 'nom'; n.textContent = nombre(j.id) + (j.conectado ? '' : ' (bot)');
      const sm = document.createElement('small'); sm.textContent = j.pos >= META ? '¡En el faro!' : `Casilla ${j.pos} · ${zonaDe(j.pos).nombre}`; n.appendChild(sm);
      const dd = document.createElement('span'); dd.className = 'dd'; dd.title = `${j.dados} dado${j.dados > 1 ? 's' : ''} esta ronda`;
      for (let k = 0; k < j.dados; k++) dd.appendChild(document.createElement('i'));
      if (j.objetos?.length) { const o = document.createElement('span'); o.className = 'obj'; j.objetos.forEach((x) => { const i = document.createElement('i'); i.textContent = OBJETOS[x]?.icono || '?'; i.title = OBJETOS[x]?.nombre || ''; o.appendChild(i); }); n.appendChild(o); }
      d.append(img, n, dd); c.appendChild(d);
    });
  }

  function pintar() {
    if (!e) return;
    const yo = e.jugadores.find((j) => j.id === red.id);
    $('isla-ronda-txt').textContent = `RONDA ${e.ronda} DE ${e.maxRondas}`;
    $('isla-zona').textContent = yo ? `Vas por ${zonaDe(yo.pos).nombre}` : zonaDe(0).nombre;
    pintarPista(); pintarJugadores();
    const mio = e.turno === red.id && e.fase === 'jugando';
    $('btn-tirar').hidden = !mio;
    if (mio && yo) $('txt-tirar').textContent = `TIRAR ${yo.dados} DADO${yo.dados > 1 ? 'S' : ''}`;
    // tus objetos: se pueden usar en tu turno, antes de tirar (uno por turno)
    const ob = $('isla-objetos'); ob.replaceChildren();
    ob.hidden = !(mio && yo?.objetos?.length && !e.usado);
    (yo?.objetos || []).forEach((x, k) => {
      const b = document.createElement('button'); b.title = `${OBJETOS[x].nombre}: ${OBJETOS[x].texto}`;
      b.innerHTML = `${OBJETOS[x].icono}<small>${OBJETOS[x].nombre}</small>`;
      b.onclick = () => usar(k); ob.appendChild(b);
    });
    isla.ponerTrampas(e.trampas || {});
  }

  // ---- los nombres encima de las cabezas y la barra del tiempo para tirar
  let finEspera = 0, totalEspera = 12000;
  (function bucle() {
    requestAnimationFrame(bucle);
    if (!e || !montada || !$('p-isla').classList.contains('activa')) return;
    const c = $('isla-nombres');
    for (const j of e.jugadores) {
      let s = c.querySelector(`[data-id="${j.id}"]`);
      if (!s) { s = document.createElement('span'); s.dataset.id = j.id; const i = document.createElement('i'); i.style.background = color(j.id); s.append(i, document.createTextNode(nombre(j.id))); if (j.id === red.id) s.className = 'yo'; c.appendChild(s); }
      const p = isla.enPantalla(j.id);
      s.style.display = p ? '' : 'none';
      if (p) { s.style.left = `${p.x * 100}%`; s.style.top = `${p.y * 100}%`; }
    }
    if (!$('isla-voto').hidden) $('voto-tiempo').style.width = `${Math.max(0, (finVoto - performance.now()) / totalVoto) * 100}%`;
    if (!$('btn-tirar').hidden) $('barra-tirar').style.width = `${Math.max(0, (finEspera - performance.now()) / totalEspera) * 100}%`;
  })();

  // la tirada, en grande: cada dado aparece de uno en uno y luego el total
  let tTirada = 0;
  function tirada(ev) {
    const c = $('isla-tirada');
    clearTimeout(tTirada);
    c.replaceChildren(); c.className = 'isla-tirada';
    const quien = document.createElement('small'); quien.textContent = ev.jugador === red.id ? (ev.extra ? 'Tu dado extra' : 'Tu tirada') : (ev.extra ? `Dado extra de ${nombre(ev.jugador)}` : `Tirada de ${nombre(ev.jugador)}`);
    c.appendChild(quien);
    const fila = document.createElement('div'); fila.className = 'valores';
    ev.valores.forEach((v, k) => { const b = document.createElement('b'); b.textContent = v; b.style.animationDelay = `${420 + k * 120}ms`; if (v === 6) b.className = 'seis'; fila.appendChild(b); });
    if (ev.valores.length > 1) { const t = document.createElement('span'); t.className = 'total'; t.textContent = ev.total; t.style.animationDelay = `${480 + ev.valores.length * 120}ms`; fila.appendChild(t); }
    c.appendChild(fila);
    c.style.setProperty('--color', color(ev.jugador));
    void c.offsetWidth; c.classList.add('on');
    tTirada = setTimeout(() => c.classList.add('fuera'), 1700);
  }

  function usar(k) {
    $('isla-objetos').hidden = true;
    red.isla('usar', k).catch((err) => { avisar(err.message, 'mal'); pintar(); });
  }

  // ---- votación del minijuego: tres cartas, y una ruleta si hay empate
  let voto = null;
  function pintarVoto(v) {
    voto = { ...v, votos: v.votos || {} };
    $('voto-ronda').textContent = `RONDA ${e?.ronda || 1} · ELIGE EL MINIJUEGO`;
    $('voto-titulo').textContent = '¿A qué jugamos?';
    const c = $('voto-cartas'); c.replaceChildren(); c.classList.remove('cerrada');
    v.opciones.forEach((j, k) => {
      const m = MINIJUEGOS[j] || {};
      const b = document.createElement('button'); b.className = 'voto-carta'; b.style.setProperty('--color', m.color || '#e3a33b');
      b.innerHTML = `<span class="num">${k + 1}</span><span class="n">MINIJUEGO ${String(m.n || 0).padStart(2, '0')} · ${(CONTROL[m.control] || '').toUpperCase()}</span><b></b><small></small><span class="votantes"></span>`;
      b.querySelector('b').textContent = m.nombre || j; b.querySelector('small').textContent = m.reglas || '';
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
    const j = e?.jugadores.find((x) => x.id === id); if (!j || !cartas[k]) return;
    const img = document.createElement('img'); img.src = retrato(j.personaje); img.alt = ''; img.dataset.id = id; img.title = nombre(id); img.style.boxShadow = `0 0 0 2px ${color(id)}`;
    cartas[k].querySelector('.votantes').appendChild(img);
    if (id === red.id) [...cartas].forEach((c, i) => c.classList.toggle('mio', i === k));
  }
  function votar(k) {
    if (!voto || voto.cerrada) return;
    ponerVoto(red.id, k);
    red.isla('votar', k).catch(() => {});
  }
  // Cierra la votación. Sin empate: la carta ganadora se ilumina y ya está.
  // Con empate: la luz recorre las tres cartas, frena y se para en la elegida.
  function cerrarVoto(ev) {
    if (!voto) return; voto.cerrada = true;
    const { k, empate, ms = 1500 } = ev;
    const c = $('voto-cartas'), cartas = [...c.children]; c.classList.add('cerrada');
    cartas.forEach((x, n) => { const cu = ev.cuenta?.[n] ?? 0; x.querySelector('.cuenta')?.remove(); const s = document.createElement('span'); s.className = 'cuenta'; s.textContent = cu === 1 ? '1 voto' : `${cu} votos`; x.appendChild(s); });
    $('voto-titulo').textContent = empate ? '¡Empate! Decide la ruleta' : '¡Elegido!';
    const fijar = () => cartas.forEach((x, n) => { x.classList.remove('foco'); x.classList.toggle('elegida', n === k); });
    if (!empate) { fijar(); setTimeout(() => { $('isla-voto').hidden = true; voto = null; }, ms - 100); return; }
    const pasos = []; let t = 250, paso = 70;
    while (paso < 330) { pasos.push(t); t += paso; paso *= 1.14; }
    // que la última posición caiga justo en la elegida
    const total = pasos.length, inicio = ((k - (total - 1)) % 3 + 3) % 3;
    pasos.forEach((cuando, i) => setTimeout(() => cartas.forEach((x, n) => x.classList.toggle('foco', n === (inicio + i) % 3)), cuando));
    setTimeout(fijar, t);
    setTimeout(() => { $('isla-voto').hidden = true; voto = null; }, Math.max(t + 900, ms - 100));
  }

  // ---- banners grandes (duelo, eventos)
  function banner(titulo, texto, { colorB = '#e3a33b', vs = null } = {}) {
    const b = $('isla-banner'); b.replaceChildren(); b.className = 'isla-banner'; b.style.setProperty('--color', colorB);
    if (vs) {
      const fila = document.createElement('div'); fila.className = 'vs';
      vs.forEach((id, i) => { const j = e?.jugadores.find((x) => x.id === id); const img = document.createElement('img'); img.src = retrato(j?.personaje || 'platano'); img.alt = ''; img.style.borderColor = color(id); fila.appendChild(img); if (!i) fila.appendChild(Object.assign(document.createElement('span'), { textContent: 'VS' })); });
      b.appendChild(fila);
    }
    const h = document.createElement('h2'); h.textContent = titulo; b.appendChild(h);
    if (texto) { const p = document.createElement('p'); p.textContent = texto; b.appendChild(p); }
    void b.offsetWidth; b.classList.add('on');
  }

  function tirar() {
    if ($('btn-tirar').hidden) return;
    $('btn-tirar').hidden = true;
    red.isla('tirar').catch(() => { $('btn-tirar').hidden = false; });
  }
  $('btn-tirar').onclick = tirar;
  $('btn-vista-isla').onclick = () => { const m = isla.alternarVista(); $('btn-vista-isla').firstChild.textContent = m === 'vista' ? 'Seguir al que juega ' : 'Ver toda la isla '; };

  document.addEventListener('visibilitychange', () => { if (!document.hidden && montada) { try { isla.ponerAlDia(); if (e) isla.sincronizar(e.jugadores); } catch { /* nada */ } } });
  return {
    isla,
    estado(nuevo) {
      e = nuevo; turno = e.turno;
      if (!montada) { montada = true; isla.montar(e.jugadores); isla.pausar(false); if (e.ronda === 1 && e.etapa === 'intro') mensaje('¡Bienvenidos a la Isla Fiesta!', 'El primero que llegue al faro gana. Antes de cada tirada, un minijuego.', 3200); }
      isla.sincronizar(e.jugadores);
      if (e.voto && !e.voto.cerrada && !voto) pintarVoto(e.voto);
      if (!e.voto && voto && !voto.cerrada) { $('isla-voto').hidden = true; voto = null; }
      pintar();
    },
    pausar(si) { isla.pausar(si); },
    evento(ev) {
      switch (ev.fase) {
        case 'tiradas': {
          isla.vista(); isla.turno(null);
          const quien = ev.cola[0];
          mensaje('¡A tirar los dados!', quien === red.id ? `Has ganado el minijuego: tiras ${ev.dados[quien]} dados.` : `${nombre(quien)} ganó el minijuego: tira ${ev.dados[quien]} dado${ev.dados[quien] > 1 ? 's' : ''}.`, 2400);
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
        case 'mover':
          isla.mover(ev.jugador, ev.desde, ev.hasta, ev.como, ev.ms);
          if (ev.como !== 'viento') isla.seguir(ev.jugador);
          // la cara de la pista de arriba avanza al mismo ritmo que el personaje
          { const f = $('isla-pista').querySelector(`[data-id="${ev.jugador}"]`); if (f) f.style.transitionDuration = `${Math.max(300, (ev.ms || 600) + (ev.hasta < ev.desde ? 1600 : 0))}ms`; }
          if (e) { const j = e.jugadores.find((x) => x.id === ev.jugador); if (j) j.pos = ev.hasta; pintarPista(); pintarJugadores(); }
          if (ev.zona && e && zonaDe(ev.desde).id !== ev.zona && ev.hasta > ev.desde) setTimeout(() => mensaje(zonaDe(ev.hasta).nombre, ev.jugador === red.id ? 'Entras en una zona nueva.' : `${nombre(ev.jugador)} entra en una zona nueva.`, 1800), ev.ms);
          break;
        case 'casilla': {
          isla.efectoCasilla(ev.casilla, ev.que);
          const t = { mas: 'Viento a favor', menos: 'Charco', dado: 'Dado extra', cambio: 'Cambio de sitio', tormenta: 'Tormenta', barco: 'Al barco', tobogan: 'Tobogán' }[ev.que];
          if (t) { mensaje(t, `${nombre(ev.jugador)}: ${(TEXTO_CASILLA[ev.que] || '').replace(/^¡[^!]*! /, '')}`, 2200); isla.animo(ev.jugador, ['menos', 'tobogan'].includes(ev.que) ? 'llorar' : 'celebrar', 1.6); }
          if (ev.que === 'tormenta') e?.jugadores.forEach((j) => { if (j.id !== ev.jugador) isla.animo(j.id, 'caer', 1.4); });
          break;
        }
        case 'cambio': isla.mover(ev.a, 0, ev.posA, 'cambio', 1100); isla.mover(ev.b, 0, ev.posB, 'cambio', 1100); break;
        case 'meta':
          isla.seguir(ev.jugador); isla.fuegos(); isla.animo(ev.jugador, 'celebrar', 6);
          mensaje(ev.jugador === red.id ? '¡Has llegado al faro!' : `¡${nombre(ev.jugador)} llega al faro!`, '', 3500);
          break;
        case 'votacion': isla.vista(); isla.turno(null); pintarVoto(ev); narrar('Elegid el minijuego.'); break;
        case 'voto': if (voto) { voto.votos[ev.jugador] = ev.k; ponerVoto(ev.jugador, ev.k); } break;
        case 'elegido': cerrarVoto(ev); narrar(`Se juega: ${MINIJUEGOS[ev.juego]?.nombre || ev.juego}${ev.empate ? ' (desempata la ruleta)' : ''}.`); break;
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
          banner(ev.nombre, ev.texto, { colorB: { ola: '#3f8fd6', viento: '#7ad0a0', tiburon: '#5a6a7a', remolino: '#8a5ac8', lluvia: '#e8b830', regalos: '#e85a9a' }[ev.que] });
          isla.efectoEvento(ev.que, ev.primero);
          setTimeout(() => (ev.movs || []).forEach((m) => isla.mover(m.jugador, m.desde, m.hasta, ev.que === 'remolino' ? 'cambio' : ev.que === 'viento' ? 'andar' : 'viento', 900)), 1400);
          narrar(`${ev.nombre} ${ev.texto}`);
          break;
        case 'ronda': isla.vista(); mensaje(`Ronda ${ev.ronda}`, ev.ronda === ev.max ? '¡Última ronda!' : 'Ahora, un minijuego.', 1800); break;
        case 'ultima': mensaje('Se acabaron las rondas', ev.texto, 2600); break;
        default: break;
      }
    },
    tecla(k, ev) {
      const n = Number(k);
      if (voto && !voto.cerrada && n >= 1 && n <= 3) { votar(n - 1); return true; }
      if (!$('isla-objetos').hidden && n >= 1 && n <= 3) { if ($('isla-objetos').children[n - 1]) usar(n - 1); return true; }
      if (k === ' ' || k === 'enter') { ev.preventDefault(); tirar(); return true; }
      if (k === 'v') { $('btn-vista-isla').click(); return true; }
      return false;
    }
  };
}
