// tablero.js — La mesa vista desde arriba para jugar (como en las apps de Rummikub): tapete azul, jugadas
// repartidas, atril de madera de dos filas abajo, jugadores a la izquierda y botones a la derecha.
// Las fichas se ARRASTRAN (ratón o dedo) o se tocan (tocar ficha → tocar destino).
// Solo prepara la propuesta: el servidor es quien decide si la jugada vale.
import { esJugadaValida, esGrupo, esComodin } from '../../server/reglas.js';

// ¿Es una escalera (válida) de verdad? Los grupos no cuentan.
const esEscalera = (j) => j.length >= 3 && !esGrupo(j) && esJugadaValida(j);

/** Tríos/cuartetos (orden 777) o escaleras (orden 789) que hay seguidos en el atril, para agruparlos. */
/** Ordena el atril dejando juntas (y primero) las jugadas que ya tienes: tríos con 'n', escaleras con 'c'. */
export function ordenarAtril(mano, modo) {
  const porN = (a, b) => a.n - b.n || a.c.localeCompare(b.c), porC = (a, b) => a.c.localeCompare(b.c) || a.n - b.n;
  const comodines = mano.filter(esComodin), resto = mano.filter((f) => !esComodin(f)).sort(modo === 'n' ? porN : porC);
  const grupos = [], sueltas = [];
  let i = 0;
  while (i < resto.length) {
    // tramo: mismo número (n) o mismo color (c)
    let j = i; while (j < resto.length && (modo === 'n' ? resto[j].n === resto[i].n : resto[j].c === resto[i].c)) j++;
    let tramo = resto.slice(i, j);
    if (modo === 'n') {
      const distintos = [], repes = [];
      tramo.forEach((f) => (distintos.some((x) => x.c === f.c) ? repes : distintos).push(f));
      if (distintos.length >= 3) { grupos.push(distintos); sueltas.push(...repes); } else sueltas.push(...tramo);
    } else {
      // escaleras dentro del color: se van sacando las más largas posibles (los repetidos quedan sueltos)
      while (tramo.length) {
        const esc = [tramo[0]], quedan = [];
        for (const f of tramo.slice(1)) { if (f.n === esc[esc.length - 1].n + 1) esc.push(f); else quedan.push(f); }
        if (esc.length >= 3) grupos.push(esc); else { sueltas.push(esc[0]); quedan.unshift(...esc.slice(1)); }
        tramo = quedan.sort(porC);
      }
    }
    i = j;
  }
  return [...grupos.flat(), ...sueltas.sort(modo === 'n' ? porN : porC), ...comodines];
}

export function gruposAtril(mano, modo) {
  const grupos = [];
  let actual = [];
  const cierra = () => { if (actual.length >= 3) grupos.push(actual.map((f) => f.id)); actual = []; };
  for (const f of mano) {
    if (esComodin(f)) { cierra(); continue; }
    const u = actual[actual.length - 1];
    const sigue = u && (modo === 'n' ? f.n === u.n && !actual.some((x) => x.c === f.c) : modo === 'c' ? f.c === u.c && f.n === u.n + 1 : false);
    if (!sigue) cierra();
    actual.push(f);
  }
  cierra();
  return grupos;
}

const $ = (id) => document.getElementById(id);
const COLOR = { r: 'rojo', b: 'azul', o: 'naranja', k: 'negro' };

// Pone una escalera en orden (rellenando huecos con comodines). Los grupos se quedan como están.
export function ordenarJugada(fichas) {
  if (esGrupo(fichas) || fichas.length < 3) return fichas;
  const normales = fichas.filter((f) => !esComodin(f)).sort((a, b) => a.n - b.n);
  let comodines = fichas.filter(esComodin);
  if (!normales.length) return fichas;
  const res = [normales[0]];
  for (let i = 1; i < normales.length; i++) {
    let hueco = normales[i].n - normales[i - 1].n - 1;
    while (hueco-- > 0 && comodines.length) res.push(comodines.shift());
    res.push(normales[i]);
  }
  let fin = normales[0].n + res.length - 1;
  while (comodines.length) {
    if (fin < 13) { res.push(comodines.shift()); fin++; } else res.unshift(comodines.shift());
  }
  return esJugadaValida(res) ? res : fichas;
}

