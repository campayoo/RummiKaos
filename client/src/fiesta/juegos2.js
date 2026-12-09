// juegos2.js — Los minijuegos 17 a 32 en el cliente: su ficha (nombre, reglas, mando), su decorado 3D,
// lo que se mueve cada fotograma y sus rótulos. Las reglas de verdad están en server/fiesta2.js.
import * as THREE from 'three';
import { std, malla, caja, bola, cilindro, luzMat } from './escenario.js';
import {
  posCarro, finalCarro, MS_CARRO, alturaCaida, MS_CAIDA, posBolos, bolosDerribados, MS_CARRERA_RANA, saltoRana,
  GIRO_RULETA, SECTORES_RULETA, META_CARACOL, META_REMO
} from '../../../server/fiesta2.js';

const TINTA = '#f2e6d6', SUAVE = '#a8998a', AMBAR = '#e3a33b', ROJO = '#e0533f';
const FUENTE = "'Big Shoulders Display', 'Arial Narrow', sans-serif";

export const META2 = {
  cohete: { n: 17, nombre: 'Cohete de gaseosa', reglas: 'Agita tu botella de gaseosa sin parar. Al final sale disparada: la que más se haya agitado, más alto llega.', pasos: ['Machaca Espacio para agitar la botella.', 'Cuanto más la agites, más presión.', 'Al final despegan: la más alta gana.'], control: 'machacar', controles: 'Espacio o el botón, sin parar', color: '#3fb0c8', ayuda: 'AGITA' },
  comilona: { n: 18, nombre: 'Comilona de churros', reglas: 'Come churros sin parar. Pero cuando salga la guindilla, ni se te ocurra morder: te enchilas y pierdes un rato.', pasos: ['Machaca para comer churros.', 'Si se enciende la guindilla, ¡para!', 'Si muerdes con guindilla, te enchilas.'], control: 'machacar', controles: 'Espacio o el botón, sin parar… casi', color: '#c8642a', ayuda: 'COME' },
  caracoles: { n: 19, nombre: 'Carrera de caracoles', reglas: 'Lleva a tu caracol hasta la meta pulsando a buen ritmo. Si pulsas demasiado rápido, resbala y se para un momento.', pasos: ['Pulsa a un ritmo constante.', 'Demasiado rápido y el caracol resbala.', 'El primero en llegar a la meta gana.'], control: 'machacar', controles: 'Espacio o el botón, con ritmo', color: '#8ab04a', ayuda: 'CON RITMO' },
  remo: { n: 20, nombre: 'Regata de barreños', reglas: 'Dos contra dos, cada pareja en su barreño. Remad juntos: el barreño que llegue antes a la otra orilla gana.', pasos: ['Vais por parejas: mira tu equipo.', 'Machaca para remar.', 'El primer barreño en llegar gana.'], control: 'machacar', controles: 'Espacio o el botón, sin parar', color: '#3f8fd6', ayuda: 'REMA' },
  pesca: { n: 21, nombre: 'Pesca rápida', reglas: 'El corcho se hundirá tres veces. Tira de la caña en cuanto se hunda. Si tiras antes, se te engancha y pierdes tiempo.', pasos: ['Mira el corcho de tu caña.', 'Cuando se hunda, ¡tira!', 'Tres picadas: gana el más rápido.'], control: 'una', controles: 'Espacio o el botón, cuando pique', color: '#2a8ab0', ayuda: 'ESPERA A QUE PIQUE' },
  aparcar: { n: 22, nombre: 'Aparca el carrito', reglas: 'Tu carrito de la compra va cada vez más rápido hacia la pared. Frena para dejarlo lo más cerca posible… sin chocar.', pasos: ['El carrito acelera hacia la pared.', 'Pulsa para frenar (derrapa un poco).', 'El más cerca sin chocar gana.'], control: 'una', controles: 'Espacio o el botón, una vez', color: '#c8a03a', ayuda: 'FRENA A TIEMPO' },
  paracaidas: { n: 23, nombre: 'Paracaídas', reglas: 'Saltáis todos a la vez. Abre el paracaídas lo más tarde posible. Si lo abres demasiado tarde… chof.', pasos: ['Caes cada vez más rápido.', 'Pulsa para abrir el paracaídas.', 'Gana quien lo abra más abajo sin estamparse.'], control: 'una', controles: 'Espacio o el botón, una vez', color: '#5a9ad8', ayuda: 'AGUANTA…' },
  bolos: { n: 24, nombre: 'Bolos de botellas', reglas: 'La flecha va y viene por la pista. Lanza cuando apunte al centro para tirar todas las botellas. Dos tiradas.', pasos: ['La flecha va de lado a lado.', 'Lanza cuando esté en el centro.', 'Dos tiradas: suma los bolos.'], control: 'una', controles: 'Espacio o el botón para lanzar', color: '#d8a03a', ayuda: 'AL CENTRO' },
  salto: { n: 25, nombre: 'Salto de rana', reglas: 'Tu personaje corre hacia el foso. Bate justo antes de la línea: cuanto más cerca, más lejos saltas. Si la pisas, nulo.', pasos: ['Corres solo hacia la línea.', 'Pulsa justo antes de pisarla.', 'Si la pisas, el salto es nulo.'], control: 'una', controles: 'Espacio o el botón, una vez', color: '#6ab04a', ayuda: 'BATE EN LA LÍNEA' },
  ruleta: { n: 26, nombre: 'La ruleta', reglas: 'Cada uno tiene su ruleta con puntos. Párala cuando quieras… y que la suerte decida dónde se queda.', pasos: ['Tu ruleta gira sin parar.', 'Pulsa para frenarla.', 'Se queda donde quiera: suerte.'], control: 'una', controles: 'Espacio o el botón, una vez', color: '#c8242e', ayuda: 'PÁRALA' },
  puertas: { n: 27, nombre: 'Tres puertas', reglas: 'Tres rondas. En cada una, elige una puerta: detrás hay 1 punto, 3 puntos… o una trampa. Pura suerte.', pasos: ['Elige una puerta: 1, 2 o 3.', 'Detrás hay 1, 3… o una trampa.', 'Tres rondas: suma los puntos.'], control: 'numeros:3', controles: 'Pulsa 1, 2 o 3 o toca la puerta', color: '#8a5ac8', ayuda: 'ELIGE PUERTA' },
  sumas: { n: 28, nombre: 'Cuentas de taberna', reglas: 'Sale una cuenta. Elige el resultado bueno entre cuatro. Cuanto antes aciertes, más puntos.', pasos: ['Sale una cuenta en la pizarra.', 'Elige el resultado con 1 a 4.', 'Seis cuentas: rápido y sin fallar.'], control: 'numeros:4', controles: 'Pulsa 1 a 4 o toca la respuesta', color: '#3aa86a', ayuda: 'HAZ LA CUENTA' },
  sombras: { n: 29, nombre: '¿De quién es la sombra?', reglas: 'Sale la sombra de un cliente de la taberna. ¿Quién es? Elige entre cuatro.', pasos: ['Sale una sombra.', 'Elige quién es con 1 a 4.', 'Cinco sombras: cuanto antes, mejor.'], control: 'numeros:4', controles: 'Pulsa 1 a 4 o toca la respuesta', color: '#5a5a7a', ayuda: '¿QUIÉN ES?' },
  cuantas: { n: 30, nombre: '¿Cuántas fichas?', reglas: 'Cae un montón de fichas y se ve solo un momento. ¿Cuántas había? Elige entre cuatro.', pasos: ['Cae un montón de fichas.', 'Se tapa enseguida: cuenta rápido.', 'Elige cuántas había con 1 a 4.'], control: 'numeros:4', controles: 'Pulsa 1 a 4 o toca la respuesta', color: '#e8902a', ayuda: 'CUENTA RÁPIDO' },
  mayor: { n: 31, nombre: 'Mayor o menor', reglas: 'Sale una carta. ¿La siguiente será mayor o menor? Seis cartas seguidas.', pasos: ['Mira la carta que hay a la vista.', '1 = la siguiente será mayor, 2 = menor.', 'Seis cartas: acierta y rápido.'], control: 'numeros:2', controles: 'Pulsa 1 (mayor) o 2 (menor)', color: '#2a6a8a', ayuda: '¿MAYOR O MENOR?' },
  falta: { n: 32, nombre: '¿Quién falta?', reglas: 'Cinco clientes posan un momento. Luego uno se va. ¿Quién se ha ido?', pasos: ['Fíjate en los cinco.', 'Uno se va sin avisar.', 'Elige quién falta con 1 a 4.'], control: 'numeros:4', controles: 'Pulsa 1 a 4 o toca la respuesta', color: '#a8582a', ayuda: '¿QUIÉN SE FUE?' }
};
export const PULSAR2 = ['cohete', 'comilona', 'caracoles', 'remo', 'pesca', 'aparcar', 'paracaidas', 'bolos', 'salto', 'ruleta'];
export const ELEGIR2 = { puertas: 3, sumas: 4, sombras: 4, cuantas: 4, mayor: 2, falta: 4 };
export const BOTON2 = { cohete: 'AGITAR', comilona: 'COMER', caracoles: 'AVANZAR', remo: 'REMAR', pesca: 'TIRAR', aparcar: 'FRENAR', paracaidas: 'ABRIR', bolos: 'LANZAR', salto: 'SALTAR', ruleta: 'PARAR' };
const MACHACAR = ['cohete', 'comilona', 'caracoles', 'remo'];
const QUIZ = ['sumas', 'sombras', 'cuantas', 'mayor', 'falta'];

