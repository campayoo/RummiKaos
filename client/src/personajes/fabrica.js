// fabrica.js — Construye un personaje 3D de plastilina a partir de una ficha (ver catalogo.js).
// Todos comparten el mismo esqueleto (cadera, tronco, cuello, cabeza, brazos, piernas) para que
// las animaciones y los emotes funcionen igual en cualquiera.
import * as THREE from 'three';
import { arcilla, metal, brillante, texturaTexto, texturaRayas } from './materiales.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const NEGRO = '#151316';
const BLANCO = '#fbf8f2';

function malla(geo, mat, pos, escala, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.copy(pos);
  if (escala) m.scale.set(...escala);
  if (rot) m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const esfera = (r, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75));
const capsula = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
const cilindro = (rt, rb, h, seg = 24, abierto = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, abierto);

// Tronco con forma de pera (torno)
function geoTronco(ancho = 1, barriga = 1) {
  const p = [];
  const perfil = [[0, 0], [0.2, 0.02], [0.25 * barriga, 0.14], [0.255 * barriga, 0.24], [0.23, 0.36], [0.2, 0.44], [0.12, 0.5], [0, 0.51]];
  perfil.forEach(([r, y]) => p.push(new THREE.Vector2(r * ancho, y)));
  return new THREE.LatheGeometry(p, 32);
}

// Ojo saltón: blanco + pupila + párpado (para parpadear y poner caras)
function ojo(r, piel, iris = NEGRO) {
  const g = new THREE.Group();
  g.add(malla(esfera(r, 20), brillante(BLANCO)));
  const pupila = malla(esfera(r * 0.38, 14), brillante(iris), V(0, 0, r * 0.78));
  pupila.scale.z = 0.5;
  g.add(pupila);
  const parpado = malla(new THREE.SphereGeometry(r * 1.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), arcilla(piel));
  parpado.rotation.x = -1.3; // abierto
  g.add(parpado);
  g.userData = { pupila, parpado, r };
  return g;
}

// Tubo curvo (bigotes retorcidos, colas, mechas…)
function tubo(puntos, r, mat) {
  const curva = new THREE.CatmullRomCurve3(puntos);
  return malla(new THREE.TubeGeometry(curva, 24, r, 10, false), mat);
}

// ---------------- CABEZAS ----------------
function cabezaHumana(d, cab) {
  const piel = arcilla(d.piel);
  const R = 0.26 * (d.cabeza || 1);
  cab.add(malla(esfera(R, 32), piel, V(0, 0, 0), [1, 1.06, 0.98]));
  // orejas
  const oreja = d.orejas === 'goblin' ? null : esfera(R * 0.22, 14);
  [-1, 1].forEach((s) => {
    if (d.orejas === 'goblin' || d.orejas === 'elfo') {
      const largo = d.orejas === 'goblin' ? 0.32 : 0.18;
      const o = malla(new THREE.ConeGeometry(0.06, largo, 12), piel, V(s * (R + largo * 0.35), 0.03, -0.02), null, [0, 0, s * -1.25]);
      cab.add(o);
    } else cab.add(malla(oreja, piel, V(s * R * 0.98, 0, -0.01), [0.45, 1, 0.8]));
  });
  // nariz
  const nz = d.nariz ?? 1;
  if (nz > 0) cab.add(malla(esfera(0.06 * nz, 18), arcilla(d.colorNariz || d.piel), V(0, -0.03, R * 0.95), d.narizLarga ? [0.8, 0.8, 1.6] : [1, 0.9, 1]));
  // ojos
  const er = 0.072 * (d.ojos || 1);
  const ojos = [-1, 1].map((s) => {
    const o = ojo(er, d.piel, d.iris);
    o.position.set(s * R * 0.36, 0.06, R * 0.82);
    cab.add(o);
    return o;
  });
  // cejas
  const cejas = [-1, 1].map((s) => {
    const c = malla(capsula(0.018, 0.07), arcilla(d.pelo?.color || '#3a2418'), V(s * R * 0.36, 0.06 + er + 0.035, R * 0.86), null, [0, 0, Math.PI / 2]);
    cab.add(c);
    return c;
  });
  // boca
  const boca = bocaGenerica(R * 0.98, -0.12, d);
  cab.add(boca);
  return { ojos, cejas, boca, R, top: R * 1.06 };
}