export function htmlFicha(f, extra = '') {
  const b = document.createElement('button');
  b.className = `ficha col-${f.c} ${extra}`;
  if (f.n === 0) { b.innerHTML = '<span class="comodin">☺</span>'; } else b.textContent = String(f.n);
  b.dataset.id = f.id;
  b.setAttribute('aria-label', f.n === 0 ? 'Comodín' : `${f.n} ${COLOR[f.c]}`);
  return b;
}

export class Tablero {
  constructor({ alConfirmar, alRobar, avisar, retrato }) {
    this.alConfirmar = alConfirmar;
    this.alRobar = alRobar;
    this.avisar = avisar;
    this.retrato = retrato;
    this.sel = null; // { id, desde: 'mano' | índice de jugada }
    this.editable = false;
    $('btn-deshacer').onclick = () => this.reiniciar();
    // al ordenar, lo que ya forma jugada se agrupa en el atril (y se puede arrastrar entero manteniendo pulsado)
    $('btn-ordenar-n').onclick = () => { this.mano = ordenarAtril(this.mano, 'n'); this.modoOrden = 'n'; this.pintar(); }; // 777
    $('btn-ordenar-c').onclick = () => { this.mano = ordenarAtril(this.mano, 'c'); this.modoOrden = 'c'; this.pintar(); }; // 789
    $('btn-confirmar').onclick = () => this.confirmar();
    $('btn-robar-t').onclick = () => this.alRobar();
    // tocar el tapete vacío = nueva jugada; tocar el atril = devolver a la mano
    $('jugadas').addEventListener('click', (e) => { if (e.target === $('jugadas')) this.soltarEn({ tipo: 'nueva' }); });
    $('mano-tablero').addEventListener('click', (e) => { if (!e.target.closest('.ficha')) this.soltarEn({ tipo: 'mano' }); });
    this.arrastre = null;
    addEventListener('pointermove', (e) => this.mover(e));
    addEventListener('pointerup', (e) => this.terminar(e));
    addEventListener('pointercancel', () => this.cancelar());
  }

  abrir(estado, miId) {
    this.estado = estado;
    this.miId = miId;
    this.editable = estado.turno === miId && estado.fase === 'jugando' && !estado.pausado;
    this.reiniciar();
  }

  // Llega un estado nuevo con el tablero abierto: si no estoy editando, se refresca todo
  actualizar(estado) {
    const eraMiTurno = this.editable;
    this.estado = estado;
    this.editable = estado.turno === this.miId && estado.fase === 'jugando' && !estado.pausado;
    if (!this.editable || !eraMiTurno) this.reiniciar();
    else this.reconciliar();
  }

  reiniciar() {
    const e = this.estado;
    this.jugadas = e.mesa.map((j) => j.slice());
    // conserva el orden que hayas puesto en el atril; las fichas nuevas van al final
    const antes = this.mano || [];
    this.mano = antes.filter((f) => e.mano.some((x) => x.id === f.id)).map((f) => e.mano.find((x) => x.id === f.id))
      .concat(e.mano.filter((f) => !antes.some((x) => x.id === f.id)));
    this.deMano = new Set(e.mano.map((f) => f.id));
    this.sel = null;
    this.pintar();
  }

  /** Llega un estado nuevo en mitad de tu turno (has escondido o sacado una ficha, has robado…):
   *  se quitan las fichas que ya no son tuyas y se añaden las nuevas, sin perder lo que estabas montando. */
  reconciliar() {
    const e = this.estado, mias = new Map(e.mano.map((f) => [f.id, f]));
    const enMesa = new Set(e.mesa.flat().map((f) => f.id));
    const vale = (f) => mias.has(f.id) || enMesa.has(f.id);
    this.mano = this.mano.filter((f) => mias.has(f.id));
    this.jugadas = this.jugadas.map((j) => j.filter(vale)).filter((j) => j.length);
    const puestas = new Set([...this.mano, ...this.jugadas.flat()].map((f) => f.id));
    for (const f of e.mano) if (!puestas.has(f.id)) this.mano.push(f);
    this.deMano = new Set(e.mano.map((f) => f.id));
    if (this.sel && !puestas.has(this.sel.id) && !mias.has(this.sel.id)) this.sel = null;
    this.pintar();
  }