// ---------------------------------------------------------------- piezas comunes del decorado
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function lienzoTex(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return { c, g: c.getContext('2d'), tex };
}
function agua(s, w, d, color = '#1f5a7a') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, 40, 20), std(color, 0.15, 0.1, { transparent: true, opacity: 0.92 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.06; m.receiveShadow = true; s.add(m); return m;
}
function ondear(m, t, a = 0.05) {
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.3 + t * 2) * a + Math.cos(p.getY(i) * 1.7 + t * 1.6) * a);
  p.needsUpdate = true;
}
function franjaMeta(s, x, ancho = 5, y = 0.13) {
  const { c, g, tex } = lienzoTex(64, 256);
  for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 4; xx++) { g.fillStyle = (xx + yy) % 2 ? '#e8e2d6' : '#111'; g.fillRect(xx * 16, yy * 16, 16, 16); }
  tex.needsUpdate = true; void c;
  const meta = new THREE.Mesh(new THREE.PlaneGeometry(0.6, ancho), new THREE.MeshBasicMaterial({ map: tex })); meta.rotation.x = -Math.PI / 2; meta.position.set(x, y, 0); s.add(meta);
  return meta;
}
const carril = (i, n = 4, sep = 1.25) => -((n - 1) / 2) * sep + i * sep;
/** Plató de concurso: cuatro atriles con su luz y una pantalla grande al fondo. */
function concurso(E, color) {
  const s = E.scene;
  const fondo = caja(13, 5.2, 0.3, std('#16121a', 0.5, 0.3), 0.1); fondo.position.set(0, 3.2, -3.6); s.add(fondo);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.08, 0.1), luzMat(color, 2)); marco.position.set(0, 0.62, -3.42); s.add(marco);
  const marco2 = marco.clone(); marco2.position.y = 5.8; s.add(marco2);
  E.paneles = [];
  E.lista.forEach((m, i) => {
    const x = (i - (E.lista.length - 1) / 2) * 2.3;
    const atril = caja(1.4, 0.7, 0.9, std('#221c24', 0.4, 0.4), 0.12); atril.position.set(x, 0.35, 1.2); s.add(atril);
    const luz = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.05), luzMat(m.color, 1.4)); luz.position.set(x, 0.58, 1.66); s.add(luz);
    E.cosas['atril' + i] = luz;
    m.raiz.position.set(x, 0, 0.35); m.raiz.rotation.y = 0; m.poner('mirar', 0);
  });
  E.mirar(V(0, 2.3, 9.4), V(0, 2.95, 0));
}

