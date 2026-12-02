// animador.js — Da vida a un personaje: respirar, parpadear, mirar a donde mira el jugador,
// reaccionar a lo que pasa en la partida y hacer emotes. Todo por código sobre el esqueleto.
import * as THREE from 'three';

const lerp = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;

// Pose base: sentado con las manos encima de la mesa
const BASE = {
  hi: [-0.95, 0, 0.12], ci: [-1.0, 0, 0], hd: [-0.95, 0, -0.12], cd: [-1.0, 0, 0],
  pecho: [0.05, 0, 0], cab: [0, 0, 0], salto: 0, ojos: 1, boca: 'sonrisa', cejas: 0
};

// Cada función recibe t (segundos desde que empezó) y modifica la pose p
const suave = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ESTADOS = {
  normal: () => {},
  // TRAMPA: coge una ficha de la mesa y se la guarda en el bolsillo; luego disimula mirando a los lados
  guarda: (p, t) => {
    const coge = suave(0, 0.35, t), baja = suave(0.45, 1.0, t);
    // brazo derecho: a la mesa a por la ficha y luego abajo, pegado al costado, hasta el bolsillo
    p.hd = [lerp(-0.95, -1.35, coge) * (1 - baja) + 0.3 * baja, 0, lerp(-0.12, -0.05, coge) * (1 - baja) + 0.3 * baja];
    p.cd = [lerp(-1.0, -0.45, coge) * (1 - baja) - 0.35 * baja, 0, 0];
    p.pecho = [0.12 * coge * (1 - baja) - 0.06 * baja, -0.2 * baja, 0.08 * baja];
    p.cab = t < 1.1 ? [0.25 * coge * (1 - baja), -0.15 * baja, 0] : [-0.05, Math.sin((t - 1.1) * 4.5) * 0.5, 0];
    p.ficha = t > 0.3 && t < 1.0;
    p.cejas = t > 1.1 ? 0.5 : 0;
  },
  // TRAMPA: se mete la ficha en la manga del otro brazo, se frota las manos y silba
  esconde: (p, t) => {
    const coge = suave(0, 0.35, t), cruza = suave(0.45, 0.95, t), frota = t > 1.0 ? Math.sin(t * 14) * 0.06 : 0;
    p.hd = [lerp(-0.95, -1.35, coge) + 0.2 * cruza, 0, lerp(-0.12, -0.05, coge) - 0.75 * cruza + frota];
    p.cd = [lerp(-1.0, -0.45, coge) - 0.45 * cruza, 0, 0];
    p.hi = [-0.95 - 0.2 * cruza, 0, 0.12 + 0.35 * cruza - frota];
    p.ci = [-1.0 - 0.2 * cruza, 0, 0];
    p.cab = t < 1.0 ? [0.25 * coge, 0, 0] : [-0.15, Math.sin((t - 1.0) * 3.5) * 0.4, Math.sin((t - 1.0) * 7) * 0.05];
    p.ficha = t > 0.3 && t < 0.92;
    p.boca = t > 1.0 ? 'abierta' : p.boca; p.cejas = t > 1.0 ? 0.6 : 0;
  },
  piensa: (p, t) => { p.hd = [-2.2, 0.3, -0.5]; p.cd = [-2.0, 0, 0]; p.cab = [0.15, 0.2, 0.1]; p.cejas = 0.5 + Math.sin(t * 2) * 0.1; },
  juega: (p, t) => { p.hi = [-1.3, 0, 0.1]; p.hd = [-1.3, 0, -0.1]; p.ci = [-0.4 - Math.sin(t * 8) * 0.2, 0, 0]; p.cd = [-0.4 - Math.cos(t * 8) * 0.2, 0, 0]; p.pecho = [0.25, 0, 0]; },
  roba: (p, t) => { p.hd = [-1.6 + Math.sin(t * 4) * 0.2, 0, -0.3]; p.cd = [-0.3, 0, 0]; p.pecho = [0.2, -0.2, 0]; },
  gana: (p, t) => { p.hi = [-2.9, 0, 0.4]; p.hd = [-2.9, 0, -0.4]; p.ci = [-0.3, 0, 0]; p.cd = [-0.3, 0, 0]; p.salto = Math.abs(Math.sin(t * 9)) * 0.06; p.ojos = 0.35; p.boca = 'abierta'; p.cab = [-0.25, 0, Math.sin(t * 6) * 0.15]; },
  pillado: (p, t) => { p.hi = [-2.4, 0, 0.6]; p.hd = [-2.4, 0, -0.6]; p.ci = [-0.6, 0, 0]; p.cd = [-0.6, 0, 0]; p.ojos = 1.6; p.boca = 'abierta'; p.cejas = 1; p.pecho = [-0.15 + Math.sin(t * 40) * 0.03, 0, 0]; p.sudor = true; },
  // puñetazo: se echa hacia delante con el brazo derecho estirado
  pegar: (p, t) => { const k = Math.sin(Math.min(1, t / 0.35) * Math.PI); p.hd = [-1.55 - k * 0.1, 0, -0.1]; p.cd = [-0.1 * (1 - k), 0, 0]; p.pecho = [0.35 * k, -0.35 * k, 0]; p.cejas = -0.8; p.boca = 'abierta'; },
  // ¡le han dado! cabeza hacia atrás, brazos al aire, ojos como platos y tembleque
  golpeado: (p, t) => {
    const k = Math.exp(-t * 3.5), w = Math.sin(t * 22) * k;
    p.cab = [-0.7 * k + w * 0.15, w * 0.3, w * 0.25]; p.pecho = [-0.35 * k, 0, w * 0.15];
    p.hi = [-2.2 + w * 0.5, 0, 0.9]; p.hd = [-2.2 - w * 0.5, 0, -0.9]; p.ci = [-0.4, 0, 0]; p.cd = [-0.4, 0, 0];
    p.ojos = t < 0.9 ? 1.7 : 0.4; p.boca = 'abierta'; p.cejas = 1; p.salto = Math.max(0, Math.sin(Math.min(1, t * 5) * Math.PI)) * 0.05;
  },
  llora: (p, t) => { p.hi = [-2.0, 0, 0.9]; p.hd = [-2.0, 0, -0.9]; p.ci = [-1.6, 0, 0]; p.cd = [-1.6, 0, 0]; p.cab = [0.45 + Math.sin(t * 10) * 0.05, 0, 0]; p.ojos = 0.2; p.boca = 'abierta'; p.pecho = [0.3, 0, 0]; }
};