function bocaGenerica(z, y, d, ancho = 1) {
  const g = new THREE.Group();
  const sonrisa = malla(new THREE.TorusGeometry(0.06 * ancho, 0.014, 8, 20, Math.PI), arcilla('#5a1e1e'), V(0, 0, 0), null, [0, 0, Math.PI]);
  const abierta = malla(esfera(0.055 * ancho, 16), arcilla('#3a0e10'), V(0, -0.01, -0.005), [1, 0.7, 0.4]);
  abierta.visible = false;
  g.add(sonrisa, abierta);
  if (d.dientes) {
    const dientes = malla(new THREE.BoxGeometry(0.07 * ancho, 0.02, 0.02), arcilla(BLANCO), V(0, 0.01, 0.01));
    abierta.add(dientes);
  }
  g.position.set(0, y, z);
  g.userData = { sonrisa, abierta };
  return g;
}

function cabezaPaloma(d, cab) {
  const gris = arcilla(d.piel);
  const R = 0.23;
  cab.add(malla(esfera(R, 28), gris, null, [0.95, 1.1, 1.05]));
  cab.add(malla(new THREE.ConeGeometry(0.05, 0.16, 16), arcilla('#3b3a40'), V(0, -0.04, R + 0.06), null, [Math.PI / 2, 0, 0]));
  cab.add(malla(esfera(0.04, 12), arcilla('#e9e6ea'), V(0, 0.0, R * 0.92), [1.2, 0.6, 0.6]));
  const ojos = [-1, 1].map((s) => {
    const o = ojo(0.07, d.piel, '#d9661a');
    o.position.set(s * R * 0.62, 0.05, R * 0.6);
    o.rotation.y = s * 0.5;
    cab.add(o);
    return o;
  });
  return { ojos, cejas: [], boca: null, R, top: R * 1.1 };
}

function cabezaSapo(d, cab) {
  const verde = arcilla(d.piel);
  const R = 0.3;
  cab.add(malla(esfera(R, 32), verde, V(0, -0.05, 0), [1.25, 0.72, 1.05]));
  cab.add(malla(esfera(R * 0.9, 24), arcilla(d.piel2 || '#c9cf7a'), V(0, -0.12, 0.05), [1.15, 0.55, 1.0]));
  const ojos = [-1, 1].map((s) => {
    const base = malla(esfera(0.1, 18), verde, V(s * 0.16, 0.12, 0.08));
    cab.add(base);
    const o = ojo(0.085, d.piel, NEGRO);
    o.position.set(s * 0.16, 0.14, 0.13);
    cab.add(o);
    return o;
  });
  const boca = bocaGenerica(R * 1.08, -0.08, d, 2.4);
  cab.add(boca);
  return { ojos, cejas: [], boca, R, top: 0.24 };
}

function cabezaRata(d, cab) {
  const pelo = arcilla(d.piel);
  const rosa = arcilla('#e8a0a8');
  const R = 0.22;
  cab.add(malla(esfera(R, 28), pelo, null, [1, 0.95, 1]));
  cab.add(malla(esfera(0.12, 20), pelo, V(0, -0.05, R * 0.85), [0.9, 0.8, 1.5]));
  cab.add(malla(esfera(0.04, 12), rosa, V(0, -0.03, R + 0.17)));
  [-1, 1].forEach((s) => {
    cab.add(malla(esfera(0.12, 20), pelo, V(s * 0.17, 0.2, -0.04), [1, 1, 0.3]));
    cab.add(malla(esfera(0.09, 16), rosa, V(s * 0.17, 0.2, -0.015), [1, 1, 0.25]));
    for (let k = -1; k <= 1; k++) cab.add(malla(cilindro(0.003, 0.003, 0.18, 6), arcilla('#d8d2c8'), V(s * 0.1, -0.05 + k * 0.02, R + 0.1), null, [0, 0, Math.PI / 2 + k * 0.15]));
  });
  const ojos = [-1, 1].map((s) => {
    const o = ojo(0.06, d.piel, NEGRO);
    o.position.set(s * 0.09, 0.06, R * 0.82);
    cab.add(o);
    return o;
  });
  const boca = bocaGenerica(R + 0.08, -0.12, d, 0.7);
  cab.add(boca);
  return { ojos, cejas: [], boca, R, top: R + 0.08 };
}

