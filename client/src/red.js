// red.js — Conexión con el servidor. El cliente solo pide; el servidor decide.
import { io } from 'socket.io-client';

const CLAVE = 'rummikaos-sesion';

export class Red {
  constructor() {
    this.socket = io({ transports: ['websocket', 'polling'], reconnectionDelay: 800 });
    this.oyentes = {};
    for (const ev of ['sala', 'estado', 'evento', 'miradas', 'connect', 'disconnect']) {
      this.socket.on(ev, (d) => (this.oyentes[ev] || []).forEach((f) => f(d)));
    }
    this.socket.on('disconnect', () => { this.enSala = false; });
    this.enSala = false;
  }

  on(ev, f) { (this.oyentes[ev] ||= []).push(f); }

  pedir(ev, datos) {
    return new Promise((ok, mal) => {
      const t = setTimeout(() => mal(new Error('El servidor no responde.')), 6000);
      this.socket.emit(ev, datos, (r) => { clearTimeout(t); if (r && r.error) mal(new Error(r.error)); else ok(r || {}); });
    });
  }

  get sesion() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } }
  set sesion(v) { try { if (v) localStorage.setItem(CLAVE, JSON.stringify(v)); else localStorage.removeItem(CLAVE); } catch { /* modo privado */ } }

  async crear(nombre, personaje, acabado) { const r = await this.pedir('crear', { nombre, personaje, acabado }); this.guardar(r); return r; }
  async unirse(codigo, nombre, personaje, acabado) { const r = await this.pedir('unirse', { codigo, nombre, personaje, acabado }); this.guardar(r); return r; }
  async reconectar() {
    const s = this.sesion;
    if (!s) throw new Error('Sin sesión');
    const r = await this.pedir('reconectar', { codigo: s.codigo, secreto: s.secreto });
    this.enSala = true; this.id = r.id; this.codigo = r.codigo;
    return r;
  }
  guardar(r) { this.sesion = { codigo: r.codigo, secreto: r.secreto }; this.enSala = true; this.id = r.id; this.codigo = r.codigo; }
  olvidar() { this.sesion = null; this.enSala = false; }

  empezar() { return this.pedir('empezar'); }
  modo(m) { return this.pedir('modo', m); }
  duracion(d) { return this.pedir('duracion', d); }
  isla(accion, valor, que) { return this.pedir('isla', { accion, ...(valor != null ? { valor } : {}), ...(que ? { que } : {}) }); }
  jugar(mesa) { return this.pedir('jugar', mesa); }
  robar() { return this.pedir('robar'); }
  esconder(id) { return this.pedir('esconder', id); }
  sacar(id) { return this.pedir('sacar', id); }
  acusar(id) { return this.pedir('acusar', id); }
  espiar(lado) { return this.pedir('espiar', lado); }
  emote(nombre) { return this.pedir('emote', nombre); }
  // minijuegos: sin respuesta (pueden ser muchas pulsaciones por segundo)
  fiesta(accion, valor) { this.socket.emit('fiesta', valor != null ? { accion, valor } : { accion }); }
  // pelearse: sin respuesta (el servidor reenvía a todos)
  lanzar(d) { this.socket.emit('lanzar', d); }
  golpe(objetivo, como) { this.socket.emit('golpe', { objetivo, como }); }
  // la mirada va sin respuesta y como mucho 10 veces por segundo
  mirar(yaw, pitch, lean) {
    const t = performance.now();
    if (t - (this.ultMirada || 0) < 100) return;
    const r = (v) => Math.round(v * 1000) / 1000;
    const k = `${r(yaw)},${r(pitch)},${r(lean)}`;
    if (k === this.ultClave) return;
    this.ultMirada = t; this.ultClave = k;
    this.socket.volatile.emit('mirar', [r(yaw), r(pitch), r(lean)]);
  }
}