// ---------------------------------------------------------------- los minijuegos
export const JUEGOS2C = {
  // ============================================ COHETE
  cohete: {
    montar(E) {
      const s = E.scene;
      const mesa = caja(10.5, 0.2, 2, std('#3a2618', 0.6), 0.05); mesa.position.set(0, 1, 0.8); s.add(mesa);
      for (const x of [-4.8, 4.8]) { const p = cilindro(0.1, 0.1, 1, std('#1a120c', 0.5)); p.position.set(x, 0.5, 0.8); s.add(p); }
      E.lista.forEach((m, i) => {
        const x = (i - 1.5) * 2.5, g = new THREE.Group(); g.position.set(x, 1.1, 0.8);
        const vid = std(['#7ad0a0', '#a0d8f0', '#f0d070', '#f0a0a0'][i], 0.12, 0.1, { transparent: true, opacity: 0.8 });
        const cuerpo = malla(new THREE.CylinderGeometry(0.28, 0.3, 1.1, 24), vid); cuerpo.position.y = 0.55; g.add(cuerpo);
        const cuello = malla(new THREE.CylinderGeometry(0.1, 0.27, 0.45, 24), vid); cuello.position.y = 1.32; g.add(cuello);
        const tapon = malla(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 16), std(m.color, 0.4)); tapon.position.y = 1.58; g.add(tapon);
        const etiqueta = malla(new THREE.CylinderGeometry(0.305, 0.305, 0.35, 24, 1, true), std('#f2ece2', 0.6)); etiqueta.position.y = 0.5; g.add(etiqueta);
        s.add(g); E.cosas['bot' + i] = g; E.cosas['tapon' + i] = tapon;
        m.raiz.position.set(x, 0.55, -0.5); m.poner('pulsar', 0);
      });
      E.mirar(V(0, 4.2, 10), V(0, 1.8, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, yo = F.yo();
      d.ritmo ??= {};
      d.jugadores.forEach((j, i) => {
        const g = E.cosas['bot' + i]; if (!g) return;
        const n = Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0);
        const r = d.ritmo[j.id] ??= { n: 0, v: 0 };
        r.v = r.v * 0.92 + Math.max(0, n - r.n) * 0.5; r.n = n;
        if (d.lanzado) {
          const q = (ahora - d.lanzado) / 1000, h = Math.min(q, 2.2) * (n * 0.04) * 2.2;
          g.position.y = 1.1 + h; g.rotation.z = Math.sin(q * 10 + i) * 0.05;
          if (q < 2.2 && Math.random() < 0.6) E.chispas.explosion(g.position.clone().add(V(0, -0.1, 0)), 2, 1.2);
        } else { g.rotation.z = Math.sin(t * 40 + i) * Math.min(0.25, r.v * 0.05); g.position.y = 1.1 + Math.abs(Math.sin(t * 30)) * Math.min(0.08, r.v * 0.01); }
      });
    },
    demo(F, t) { d0(F).forEach((j, i) => { const g = F.esc.cosas['bot' + i]; if (g) g.rotation.z = Math.sin(t * 40 + i) * 0.12; }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => `${Math.round(Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0)) * 6} m`);
      F.ayuda(META2.cohete.ayuda);
    },
    revelar(F, d) { d.lanzado = performance.now(); F.esc.sacudir(0.2); d.jugadores.forEach((j) => { d.pulsos[j.id] = Math.max(d.pulsos[j.id] || 0); }); },
    finTitulo: () => '¡Despegue!'
  },

  // ============================================ COMILONA
  comilona: {
    montar(E) {
      const s = E.scene;
      const mesa = caja(11, 0.2, 2.2, std('#e8e2d6', 0.6), 0.05); mesa.position.set(0, 1, 0.6); s.add(mesa);
      const mantel = caja(11.1, 0.02, 2.3, std('#c8302a', 0.7), 0.01); mantel.position.set(0, 1.11, 0.6); s.add(mantel);
      E.lista.forEach((m, i) => {
        const x = (i - 1.5) * 2.6;
        const plato = cilindro(0.6, 0.5, 0.06, std('#f4f0ea', 0.3)); plato.position.set(x, 1.16, 1.1); s.add(plato);
        const pila = new THREE.Group(); pila.position.set(x, 1.2, 1.1); s.add(pila);
        for (let k = 0; k < 14; k++) { const c = malla(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8), std('#d89a4a', 0.7)); c.rotation.z = Math.PI / 2; c.rotation.y = (k * 0.7) % 3; c.position.set(Math.sin(k * 2.1) * 0.15, 0.06 + Math.floor(k / 3) * 0.1, Math.cos(k * 2.1) * 0.15); pila.add(c); }
        E.cosas['pila' + i] = pila;
        m.raiz.position.set(x, 0.5, -0.3); m.poner('mirar', 0);
      });
      // el letrero de la guindilla
      const g = new THREE.Group(); g.position.set(0, 4.4, -1.5);
      const tabla = caja(2.6, 1.3, 0.2, std('#1a1416', 0.5), 0.1); g.add(tabla);
      const gui = malla(new THREE.CapsuleGeometry(0.22, 1.1, 8, 16), new THREE.MeshStandardMaterial({ color: '#400', emissive: '#ff2a1a', emissiveIntensity: 0.05 })); gui.rotation.z = 1.3; gui.position.z = 0.2; g.add(gui);
      const rabo = malla(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), std('#3a8a3a')); rabo.position.set(-0.75, 0.25, 0.2); rabo.rotation.z = 0.6; g.add(rabo);
      const luz = new THREE.PointLight('#ff3a1a', 0, 14); luz.position.set(0, 0, 1.5); g.add(luz);
      s.add(g); E.cosas.gui = gui; E.cosas.guiLuz = luz;
      E.mirar(V(0, 5, 10), V(0, 2, 0));
    },
    picante(d, ms) { return (d.picantes || []).some(([a, dur]) => ms >= a && ms <= a + dur); },
    tic(F, d, t, ahora) {
      const E = F.esc, yo = F.yo(), jugando = d.fase === 'juego';
      const on = jugando && this.picante(d, ahora - d.tj);
      if (E.cosas.gui) { E.cosas.gui.material.emissiveIntensity = on ? 2.5 + Math.sin(t * 20) : 0.05; E.cosas.guiLuz.intensity = on ? 25 : 0; }
      d.jugadores.forEach((j, i) => {
        const pila = E.cosas['pila' + i]; if (!pila) return;
        const n = Math.floor(Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0) / 5);
        pila.children.forEach((c, k) => { c.visible = k >= Math.min(14, n % 15); });
        const mu = E.munecos.get(j.id);
        if (mu && d.enchilado?.[j.id] > ahora) mu.poner('caer', t); else if (mu && jugando) mu.poner(on ? 'mirar' : 'pulsar', t);
      });
    },
    evento(F, ev) {
      const d = F.d;
      if (ev.fase === 'picante') { d.enchilado ??= {}; d.enchilado[ev.jugador] = performance.now() + ev.ms; F.esc.chispas.explosion(F.esc.munecos.get(ev.jugador).cabezaMundo(), 25, 3); if (ev.jugador === F.yo()) F.esc.sacudir(0.3); }
    },
    puedePulsar(F, d, yo, ahora) { return !(d.enchilado?.[yo] > ahora); },
    demo(F, t) { const E = F.esc; if (E.cosas.gui) E.cosas.gui.material.emissiveIntensity = (t % 3) < 1 ? 2.5 : 0.05; },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => `${Math.floor(Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0) / 5)} churros`);
      const on = this.picante(d, ahora - d.tj), ench = d.enchilado?.[yo] > ahora;
      if (on) F.titular('¡Guindilla!', 480, 120, 70, ROJO);
      F.ayuda(ench ? '¡Enchilado!' : on ? '¡No muerdas!' : '¡Come!', ench || on ? ROJO : TINTA, on ? 34 : 30);
    }
  },

  // ============================================ CARACOLES
  caracoles: {
    montar(E) {
      const s = E.scene;
      const pista = caja(14, 0.12, 5.2, std('#3a5a2a', 0.9), 0.04); pista.position.set(0, 0.06, 0); s.add(pista);
      for (let i = 0; i <= 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.01, 0.05), std('#e8e2d6', 0.6)); l.position.set(0, 0.13, -2.5 + i * 1.25); s.add(l); }
      franjaMeta(s, 6.2);
      E.lista.forEach((m, i) => {
        const g = new THREE.Group(); g.position.set(-6, 0.12, carril(i));
        const cuerpo = malla(new THREE.CapsuleGeometry(0.22, 0.9, 8, 16), std('#d8c890', 0.5)); cuerpo.rotation.z = Math.PI / 2; cuerpo.position.y = 0.2; g.add(cuerpo);
        const concha = malla(new THREE.TorusGeometry(0.32, 0.2, 14, 28), std(m.color, 0.35)); concha.position.set(-0.15, 0.62, 0); g.add(concha);
        const centro = bola(0.18, std(m.color, 0.35)); centro.position.set(-0.15, 0.62, 0); g.add(centro);
        for (const z of [-0.08, 0.08]) { const ant = malla(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 6), std('#d8c890')); ant.position.set(0.55, 0.5, z); ant.rotation.z = -0.4; g.add(ant); const o = bola(0.04, std('#1a1416')); o.position.set(0.62, 0.66, z); g.add(o); }
        s.add(g); E.cosas['car' + i] = g;
        m.raiz.position.set(0, 0.95, 0); m.raiz.rotation.y = Math.PI / 2; m.raiz.scale.setScalar(0.8); m.poner('mirar', 0); g.add(m.raiz);
      });
      E.mirar(V(0.2, 8, 12), V(1, 1, -0.4));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, yo = F.yo();
      d.jugadores.forEach((j, i) => {
        const g = E.cosas['car' + i]; if (!g) return;
        const n = d.meta[j.id] ? META_CARACOL : Math.max(d.pulsos[j.id] || 0, j.id === yo ? d.mis : 0);
        g.position.x += (-6 + 12 * Math.min(1, n / META_CARACOL) - g.position.x) * 0.12;
        const res = d.resbala?.[j.id] > ahora;
        g.rotation.y = res ? Math.sin(t * 25) * 0.4 : 0;
        g.children[0].scale.x = 1 + Math.sin(t * 8 + i) * 0.04;
      });
    },
    evento(F, ev) { if (ev.fase === 'resbala') { F.d.resbala ??= {}; F.d.resbala[ev.jugador] = performance.now() + ev.ms; if (ev.jugador === F.yo()) F.esc.sacudir(0.15); } },
    puedePulsar(F, d, yo, ahora) { return !d.meta[yo] && !(d.resbala?.[yo] > ahora); },
    contarMio: true,
    demo(F, t) { const ms = (t * 1000) % 6000; d0(F).forEach((j, i) => { const g = F.esc.cosas['car' + i]; if (g) g.position.x = -6 + 12 * (ms / 6000) * (0.5 + i * 0.12); }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => (d.meta[id] ? 'META' : `${Math.round((Math.max(d.pulsos[id] || 0, id === yo ? d.mis : 0) / META_CARACOL) * 100)}%`));
      const res = d.resbala?.[yo] > ahora;
      F.ayuda(d.meta[yo] ? 'En la meta' : res ? '¡Has resbalado!' : 'Con ritmo, sin correr', d.meta[yo] ? AMBAR : res ? ROJO : TINTA, 28);
    }
  },

  // ============================================ REMO
  remo: {
    montar(E) {
      const s = E.scene;
      E.cosas.agua = agua(s, 18, 7.4);
      for (const x of [-7.4, 7.4]) { const o = caja(1.4, 0.4, 7.4, std('#6a5a3a', 0.9), 0.1); o.position.set(x, 0.1, 0); s.add(o); }
      const eq = E.equipos || [E.jug.slice(0, 2).map((j) => j.id), E.jug.slice(2).map((j) => j.id)];
      E.cosas.barcos = eq.map((ids, e) => {
        const g = new THREE.Group(); g.position.set(-5.6, 0.1, e ? 1.6 : -1.6);
        const b = malla(new THREE.CylinderGeometry(1.05, 0.8, 0.6, 32, 1, true), std(e ? '#3f8fd6' : '#e0533f', 0.4)); b.position.y = 0.2; b.material.side = THREE.DoubleSide; g.add(b);
        const fondo = cilindro(0.8, 0.8, 0.05, std(e ? '#2a6ab0' : '#b03a2a', 0.4)); fondo.position.y = -0.08; g.add(fondo);
        const borde = malla(new THREE.TorusGeometry(1.05, 0.06, 8, 40), std('#e8e2d6', 0.4)); borde.rotation.x = Math.PI / 2; borde.position.y = 0.5; g.add(borde);
        ids.forEach((id, k) => {
          const m = E.munecos.get(id); if (!m) return;
          m.raiz.position.set(0, -0.05, k ? 0.42 : -0.42); m.raiz.rotation.y = Math.PI / 2; m.raiz.scale.setScalar(0.95); g.add(m.raiz);
          const remo = malla(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), std('#8a6a3a', 0.6)); remo.position.set(0, 0.6, k ? 0.95 : -0.95); remo.rotation.x = Math.PI / 2 * 0.6 * (k ? 1 : -1); g.add(remo);
          (g.userData.remos ??= []).push(remo);
        });
        s.add(g); return g;
      });
      franjaMeta(s, 6.4, 7.4, 0.05);
      E.mirar(V(0, 8.6, 11), V(0.5, 0, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc; if (E.cosas.agua) ondear(E.cosas.agua, t);
      const pos = Array.isArray(d.pos) ? d.pos : [0, 0];
      (E.cosas.barcos || []).forEach((g, e) => {
        const n = d.fase === 'fin' && d.barcaFin ? d.barcaFin[e] : pos[e];
        g.position.x += (-5.6 + 11.6 * Math.min(1, n / META_REMO) - g.position.x) * 0.1;
        g.rotation.z = Math.sin(t * 2 + e) * 0.04; g.position.y = 0.1 + Math.sin(t * 2.4 + e) * 0.04;
        (g.userData.remos || []).forEach((r, k) => { r.rotation.y = Math.sin(t * 9 + k) * 0.5; });
      });
      d.jugadores.forEach((j) => E.munecos.get(j.id)?.poner(d.fase === 'juego' ? 'tirar' : 'mirar', t));
    },
    demo(F, t) { const E = F.esc; if (E.cosas.agua) ondear(E.cosas.agua, t); (E.cosas.barcos || []).forEach((g, e) => { g.position.x = -5.6 + ((t * 1000) % 6000) / 6000 * (8 + e * 2); }); },
    hud(F, d, yo) {
      F.etiquetas(() => '');
      const pos = Array.isArray(d.pos) ? d.pos : [0, 0], mio = d.equipos?.[0]?.includes(yo) ? 0 : 1;
      pos.forEach((n, e) => { const y = 430 + e * 18; F.caja(330, y, 300, 8, 4, 'rgba(242,230,214,.12)', null); F.caja(330, y, 300 * Math.min(1, n / META_REMO), 8, 4, e ? '#3f8fd6' : '#e0533f', null); });
      F.ayuda(`Rema · barreño ${mio ? 'azul' : 'rojo'}`, TINTA, 26);
    },
    finEvento(F, ev) { F.d.barcaFin = ev.barca; }
  },

  // ============================================ PESCA
  pesca: {
    montar(E) {
      const s = E.scene;
      E.cosas.agua = agua(s, 18, 8, '#1a4a5a'); E.cosas.agua.position.z = -2;
      const muelle = caja(12, 0.3, 2.4, std('#6a4a2a', 0.8), 0.04); muelle.position.set(0, 0.4, 2.6); s.add(muelle);
      for (let i = -5; i <= 5; i += 2) { const p = cilindro(0.15, 0.15, 1.4, std('#4a3420', 0.9)); p.position.set(i, -0.2, 3.6); s.add(p); }
      E.cosas.corchos = [];
      E.lista.forEach((m, i) => {
        const x = (i - 1.5) * 2.8;
        m.raiz.position.set(x, 0.55, 2.4); m.raiz.rotation.y = Math.PI; m.poner('mirar', 0);
        const cana = malla(new THREE.CylinderGeometry(0.02, 0.04, 3, 6), std('#5a3a1a', 0.5)); cana.position.set(x + 0.3, 1.9, 1.2); cana.rotation.x = -0.9; s.add(cana);
        const corcho = new THREE.Group(); corcho.position.set(x + 0.3, 0.05, -1.8);
        const a = bola(0.14, std('#f2ece2', 0.4)); a.position.y = 0.04; corcho.add(a);
        const b = bola(0.1, std(m.color, 0.4)); b.position.y = 0.16; corcho.add(b);
        s.add(corcho); E.cosas.corchos.push(corcho);
        const hilo = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(x + 0.3, 3.1, -0.0), V(x + 0.3, 0.2, -1.8)]), new THREE.LineBasicMaterial({ color: '#d8d0c0' })); s.add(hilo);
        const pez = malla(new THREE.CapsuleGeometry(0.14, 0.4, 6, 12), std('#c8d0d8', 0.3, 0.5)); pez.rotation.z = Math.PI / 2; pez.visible = false; s.add(pez);
        (E.cosas.peces ??= []).push(pez);
      });
      E.mirar(V(0, 4.6, 10), V(0, 0.6, -0.6));
    },
    tic(F, d, t, ahora) {
      const E = F.esc; if (E.cosas.agua) ondear(E.cosas.agua, t, 0.03);
      const ms = d.fase === 'juego' ? ahora - d.tj : -1;
      const hundido = (d.picadas || []).some((a) => ms >= a && ms <= a + 1500);
      d.jugadores.forEach((j, i) => {
        const c = E.cosas.corchos?.[i]; if (!c) return;
        const ya = (d.pescados?.[j.id] || []).some((p) => p.i === (d.picadas || []).findIndex((a) => ms >= a && ms <= a + 1500));
        c.position.y = hundido && !ya ? -0.55 + Math.sin(t * 30) * 0.04 : 0.08 + Math.sin(t * 2 + i) * 0.03;
        if (hundido && !ya && Math.random() < 0.3) E.chispas.explosion(V(c.position.x, 0.1, c.position.z), 1, 0.8);
        const pz = E.cosas.peces[i], ult = (d.pescados?.[j.id] || []).at(-1);
        if (ult && ahora - ult.t < 900) { const q = (ahora - ult.t) / 900; pz.visible = true; pz.position.set(c.position.x, Math.sin(q * Math.PI) * 2.4, -1.8 + q * 3.6); pz.rotation.x = q * 8; } else pz.visible = false;
      });
    },
    evento(F, ev) {
      const d = F.d, E = F.esc, now = performance.now();
      if (ev.fase === 'pica') { d.pica = now; E.sacudir(0.08); }
      if (ev.fase === 'pescado') { d.pescados ??= {}; (d.pescados[ev.jugador] ??= []).push({ i: ev.i, ms: ev.valor, t: now }); E.munecos.get(ev.jugador)?.saltar(E.reloj.elapsedTime); delete d.falso[ev.jugador]; }
    },
    puedePulsar(F, d, yo, ahora) { return !(d.falso[yo] && ahora - d.falso[yo] < 800); },
    demo(F, t) { const E = F.esc; if (E.cosas.agua) ondear(E.cosas.agua, t, 0.03); (E.cosas.corchos || []).forEach((c, i) => { c.position.y = (t % 3) < 0.8 ? -0.25 : 0.05 + Math.sin(t * 2 + i) * 0.03; }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => { const p = d.pescados?.[id] || []; return p.length ? `${p.length} ${p.length === 1 ? 'pez' : 'peces'}` : ''; });
      const pica = d.pica && ahora - d.pica < 1500;
      if (pica) F.titular('¡Pica!', 480, 130, 90, AMBAR);
      const mio = d.pescados?.[yo]?.at(-1);
      F.ayuda(d.falso[yo] && ahora - d.falso[yo] < 800 ? 'Enganchado…' : mio && ahora - mio.t < 1200 ? `¡Pez! ${mio.ms} ms` : pica ? 'Tira' : META2.pesca.ayuda, d.falso[yo] && ahora - d.falso[yo] < 800 ? ROJO : pica ? AMBAR : TINTA, pica ? 36 : 26);
    }
  },

  // ============================================ APARCAR
  aparcar: {
    montar(E) {
      const s = E.scene;
      const suelo = caja(14, 0.1, 6, std('#5a5a62', 0.6), 0.02); suelo.position.set(0, 0.05, 0); s.add(suelo);
      for (let i = 0; i <= 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(12, 0.01, 0.06), std('#e8c040', 0.6)); l.position.set(-0.5, 0.11, carril(i, 5, 1.25)); s.add(l); }
      const pared = caja(0.6, 2.6, 6, std('#8a3a2a', 0.8), 0.05); pared.position.set(6.3, 1.3, 0); s.add(pared);
      for (let k = 0; k < 6; k++) { const ld = caja(0.62, 0.05, 6, std('#6a2a1e', 0.8), 0.01); ld.position.set(6.3, 0.3 + k * 0.42, 0); s.add(ld); }
      E.lista.forEach((m, i) => {
        const g = new THREE.Group(); g.position.set(-6, 0.1, carril(i));
        const met = std('#c9ccd2', 0.3, 0.8);
        const cesta = caja(1.2, 0.65, 0.85, std('#c9ccd2', 0.35, 0.7, { wireframe: false }), 0.04); cesta.position.y = 0.75; g.add(cesta);
        const asa = malla(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), std(m.color, 0.5)); asa.rotation.x = Math.PI / 2; asa.position.set(-0.72, 1.2, 0); g.add(asa);
        for (const [x, z] of [[-0.45, -0.35], [-0.45, 0.35], [0.45, -0.35], [0.45, 0.35]]) { const r = cilindro(0.09, 0.09, 0.06, std('#1a1a1e', 0.6)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.1, z); g.add(r); const p = malla(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 6), met); p.position.set(x, 0.3, z); g.add(p); }
        s.add(g); E.cosas['carro' + i] = g;
        m.raiz.position.set(0, 0.55, 0); m.raiz.rotation.y = Math.PI / 2; m.raiz.scale.setScalar(0.7); g.add(m.raiz); m.poner('contento', 0);
      });
      E.mirar(V(-2.5, 5.6, 8.2), V(1.6, 0.5, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, ms = d.fase === 'juego' || d.fase === 'fin' ? ahora - d.tj : 0;
      d.jugadores.forEach((j, i) => {
        const g = E.cosas['carro' + i]; if (!g) return;
        const p = d.parado[j.id];
        let x;
        if (p) { const q = Math.min(1, (ahora - p.t) / 350); x = posCarro(p.ms) + (p.valor - posCarro(p.ms)) * (1 - (1 - q) ** 2); if (p.valor > 1 && q >= 1 && !p.crash) { p.crash = true; E.sacudir(0.3); E.chispas.explosion(g.position.clone().add(V(0.6, 0.8, 0)), 30, 3); E.munecos.get(j.id)?.poner('caer', t); } }
        else x = posCarro(ms);
        g.position.x = -6 + 11.5 * Math.min(1.02, x);
        g.rotation.z = p?.crash ? 0.25 : 0;
      });
    },
    valorPulso(F, d, yo, ahora) { return Math.round(ahora - d.tj); },
    demo(F, t) { const ms = (t * 1000) % 4000; d0(F).forEach((j, i) => { const g = F.esc.cosas['carro' + i]; if (g) g.position.x = -6 + 11.5 * Math.min(0.9 + i * 0.02, posCarro(ms)); }); },
    hud(F, d, yo) {
      F.etiquetas((id) => { const p = d.parado[id]; return !p ? '' : p.valor > 1 ? '¡CRASH!' : `${Math.round((1 - p.valor) * 300)} cm`; });
      const p = d.parado[yo];
      F.ayuda(!p ? META2.aparcar.ayuda : p.valor > 1 ? '¡Crash!' : `A ${Math.round((1 - p.valor) * 300)} cm`, p?.valor > 1 ? ROJO : p ? AMBAR : TINTA, 28);
    }
  },

  // ============================================ PARACAÍDAS
  paracaidas: {
    montar(E) {
      const s = E.scene;
      s.background = new THREE.Color('#2a3a5a'); s.fog = new THREE.Fog('#2a3a5a', 18, 40);
      const cesped = caja(14, 0.2, 8, std('#4a7a3a', 0.9), 0.02); cesped.position.y = -0.05; s.add(cesped);
      E.lista.forEach((m, i) => {
        const x = (i - 1.5) * 2.6;
        const diana = cilindro(0.9, 0.9, 0.03, std('#f2ece2', 0.5)); diana.position.set(x, 0.06, 0); s.add(diana);
        const d2 = cilindro(0.5, 0.5, 0.035, std(m.color, 0.5)); d2.position.set(x, 0.07, 0); s.add(d2);
        const para = new THREE.Group();
        const tela = malla(new THREE.SphereGeometry(1.1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), std(m.color, 0.6, 0, { side: THREE.DoubleSide })); tela.scale.y = 0.6; tela.position.y = 2.4; para.add(tela);
        for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const c = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(Math.cos(a) * 0.9, 2.2, Math.sin(a) * 0.9), V(0, 1.1, 0)]), new THREE.LineBasicMaterial({ color: '#f2ece2' })); para.add(c); }
        para.visible = false; para.scale.setScalar(0.1); s.add(para); E.cosas['para' + i] = para;
        m.raiz.position.set(x, 12, 0); m.poner('caer', 0);
      });
      E.mirar(V(0, 6.5, 15), V(0, 5, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, ms = d.fase === 'juego' || d.fase === 'fin' ? ahora - d.tj : 0;
      d.jugadores.forEach((j, i) => {
        const m = E.munecos.get(j.id), para = E.cosas['para' + i]; if (!m) return;
        const p = d.parado[j.id];
        let h;
        if (p) {
          const q = (ahora - p.t) / 1000;
          if (p.valor < 0.05) { h = Math.max(0, p.valor - q * 0.4); if (!p.chof && h <= 0) { p.chof = true; E.sacudir(0.25); E.chispas.explosion(m.raiz.position.clone(), 25, 3); } }
          else { h = Math.max(0, p.valor - q * 0.07); para.visible = true; para.scale.setScalar(Math.min(1, 0.1 + q * 3)); }
          m.poner(p.chof ? 'caer' : h <= 0 ? 'celebrar' : 'contento', t);
        } else { h = alturaCaida(ms); if (h <= 0 && !d.chofSin?.[j.id]) { (d.chofSin ??= {})[j.id] = 1; E.sacudir(0.25); } m.poner(h <= 0 ? 'caer' : 'patinar', t); }
        m.raiz.position.y = h * 11;
        para.position.set(m.raiz.position.x, m.raiz.position.y, 0);
      });
      E.camBase && (E.camBase.obj.y = 1.5 + 3.5 * Math.max(0, 1 - ms / MS_CAIDA));
    },
    valorPulso(F, d, yo, ahora) { return Math.round(ahora - d.tj); },
    demo(F, t) { const ms = (t * 1000) % 5000; d0(F).forEach((j) => { const m = F.esc.munecos.get(j.id); if (m) m.raiz.position.y = alturaCaida(ms * 0.8) * 11; }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => { const p = d.parado[id]; return !p ? '' : p.valor < 0.05 ? '¡CHOF!' : `${Math.round(p.valor * 1000)} m`; });
      const p = d.parado[yo], h = p ? p.valor : alturaCaida(ahora - d.tj);
      F.caja(900, 80, 14, 340, 7, 'rgba(242,230,214,.1)', null); F.caja(900, 80 + 340 * (1 - h), 14, 4, 2, AMBAR, null); F.texto(`${Math.round(h * 1000)} m`, 890, 80 + 340 * (1 - h), 14, TINTA, 'right', 700);
      F.ayuda(!p ? (h < 0.25 ? '¡Ábrelo ya!' : META2.paracaidas.ayuda) : p.valor < 0.05 ? '¡Chof!' : `Abierto a ${Math.round(p.valor * 1000)} m`, p?.valor < 0.05 ? ROJO : !p && h < 0.25 ? ROJO : TINTA, 28);
    },
    finTitulo: () => 'Aterrizaje'
  },

  // ============================================ BOLOS
  bolos: {
    montar(E) {
      const s = E.scene;
      E.cosas.flechas = []; E.cosas.bolos = [];
      E.lista.forEach((m, i) => {
        const z = carril(i, 4, 1.6);
        const pista = caja(12, 0.1, 1.3, std('#c8a070', 0.35), 0.02); pista.position.set(0, 0.05, z); s.add(pista);
        const bot = [];
        let k = 0; for (let fila = 0; fila < 4; fila++) for (let c = 0; c <= fila; c++) { const b = malla(new THREE.CylinderGeometry(0.06, 0.1, 0.5, 12), std(k % 2 ? '#7ad0a0' : '#f2ece2', 0.2, 0, { transparent: true, opacity: 0.9 })); b.position.set(4.6 + fila * 0.25, 0.35, z + (c - fila / 2) * 0.24); b.userData.base = b.position.clone(); s.add(b); bot.push(b); k++; }
        E.cosas.bolos.push(bot);
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 3), luzMat(m.color, 2)); fl.rotation.z = -Math.PI / 2; fl.position.set(-3.6, 0.2, z); s.add(fl); E.cosas.flechas.push(fl);
        const bolaB = bola(0.2, std(m.color, 0.2, 0.3)); bolaB.position.set(-4.4, 0.3, z); s.add(bolaB); (E.cosas.bolasB ??= []).push(bolaB);
        m.raiz.position.set(-5.4, 0.1, z); m.raiz.rotation.y = Math.PI / 2; m.raiz.scale.setScalar(0.9); m.poner('mirar', 0);
      });
      E.mirar(V(-10.5, 4.6, 0), V(1.5, 0, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc;
      d.jugadores.forEach((j, i) => {
        const z = carril(i, 4, 1.6), bo = d.bolos2?.[j.id] || { n: 0, desde: d.tj };
        const fl = E.cosas.flechas[i]; if (!fl) return;
        const activo = d.fase === 'juego' && bo.n < 2 && d.fases?.[j.id] != null;
        fl.visible = activo; if (activo) fl.position.z = z + posBolos(ahora - bo.desde, d.fases[j.id]) * 0.6;
        const tiro = bo.ult, bb = E.cosas.bolasB[i];
        if (tiro) {
          const q = (ahora - tiro.t) / 900;
          if (q < 1) bb.position.set(-4.4 + q * 9.4, 0.3, z + tiro.x * 0.6 * (1 - q * 0.3));
          else { bb.position.set(-4.4, 0.3, z); }
          const bot = E.cosas.bolos[i];
          bot.forEach((b, k) => {
            const cae = k < tiro.n && q > 0.9 && q < 2.4;
            if (cae) { b.rotation.x = Math.min(1.4, (q - 0.9) * 6) * (k % 2 ? 1 : -1); b.position.y = 0.15; }
            else { b.rotation.x = 0; b.position.copy(b.userData.base); }
          });
          if (q > 0.9 && !tiro.ruido) { tiro.ruido = true; if (tiro.n >= 8) E.chispas.explosion(V(5, 0.6, z), 30, 3); }
        }
      });
    },
    evento(F, ev) {
      const d = F.d; if (ev.fase !== 'tiro') return;
      d.bolos2 ??= {}; const bo = d.bolos2[ev.jugador] ??= { n: 0, total: 0 };
      Object.assign(bo, { n: ev.tiro, total: (bo.total || 0) + ev.n, desde: performance.now(), ult: { x: ev.x, n: ev.n, t: performance.now() } });
      const m = F.esc.munecos.get(ev.jugador); m?.poner('pulsar', F.esc.reloj.elapsedTime); if (ev.n >= 9) m?.saltar(F.esc.reloj.elapsedTime);
    },
    alEmpezar(F, d) { d.bolos2 = Object.fromEntries(d.jugadores.map((j) => [j.id, { n: 0, total: 0, desde: performance.now() }])); },
    puedePulsar(F, d, yo, ahora) { const bo = d.bolos2?.[yo]; return bo && bo.n < 2 && ahora - bo.desde > 300 && !(d.tiroEnviado > ahora - 300); },
    valorPulso(F, d, yo, ahora) { d.tiroEnviado = ahora; return Math.round(ahora - d.bolos2[yo].desde); },
    demo(F, t) { (F.esc.cosas.flechas || []).forEach((fl, i) => { fl.position.z = carril(i, 4, 1.6) + posBolos(t * 1000, i) * 0.6; }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => `${d.bolos2?.[id]?.total || 0} bolos`);
      const bo = d.bolos2?.[yo] || {};
      if (bo.ult && ahora - bo.ult.t > 800 && ahora - bo.ult.t < 1800) { const q = (ahora - bo.ult.t - 800) / 1000, c = F.cx; c.save(); c.globalAlpha = 1 - q; F.titular(bo.ult.n === 10 ? '¡Pleno!' : `${bo.ult.n} bolos`, 480, 190 - q * 30, 60, bo.ult.n >= 8 ? AMBAR : TINTA); c.restore(); }
      F.ayuda((bo.n || 0) >= 2 ? `${bo.total} bolos` : `Tirada ${(bo.n || 0) + 1} de 2 · al centro`, (bo.n || 0) >= 2 ? AMBAR : TINTA, 26);
    }
  },

  // ============================================ SALTO DE RANA
  salto: {
    montar(E) {
      const s = E.scene;
      E.lista.forEach((m, i) => {
        const z = carril(i, 4, 1.4);
        const pista = caja(8, 0.1, 1.1, std('#b8483a', 0.8), 0.02); pista.position.set(-4, 0.05, z); s.add(pista);
        const foso = caja(8, 0.12, 1.1, std('#e0c890', 0.95), 0.02); foso.position.set(4.2, 0.04, z); s.add(foso);
        const linea = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 1.1), std('#f2ece2', 0.5)); linea.position.set(0, 0.11, z); s.add(linea);
        for (let k = 3; k <= 8; k++) { const mk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.4), std('#8a7a5a')); mk.position.set(k, 0.11, z - 0.45); s.add(mk); }
        m.raiz.position.set(-7.5, 0.1, z); m.raiz.rotation.y = Math.PI / 2; m.poner('patinar', 0);
      });
      E.mirar(V(0, 7.2, 12.5), V(0.3, 0.3, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, ms = d.fase === 'juego' || d.fase === 'fin' ? ahora - d.tj : 0;
      d.jugadores.forEach((j, i) => {
        const m = E.munecos.get(j.id); if (!m) return;
        const p = d.parado[j.id];
        if (p) {
          const x0 = -7.5 + 7.5 * Math.min(1, p.ms / MS_CARRERA_RANA), q = Math.min(1, (ahora - p.t) / 700);
          if (p.valor == null) { m.raiz.position.x = x0 + q * 0.4; m.poner('caer', t); return; }
          m.raiz.position.x = x0 + (p.valor) * q; m.raiz.position.y = 0.1 + Math.sin(q * Math.PI) * 1.6; m.poner(q >= 1 ? 'celebrar' : 'contento', t);
          if (q >= 1 && !p.arena) { p.arena = true; E.chispas.explosion(m.raiz.position.clone(), 18, 1.5); }
        } else { const q = ms / MS_CARRERA_RANA; m.raiz.position.x = -7.5 + 7.5 * Math.min(1.12, q); if (q > 1.1 && d.fase === 'juego') m.poner('caer', t); }
      });
    },
    valorPulso(F, d, yo, ahora) { return Math.round(ahora - d.tj); },
    demo(F, t) { const ms = (t * 1000) % 3000; d0(F).forEach((j) => { const m = F.esc.munecos.get(j.id); if (m) m.raiz.position.x = -7.5 + 7.5 * Math.min(1, ms / MS_CARRERA_RANA); }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => { const p = d.parado[id]; return !p ? '' : p.valor == null ? 'NULO' : `${p.valor.toFixed(2)} m`; });
      const p = d.parado[yo], q = (ahora - d.tj) / MS_CARRERA_RANA;
      F.ayuda(!p ? (q > 1 ? 'Nulo…' : META2.salto.ayuda) : p.valor == null ? 'Nulo: pisaste la línea' : `${p.valor.toFixed(2)} metros`, p && p.valor == null ? ROJO : p ? AMBAR : TINTA, 28);
    }
  },

  // ============================================ RULETA
  ruleta: {
    montar(E) {
      const s = E.scene; E.cosas.ruedas = [];
      E.lista.forEach((m, i) => {
        const x = (i - 1.5) * 2.7;
        const { g, tex } = lienzoTex(256, 256), vals = [5, 10, 15, 20, 30, 40, 60, 100];
        pintarRueda(g, tex, vals);
        const rueda = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
        rueda.position.set(x, 2.6, -0.3); s.add(rueda);
        const aro = malla(new THREE.TorusGeometry(1.12, 0.07, 10, 48), std('#c9a24a', 0.3, 0.8)); aro.position.set(x, 2.6, -0.3); s.add(aro);
        const pie = caja(0.2, 1.6, 0.2, std('#1a1416', 0.5), 0.04); pie.position.set(x, 0.8, -0.4); s.add(pie);
        const flecha = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 3), luzMat(m.color, 2)); flecha.rotation.z = Math.PI; flecha.position.set(x, 3.85, -0.25); s.add(flecha);
        rueda.userData.lienzo = { g, tex }; E.cosas.ruedas.push(rueda);
        m.raiz.position.set(x, 0, 1.2); m.raiz.rotation.y = 0; m.poner('mirar', 0);
      });
      E.mirar(V(0, 3.4, 10.5), V(0, 2.2, 0));
    },
    tic(F, d, t, ahora) {
      const E = F.esc, ms = d.fase === 'juego' || d.fase === 'fin' ? ahora - d.tj : (t * 1000);
      d.jugadores.forEach((j, i) => {
        const r = E.cosas.ruedas?.[i]; if (!r) return;
        const g = d.giros?.[j.id];
        let ang;
        if (g) { const u = Math.min(1, (ahora - g.t) / g.dur); ang = g.ms * GIRO_RULETA + GIRO_RULETA * g.dur * (u - u * u / 2); if (u >= 1 && !g.fin) { g.fin = true; E.munecos.get(j.id)?.poner(g.valor >= 40 ? 'celebrar' : 'mirar', t); if (g.valor >= 60) E.chispas.explosion(r.position, 30, 2.5); } }
        else ang = ms * GIRO_RULETA;
        // el sector k queda arriba cuando el ángulo está en su tramo; la rueda gira al revés para que pase por la flecha
        r.rotation.z = ang - Math.PI / SECTORES_RULETA; // con el giro a, arriba queda el sector floor(a / paso), como en el servidor
      });
    },
    alEmpezar(F, d) { d.jugadores.forEach((j, i) => { const r = F.esc.cosas.ruedas?.[i], v = d.ruedas?.[j.id]; if (r && v) pintarRueda(r.userData.lienzo.g, r.userData.lienzo.tex, v); }); },
    evento(F, ev) { if (ev.fase === 'ruleta') { F.d.giros ??= {}; F.d.giros[ev.jugador] = { ms: ev.ms, dur: ev.dur, valor: ev.valor, t: performance.now() }; } },
    puedePulsar(F, d, yo) { return !d.giros?.[yo] && !d.giroEnviado; },
    valorPulso(F, d, yo, ahora) { d.giroEnviado = true; return Math.round(ahora - d.tj); },
    demo(F, t) { (F.esc.cosas.ruedas || []).forEach((r, i) => { r.rotation.z = t * 5 + i; }); },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => { const g = d.giros?.[id]; return g && ahora - g.t > g.dur ? `${g.valor} pts` : g ? '…' : ''; });
      const g = d.giros?.[yo];
      F.ayuda(!g ? META2.ruleta.ayuda : ahora - g.t < g.dur ? 'Frenando…' : `${g.valor} puntos`, g && ahora - g.t >= g.dur ? AMBAR : TINTA, 28);
    }
  },

  // ============================================ PUERTAS
  puertas: {
    montar(E) {
      const s = E.scene;
      const muro = caja(12, 5, 0.4, std('#3a2a3a', 0.8), 0.05); muro.position.set(0, 2.5, -2); s.add(muro);
      E.paneles = []; E.cosas.puertas = [];
      for (let k = 0; k < 3; k++) {
        const x = (k - 1) * 3.4, g = new THREE.Group(); g.position.set(x, 0, -1.75);
        const marco = caja(2.4, 3.6, 0.3, std('#c9a24a', 0.3, 0.8), 0.05); marco.position.y = 1.8; g.add(marco);
        const hueco = caja(2.0, 3.3, 0.2, std('#0d0a0c', 0.9), 0.02); hueco.position.set(0, 1.7, 0.1); g.add(hueco);
        const bisagra = new THREE.Group(); bisagra.position.set(-1.0, 0, 0.22); g.add(bisagra);
        const hoja = caja(2.0, 3.3, 0.14, std(['#8a3a3a', '#3a5a8a', '#3a7a4a'][k], 0.6), 0.04); hoja.position.set(1.0, 1.7, 0); bisagra.add(hoja);
        const n = E.cartel(String(k + 1)); n.position.set(1.0, 2.6, 0.09); n.scale.setScalar(0.9); bisagra.add(n);
        const tras = E.cartel('?'); tras.position.set(0, 1.7, 0.21); tras.scale.setScalar(1.8); g.add(tras);
        g.traverse((o) => { o.userData.panel = k; });
        s.add(g); E.paneles.push({ g, luz: hoja }); E.cosas.puertas.push({ g, bisagra, tras, marcas: [] });
      }
      E.enFila(2.4, 2.2);
      E.mirar(V(0, 4.4, 11), V(0, 1.8, -0.5));
    },
    marcar(E, k, color, i) {
      const p = E.cosas.puertas?.[k]; if (!p) return;
      const b = bola(0.16, luzMat(color, 2.5)); b.position.set(-0.6 + i * 0.4, 3.2, 0.25); p.g.add(b); p.marcas.push(b);
    },
    tic(F, d, t, ahora) {
      const E = F.esc, ms = d.fase === 'juego' ? ahora - d.tj - (d.msAntes || 600) : -1;
      const r = Math.floor(ms / (d.msRonda || 4600)), dentro = ms - r * (d.msRonda || 4600);
      (E.cosas.puertas || []).forEach((p, k) => {
        const rev = d.revela?.[r] && dentro > (d.msElegir || 3300);
        const abierta = rev ? Math.min(1, (dentro - (d.msElegir || 3300)) / 400) : 0;
        p.bisagra.rotation.y = -abierta * 1.9;
        if (d.ultRonda !== r) { p.marcas.forEach((b) => p.g.remove(b)); p.marcas = []; }
      });

      if (d.ultRonda !== r) d.ultRonda = r;
      if (d.revela?.[r] && !d.pintada?.[r]) {
        (d.pintada ??= {})[r] = true;
        (E.cosas.puertas || []).forEach((p, k) => { const c = d.revela[r].tras[k]; const nuevo = E.cartel(c === 'trampa' ? 'X' : `+${c}`, c === 'trampa' ? '#f2ece2' : '#141216', c === 'trampa' ? '#c8242e' : '#e3a33b'); nuevo.position.copy(p.tras.position); nuevo.scale.copy(p.tras.scale); p.g.remove(p.tras); p.g.add(nuevo); p.tras = nuevo; });
        Object.entries(d.revela[r].eleccion).forEach(([id, k]) => { const m = E.munecos.get(id); if (k == null || !m) return; const c = d.revela[r].tras[k]; m.poner(c === 'trampa' ? 'caer' : c === 3 ? 'celebrar' : 'contento', t); setTimeout(() => m.poner('mirar', E.reloj.elapsedTime), 1100); });
      }
      if (d.revela?.[r - 1] && !d.revela?.[r] && d.pintada?.[r - 1] && !d.limpia?.[r]) {
        (d.limpia ??= {})[r] = true;
        (E.cosas.puertas || []).forEach((p) => { const nuevo = E.cartel('?'); nuevo.position.copy(p.tras.position); nuevo.scale.copy(p.tras.scale); p.g.remove(p.tras); p.g.add(nuevo); p.tras = nuevo; });
      }
    },
    evento(F, ev) {
      const d = F.d;
      if (ev.fase === 'elegida') this.marcar(F.esc, ev.valor, F.color(ev.jugador), F.indice(ev.jugador));
      if (ev.fase === 'puertas') { (d.revela ??= {})[ev.ronda] = ev; Object.assign(d.puntos, ev.puntos); }
    },
    rondaActual(d) { const ms = performance.now() - d.tj - (d.msAntes || 600), r = Math.floor(ms / (d.msRonda || 4600)); return { r, dentro: ms - r * (d.msRonda || 4600) }; },
    puedeElegir(F, d, yo, k) { const { r, dentro } = this.rondaActual(d); if (r < 0 || r > 2 || dentro > (d.msElegir || 3300)) return false; d.elegidaP ??= {}; if (d.elegidaP[r] != null) return false; d.elegidaP[r] = k; return true; },
    demo(F, t) { (F.esc.cosas.puertas || []).forEach((p, k) => { p.bisagra.rotation.y = Math.floor(t) % 3 === k ? -Math.min(1, (t % 1) * 3) * 1.6 : 0; }); },
    hud(F, d, yo) {
      F.etiquetas((id) => `${d.puntos[id] || 0} pts`);
      const { r, dentro } = this.rondaActual(d), el = d.elegidaP?.[r];
      if (r >= 0 && r < 3) F.texto(`RONDA ${r + 1} DE 3`, 480, 70, 16, AMBAR, 'center', 700);
      F.ayuda(r < 0 ? 'Atento…' : dentro > (d.msElegir || 3300) ? '¡Se abren!' : el != null ? `Puerta ${el + 1}` : 'Elige · 1, 2 o 3', el != null ? AMBAR : TINTA, 26);
    }
  },

  // ============================================ LOS CONCURSOS (preguntas con 4 respuestas)
  sumas: quizJuego({
    pintar(F, pq, i, info) {
      F.caja(300, 90, 360, 200, 18, '#1d2a22', 'rgba(242,230,214,.3)', 2);
      F.titular(`${pq.a} ${pq.op} ${pq.b}`, 480, 175, 96, TINTA);
      F.texto('= ?', 480, 250, 30, SUAVE, 'center', 700);
      opciones(F, pq, info, (k, x, y, w, h) => F.titular(String(pq.opc[k]), x + w / 2, y + h / 2 + 2, 36, TINTA));
    }
  }),
  sombras: quizJuego({
    montar(E) {
      const g = new THREE.Group(); g.position.set(0, 2.05, -1.2); E.scene.add(g); E.cosas.sombra = { g, clave: null, obj: null, mats: null };
      const foco = new THREE.SpotLight('#fff2dc', 40, 10, 0.5, 0.6, 1.2); foco.position.set(0, 6, 2); foco.target = g; E.scene.add(foco);
    },
    tic(F, d, t) {
      const E = F.esc, sb = E.cosas.sombra, info = F.infoPregunta(); if (!sb) return;
      const pq = info.i >= 0 ? d.preguntas[info.i] : null, clave = pq ? pq.opc[pq.ok] : null;
      if (clave !== sb.clave) {
        sb.clave = clave; if (sb.obj) { sb.g.remove(sb.obj); sb.obj = null; }
        if (clave) E.personaje3d(clave).then((o) => {
          if (sb.clave !== clave) return;
          const caja3 = new THREE.Box3().setFromObject(o), alto = caja3.max.y - caja3.min.y || 1;
          o.scale.setScalar(2.2 / alto); o.position.y = -caja3.min.y * (2.2 / alto);
          const negro = new THREE.MeshBasicMaterial({ color: '#0b090c' }), mats = [];
          o.traverse((m) => { if (m.isMesh) { mats.push([m, m.material]); m.material = negro; } });
          sb.obj = o; sb.mats = mats; sb.vista = false; sb.g.add(o);
        });
      }
      if (sb.obj) {
        sb.g.rotation.y = Math.sin(t * 0.8) * 0.5 + (pq?.giro || 0);
        if (info.revelada && !sb.vista) { sb.vista = true; sb.mats.forEach(([m, mat]) => { m.material = mat; }); E.chispas.explosion(V(0, 3.2, -1), 20, 2); }
      }
    },
    pintar(F, pq, i, info) {
      opciones(F, pq, info, (k, x, y, w, h) => { F.avatarPj(pq.opc[k], x + 34, y + h / 2, 44); F.texto(F.nombrePj(pq.opc[k]), x + 64, y + h / 2, 14, TINTA, 'left', 700); });
      if (info.revelada) F.titular(F.nombrePj(pq.opc[pq.ok]), 480, 96, 40, AMBAR);
    }
  }),
  cuantas: quizJuego({
    pintar(F, pq, i, info) {
      F.caja(250, 80, 460, 230, 18, '#2a1f19', 'rgba(242,230,214,.25)', 2);
      if (info.dentro < (F.d.msVisible || 1700) || info.revelada) {
        let s = pq.semilla; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        const cols = ['#d83a34', '#2f6fd8', '#e8902a', '#2a2630'];
        const celdas = Array.from({ length: 21 }, (_, c) => c); for (let c = 20; c > 0; c--) { const r2 = Math.floor(az() * (c + 1)); [celdas[c], celdas[r2]] = [celdas[r2], celdas[c]]; }
        for (let k = 0; k < pq.n; k++) {
          const cel = celdas[k], x = 296 + (cel % 7) * 61 + (az() - 0.5) * 22, y = 122 + Math.floor(cel / 7) * 70 + (az() - 0.5) * 20, r = (az() - 0.5) * 0.9, q = Math.min(1, Math.max(0, (info.dentro - k * 40) / 200));
          const c = F.cx; c.save(); c.translate(x, y - (1 - q) * 120); c.rotate(r); c.globalAlpha = q;
          F.caja(-17, -24, 34, 48, 5, '#f4efe4', 'rgba(0,0,0,.3)'); F.titular(String(1 + Math.floor(az() * 13)), 0, 2, 24, cols[k % 4]); c.restore();
        }
      } else { F.titular('?', 480, 200, 120, 'rgba(242,230,214,.2)'); }
      opciones(F, pq, info, (k, x, y, w, h) => F.titular(String(pq.opc[k]), x + w / 2, y + h / 2 + 2, 36, TINTA));
    }
  }),
  mayor: quizJuego({
    pintar(F, pq, i, info) {
      const carta = (x, y, v, tapada) => {
        F.caja(x - 70, y - 100, 140, 200, 12, tapada ? '#7a1f1f' : '#f4efe4', 'rgba(0,0,0,.4)', 2);
        if (tapada) { F.titular('?', x, y + 4, 80, 'rgba(242,230,214,.5)'); return; }
        F.titular(String(v), x, y + 4, 90, v > 6 ? '#c8242e' : '#1a1416');
      };
      carta(400, 190, pq.a, false);
      carta(560, 190, pq.b, !info.revelada);
      opciones(F, pq, info, (k, x, y, w, h) => F.titular(k === 0 ? 'Mayor ▲' : 'Menor ▼', x + w / 2, y + h / 2 + 2, 30, TINTA));
    }
  }),
  falta: quizJuego({
    pintar(F, pq, i, info) {
      F.caja(170, 80, 620, 220, 18, '#2a1f19', 'rgba(242,230,214,.25)', 2);
      const vis = info.dentro < (F.d.msBloqueo || 2200);
      pq.cinco.forEach((id, k) => {
        const x = 230 + k * 125, y = 180;
        if (!vis && k === pq.quien && !info.revelada) { F.caja(x - 45, y - 45, 90, 90, 45, 'rgba(242,230,214,.06)', 'rgba(242,230,214,.2)'); F.titular('?', x, y + 2, 50, SUAVE); return; }
        F.avatarPj(id, x, y, 90);
      });
      if (vis) F.texto('Fíjate bien…', 480, 280, 16, SUAVE, 'center', 700);
      if (!vis || info.revelada) opciones(F, pq, info, (k, x, y, w, h) => { F.avatarPj(pq.opc[k], x + 34, y + h / 2, 44); F.texto(F.nombrePj(pq.opc[k]), x + 64, y + h / 2, 14, TINTA, 'left', 700); });
    }
  })
};