function cabezaTejon(d, cab) {
  const oscuro = arcilla('#3a3a40');
  const blanco = arcilla('#f1efe8');
  const R = 0.26;
  cab.add(malla(esfera(R, 28), oscuro, null, [1, 0.95, 1]));
  cab.add(malla(esfera(R * 0.98, 24), blanco, V(0, 0.02, 0.012), [0.32, 0.97, 1.0]));
  cab.add(malla(esfera(0.14, 20), blanco, V(0, -0.08, R * 0.7), [1, 0.8, 1.1]));
  cab.add(malla(esfera(0.045, 12), brillante(NEGRO), V(0, -0.04, R + 0.07)));
  [-1, 1].forEach((s) => cab.add(malla(esfera(0.07, 14), oscuro, V(s * 0.18, 0.2, -0.03), [1, 1, 0.5])));
  const ojos = [-1, 1].map((s) => {
    const o = ojo(0.065, '#3a3a40', NEGRO);
    o.position.set(s * 0.1, 0.05, R * 0.84);
    cab.add(o);
    return o;
  });
  const cejas = [-1, 1].map((s) => {
    const c = malla(capsula(0.02, 0.08), oscuro, V(s * 0.1, 0.15, R * 0.88), null, [0, 0, Math.PI / 2 + s * 0.3]);
    cab.add(c);
    return c;
  });
  const boca = bocaGenerica(R * 0.98, -0.15, d, 0.8);
  cab.add(boca);
  return { ojos, cejas, boca, R, top: R };
}

function cabezaCalavera(d, cab) {
  const hueso = arcilla('#ece4d0');
  const R = 0.24;
  cab.add(malla(esfera(R, 28), hueso, null, [1, 1.05, 1]));
  cab.add(malla(new THREE.BoxGeometry(0.22, 0.1, 0.16), hueso, V(0, -0.2, 0.09)));
  for (let i = -2; i <= 2; i++) cab.add(malla(new THREE.BoxGeometry(0.03, 0.04, 0.02), arcilla(BLANCO), V(i * 0.04, -0.15, 0.18)));
  const ojos = [-1, 1].map((s) => {
    const cuenca = malla(esfera(0.075, 16), arcilla('#1a1416'), V(s * 0.09, 0.03, R * 0.78), [1, 1.1, 0.6]);
    cab.add(cuenca);
    const brillo = ojo(0.03, '#ece4d0', '#ff5a3a');
    brillo.position.set(s * 0.09, 0.03, R * 0.85);
    cab.add(brillo);
    return brillo;
  });
  cab.add(malla(new THREE.ConeGeometry(0.03, 0.05, 3), arcilla('#1a1416'), V(0, -0.06, R * 0.95), null, [Math.PI, 0, 0]));
  return { ojos, cejas: [], boca: null, R, top: R * 1.05 };
}

function cabezaLlama(d, cab) {
  const lana = arcilla(d.piel);
  const R = 0.17;
  cab.add(malla(esfera(R, 24), lana, null, [0.95, 1, 1.2]));
  cab.add(malla(esfera(0.1, 18), lana, V(0, -0.06, 0.17), [1, 0.85, 1.1]));
  cab.add(malla(esfera(0.03, 10), arcilla('#4a3428'), V(0, -0.04, 0.27), [1.6, 0.6, 0.6]));
  for (let i = 0; i < 6; i++) cab.add(malla(esfera(0.07, 12), lana, V(Math.cos(i) * 0.08, 0.15 + (i % 2) * 0.03, Math.sin(i) * 0.06 - 0.02)));
  [-1, 1].forEach((s) => cab.add(malla(capsula(0.035, 0.14), lana, V(s * 0.09, 0.22, -0.04), null, [0, 0, s * -0.25])));
  const ojos = [-1, 1].map((s) => {
    const o = ojo(0.06, d.piel, NEGRO);
    o.position.set(s * 0.09, 0.04, 0.15);
    cab.add(o);
    return o;
  });
  const boca = bocaGenerica(0.25, -0.1, d, 0.7);
  cab.add(boca);
  return { ojos, cejas: [], boca, R, top: 0.25 };
}

function cabezaRoca(d, cab) {
  const roca = new THREE.MeshStandardMaterial({ color: d.piel, roughness: 0.95, flatShading: true });
  const R = 0.2;
  cab.add(malla(new THREE.IcosahedronGeometry(R, 1), roca, null, [1.1, 0.9, 1]));
  const ojos = [-1, 1].map((s) => {
    const o = ojo(0.04, d.piel, '#ff8a2a');
    o.position.set(s * 0.08, 0.02, R * 0.92);
    cab.add(o);
    return o;
  });
  return { ojos, cejas: [], boca: null, R, top: R * 0.9 };
}

const CABEZAS = { humano: cabezaHumana, paloma: cabezaPaloma, sapo: cabezaSapo, rata: cabezaRata, tejon: cabezaTejon, calavera: cabezaCalavera, llama: cabezaLlama, roca: cabezaRoca };