  get grupos() { return this.modoOrden ? gruposAtril(this.mano, this.modoOrden) : []; }

  // ---------------- mover fichas ----------------
  // Si sacas una ficha del medio de una escalera, la escalera se parte en dos (1234_678 → 1234 y 678)
  quitar(id, partir = true) {
    let i = this.mano.findIndex((x) => x.id === id);
    if (i >= 0) return this.mano.splice(i, 1)[0];
    for (let k = 0; k < this.jugadas.length; k++) {
      const j = this.jugadas[k];
      i = j.findIndex((x) => x.id === id);
      if (i < 0) continue;
      const eraEscalera = esEscalera(j);
      const f = j.splice(i, 1)[0];
      if (partir && eraEscalera && i > 0 && i < j.length) this.jugadas.splice(k, 1, j.slice(0, i), j.slice(i));
      return f;
    }
    return null;
  }

  // Si sueltas en una escalera una ficha que ya tiene (el mismo número y color), la escalera se parte en dos:
  // 12345678 + otro 5 → 12345 y 5678
  partirSiRepetida(jugada, f) {
    const sin = jugada.filter((x) => x !== f);
    if (esComodin(f) || !esEscalera(sin)) return false;
    const orden = ordenarJugada(sin);
    const s = orden.findIndex((x) => !esComodin(x) && x.n === f.n && x.c === f.c);
    if (s < 0) return false;
    const k = this.jugadas.indexOf(jugada);
    this.jugadas.splice(k, 1, orden.slice(0, s + 1), [f, ...orden.slice(s + 1)]);
    return true;
  }

  dondeEsta(id) {
    if (this.mano.some((x) => x.id === id)) return 'mano';
    return this.jugadas.findIndex((j) => j.some((x) => x.id === id));
  }

  // destino: { tipo: 'jugada', idx, pos } | { tipo: 'nueva' } | { tipo: 'mano', pos }
  // sinElla: la posición del destino se contó ya sin la ficha que se mueve (así lo hace la mesa 3D)
  soltarEn(destino, id = this.sel?.id, sinElla = false) {
    if (!id) return;
    if (!this.editable) { this.avisar('Ahora mismo solo puedes mirar: espera a tu turno.'); this.sel = null; return this.pintar(); }
    const desde = this.dondeEsta(id);
    if (destino.tipo === 'mano' && desde !== 'mano' && !this.deMano.has(id)) {
      this.avisar('Las fichas que ya estaban en la mesa no pueden volver a tu atril.');
      this.sel = null; return this.pintar();
    }
    // si se mueve dentro de la misma jugada, corregir el índice tras quitarla
    let pos = destino.pos;
    if (!sinElla && destino.tipo === 'jugada' && desde === destino.idx) { const i0 = this.jugadas[desde].findIndex((x) => x.id === id); if (pos != null && i0 < pos) pos--; }
    if (!sinElla && destino.tipo === 'mano' && desde === 'mano') { const i0 = this.mano.findIndex((x) => x.id === id); if (pos != null && i0 < pos) pos--; }
    const jugadaDestino = destino.tipo === 'jugada' ? this.jugadas[destino.idx] : null;
    const f = this.quitar(id, !(destino.tipo === 'jugada' && desde === destino.idx));
    if (!f) return;
    if (destino.tipo === 'jugada' && jugadaDestino) { jugadaDestino.splice(Math.min(pos ?? jugadaDestino.length, jugadaDestino.length), 0, f); this.partirSiRepetida(jugadaDestino, f); }
    else if (destino.tipo === 'nueva') this.jugadas.push([f]);
    else { this.mano.splice(pos ?? this.mano.length, 0, f); if (desde === 'mano') this.modoOrden = null; }
    this.sel = null;
    this.jugadas = this.jugadas.filter((j) => j.length);
    this.pintar();
  }

