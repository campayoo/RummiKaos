// index.js — Servidor HTTP + Socket.IO. Sirve el juego compilado (dist/) y gestiona las salas.
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { OBJETOS_LANZABLES } from './partida.js';
import { Salas } from './salas.js';
import { POR_DEFECTO } from '../client/src/personajes/catalogo.js';
import { limpiarNombre, personajeValido, acabadoValido, codigoValido, fichaValida, mesaValida, numero, crearLimitador } from './validar.js';

const PUERTO = Number(process.env.PORT) || 3000;
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  // Cabeceras de seguridad básicas
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'");
  next();
});
// el index.html nunca se guarda en caché: así, al actualizar el juego, nadie se queda con una versión vieja
app.use(express.static(path.join(raiz, 'dist'), { maxAge: '1h', index: 'index.html',
  setHeaders: (res, ruta) => { if (ruta.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
// Retratos, fondos y modelos: se sirven tal cual desde client/public (no se copian a dist).
app.use(express.static(path.join(raiz, 'client', 'public'), { maxAge: '1h', index: false }));
app.get('/salud', (_req, res) => res.json({ ok: true }));
// IPs de este ordenador en la red local, para que el anfitrión pueda invitar a los demás
app.get('/direccion', (_req, res) => {
  const ips = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  // primero las de casa o clase (192.168.x) y al final las de máquinas virtuales (VirtualBox usa 192.168.56.x)
  const nota = (ip) => (ip.startsWith('192.168.56.') ? 0 : ip.startsWith('192.168.') ? 2 : 1);
  res.json({ ips: ips.sort((a, b) => nota(b) - nota(a)) });
});

const http = createServer(app);
const io = new Server(http, {
  maxHttpBufferSize: 16 * 1024, // ningún mensaje legítimo pesa más
  pingInterval: 10000,
  pingTimeout: 8000,
  cors: { origin: false }
});
const salas = new Salas(io);

io.on('connection', (socket) => {
  const limite = crearLimitador({ capacidad: 30, porSegundo: 20 });
  let sala = null;
  let yo = null;

  // Envuelve cada manejador: límite de mensajes + nunca tumbar el servidor por un error
  const on = (evento, fn, coste = 1) => socket.on(evento, (...args) => {
    const resp = typeof args[args.length - 1] === 'function' ? args.pop() : () => {};
    if (!limite.permitir(coste)) { if (limite.abusando) socket.disconnect(true); return; }
    try { fn(args[0], resp); } catch (e) { console.error(`Error en "${evento}":`, e); resp({ error: 'Error interno.' }); }
  });
  const enPartida = () => sala && sala.partida && yo;
  const datos_modo = (d) => (d && ['rummikub', 'isla'].includes(d.modo) ? d.modo : undefined);

  on('crear', (datos, resp) => {
    if (sala) return resp({ error: 'Ya estás en una sala.' });
    const nombre = limpiarNombre(datos?.nombre);
    if (!nombre) return resp({ error: 'Escribe un nombre de al menos 2 letras.' });
    if (!personajeValido(datos?.personaje)) datos.personaje = POR_DEFECTO; // personaje de una versión vieja del juego
    const s = salas.crear();
    const r = salas.unirse(s.codigo, nombre, datos.personaje, socket.id, acabadoValido(datos?.acabado) ? datos.acabado : 'original');
    sala = r.sala; yo = r.jugador;
    socket.join(sala.codigo);
    resp({ codigo: sala.codigo, id: yo.id, secreto: yo.secreto });
    salas.enviarSala(sala);
  }, 5);

  on('unirse', (datos, resp) => {
    if (sala) return resp({ error: 'Ya estás en una sala.' });
    const nombre = limpiarNombre(datos?.nombre);
    if (!nombre) return resp({ error: 'Escribe un nombre de al menos 2 letras.' });
    if (!codigoValido(datos?.codigo)) return resp({ error: 'Ese código de sala no es válido.' });
    if (!personajeValido(datos?.personaje)) datos.personaje = POR_DEFECTO;
    const r = salas.unirse(datos.codigo.toUpperCase(), nombre, datos.personaje, socket.id, acabadoValido(datos?.acabado) ? datos.acabado : 'original');
    if (r.error) return resp({ error: r.error });
    sala = r.sala; yo = r.jugador;
    socket.join(sala.codigo);
    resp({ codigo: sala.codigo, id: yo.id, secreto: yo.secreto });
    salas.enviarSala(sala);
  }, 5);

  on('reconectar', (datos, resp) => {
    if (sala || !codigoValido(datos?.codigo)) return resp({ error: 'No se puede reconectar.' });
    const r = salas.reconectar(datos.codigo.toUpperCase(), datos.secreto, socket.id);
    if (!r) return resp({ error: 'No se puede reconectar.' });
    sala = r.sala; yo = r.jugador;
    socket.join(sala.codigo);
    resp({ codigo: sala.codigo, id: yo.id });
    salas.enviarSala(sala);
    salas.enviarEstado(sala);
  }, 5);

  on('empezar', (_d, resp) => {
    if (!sala || !yo) return resp({ error: 'No estás en una sala.' });
    const err = salas.empezar(sala, yo.id, datos_modo(_d));
    resp(err ? { error: err } : { ok: true });
    salas.enviarSala(sala);
  }, 5);

  on('modo', (m, resp) => {
    if (!sala || !yo || sala.partida || sala.anfitrion !== yo.id || !['rummikub', 'isla'].includes(m)) return resp({ error: 'No se puede cambiar el modo.' });
    sala.modo = m; resp({ ok: true }); salas.enviarSala(sala);
  }, 2);
  // duración de la Isla Fiesta: corta, normal o larga
  on('duracion', (d, resp) => {
    if (!sala || !yo || sala.partida || sala.anfitrion !== yo.id || !['corta', 'normal', 'larga'].includes(d)) return resp({ error: 'No se puede cambiar la duración.' });
    sala.duracion = d; resp({ ok: true }); salas.enviarSala(sala);
  }, 2);
  // Isla Fiesta: tirar los dados cuando te toca
  on('isla', (d, resp) => {
    if (!enPartida() || sala.partida.modo !== 'isla' || !d || typeof d !== 'object') return resp({ error: 'Ahora no.' });
    const k = Number.isInteger(d.valor) ? d.valor : -1;
    if (d.accion === 'tirar') resp({ ok: sala.partida.tirar(yo.id) });
    else if (d.accion === 'votar') resp({ ok: sala.partida.votar(yo.id, k) });
    else if (d.accion === 'usar') resp({ ok: sala.partida.usar(yo.id, k) });
    // contestar a lo que pide la isla: camino, cofre, objeto, respuesta, cara o cruz… o el error (ms) del desafío
    else if (d.accion === 'responder' && typeof d.que === 'string') resp({ ok: sala.partida.responder(yo.id, d.que, d.que === 'desafio' ? (Number.isFinite(d.valor) ? Math.min(9999, Math.max(0, d.valor)) : 9999) : k) });
    else resp({ error: 'Ahora no.' });
  });
  on('jugar', (mesa, resp) => {
    if (!enPartida() || !mesaValida(mesa)) return resp({ error: 'Jugada no válida.' });
    resp({ ok: sala.partida.jugar(yo.id, mesa) });
  }, 3);
  on('robar', (_d, resp) => { if (enPartida()) resp({ ok: sala.partida.robarOPasar(yo.id) }); });
  on('esconder', (id, resp) => { if (enPartida() && fichaValida(id)) resp({ ok: sala.partida.esconder(yo.id, id) }); else resp({ error: 'No se puede esconder esa ficha.' }); });
  on('sacar', (id, resp) => { if (enPartida() && fichaValida(id)) resp({ ok: sala.partida.sacarDeLaManga(yo.id, id) }); else resp({ error: 'No se puede sacar esa ficha.' }); });
  on('acusar', (objetivo, resp) => { if (enPartida() && typeof objetivo === 'string' && objetivo.length <= 32) resp({ ok: sala.partida.acusar(yo.id, objetivo) }); });
  on('espiar', (lado, resp) => { if (enPartida() && (lado === 1 || lado === -1)) resp({ ok: sala.partida.espiar(yo.id, lado) }); });
  on('emote', (nombre, resp) => { if (enPartida() && typeof nombre === 'string') resp({ ok: sala.partida.emote(yo.id, nombre) }); });
  // Minijuegos: «pulsar» puede llegar muchas veces por segundo (coste bajo, sin respuesta)
  on('fiesta', (d) => {
    if (!enPartida() || !d || typeof d !== 'object') return;
    if (d.accion === 'pulsar') sala.partida.accionFiesta(yo.id, 'pulsar', numero(d.valor) ? d.valor : undefined);
    else if (d.accion === 'elegir' && Number.isInteger(d.valor)) sala.partida.accionFiesta(yo.id, 'elegir', d.valor);
    else if (d.accion === 'listo') sala.partida.accionFiesta(yo.id, 'listo');
  }, 0.5);
  // Pelearse: tirar cosas de la taberna y darse golpes (solo es para reírse)
  const vec = (v, m) => Array.isArray(v) && v.length === 3 && v.every((x) => numero(x) && Math.abs(x) <= m);
  on('lanzar', (d) => {
    if (!enPartida() || !d || typeof d !== 'object' || !(typeof d.objeto === 'string' && /^[a-z]+:\d{1,2}$/.test(d.objeto) && OBJETOS_LANZABLES.includes(d.objeto.split(':')[0])) || !vec(d.desde, 10) || !vec(d.vel, 30)) return;
    sala.partida.lanzar(yo.id, { objeto: d.objeto, desde: d.desde.map(Number), vel: d.vel.map(Number) });
  });
  on('golpe', (d) => {
    if (!enPartida() || !d || typeof d.objetivo !== 'string' || d.objetivo.length > 32 || !['puño', 'objeto'].includes(d.como)) return;
    sala.partida.golpear(yo.id, d.objetivo, d.como);
  });
  // La mirada llega muy a menudo: coste bajo, sin respuesta
  on('mirar', (d) => { if (enPartida() && Array.isArray(d) && d.length === 3 && d.every(numero)) sala.partida.mirar(yo.id, d[0], d[1], d[2]); }, 0.25);

  socket.on('disconnect', () => { if (sala && yo) salas.salir(sala, yo.id); });
});

http.listen(PUERTO, () => console.log(`🎲 RummiKaos en http://localhost:${PUERTO}`));