// ---------------- PELO, SOMBREROS, CARA ----------------
function pelo(d, cab, info) {
  if (!d.pelo || !d.pelo.estilo) return;
  const m = arcilla(d.pelo.color);
  const R = info.R;
  switch (d.pelo.estilo) {
    case 'corto': cab.add(malla(new THREE.SphereGeometry(R * 1.04, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), m, V(0, 0.02, -0.02))); break;
    case 'despeinado':
      cab.add(malla(new THREE.SphereGeometry(R * 1.05, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), m, V(0, 0.02, -0.02)));
      for (let i = 0; i < 9; i++) cab.add(malla(new THREE.ConeGeometry(0.045, 0.16, 8), m, V(Math.sin(i * 0.7) * 0.14, R * 0.95, Math.cos(i * 0.9) * 0.12), null, [Math.cos(i) * 0.6, 0, Math.sin(i * 1.3) * 0.6]));
      break;
    case 'afro': cab.add(malla(esfera(R * 1.35, 24), m, V(0, R * 0.35, -0.06))); break;
    case 'largo':
      cab.add(malla(new THREE.SphereGeometry(R * 1.05, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), m, V(0, 0.02, -0.02)));
      cab.add(malla(capsula(R * 0.85, R * 0.9), m, V(0, -R * 0.55, -R * 0.45), [1.1, 1, 0.5]));
      break;
    case 'moño':
      cab.add(malla(new THREE.SphereGeometry(R * 1.04, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), m, V(0, 0.02, -0.02)));
      cab.add(malla(esfera(R * 0.4, 18), m, V(0, R * 1.05, -R * 0.3)));
      break;
    case 'cresta': cab.add(malla(new THREE.BoxGeometry(0.05, 0.14, R * 1.6), m, V(0, R * 1.02, -0.02))); break;
    case 'trenzas':
      cab.add(malla(new THREE.SphereGeometry(R * 1.04, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), m, V(0, 0.02, -0.02)));
      [-1, 1].forEach((s) => cab.add(malla(capsula(0.05, 0.3), m, V(s * R * 0.85, -R * 0.6, -0.02))));
      break;
    default: break;
  }
}