const EMOTES = {
  saludar: { dur: 2.2, f: (p, t) => { p.hd = [-2.8, 0, -0.5]; p.cd = [0, 0, -0.3 + Math.sin(t * 12) * 0.6]; p.boca = 'abierta'; p.ojos = 0.7; } },
  reir: { dur: 2.4, f: (p, t) => { p.cab = [-0.45 + Math.sin(t * 18) * 0.08, 0, 0]; p.pecho = [-0.15 + Math.sin(t * 18) * 0.05, 0, 0]; p.boca = 'abierta'; p.ojos = 0.2; p.hi = [-1.4, 0, 0.6]; p.hd = [-1.4, 0, -0.6]; p.ci = [-1.8, 0, 0]; p.cd = [-1.8, 0, 0]; } },
  aplaudir: { dur: 2.2, f: (p, t) => { const a = Math.sin(t * 16) * 0.25; p.hi = [-1.4, 0, -0.35 - a]; p.hd = [-1.4, 0, 0.35 + a]; p.ci = [-1.2, 0, 0]; p.cd = [-1.2, 0, 0]; p.boca = 'abierta'; } },
  llorar: { dur: 2.6, f: (p, t) => ESTADOS.llora(p, t) },
  senalar: { dur: 2.0, f: (p, t) => { p.hd = [-1.65, 0, 0]; p.cd = [0, 0, 0]; p.pecho = [0.1, 0, 0]; p.cejas = -0.6; p.boca = 'abierta'; p.cab = [0, 0, Math.sin(t * 5) * 0.05]; } },
  encoger: { dur: 2.0, f: (p) => { p.hi = [-0.6, 0, 1.0]; p.hd = [-0.6, 0, -1.0]; p.ci = [-1.6, 0, 0]; p.cd = [-1.6, 0, 0]; p.cab = [0, 0, 0.25]; p.cejas = 0.8; } },
  golpear: { dur: 1.8, f: (p, t) => { const g = Math.max(0, Math.sin(t * 10)); p.hi = [-1.4 - g * 0.8, 0, 0.1]; p.hd = [-1.4 - g * 0.8, 0, -0.1]; p.ci = [-0.3, 0, 0]; p.cd = [-0.3, 0, 0]; p.cejas = -0.8; p.boca = 'abierta'; } },
  bailar: { dur: 3.0, f: (p, t) => { const s = Math.sin(t * 7); p.hi = [-2.6, 0, 0.5 + s * 0.4]; p.hd = [-2.6, 0, -0.5 + s * 0.4]; p.ci = [-0.5, 0, 0]; p.cd = [-0.5, 0, 0]; p.pecho = [0, s * 0.3, s * 0.15]; p.cab = [0, -s * 0.2, -s * 0.2]; p.boca = 'abierta'; p.ojos = 0.5; } }
};
export const LISTA_EMOTES = Object.keys(EMOTES);

