// tablero3d.js — Jugar directamente sobre la mesa 3D: la cámara se pone encima de la mesa, tus fichas se tumban
// en tu lado del tapete y se arrastran (o se tocan) para formar jugadas. Las reglas y el envío al servidor
// son los del Tablero de siempre; aquí solo cambia cómo se ve y cómo se tocan las fichas.
import * as THREE from 'three';
import { Tablero, ordenarJugada } from './tablero.js';
import { esJugadaValida } from '../../server/reglas.js';

export class Tablero3D extends Tablero {
  constructor(opciones, mundo) {
    super(opciones);
    this.mundo = mundo;
    this.fichas = mundo.fichas;
    this.rayo = new THREE.Raycaster();
    this.toque = null;
    this.abierto = false;
  }

  abrir(estado, miId) {
    this.abierto = true;
    this.fichas.entrarModoMesa();
    this.mundo.modoMesa(true);
    this.mundo.manejador = this; // el ratón/dedo sobre la escena es para mover fichas, no la cámara
    super.abrir(estado, miId);
  }

  cerrar() {
    if (!this.abierto) return;
    this.abierto = false;
    this.toque = null;
    this.fichas.hover = null;
    this.mundo.renderer.domElement.style.cursor = '';
    this.mundo.manejador = null;
    this.mundo.modoMesa(false);
    this.fichas.salirModoMesa();
    if (this.estado) this.mundo.pintar(this.estado);
  }

  // ---------------- pintar en 3D ----------------
  pintar(destino = null) {
    this.pintarJugadores();
    const malas = new Set();
    this.jugadas.forEach((j, idx) => { if (!(j.length >= 3 && esJugadaValida(ordenarJugada(j)))) malas.add(idx); });
    const nuevas = new Set(this.jugadas.flat().filter((f) => this.deMano.has(f.id)).map((f) => f.id));
    this.fichas.pintarTablero(this.jugadas, this.mano, { sel: this.sel?.id, malas, nuevas, destino, grupos: this.editable ? this.grupos : [], levantadas: new Set(this.toque?.grupo || []) });
    const cambiado = nuevas.size > 0;
    const $ = (id) => document.getElementById(id);
    $('btn-confirmar').disabled = !this.editable || !cambiado;
    $('btn-deshacer').disabled = !this.editable || !cambiado;
    $('btn-robar-t').disabled = !this.editable || cambiado;
    $('btn-robar-t').title = this.estado.movido ? 'Pasar turno' : 'Robar ficha y pasar';
    $('aviso-tablero').textContent = !this.editable ? 'Turno de otro jugador: solo puedes mirar la mesa.'
      : this.sel ? 'Toca dónde ponerla: junto a otra ficha, en un hueco libre del tapete (jugada nueva) o en tu fila.'
        : (!this.jugadas.length ? 'Arrastra tus fichas al centro de la mesa para bajar (30 puntos la primera vez).' : 'Arrastra las fichas para formar grupos o escaleras de 3 o más.')
          + (this.editable && this.grupos.length ? ' Mantén pulsada una ficha con borde turquesa para mover el grupo entero.' : '');
  }