function sombrero(d, cab, info) {
  if (!d.sombrero) return;
  const c = d.sombrero.color || '#1e1a1e';
  const m = arcilla(c);
  const y = info.top * 0.88;
  const g = new THREE.Group();
  g.position.y = y;
  const cinta = arcilla(d.sombrero.cinta || '#8a1f2a');
  switch (d.sombrero.tipo) {
    case 'chistera':
      g.add(malla(cilindro(0.33, 0.33, 0.02, 32), m));
      g.add(malla(cilindro(0.19, 0.18, 0.34, 32), m, V(0, 0.18, 0)));
      g.add(malla(cilindro(0.186, 0.186, 0.05, 32), cinta, V(0, 0.05, 0)));
      g.rotation.z = -0.12;
      break;
    case 'bombin':
      g.add(malla(cilindro(0.3, 0.3, 0.02, 32), m));
      g.add(malla(new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, V(0, 0.01, 0)));
      g.add(malla(cilindro(0.202, 0.202, 0.04, 32), cinta, V(0, 0.03, 0)));
      break;
    case 'fedora':
      g.add(malla(cilindro(0.36, 0.36, 0.02, 32), m));
      g.add(malla(cilindro(0.18, 0.2, 0.16, 32), m, V(0, 0.08, 0)));
      g.add(malla(cilindro(0.202, 0.202, 0.04, 32), cinta, V(0, 0.03, 0)));
      break;
    case 'tricornio':
      g.add(malla(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m));
      for (let i = 0; i < 3; i++) g.add(malla(new THREE.BoxGeometry(0.34, 0.09, 0.03), m, V(Math.sin((i * 2 * Math.PI) / 3) * 0.2, 0.05, Math.cos((i * 2 * Math.PI) / 3) * 0.2), null, [0.3, (i * 2 * Math.PI) / 3, 0]));
      g.add(malla(esfera(0.04, 10), arcilla('#f2e6c8'), V(0, 0.12, 0.2)));
      break;
    case 'mago': {
      const cono = malla(new THREE.ConeGeometry(0.24, 0.6, 24), m, V(0, 0.3, 0), null, [0.15, 0, -0.2]);
      g.add(malla(cilindro(0.38, 0.38, 0.02, 32), m), cono);
      break;
    }
    case 'vikingo':
      g.add(malla(new THREE.SphereGeometry(0.28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal(c), V(0, -0.06, 0)));
      [-1, 1].forEach((s) => g.add(tubo([V(s * 0.24, 0.02, 0), V(s * 0.36, 0.12, 0), V(s * 0.38, 0.3, 0)], 0.04, arcilla('#efe6d0'))));
      break;
    case 'yelmo': {
      const casco = malla(new THREE.SphereGeometry(0.31, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.75), metal(c), V(0, -0.12, 0));
      g.add(casco);
      g.add(malla(new THREE.BoxGeometry(0.02, 0.12, 0.4), metal(c), V(0, 0.18, 0)));
      break;
    }
    case 'pañuelo':
      g.add(malla(new THREE.SphereGeometry(info.R * 1.08, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), m, V(0, -y + 0.02, -0.01)));
      g.add(malla(esfera(0.05, 10), m, V(0, -y + 0.02, -info.R - 0.03)));
      break;
    case 'cinta': g.add(malla(new THREE.TorusGeometry(info.R * 1.0, 0.025, 8, 32), m, V(0, -y + 0.1, 0), null, [Math.PI / 2, 0, 0])); break;
    case 'corona':
      g.add(malla(cilindro(0.16, 0.16, 0.08, 8, true), metal('#e8b93a'), V(0, 0.04, 0)));
      for (let i = 0; i < 8; i++) g.add(malla(new THREE.ConeGeometry(0.03, 0.08, 6), metal('#e8b93a'), V(Math.sin(i * 0.785) * 0.16, 0.12, Math.cos(i * 0.785) * 0.16)));
      break;
    case 'chef':
      g.add(malla(cilindro(0.18, 0.18, 0.12, 24), arcilla(BLANCO), V(0, 0.06, 0)));
      g.add(malla(esfera(0.22, 20), arcilla(BLANCO), V(0, 0.2, 0), [1, 0.7, 1]));
      break;
    case 'gorra':
      g.add(malla(new THREE.SphereGeometry(info.R * 1.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, V(0, -y + 0.04, 0)));
      g.add(malla(cilindro(0.16, 0.16, 0.015, 24), m, V(0, -y + 0.05, info.R * 0.9), [1, 1, 1.2]));
      break;
    case 'capucha': {
      const capu = malla(new THREE.SphereGeometry(info.R * 1.28, 28, 16, Math.PI * 0.35, Math.PI * 1.3, 0, Math.PI * 0.8), m, V(0, -y - 0.02, -0.04));
      capu.rotation.y = Math.PI;
      capu.material = capu.material.clone(); capu.material.side = THREE.DoubleSide;
      g.add(capu);
      if (d.sombrero.aleta) g.add(malla(new THREE.ConeGeometry(0.08, 0.22, 3), m, V(0, 0.1, -0.12), null, [-0.5, 0, 0]));
      break;
    }
    case 'cuernos':
      [-1, 1].forEach((s) => g.add(tubo([V(s * 0.1, -0.02, 0.02), V(s * 0.16, 0.12, -0.02), V(s * 0.12, 0.24, -0.12)], 0.035, arcilla(c))));
      break;
    default: break;
  }
  cab.add(g);
}

function cara(d, cab, info) {
  const R = info.R;
  const f = d.cara || {};
  const colPelo = arcilla(d.pelo?.color || '#2a1a10');
  if (f.bigote === 'bigoton') {
    [-1, 1].forEach((s) => cab.add(tubo([V(0, -0.07, R * 1.02), V(s * 0.1, -0.09, R * 0.98), V(s * 0.2, -0.04, R * 0.85), V(s * 0.24, 0.04, R * 0.72), V(s * 0.2, 0.08, R * 0.7)], 0.028, colPelo)));
  } else if (f.bigote === 'normal') {
    cab.add(malla(esfera(0.07, 16), colPelo, V(0, -0.08, R * 0.98), [1.8, 0.45, 0.6]));
  }
  if (f.barba === 'corta') cab.add(malla(new THREE.SphereGeometry(R * 1.03, 24, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), colPelo, V(0, 0, 0.01)));
  if (f.barba === 'larga') cab.add(malla(new THREE.ConeGeometry(R * 0.7, R * 1.8, 20), colPelo, V(0, -R * 1.05, R * 0.45), null, [Math.PI + 0.25, 0, 0]));
  if (f.barba === 'trenzada') {
    cab.add(malla(new THREE.SphereGeometry(R * 1.03, 24, 14, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), colPelo, V(0, 0, 0.01)));
    [-1, 1].forEach((s) => cab.add(malla(capsula(0.035, 0.22), colPelo, V(s * 0.07, -R * 1.2, R * 0.55))));
  }
  if (f.colmillos) [-1, 1].forEach((s) => cab.add(malla(new THREE.ConeGeometry(0.022, 0.08, 8), arcilla('#f0e6cc'), V(s * 0.06, -0.1, R * 0.95))));
  const ojos = info.ojos;
  if (!ojos.length) return;
  const [oi, od] = ojos;
  if (f.gafas === 'monoculo') {
    const aro = malla(new THREE.TorusGeometry(0.085, 0.01, 8, 24), metal('#d9b23a'), od.position.clone().add(V(0, 0, 0.06)));
    cab.add(aro);
    cab.add(tubo([od.position.clone().add(V(0.06, -0.05, 0.05)), V(R * 0.7, -0.25, R * 0.5), V(R * 0.6, -0.4, R * 0.2)], 0.004, metal('#d9b23a')));
  }
  if (f.gafas === 'sol' || f.gafas === 'redondas') {
    const mat = f.gafas === 'sol' ? brillante(NEGRO) : metal('#c9a23a');
    [oi, od].forEach((o) => {
      if (f.gafas === 'sol') cab.add(malla(esfera(0.085, 16), mat, o.position.clone().add(V(0, 0, 0.05)), [1.2, 0.8, 0.3]));
      else cab.add(malla(new THREE.TorusGeometry(0.08, 0.008, 8, 24), mat, o.position.clone().add(V(0, 0, 0.055))));
    });
  }
  if (f.gafas === 'antifaz') cab.add(malla(new THREE.TorusGeometry(R * 1.0, 0.055, 8, 40, Math.PI * 1.2), arcilla(NEGRO), V(0, oi.position.y, 0), [1, 1, 1], [Math.PI / 2, 0, -Math.PI * 0.1 + Math.PI * 0.0]));
  if (f.gafas === 'parche') {
    cab.add(malla(cilindro(0.08, 0.08, 0.02, 20), arcilla(NEGRO), od.position.clone().add(V(0, 0, 0.06)), null, [Math.PI / 2, 0, 0]));
    cab.add(malla(new THREE.TorusGeometry(R * 1.0, 0.008, 6, 40), arcilla(NEGRO), V(0, od.position.y + 0.03, 0), null, [Math.PI / 2 - 0.25, 0, 0.3]));
    od.visible = false;
  }
  if (f.sudor) {
    const gota = malla(esfera(0.028, 10), brillante('#9fd8ff'), V(R * 0.7, 0.14, R * 0.6), [0.8, 1.3, 0.8]);
    gota.userData.sudor = true;
    cab.add(gota);
  }
}

// ---------------- CUERPO ----------------
function vestir(d, rig) {
  const ropa = d.ropa || {};
  const piel = arcilla(d.piel);
  const torsoMat = ropa.rayas ? new THREE.MeshPhysicalMaterial({ map: texturaRayas(ropa.rayas, { vertical: true, n: 10 }), roughness: 0.7, sheen: 0.3 }) : arcilla(ropa.torso || '#555');
  const ancho = d.ancho || 1;
  const tronco = malla(geoTronco(ancho, d.barriga || 1), torsoMat);
  rig.tronco.add(tronco);
  // pecho desnudo (forzudo) — músculos
  if (ropa.musculos) {
    [-1, 1].forEach((s) => rig.pecho.add(malla(esfera(0.11, 16), piel, V(s * 0.09, 0.02, 0.16), [1, 0.8, 0.6])));
    for (let i = 0; i < 3; i++) [-1, 1].forEach((s) => rig.tronco.add(malla(esfera(0.045, 10), piel, V(s * 0.05, 0.12 + i * 0.07, 0.22 * (d.barriga || 1)), [1, 0.8, 0.5])));
  }
  // caderas / pantalón
  rig.cadera.add(malla(esfera(0.24 * ancho, 24), arcilla(ropa.pantalon || '#333'), V(0, 0.02, 0), [1, 0.6, 0.95]));
  // abrigos
  if (ropa.abrigo) {
    const largo = ropa.abrigo === 'gabardina' ? 0.45 : 0.3;
    const faldon = malla(cilindro(0.25 * ancho, 0.3 * ancho, largo, 24, true), arcilla(ropa.abrigoColor || ropa.torso), V(0, -largo / 2 + 0.05, -0.03));
    faldon.material = faldon.material.clone(); faldon.material.side = THREE.DoubleSide;
    rig.tronco.add(faldon);
    if (ropa.abrigo === 'gabardina') [-1, 1].forEach((s) => rig.pecho.add(malla(new THREE.BoxGeometry(0.12, 0.2, 0.03), arcilla(ropa.abrigoColor || ropa.torso), V(s * 0.1, 0.0, 0.2), null, [0.2, 0, s * 0.4])));
  }
  if (ropa.chaleco) {
    [-1, 1].forEach((s) => rig.tronco.add(malla(new THREE.SphereGeometry(0.262 * ancho, 20, 14, s > 0 ? 0.15 : Math.PI + 0.15, Math.PI - 0.3, Math.PI * 0.25, Math.PI * 0.55), arcilla(ropa.chaleco), V(0, 0.24, 0), [1, 1.05, 1 * (d.barriga || 1)])));
    if (ropa.texto) {
      const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.1), new THREE.MeshStandardMaterial({ map: texturaTexto(ropa.texto, { fondo: ropa.chaleco }), roughness: 0.8 }));
      cartel.position.set(0, 0.3, 0.262 * (d.barriga || 1) * ancho + 0.005);
      rig.tronco.add(cartel);
    }
  }
  if (ropa.poncho) {
    const p = malla(new THREE.ConeGeometry(0.42 * ancho, 0.42, 28, 1, true), new THREE.MeshPhysicalMaterial({ map: texturaRayas(ropa.poncho, { n: 9 }), roughness: 0.8, sheen: 0.4, side: THREE.DoubleSide }), V(0, 0.32, 0));
    rig.tronco.add(p);
  }
  if (ropa.capa) rig.pecho.add(malla(new THREE.BoxGeometry(0.5, 0.65, 0.02), arcilla(ropa.capa), V(0, -0.25, -0.24), null, [0.12, 0, 0]));
  // cuello
  const cuelloCol = arcilla(ropa.cuelloColor || NEGRO);
  if (ropa.cuello === 'pajarita') {
    const g = new THREE.Group();
    g.position.set(0, 0.18, 0.15);
    [-1, 1].forEach((s) => g.add(malla(new THREE.ConeGeometry(0.06 * (ropa.pajaritaGrande ? 1.6 : 1), 0.11 * (ropa.pajaritaGrande ? 1.6 : 1), 12), cuelloCol, V(s * 0.05 * (ropa.pajaritaGrande ? 1.6 : 1), 0, 0), null, [0, 0, s * Math.PI / 2])));
    g.add(malla(esfera(0.025, 10), cuelloCol));
    rig.pecho.add(g);
  }
  if (ropa.cuello === 'corbata') rig.pecho.add(malla(new THREE.BoxGeometry(0.05, 0.22, 0.02), cuelloCol, V(0, 0.05, 0.2)));
  // brazos
  const manga = arcilla(ropa.mangas || ropa.abrigoColor || ropa.torso || '#555');
  const brazoMat = ropa.musculos ? piel : manga;
  const grosor = d.brazos || 1;
  for (const lado of ['izq', 'der']) {
    const b = rig.brazos[lado];
    b.hombro.add(malla(esfera(0.085 * grosor, 16), brazoMat));
    b.hombro.add(malla(capsula(0.068 * grosor, 0.16), brazoMat, V(0, -0.12, 0)));
    b.codo.add(malla(capsula(0.062 * grosor, 0.14), brazoMat, V(0, -0.1, 0)));
    const mano = malla(esfera(0.072 * Math.min(grosor, 1.3), 16), d.guantes ? arcilla(d.guantes) : piel, V(0, -0.05, 0), [1, 0.85, 1.15]);
    b.mano.add(mano);
    b.mano.add(malla(capsula(0.022, 0.04), d.guantes ? arcilla(d.guantes) : piel, V(0.06 * (lado === 'izq' ? -1 : 1), -0.02, 0.03), null, [0, 0, 0.6]));
  }
  // piernas (sentado: muslos hacia delante)
  for (const lado of ['izq', 'der']) {
    const p = rig.piernas[lado];
    p.muslo.add(malla(capsula(0.085 * (d.piernas || 1), 0.22), arcilla(ropa.pantalon || '#333'), V(0, -0.14, 0)));
    p.rodilla.add(malla(capsula(0.075 * (d.piernas || 1), 0.36), arcilla(ropa.pantalon || '#333'), V(0, -0.22, 0)));
    p.pie.add(malla(esfera(0.08, 14), arcilla(ropa.zapatos || '#2a2020'), V(0, -0.02, 0.05), [1, 0.6, 1.6]));
  }
  // cola de rata
  if (d.cola) rig.cadera.add(tubo([V(0, 0, -0.2), V(0.1, -0.15, -0.4), V(0.25, -0.35, -0.45), V(0.35, -0.45, -0.3)], 0.022, arcilla('#e8a0a8')));
}

