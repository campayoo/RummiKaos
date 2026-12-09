// isla_ui.js — La pantalla de la Isla Fiesta: rótulos, pista de progreso, botón de tirar y mensajes.
// Recibe el estado y los eventos «isla» del servidor y se los pasa a la isla 3D.
import { Isla3D } from './isla3d.js';
import { COLORES_JUGADOR } from '../fiesta/escenario.js';
import { META, ZONAS, zonaDe, TEXTO_CASILLA } from '../../../server/isla_mapa.js';

const $ = (id) => document.getElementById(id);

export function crearIsla({ red, retrato, modelo, narrar = () => {} }) {
  const isla = new Isla3D($('isla-3d'), { modelo });
  let e = null, tMsg = 0, turno = null, montada = false;
  const nombre = (id) => (id === red.id ? 'Tú' : e?.jugadores.find((j) => j.id === id)?.nombre || '¿?');
  const color = (id) => COLORES_JUGADOR[Math.max(0, e?.jugadores.findIndex((j) => j.id === id))];

  function mensaje(titulo, texto = '', ms = 2600) {
    const m = $('isla-mensaje');
    m.replaceChildren();
    const b = document.createElement('b'); b.textContent = titulo; m.appendChild(b);
    if (texto) m.appendChild(document.createTextNode(texto));
    m.classList.add('on'); clearTimeout(tMsg); tMsg = setTimeout(() => m.classList.remove('on'), ms);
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
    if (!$('btn-tirar').hidden) $('barra-tirar').style.width = `${Math.max(0, (finEspera - performance.now()) / totalEspera) * 100}%`;
  })();

  function tirar() {
    if ($('btn-tirar').hidden) return;
    $('btn-tirar').hidden = true;
    red.isla('tirar').catch(() => { $('btn-tirar').hidden = false; });
  }
  $('btn-tirar').onclick = tirar;
  $('btn-vista-isla').onclick = () => { const m = isla.alternarVista(); $('btn-vista-isla').firstChild.textContent = m === 'vista' ? 'Seguir al que juega ' : 'Ver toda la isla '; };

  return {
    isla,
    estado(nuevo) {
      e = nuevo; turno = e.turno;
      if (!montada) { montada = true; isla.montar(e.jugadores); isla.pausar(false); if (e.ronda === 1 && e.etapa === 'intro') mensaje('¡Bienvenidos a la Isla Fiesta!', 'El primero que llegue al faro gana. Antes de cada tirada, un minijuego.', 3200); }
      isla.sincronizar(e.jugadores);
      pintar();
    },
    pausar(si) { isla.pausar(si); },
    evento(ev) {
      switch (ev.fase) {
        case 'tiradas': {
          isla.vista();
          const quien = ev.cola[0];
          mensaje('¡A tirar los dados!', quien === red.id ? `Has ganado el minijuego: tiras ${ev.dados[quien]} dados.` : `${nombre(quien)} ganó el minijuego: tira ${ev.dados[quien]} dado${ev.dados[quien] > 1 ? 's' : ''}.`, 2400);
          break;
        }
        case 'turno':
          turno = ev.jugador; isla.seguir(ev.jugador); isla.dadosGirando(ev.jugador, ev.dados);
          finEspera = performance.now() + ev.ms; totalEspera = ev.ms;
          if (ev.jugador === red.id) mensaje('¡Te toca!', `Pulsa Espacio o el botón para tirar ${ev.dados} dado${ev.dados > 1 ? 's' : ''}.`, 2400);
          narrar(`Turno de ${nombre(ev.jugador)}.`);
          pintar();
          break;
        case 'dados':
          isla.seguir(ev.jugador); isla.dadosSacados(ev.jugador, ev.valores, ev.total);
          if (ev.extra) mensaje('¡Dado extra!', ev.jugador === red.id ? `Sacas un ${ev.total}.` : `${nombre(ev.jugador)} saca un ${ev.total}.`, 1800);
          $('btn-tirar').hidden = true;
          break;
        case 'mover':
          isla.mover(ev.jugador, ev.desde, ev.hasta, ev.como, ev.ms);
          if (ev.como !== 'viento') isla.seguir(ev.jugador);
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
        case 'ronda': isla.vista(); mensaje(`Ronda ${ev.ronda}`, ev.ronda === ev.max ? '¡Última ronda!' : 'Ahora, un minijuego.', 1800); break;
        case 'ultima': mensaje('Se acabaron las rondas', ev.texto, 2600); break;
        default: break;
      }
    },
    tecla(k, ev) {
      if (k === ' ' || k === 'enter') { ev.preventDefault(); tirar(); return true; }
      if (k === 'v') { $('btn-vista-isla').click(); return true; }
      return false;
    }
  };
}