export class Animador {
  constructor(p, { fase = 0, sudaSiempre = false, bocaBase = 'sonrisa' } = {}) {
    this.p = p;
    this.bocaBase = bocaBase;
    this.sudaSiempre = sudaSiempre;
    this.fase = fase;
    this.estado = 'normal';
    this.tEstado = 0;
    this.hastaEstado = Infinity;
    this.emoteActual = null;
    this.tEmote = 0;
    this.mirada = { yaw: 0, pitch: 0, lean: 0 };
    this.miradaSuave = { yaw: 0, pitch: 0, lean: 0 };
    this.parpadeo = 2 + Math.random() * 3;
    this.cierre = 0;
  }

  ponerEstado(estado, segundos = 2.5) {
    if (!ESTADOS[estado]) return;
    this.estado = estado; this.tEstado = 0;
    this.hastaEstado = estado === 'normal' ? Infinity : segundos;
  }

  emote(nombre) { if (EMOTES[nombre]) { this.emoteActual = nombre; this.tEmote = 0; } }

  mirar(yaw, pitch, lean) { this.mirada.yaw = yaw; this.mirada.pitch = pitch; this.mirada.lean = lean; }

  update(dt, t) {
    const { rig, cara } = this.p;
    const p = JSON.parse(JSON.stringify(BASE));
    p.boca = this.bocaBase;
    // estado de la partida
    this.tEstado += dt;
    if (this.tEstado > this.hastaEstado) { this.estado = 'normal'; this.hastaEstado = Infinity; }
    ESTADOS[this.estado](p, this.tEstado);
    // emote (encima del estado)
    if (this.emoteActual) {
      this.tEmote += dt;
      const e = EMOTES[this.emoteActual];
      if (this.tEmote > e.dur) this.emoteActual = null; else e.f(p, this.tEmote);
    }
    if (this.sudaSiempre) p.sudor = true;
    // respiración
    const resp = Math.sin(t * 2.1 + this.fase);
    p.pecho[0] += resp * 0.02;
    rig.pecho.scale.set(1 + resp * 0.015, 1 + resp * 0.01, 1 + resp * 0.015);

    // suavizado de todo
    const k = 1 - Math.exp(-dt * 10);
    const ap = (obj, arr) => { obj.rotation.x = lerp(obj.rotation.x, arr[0], k); obj.rotation.y = lerp(obj.rotation.y, arr[1], k); obj.rotation.z = lerp(obj.rotation.z, arr[2], k); };
    ap(rig.brazos.izq.hombro, p.hi); ap(rig.brazos.izq.codo, p.ci);
    ap(rig.brazos.der.hombro, p.hd); ap(rig.brazos.der.codo, p.cd);

    // mirada: la cabeza sigue a la cámara del jugador (y el tronco un poco)
    const m = this.miradaSuave, km = 1 - Math.exp(-dt * 8);
    m.yaw = lerp(m.yaw, this.mirada.yaw, km); m.pitch = lerp(m.pitch, this.mirada.pitch, km); m.lean = lerp(m.lean, this.mirada.lean, km);
    const yawCab = clamp(m.yaw, -1.0, 1.0);
    rig.pecho.rotation.x = lerp(rig.pecho.rotation.x, p.pecho[0], k);
    rig.pecho.rotation.y = lerp(rig.pecho.rotation.y, p.pecho[1] + m.yaw * 0.3, k);
    rig.pecho.rotation.z = lerp(rig.pecho.rotation.z, p.pecho[2], k);
    rig.cabeza.rotation.x = lerp(rig.cabeza.rotation.x, p.cab[0] - m.pitch * 0.8, k);
    rig.cabeza.rotation.y = lerp(rig.cabeza.rotation.y, p.cab[1] + yawCab * 0.7, k);
    rig.cabeza.rotation.z = lerp(rig.cabeza.rotation.z, p.cab[2], k);
    rig.tronco.rotation.z = m.lean * 0.3;
    rig.cadera.position.x = -m.lean * 0.12;
    rig.cadera.position.y = 0.5 + p.salto;

    // piernas sentadas (con un pequeño balanceo)
    for (const [lado, s] of [['izq', 1], ['der', -1]]) {
      const pi = rig.piernas[lado];
      pi.muslo.rotation.x = -Math.PI / 2;
      pi.rodilla.rotation.x = Math.PI / 2 + Math.sin(t * 1.3 + this.fase + s) * 0.05;
    }

    // ojos: pupilas hacia donde mira, parpadeo y expresión
    this.parpadeo -= dt;
    if (this.parpadeo < 0) { this.cierre = 0.15; this.parpadeo = 2 + Math.random() * 4; }
    this.cierre = Math.max(0, this.cierre - dt);
    for (const o of cara.ojos) {
      const u = o.userData;
      if (!u.pupila) continue;
      const tam = clamp(p.ojos, 0.2, 1.6);
      u.pupila.scale.set(tam > 1.2 ? 0.75 : 1, tam > 1.2 ? 0.75 : 1, 1);
      u.pupila.position.x = clamp(m.yaw - yawCab * 0.7, -0.5, 0.5) * u.r * 0.4;
      u.pupila.position.y = clamp(m.pitch, -0.5, 0.5) * u.r * 0.3;
      const abierto = tam < 1 ? lerp(0.1, -1.3, tam) : -1.5;
      u.parpado.rotation.x = this.cierre > 0 ? 0.15 : lerp(u.parpado.rotation.x, abierto, k);
    }
    cara.cejas.forEach((c, i) => {
      const s = i === 0 ? 1 : -1;
      c.rotation.z = Math.PI / 2 + s * p.cejas * 0.35;
      c.position.y = lerp(c.position.y, c.userData.y0 ?? (c.userData.y0 = c.position.y), k) + Math.max(0, p.cejas) * 0.002;
    });
    if (cara.boca) {
      const ab = p.boca === 'abierta';
      cara.boca.userData.sonrisa.visible = !ab;
      cara.boca.userData.abierta.visible = ab;
      if (ab) cara.boca.userData.abierta.scale.y = 0.7 + Math.abs(Math.sin(t * 9)) * 0.25;
    }
    // la ficha que se esconde aparece en la mano solo durante la trampa
    if (cara.ficha) cara.ficha.visible = !!p.ficha;
    // personajes con modelo .glb: pasar la postura a sus huesos
    if (this.p.sincronizar) this.p.sincronizar();
    // sudor
    cara.sudor.forEach((g) => { g.visible = !!p.sudor; if (p.sudor) g.position.y = 0.14 - ((t * 0.3) % 0.25); });
  }
}