function objetoEnMano(d, rig) {
  if (!d.mano) return;
  const m = rig.brazos.der.mano;
  switch (d.mano) {
    case 'cartas':
      for (let i = 0; i < 4; i++) {
        const c = malla(new THREE.BoxGeometry(0.07, 0.1, 0.003), new THREE.MeshStandardMaterial({ color: i % 2 ? '#b8323a' : '#f4f1ea', roughness: 0.6 }), V(0, -0.1, 0.05), null, [0.3, 0, -0.4 + i * 0.25]);
        m.add(c);
      }
      break;
    case 'bolsa':
      m.add(malla(esfera(0.11, 18), new THREE.MeshStandardMaterial({ map: texturaTexto('$', { fondo: '#d8c39a', tinta: '#2a2a2a', ancho: 128, alto: 128, tam: 90 }), roughness: 0.9 }), V(0, -0.14, 0.04), [1, 1.1, 1]));
      break;
    case 'bomba':
      m.add(malla(esfera(0.09, 18), brillante('#1d1d22'), V(0, -0.12, 0.04)));
      m.add(malla(cilindro(0.008, 0.008, 0.08, 6), arcilla('#c9a36a'), V(0, -0.02, 0.04)));
      break;
    case 'balon': m.add(malla(esfera(0.11, 20), metal('#d9b23a'), V(0, -0.14, 0.05))); break;
    case 'dado': m.add(malla(new THREE.IcosahedronGeometry(0.08, 0), new THREE.MeshStandardMaterial({ color: '#efe6d4', roughness: 0.4, flatShading: true }), V(0, -0.12, 0.04))); break;
    case 'billetes': for (let i = 0; i < 3; i++) m.add(malla(new THREE.BoxGeometry(0.12, 0.06, 0.004), arcilla('#7fae7a'), V(0, -0.1, 0.05 + i * 0.006), null, [0.2, 0, i * 0.2])); break;
    default: break;
  }
}