/** La rueda: 8 sectores en el sentido de las agujas, el 0 arriba (donde apunta la flecha cuando el giro es 0). */
function pintarRueda(g, tex, vals) {
  const cols = ['#e0533f', '#f2ece2', '#3f8fd6', '#f2ece2', '#e3a33b', '#f2ece2', '#55a866', '#f2ece2'];
  g.clearRect(0, 0, 256, 256);
  for (let k = 0; k < SECTORES_RULETA; k++) {
    const a0 = (k / 8) * Math.PI * 2 - Math.PI / 2 - Math.PI / 8, a1 = a0 + Math.PI / 4;
    g.fillStyle = cols[k]; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 124, a0, a1); g.fill();
    g.save(); g.translate(128, 128); g.rotate((a0 + a1) / 2); g.fillStyle = k % 2 ? '#1a1416' : '#fff'; g.font = `800 30px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(vals[k]), 84, 0); g.restore();
  }
  g.lineWidth = 6; g.strokeStyle = '#c9a24a'; g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.stroke();
  tex.needsUpdate = true;
}

// ---------------------------------------------------------------- concursos: la parte común
export function rectOpciones(n) { const w = n === 2 ? 220 : 196, h = 60, gap = 12, x0 = 480 - (n * w + (n - 1) * gap) / 2; return Array.from({ length: n }, (_, k) => ({ x: x0 + k * (w + gap), y: 322, w, h })); }
function opciones(F, pq, info, dentro) {
  const R = rectOpciones(pq.opc.length);
  for (let k = 0; k < R.length; k++) {
    const { x, y, w, h } = R[k], mia = info.mia === k, bien = info.revelada && pq.ok === k;
    F.caja(x, y, w, h, 12, bien ? 'rgba(85,168,102,.35)' : mia ? 'rgba(227,163,59,.22)' : 'rgba(14,11,10,.86)', bien ? '#7cd48a' : mia ? AMBAR : 'rgba(242,230,214,.22)', bien || mia ? 2.4 : 1.2);
    F.caja(x - 10, y - 10, 26, 26, 13, mia ? AMBAR : '#2a221d', null); F.titular(String(k + 1), x + 3, y + 4, 18, mia ? '#120d0b' : TINTA);
    dentro(k, x, y, w, h);
    (info.quien[k] || []).forEach((id, q) => { const c = F.cx; c.fillStyle = F.color(id); c.beginPath(); c.arc(x + w - 14 - q * 14, y + h - 10, 5, 0, Math.PI * 2); c.fill(); });
  }
}
function quizJuego({ pintar, montar, tic }) {
  return {
    montar(E) { concurso(E, META2[E.juego]?.color || AMBAR); montar?.(E); },
    tic(F, d, t, ahora) {
      const E = F.esc;
      tic?.(F, d, t, ahora);
      d.jugadores.forEach((j, i) => { const l = E.cosas['atril' + i]; if (!l) return; const r = d.respuestas[j.id]?.[F.preguntaActual2()]; l.material.emissiveIntensity = r ? (r.ok ? 4 : 0.3) : 1.4 + Math.sin(t * 3 + i) * 0.3; });
    },
    demo() {},
    puedeElegir(F, d, yo, k) {
      const i = F.preguntaActual2(), info = F.infoPregunta();
      if (i < 0 || d.respuestas[yo]?.[i] || d.yaResp === i || info.dentro < (d.msBloqueo || 0)) return false;
      d.yaResp = i; d.miResp = { ...(d.miResp || {}), [i]: k }; return true;
    },
    hud(F, d, yo, ahora) {
      F.etiquetas((id) => `${d.puntos[id] || 0}`);
      const info = F.infoPregunta();
      if (info.i < 0) { F.ayuda(info.antes ? 'Atento…' : '…', SUAVE, 26); return; }
      const pq = d.preguntas[info.i];
      F.texto(`${info.i + 1} / ${d.preguntas.length}`, 480, 64, 14, AMBAR, 'center', 700);
      info.mia = d.miResp?.[info.i];
      info.quien = {}; d.jugadores.forEach((j) => { const r = d.respuestas[j.id]?.[info.i]; if (r && r.k != null) (info.quien[r.k] ??= []).push(j.id); });
      pintar(F, pq, info.i, info);
      const r = d.respuestas[yo]?.[info.i];
      F.ayuda(r ? (r.ok ? '¡Bien!' : 'Fallaste') : info.revelada ? 'Tiempo' : META2[d.juego].ayuda, r ? (r.ok ? AMBAR : ROJO) : TINTA, 24);
    }
  };
}
const d0 = (F) => F.d.jugadores;
export const ES_QUIZ = (j) => QUIZ.includes(j);
export const ES_MACHACAR2 = (j) => MACHACAR.includes(j);