  // ---------------- ratón y dedo (llamado desde Mundo) ----------------
  rayoDesde(e) {
    this.rayo.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), this.mundo.camera);
    return this.rayo;
  }

  down(e) {
    const r = this.rayoDesde(e);
    const id = this.fichas.fichaBajo(r);
    const t = this.toque = { id, x0: e.clientX, y0: e.clientY, activo: false };
    // mantener pulsada una ficha de un grupo del atril = coger el grupo entero
    const grupo = id && this.editable && this.mano.some((f) => f.id === id) ? this.fichas.grupoDe(id) : null;
    if (grupo) {
      t.espera = setTimeout(() => {
        if (this.toque !== t || t.activo) return;
        t.grupo = grupo; t.activo = true;
        t.mallas = grupo.map((g) => this.fichas.obtener({ id: g }));
        t.mallas.forEach((m) => { m.userData.arrastrando = true; m.userData.arrastre = m.position.clone(); });
        this.mundo.renderer.domElement.style.cursor = 'grabbing';
        this.sel = null;
        this.pintar();
        navigator.vibrate?.(30);
      }, 380);
    }
  }

  move(e) {
    const t = this.toque;
    if (!t) {
      // sin pulsar: la ficha bajo el ratón se levanta un poco y el cursor cambia (se puede coger)
      if (e.pointerType !== 'mouse') return;
      const id = this.fichas.fichaBajo(this.rayoDesde(e));
      const movible = id && this.editable && (this.mano.some((f) => f.id === id) || this.deMano.has(id) || this.jugadas.some((j) => j.some((f) => f.id === id)));
      this.fichas.hover = movible ? id : null;
      this.mundo.renderer.domElement.style.cursor = movible ? 'grab' : '';
      return;
    }
    if (!t.id) return;
    if (!t.activo) {
      if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 7) return;
      clearTimeout(t.espera);
      if (!this.editable) { this.toque = null; this.avisar('Ahora mismo solo puedes mirar: espera a tu turno.'); return; }
      t.activo = true;
      t.malla = this.fichas.obtener({ id: t.id });
      t.malla.userData.arrastrando = true;
      t.malla.userData.arrastre = t.malla.position.clone();
      this.fichas.hover = null;
      this.mundo.renderer.domElement.style.cursor = 'grabbing';
      this.sel = null;
    }
    const p = this.fichas.puntoMesa(this.rayoDesde(e));
    if (!p) return;
    if (t.grupo) {
      // el grupo entero en fila, siguiendo al dedo
      const paso = this.fichas.huecos.pasoM || 0.1;
      // (la ficha no salta al dedo: se desliza hacia él, ver Fichas3D.update)
      t.mallas.forEach((m, k) => { (m.userData.arrastre ??= new THREE.Vector3()).set(p.x + (k - (t.mallas.length - 1) / 2) * paso, p.y + 0.06, p.z); });
    } else t.malla.userData.arrastre.set(p.x, p.y + 0.06, p.z);
    const d = this.fichas.destinoEn(p);
    if (JSON.stringify(d) !== JSON.stringify(t.destino)) { t.destino = d; this.pintarSinMover(d, t.id); }
  }

  // repinta las demás fichas (para que se aparten) sin mover la que llevas en la mano
  pintarSinMover(destino) { this.pintar(destino); }

  up(e) {
    const t = this.toque;
    this.toque = null;
    if (!t) return;
    this.mundo.renderer.domElement.style.cursor = '';
    clearTimeout(t.espera);
    if (t.grupo) {
      t.mallas.forEach((m) => { m.userData.arrastrando = false; });
      const d = this.fichas.destinoEn(this.fichas.puntoMesa(this.rayoDesde(e)));
      if (d && Math.hypot(e.clientX - t.x0, e.clientY - t.y0) > 12) this.soltarGrupo(d, t.grupo); else this.pintar();
      return;
    }
    if (t.activo) {
      t.malla.userData.arrastrando = false;
      const d = this.fichas.destinoEn(this.fichas.puntoMesa(this.rayoDesde(e)));
      if (d) this.soltarEn(d, t.id); else this.pintar();
      return;
    }
    // un toque
    if (t.id) return this.tocarFicha(t.id);
    if (this.sel) {
      const d = this.fichas.destinoEn(this.fichas.puntoMesa(this.rayoDesde(e)));
      if (d) this.soltarEn(d);
    }
  }

  cancel() {
    const t = this.toque;
    this.toque = null;
    if (!t) return;
    clearTimeout(t.espera);
    if (t.mallas) t.mallas.forEach((m) => { m.userData.arrastrando = false; });
    if (t.malla) t.malla.userData.arrastrando = false;
    if (t.malla || t.mallas) this.pintar();
  }

  // el Tablero 2D escucha el ratón en toda la ventana: aquí no hace falta
  mover() {}
  terminar() {}
  cancelar() {}
}