  /** Suelta varias fichas del atril a la vez (un grupo arrastrado entero). */
  soltarGrupo(destino, ids) {
    if (!this.editable || !ids?.length) return this.pintar();
    if (destino.tipo === 'mano') return this.pintar();
    const fichas = ids.map((id) => this.mano.find((x) => x.id === id)).filter(Boolean);
    this.mano = this.mano.filter((x) => !ids.includes(x.id));
    if (destino.tipo === 'jugada' && this.jugadas[destino.idx]) this.jugadas[destino.idx].splice(destino.pos ?? this.jugadas[destino.idx].length, 0, ...fichas);
    else this.jugadas.push(fichas);
    this.sel = null;
    this.pintar();
  }

  tocarFicha(id) {
    if (this.sel && this.sel.id === id) { this.sel = null; return this.pintar(); }
    if (this.sel) { // segunda ficha: poner la seleccionada delante de esta
      const d = this.dondeEsta(id);
      if (d === 'mano') return this.soltarEn({ tipo: 'mano', pos: this.mano.findIndex((x) => x.id === id) });
      return this.soltarEn({ tipo: 'jugada', idx: d, pos: this.jugadas[d].findIndex((x) => x.id === id) });
    }
    this.sel = { id };
    this.pintar();
  }

  // ---------------- arrastrar (ratón y dedo) ----------------
  empezar(e, id) {
    if (e.button > 0) return;
    this.arrastre = { id, x0: e.clientX, y0: e.clientY, activo: false, origen: e.currentTarget };
  }
  mover(e) {
    const a = this.arrastre;
    if (!a) return;
    if (!a.activo) {
      if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 7) return;
      if (!this.editable) { this.arrastre = null; return; }
      a.activo = true;
      a.fantasma = a.origen.cloneNode(true);
      a.fantasma.classList.add('fantasma');
      document.body.appendChild(a.fantasma);
      a.origen.classList.add('arrastrando');
    }
    a.fantasma.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -60%) rotate(-4deg) scale(1.12)`;
    this.marcarDestino(e.clientX, e.clientY);
  }
  destinoEn(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const jug = el.closest('.t-jugada');
    if (jug) {
      const idx = Number(jug.dataset.idx);
      const fichas = [...jug.querySelectorAll('.ficha')];
      let pos = fichas.length;
      for (let i = 0; i < fichas.length; i++) { const r = fichas[i].getBoundingClientRect(); if (x < r.left + r.width / 2) { pos = i; break; } }
      return { tipo: 'jugada', idx, pos, el: jug };
    }
    const atril = el.closest('#mano-tablero');
    if (atril) {
      const fichas = [...atril.querySelectorAll('.ficha:not(.arrastrando)')];
      let pos = this.mano.length;
      let mejor = Infinity;
      fichas.forEach((f, i) => { const r = f.getBoundingClientRect(); const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < mejor) { mejor = d; pos = x < r.left + r.width / 2 ? i : i + 1; } });
      return { tipo: 'mano', pos, el: atril };
    }
    if (el.closest('#jugadas')) return { tipo: 'nueva', el: $('jugadas') };
    return null;
  }
  marcarDestino(x, y) {
    document.querySelectorAll('.destino').forEach((d) => d.classList.remove('destino'));
    const d = this.destinoEn(x, y);
    if (d && d.el) d.el.classList.add('destino');
  }
  terminar(e) {
    const a = this.arrastre;
    if (!a) return;
    this.arrastre = null;
    document.querySelectorAll('.destino').forEach((d) => d.classList.remove('destino'));
    if (!a.activo) return; // fue un toque: lo gestiona el click
    a.fantasma.remove();
    a.origen.classList.remove('arrastrando');
    this.ignorarClick = true;
    setTimeout(() => { this.ignorarClick = false; }, 0);
    const d = this.destinoEn(e.clientX, e.clientY);
    if (d) this.soltarEn(d, a.id); else this.pintar();
  }
  cancelar() {
    const a = this.arrastre;
    this.arrastre = null;
    if (a && a.fantasma) { a.fantasma.remove(); a.origen.classList.remove('arrastrando'); }
  }

  confirmar() {
    if (!this.editable) return this.avisar('No es tu turno.');
    const mesa = this.jugadas.map(ordenarJugada);
    if (mesa.some((j) => j.length < 3 || !esJugadaValida(j))) return this.avisar('Las fichas con borde rojo no forman jugada: grupos o escaleras de 3 o más.');
    if (!this.jugadas.flat().some((f) => this.deMano.has(f.id))) return this.avisar('Pon al menos una ficha de tu atril.');
    this.alConfirmar(mesa.map((j) => j.map((f) => f.id)));
  }

  // ---------------- pintar ----------------
  botonFicha(f, extra) {
    const b = htmlFicha(f, extra);
    b.addEventListener('pointerdown', (e) => this.empezar(e, f.id));
    b.addEventListener('click', (e) => { e.stopPropagation(); if (!this.ignorarClick) this.tocarFicha(f.id); });
    return b;
  }

  pintarJugadores() {
    const e = this.estado;
    const cont = $('t-jugadores');
    cont.replaceChildren();
    e.jugadores.forEach((j) => {
      const d = document.createElement('div');
      d.className = 't-jugador' + (j.id === e.turno ? ' turno' : '');
      const av = document.createElement('div'); av.className = 't-av';
      const img = document.createElement('img'); img.src = this.retrato(j.personaje); img.alt = '';
      av.appendChild(img);
      if (j.id === e.turno) { const s = document.createElement('b'); s.className = 't-seg'; av.appendChild(s); }
      const n = document.createElement('span'); n.className = 't-nombre'; n.textContent = j.id === this.miId ? 'Tú' : j.nombre;
      const c = document.createElement('span'); c.className = 't-cuenta'; c.textContent = j.fichas;
      d.append(av, n, c);
      cont.appendChild(d);
    });
    $('t-pozo').textContent = e.pozo;
  }

  pintar() {
    this.pintarJugadores();
    const cont = $('jugadas');
    cont.replaceChildren();
    cont.classList.toggle('solo-mirar', !this.editable);
    this.jugadas.forEach((j, idx) => {
      const ok = j.length >= 3 && esJugadaValida(ordenarJugada(j));
      const div = document.createElement('div');
      div.className = 't-jugada' + (ok ? '' : ' mal');
      div.dataset.idx = idx;
      j.forEach((f) => div.appendChild(this.botonFicha(f, (this.sel?.id === f.id ? 'sel ' : '') + (this.deMano.has(f.id) ? 'nueva ' : '') + (ok ? '' : 'roja'))));
      div.addEventListener('click', (e) => { if (e.target === div) this.soltarEn({ tipo: 'jugada', idx }); });
      cont.appendChild(div);
    });
    if (!this.jugadas.length) { const v = document.createElement('p'); v.className = 't-vacia'; v.textContent = this.editable ? 'Arrastra aquí tus fichas para bajar (30 puntos la primera vez)' : 'La mesa está vacía'; cont.appendChild(v); }
    const mano = $('mano-tablero');
    mano.replaceChildren();
    this.mano.forEach((f) => mano.appendChild(this.botonFicha(f, this.sel?.id === f.id ? 'sel' : '')));
    const cambiado = this.jugadas.flat().some((f) => this.deMano.has(f.id));
    $('btn-confirmar').disabled = !this.editable || !cambiado;
    $('btn-deshacer').disabled = !this.editable || !cambiado;
    $('btn-robar-t').disabled = !this.editable || cambiado;
    $('btn-robar-t').title = this.estado.movido ? 'Pasar turno' : 'Robar ficha y pasar';
    $('aviso-tablero').textContent = !this.editable ? 'Turno de otro jugador: solo puedes mirar.' : (this.sel ? 'Toca dónde ponerla: una ficha, una jugada, el tapete (jugada nueva) o tu atril.' : '');
  }
}
