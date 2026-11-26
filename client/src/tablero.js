// tablero.js — Editor para mover fichas (tocar ficha → tocar destino). Funciona igual con ratón y con dedo.
// Solo prepara la propuesta: el servidor es quien decide si la jugada vale.
import { esJugadaValida, esGrupo, esComodin } from '../../server/reglas.js';

const $ = (id) => document.getElementById(id);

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
  b.className = `ficha ${f.c} ${extra}`;
  b.textContent = f.n === 0 ? '☺' : String(f.n);
  b.dataset.id = f.id;
  b.setAttribute('aria-label', f.n === 0 ? 'Comodín' : `${f.n} ${{ r: 'rojo', b: 'azul', o: 'naranja', k: 'negro' }[f.c]}`);
  return b;
}

export class Tablero {
  constructor({ alConfirmar, avisar }) {
    this.alConfirmar = alConfirmar;
    this.avisar = avisar;
    this.sel = null; // { id, desde: 'mano' | índice de jugada }
    $('btn-nueva').onclick = () => this.nuevaJugada();
    $('btn-deshacer').onclick = () => this.reiniciar();
    $('btn-ordenar-n').onclick = () => { this.mano.sort((a, b) => a.n - b.n || a.c.localeCompare(b.c)); this.pintar(); };
    $('btn-ordenar-c').onclick = () => { this.mano.sort((a, b) => a.c.localeCompare(b.c) || a.n - b.n); this.pintar(); };
    $('btn-confirmar').onclick = () => this.confirmar();
    $('mano-tablero').onclick = (e) => { if (e.target === $('mano-tablero')) this.devolverAMano(); };
  }

  abrir(estado) {
    this.estado = estado;
    this.reiniciar();
  }

  reiniciar() {
    const e = this.estado;
    this.jugadas = e.mesa.map((j) => j.slice());
    this.mano = e.mano.slice();
    this.deMano = new Set(e.mano.map((f) => f.id));
    this.sel = null;
    this.pintar();
  }

  tomar(id, desde) {
    if (this.sel && this.sel.id === id) { this.sel = null; return this.pintar(); }
    if (this.sel) return this.colocarAntes(id);
    this.sel = { id, desde };
    this.pintar();
  }

  sacarSeleccion() {
    const { id, desde } = this.sel;
    let f;
    if (desde === 'mano') { const i = this.mano.findIndex((x) => x.id === id); f = this.mano.splice(i, 1)[0]; }
    else { const j = this.jugadas[desde]; const i = j.findIndex((x) => x.id === id); f = j.splice(i, 1)[0]; }
    this.sel = null;
    return f;
  }

  colocarAntes(idDestino) {
    const jIdx = this.jugadas.findIndex((j) => j.some((x) => x.id === idDestino));
    if (jIdx < 0) { // tocar una ficha de la mano con otra seleccionada → cambiar selección
      this.sel = { id: idDestino, desde: 'mano' }; return this.pintar();
    }
    const f = this.sacarSeleccion();
    const j = this.jugadas[jIdx];
    j.splice(j.findIndex((x) => x.id === idDestino), 0, f);
    this.limpiar(); this.pintar();
  }

  alFinal(jIdx) {
    if (!this.sel) return;
    const f = this.sacarSeleccion();
    this.jugadas[jIdx].push(f);
    this.limpiar(); this.pintar();
  }

  nuevaJugada() {
    if (!this.sel) return this.avisar('Primero toca una ficha.');
    const f = this.sacarSeleccion();
    this.jugadas.push([f]);
    this.limpiar(); this.pintar();
  }

  devolverAMano() {
    if (!this.sel || this.sel.desde === 'mano') return;
    if (!this.deMano.has(this.sel.id)) { this.avisar('Las fichas que ya estaban en la mesa no pueden volver a tu mano.'); return; }
    this.mano.push(this.sacarSeleccion());
    this.limpiar(); this.pintar();
  }

  limpiar() { this.jugadas = this.jugadas.filter((j) => j.length); }

  confirmar() {
    const mesa = this.jugadas.map(ordenarJugada);
    if (mesa.some((j) => j.length < 3 || !esJugadaValida(j))) return this.avisar('Hay jugadas en rojo: cada una debe ser un grupo o una escalera de 3 o más.');
    this.alConfirmar(mesa.map((j) => j.map((f) => f.id)));
  }

  pintar() {
    const cont = $('jugadas');
    cont.replaceChildren();
    this.jugadas.forEach((j, idx) => {
      const div = document.createElement('div');
      div.className = 'jugada ' + (j.length >= 3 && esJugadaValida(ordenarJugada(j)) ? 'ok' : 'mal');
      j.forEach((f) => {
        const b = htmlFicha(f, (this.sel && this.sel.id === f.id ? 'sel ' : '') + (this.deMano.has(f.id) ? 'nueva' : ''));
        b.onclick = () => this.tomar(f.id, idx);
        div.appendChild(b);
      });
      const mas = document.createElement('button');
      mas.className = 'mas'; mas.textContent = '+'; mas.setAttribute('aria-label', 'Poner al final');
      mas.onclick = () => this.alFinal(idx);
      div.appendChild(mas);
      cont.appendChild(div);
    });
    const mano = $('mano-tablero');
    mano.replaceChildren();
    this.mano.forEach((f) => {
      const b = htmlFicha(f, this.sel && this.sel.id === f.id ? 'sel' : '');
      b.onclick = (e) => { e.stopPropagation(); this.tomar(f.id, 'mano'); };
      mano.appendChild(b);
    });
    $('aviso-tablero').textContent = this.sel ? 'Ahora toca dónde ponerla (una ficha, «+» o «Nueva jugada»). Toca tu mano para devolverla.' : '';
  }
}