/**
 * Crea un personaje. Devuelve { grupo, rig, cara } listo para el animador.
 * El personaje mira hacia +Z y está sentado (las caderas a la altura de una silla).
 */
export function crearPersonaje(d) {
  const grupo = new THREE.Group();
  const esc = d.escala || 1;
  // esqueleto
  const rig = { cadera: new THREE.Group(), tronco: new THREE.Group(), pecho: new THREE.Group(), cuello: new THREE.Group(), cabeza: new THREE.Group(), brazos: {}, piernas: {} };
  rig.cadera.position.set(0, 0.5, 0);
  rig.cadera.add(rig.tronco);
  rig.tronco.position.y = 0.02;
  rig.pecho.position.y = 0.42;
  rig.tronco.add(rig.pecho);
  const cuelloLargo = d.cabezaTipo === 'llama' ? 0.45 : 0.08;
  rig.cuello.position.y = 0.06;
  rig.pecho.add(rig.cuello);
  if (d.cabezaTipo !== 'sapo' && d.cabezaTipo !== 'roca') {
    const matCuello = d.cabezaTipo === 'calavera' ? arcilla('#ece4d0') : arcilla(d.piel);
    rig.cuello.add(malla(capsula(d.cabezaTipo === 'llama' ? 0.08 : 0.07, cuelloLargo), matCuello, V(0, cuelloLargo / 2, 0)));
  }
  rig.cabeza.position.y = cuelloLargo + (d.cabezaTipo === 'sapo' ? 0.12 : 0.22);
  rig.cuello.add(rig.cabeza);
  for (const [lado, s] of [['izq', -1], ['der', 1]]) {
    const hombro = new THREE.Group(), codo = new THREE.Group(), mano = new THREE.Group();
    hombro.position.set(s * 0.25 * (d.ancho || 1), 0.0, 0);
    codo.position.y = -0.22;
    mano.position.y = -0.2;
    hombro.add(codo); codo.add(mano);
    rig.pecho.add(hombro);
    rig.brazos[lado] = { hombro, codo, mano, s };
    const muslo = new THREE.Group(), rodilla = new THREE.Group(), pie = new THREE.Group();
    muslo.position.set(s * 0.11, 0, 0.02);
    rodilla.position.y = -0.3;
    pie.position.y = -0.45;
    muslo.add(rodilla); rodilla.add(pie);
    rig.cadera.add(muslo);
    rig.piernas[lado] = { muslo, rodilla, pie };
  }
  grupo.add(rig.cadera);
  vestir(d, rig);
  const info = (CABEZAS[d.cabezaTipo] || cabezaHumana)(d, rig.cabeza);
  pelo(d, rig.cabeza, info);
  sombrero(d, rig.cabeza, info);
  cara(d, rig.cabeza, info);
  objetoEnMano(d, rig);
  grupo.scale.setScalar(esc);
  const sudor = [];
  rig.cabeza.traverse((o) => { if (o.userData.sudor) sudor.push(o); });
  return { grupo, rig, cara: { ...info, sudor } };
}
