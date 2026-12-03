// fabrica.js — Construye un personaje de plastilina a partir de su ficha (ver catalogo.js).
// Cuerpo, cabeza, pelo, ropa y sombreros se ESCULPEN como una sola malla orgánica con esqueleto
// (escultor.js + nucleo.js): se doblan sin costuras, tienen relieve de plastilina y sombras horneadas.
// Solo los ojos, la boca abierta, las gafas y lo que llevan en la mano son piezas sueltas,
// igual que los ojos de un muñeco de stop-motion.
import * as THREE from 'three';
import { acabado } from './acabado.js';
import { arcilla, metal, brillante, texturaTexto } from './materiales.js';
import { Escultor, TIPO, materialPlastilina } from './escultor.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as clonarConEsqueleto } from 'three/examples/jsm/utils/SkeletonUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const NEGRO = '#151316';
const BLANCO = '#fbf8f2';
const oscurecer = (c, f = 0.75) => '#' + new THREE.Color(c).multiplyScalar(f).getHexString();
const aclarar = (c, f = 0.25) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), f).getHexString();
const mezclar = (a, b, f) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), f).getHexString();

function malla(geo, mat, pos, escala, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.copy(pos);
  if (escala) m.scale.set(...escala);
  if (rot) m.rotation.set(...rot);
  m.castShadow = true;
  return m;
}
const esfera = (r, seg = 24) => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75));

// ======================================================================= PIEZAS SUELTAS
const brilloOjo = new THREE.MeshBasicMaterial({ color: '#ffffff' });
function casquete(r, angulo, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 10, 0, Math.PI * 2, 0, angulo), mat);
  m.rotation.x = Math.PI / 2;
  return m;
}
function ojo(r, piel, iris = '#7b5a2e', { pantalla = false } = {}) {
  const g = new THREE.Group();
  g.add(malla(esfera(r, 32), new THREE.MeshPhysicalMaterial({ color: pantalla ? '#bff7ff' : '#fbf7ee', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, emissive: pantalla ? '#2a8aa0' : '#000000', emissiveIntensity: pantalla ? 0.4 : 0 })));
  const pupila = new THREE.Group();
  pupila.add(casquete(r * 1.004, 0.66, brillante(iris)));
  pupila.add(casquete(r * 1.008, 0.32, brillante(NEGRO)));
  const brillo = new THREE.Mesh(new THREE.SphereGeometry(r * 0.14, 10, 8), brilloOjo);
  brillo.position.set(-r * 0.3, r * 0.32, r * 0.93);
  pupila.add(brillo);
  const brillo2 = new THREE.Mesh(new THREE.SphereGeometry(r * 0.06, 8, 6), brilloOjo);
  brillo2.position.set(r * 0.22, -r * 0.2, r * 0.97);
  pupila.add(brillo2);
  g.add(pupila);
  // párpado gordo de plastilina (con un rollito en el borde)
  const parpado = new THREE.Group();
  const matP = arcilla(piel);
  parpado.add(malla(new THREE.SphereGeometry(r * 1.1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), matP));
  parpado.rotation.x = -1.3;
  g.add(parpado);
  g.userData = { pupila, parpado, r };
  return g;
}
// Boca: la sonrisa está esculpida en la cara; esta pieza es la boca ABIERTA (para gritar, reír, hablar)
function bocaAbierta(z, y, ancho = 1, dientes = false) {
  const g = new THREE.Group();
  const sonrisa = new THREE.Object3D(); // la sonrisa cerrada ya está en la plastilina
  const abierta = new THREE.Group();
  abierta.add(malla(esfera(0.06 * ancho, 24), arcilla('#4a1216'), null, [1, 0.72, 0.42]));
  abierta.add(malla(esfera(0.036 * ancho, 14), arcilla('#e8707a'), V(0, -0.024, 0.012), [1.2, 0.5, 0.8]));
  abierta.add(malla(new THREE.TorusGeometry(0.06 * ancho, 0.012, 8, 28), arcilla('#b5524e'), null, [1, 0.72, 1]));
  if (dientes) abierta.add(malla(new THREE.BoxGeometry(0.07 * ancho, 0.018, 0.02), arcilla(BLANCO), V(0, 0.03 * ancho, 0.014)));
  abierta.visible = false;
  g.add(sonrisa, abierta);
  g.position.set(0, y, z);
  g.userData = { sonrisa, abierta };
  return g;
}

// ======================================================================= CABEZAS
// Cada una esculpe sobre el hueso de la cabeza (h) y devuelve dónde van los ojos y la boca.
function cabezaHumana(E, h, d) {
  const piel = d.piel, R = 0.26 * (d.cabeza || 1);
  const o = { color: piel, tipo: TIPO.piel };
  const ojoR = 0.066 * Math.min(d.ojos || 1, 1.3);
  const ojoY = 0.085, ojoX = R * 0.36;
  E.elipsoide(h, [0, 0.01, -0.02], [R, R * 1.04, R * 0.95], { ...o, k: 0.04 });
  E.elipsoide(h, [0, -R * 0.36, R * 0.16], [R * 0.86, R * 0.56, R * 0.74], { ...o, k: 0.09 }); // mandíbula de pera
  E.elipsoide(h, [0, R * 0.32, R * 0.58], [R * 0.78, R * 0.17, R * 0.34], { ...o, k: 0.06 }); // arco de las cejas
  const moflete = mezclar(piel, '#ff6262', 0.2);
  [-1, 1].forEach((s) => E.elipsoide(h, [s * R * 0.5, -R * 0.3, R * 0.52], [R * 0.36, R * 0.3, R * 0.32], { color: moflete, tipo: TIPO.piel, k: 0.05 }));
  E.elipsoide(h, [0, -R * 0.72, R * 0.42], [R * 0.4, R * 0.26, R * 0.36], { ...o, k: 0.06 }); // barbilla
  // cuencas de los ojos excavadas
  const zOjo = R * 0.74;
  [-1, 1].forEach((s) => E.esfera(h, [s * ojoX, ojoY, zOjo], ojoR * 1.18, { ...o, resta: true, k: 0.035 }));
  // nariz de patata
  const nz = Math.min(d.nariz ?? 1, 1.4) * 1.3;
  if (nz > 0) {
    const cn = { color: mezclar(d.colorNariz || piel, '#e0605a', 0.22), tipo: TIPO.piel };
    E.elipsoide(h, [0, -0.06, R * 0.97], [0.058 * nz, 0.054 * nz, (d.narizLarga ? 0.11 : 0.06) * nz], { ...cn, k: 0.025 });
    E.cono(h, [0, 0.03, R * 0.84], [0, -0.05, R * 0.94], 0.024, 0.035 * nz, { ...o, k: 0.035 }); // tabique
    [-1, 1].forEach((s) => {
      E.esfera(h, [s * 0.045 * nz, -0.085, R * 0.92], 0.03 * nz, { ...cn, k: 0.02 }); // aletas
      E.esfera(h, [s * 0.022 * nz, -0.105, R * 0.98], 0.011, { ...cn, resta: true, k: 0.01 }); // agujeros
    });
  }
  // orejas con su hueco
  [-1, 1].forEach((s) => {
    if (d.orejas === 'goblin') E.cono(h, [s * R * 0.86, 0.03, -0.02], [s * (R + 0.34), 0.14, -0.08], 0.08, 0.012, { ...o, k: 0.03 });
    else if (d.orejas === 'elfo') E.cono(h, [s * R * 0.88, 0.03, -0.02], [s * (R + 0.19), 0.16, -0.07], 0.055, 0.01, { ...o, k: 0.025 });
    else {
      E.elipsoide(h, [s * R * 0.97, 0, -0.01], [0.045, 0.078, 0.06], { ...o, k: 0.025 });
      E.elipsoide(h, [s * (R * 0.97 + 0.03), 0, 0.0], [0.018, 0.045, 0.035], { ...o, resta: true, k: 0.01 });
    }
  });
  return { R, top: R * 1.05, ojoR, ojoPos: (s) => V(s * ojoX, ojoY, zOjo), boca: { y: -0.16, ancho: 1, sonrisa: true } };
}

function cabezaPaloma(E, h, d) {
  const R = 0.23;
  E.elipsoide(h, [0, 0, 0], [R * 0.95, R * 1.1, R * 1.05], { color: d.piel, tipo: TIPO.pelo, k: 0.03 });
  E.cono(h, [0, -0.03, R * 0.85], [0, -0.07, R + 0.15], 0.055, 0.016, { color: '#3b3a40', tipo: TIPO.brillo, k: 0.03 });
  E.elipsoide(h, [0, 0.0, R * 0.96], [0.05, 0.032, 0.04], { color: '#f0eef2', tipo: TIPO.piel, k: 0.015 });
  E.elipsoide(h, [0, -R * 0.78, -0.01], [R * 1.1, R * 0.62, R * 1.04], { color: '#4f8a76', tipo: TIPO.pelo, k: 0.06 });
  E.elipsoide(h, [0, -R * 0.95, 0.05], [R * 0.72, R * 0.36, R * 0.72], { color: '#8a5aa6', tipo: TIPO.pelo, k: 0.06 });
  return { R, top: R * 1.1, ojoR: 0.08, ojoPos: (s) => V(s * R * 0.6, 0.05, R * 0.62), ojoGiro: 0.5, iris: '#e07a1a' };
}
function cabezaSapo(E, h, d) {
  E.elipsoide(h, [0, -0.04, 0], [0.38, 0.22, 0.32], { color: d.piel, tipo: TIPO.piel, k: 0.03 });
  E.elipsoide(h, [0, -0.11, 0.05], [0.34, 0.15, 0.3], { color: d.piel2 || '#d8d68a', tipo: TIPO.piel, k: 0.04 });
  [-1, 1].forEach((s) => E.esfera(h, [s * 0.16, 0.12, 0.08], 0.105, { color: d.piel, tipo: TIPO.piel, k: 0.06 }));
  // boca de sapo: un surco de lado a lado
  E.cadena(h, [[-0.3, -0.04, 0.14], [-0.15, -0.075, 0.27], [0, -0.085, 0.31], [0.15, -0.075, 0.27], [0.3, -0.04, 0.14]], 0.014, 0.014, { color: oscurecer(d.piel, 0.5), resta: true, k: 0.012 });
  [-1, 1].forEach((s) => E.esfera(h, [s * 0.04, 0.0, 0.31], 0.012, { color: d.piel, resta: true, k: 0.01 }));
  for (let i = 0; i < 8; i++) E.esfera(h, [Math.sin(i * 2.4) * 0.28, 0.05 + Math.cos(i * 1.7) * 0.05, Math.cos(i * 2.4) * 0.2 - 0.05], 0.022, { color: oscurecer(d.piel, 0.8), tipo: TIPO.piel, k: 0.02 }); // verrugas
  return { R: 0.3, top: 0.26, ojoR: 0.09, ojoPos: (s) => V(s * 0.16, 0.15, 0.13), iris: '#d9b23a', boca: { y: -0.085, z: 0.3, ancho: 1.5 }, centroY: -0.04, escala: [1.27, 0.75, 1.07] };
}
function cabezaRata(E, h, d) {
  const R = 0.22, o = { color: d.piel, tipo: TIPO.pelo };
  E.esfera(h, [0, 0, 0], R, { ...o, k: 0.03 });
  E.cono(h, [0, -0.03, 0.08], [0, -0.06, R + 0.15], 0.13, 0.05, { ...o, k: 0.07 });
  E.esfera(h, [0, -0.05, R + 0.19], 0.042, { color: '#ef8f9c', tipo: TIPO.brillo, k: 0.02 });
  E.cono(h, [-0.04, -0.12, R + 0.05], [0.04, -0.12, R + 0.05], 0.03, 0.03, { color: '#f1dcd0', tipo: TIPO.pelo, k: 0.03 }); // barbilla clara
  [-1, 1].forEach((s) => {
    E.elipsoide(h, [s * 0.18, 0.21, -0.05], [0.13, 0.13, 0.04], { ...o, k: 0.04 });
    E.elipsoide(h, [s * 0.18, 0.21, -0.012], [0.095, 0.095, 0.022], { color: '#ef9fa8', tipo: TIPO.piel, resta: true, k: 0.01 });
    E.elipsoide(h, [s * 0.18, 0.21, -0.03], [0.09, 0.09, 0.012], { color: '#ef9fa8', tipo: TIPO.piel, k: 0.0 });
    E.esfera(h, [s * 0.1, 0.06, R * 0.86], 0.075, { ...o, resta: true, k: 0.03 });
  });
  return { R, top: R + 0.1, ojoR: 0.068, ojoPos: (s) => V(s * 0.1, 0.06, R * 0.86), iris: '#c9a227', boca: { y: -0.12, ancho: 0.7 }, bigotes: '#d8d2c8' };
}
function cabezaTejon(E, h, d) {
  const R = 0.26;
  E.elipsoide(h, [0, 0, 0], [R, R * 0.95, R], { color: '#3a3a40', tipo: TIPO.pelo, k: 0.03 });
  E.cono(h, [0, -0.05, 0.1], [0, -0.08, R + 0.08], 0.15, 0.075, { color: '#f1efe8', tipo: TIPO.pelo, k: 0.06 });
  E.elipsoide(h, [0, 0.05, 0.03], [0.07, R * 0.97, R * 0.99], { color: '#f1efe8', tipo: TIPO.pelo, k: 0 });
  E.esfera(h, [0, -0.05, R + 0.1], 0.045, { color: NEGRO, tipo: TIPO.brillo, k: 0.02 });
  [-1, 1].forEach((s) => {
    E.elipsoide(h, [s * 0.19, 0.19, -0.03], [0.07, 0.07, 0.04], { color: '#3a3a40', tipo: TIPO.pelo, k: 0.03 });
    E.esfera(h, [s * 0.1, 0.05, R * 0.82], 0.08, { color: '#3a3a40', resta: true, k: 0.03 });
  });
  return { R, top: R, ojoR: 0.072, ojoPos: (s) => V(s * 0.1, 0.05, R * 0.82), iris: '#7b4a1e', boca: { y: -0.15, ancho: 0.8, sonrisa: true }, cejas: '#2a2a30' };
}
function cabezaCalavera(E, h, d) {
  const R = 0.24, hueso = { color: '#ece4d0', tipo: TIPO.piel };
  E.elipsoide(h, [0, 0.02, 0], [R, R * 1.05, R], { ...hueso, k: 0.03 });
  [-1, 1].forEach((s) => {
    E.esfera(h, [s * 0.12, -0.07, 0.15], 0.06, { ...hueso, k: 0.05 });
    E.esfera(h, [s * 0.09, 0.03, R * 0.88], 0.07, { color: '#2a1e1a', resta: true, k: 0.02 });
  });
  E.elipsoide(h, [0, -0.19, 0.08], [0.12, 0.07, 0.1], { ...hueso, k: 0.04 });
  E.cono(h, [-0.015, -0.04, R * 0.98], [0.015, -0.04, R * 0.98], 0.022, 0.022, { ...hueso, resta: true, k: 0.01 });
  return { R, top: R * 1.05, ojoR: 0.03, ojoPos: (s) => V(s * 0.09, 0.03, R * 0.8), iris: '#ff5a3a', cuencas: true, dientes: true };
}
function cabezaLlama(E, h, d) {
  const R = 0.17, lana = { color: d.piel, tipo: TIPO.pelo };
  E.elipsoide(h, [0, 0, 0], [R * 0.95, R, R * 1.2], { ...lana, k: 0.03 });
  E.elipsoide(h, [0, -0.06, 0.17], [0.1, 0.085, 0.11], { ...lana, k: 0.05 });
  E.elipsoide(h, [0, -0.04, 0.27], [0.045, 0.02, 0.02], { color: '#4a3428', tipo: TIPO.piel, k: 0.01 });
  for (let i = 0; i < 7; i++) E.esfera(h, [Math.cos(i) * 0.08, 0.15 + (i % 2) * 0.03, Math.sin(i) * 0.06 - 0.02], 0.07, { color: aclarar(d.piel, 0.25), tipo: TIPO.pelo, k: 0.04 });
  [-1, 1].forEach((s) => E.cono(h, [s * 0.08, 0.15, -0.04], [s * 0.12, 0.34, -0.06], 0.042, 0.018, { ...lana, k: 0.03 }));
  return { R, top: 0.25, ojoR: 0.068, ojoPos: (s) => V(s * 0.09, 0.045, 0.15), iris: '#5a3a1e', boca: { y: -0.1, z: 0.25, ancho: 0.7 } };
}
function cabezaRoca(E, h, d) {
  const R = 0.2, roca = { color: d.piel, tipo: TIPO.piedra };
  [[0, 0, 0, R], [0.1, 0.08, 0.05, 0.12], [-0.11, 0.05, 0.02, 0.12], [0.02, 0.14, -0.06, 0.12], [0, -0.1, 0.08, 0.11]].forEach(([x, y, z, r]) => E.esfera(h, [x, y, z], r, { ...roca, k: 0.06 }));
  [-1, 1].forEach((s) => E.esfera(h, [s * 0.08, 0.03, R * 0.95], 0.05, { ...roca, resta: true, k: 0.02 }));
  E.elipsoide(h, [0, 0.1, R * 0.85], [0.15, 0.04, 0.06], { ...roca, k: 0.05 }); // ceño de piedra
  return { R, top: R * 1.1, ojoR: 0.04, ojoPos: (s) => V(s * 0.08, 0.03, R * 0.92), iris: '#ff8a2a' };
}
// --- cabezas de los personajes nuevos ---
function cabezaPerro(E, h, d) { // shiba
  const R = 0.24, o = { color: d.piel, tipo: TIPO.pelo }, crema = { color: '#fbe9cf', tipo: TIPO.pelo };
  E.elipsoide(h, [0, 0, 0], [R * 1.05, R, R], { ...o, k: 0.03 });
  E.elipsoide(h, [0, -0.07, 0.15], [0.14, 0.1, 0.13], { ...crema, k: 0.06 }); // hocico
  [-1, 1].forEach((s) => {
    E.elipsoide(h, [s * 0.13, -0.08, 0.1], [0.1, 0.09, 0.1], { ...crema, k: 0.05 }); // mofletes claros
    E.cono(h, [s * 0.13, 0.16, -0.02], [s * 0.17, 0.33, -0.03], 0.075, 0.015, { ...o, k: 0.04 });
    E.cono(h, [s * 0.135, 0.18, 0.015], [s * 0.165, 0.3, 0.0], 0.045, 0.01, { color: '#fbe9cf', tipo: TIPO.pelo, k: 0.0 });
    E.esfera(h, [s * 0.09, 0.08, 0.2], 0.022, { color: '#fbe9cf', tipo: TIPO.pelo, k: 0.01 }); // cejitas de punto
    E.esfera(h, [s * 0.095, 0.03, R * 0.86], 0.065, { ...o, resta: true, k: 0.03 });
  });
  E.elipsoide(h, [0, -0.03, 0.28], [0.04, 0.03, 0.03], { color: NEGRO, tipo: TIPO.brillo, k: 0.015 });
  return { R, top: R, ojoR: 0.06, ojoPos: (s) => V(s * 0.095, 0.03, R * 0.84), iris: '#3a2410', boca: { y: -0.12, z: 0.26, ancho: 0.7, sonrisa: true }, mirarDeReojo: true };
}
function cabezaGaviota(E, h, d) {
  const R = 0.22;
  E.elipsoide(h, [0, 0, 0], [R * 0.95, R * 1.05, R * 1.05], { color: '#f6f4ef', tipo: TIPO.pelo, k: 0.03 });
  E.elipsoide(h, [0, 0.08, -0.08], [R * 0.9, R * 0.7, R * 0.8], { color: '#c9cdd4', tipo: TIPO.pelo, k: 0.04 });
  E.cono(h, [0, -0.03, R * 0.8], [0, -0.06, R + 0.2], 0.06, 0.03, { color: '#ffcf3a', tipo: TIPO.brillo, k: 0.03 });
  E.esfera(h, [0, -0.09, R + 0.14], 0.018, { color: '#e8413a', tipo: TIPO.brillo, k: 0.01 });
  E.elipsoide(h, [0, 0.08, R * 0.7], [0.14, 0.03, 0.06], { color: '#f6f4ef', tipo: TIPO.pelo, k: 0.03 }); // ceño
  return { R, top: R * 1.05, ojoR: 0.06, ojoPos: (s) => V(s * R * 0.55, 0.04, R * 0.65), ojoGiro: 0.35, iris: '#f0c020' };
}
function cabezaPato(E, h, d) {
  const R = 0.24;
  E.esfera(h, [0, 0, 0], R, { color: '#ffd23f', tipo: TIPO.brillo, k: 0.03 });
  E.elipsoide(h, [0, -0.05, R * 0.9], [0.13, 0.045, 0.12], { color: '#ff8a2a', tipo: TIPO.brillo, k: 0.03 });
  E.elipsoide(h, [0, -0.09, R * 0.85], [0.11, 0.03, 0.1], { color: '#ff8a2a', tipo: TIPO.brillo, k: 0.02 });
  E.elipsoide(h, [0, R * 0.95, 0], [0.04, 0.06, 0.08], { color: '#ffd23f', tipo: TIPO.brillo, k: 0.04 }); // tupé
  return { R, top: R, ojoR: 0.07, ojoPos: (s) => V(s * 0.1, 0.07, R * 0.75), iris: '#2a5ad0' };
}
function cabezaGatobot(E, h, d) {
  const R = 0.25, lata = { color: d.piel, tipo: TIPO.brillo };
  E.cono(h, [0, -0.15, 0], [0, 0.12, 0], R, R * 0.96, { ...lata, k: 0.02 }); // cabeza de lata
  E.cono(h, [0, -0.02, 0], [0, 0.0, 0], R * 1.04, R * 1.04, { color: oscurecer(d.piel, 0.7), tipo: TIPO.brillo, k: 0.005 }); // aro
  E.elipsoide(h, [0, -0.08, R * 0.82], [0.16, 0.09, 0.08], { color: '#bfeee6', tipo: TIPO.brillo, k: 0.03 }); // morro de menta
  E.esfera(h, [0, -0.04, R + 0.03], 0.03, { color: '#ff7a5a', tipo: TIPO.brillo, k: 0.01 });
  [-1, 1].forEach((s) => {
    E.cono(h, [s * 0.15, 0.12, 0], [s * 0.2, 0.3, 0], 0.07, 0.012, { ...lata, k: 0.02 });
    for (let k = 0; k < 3; k++) E.esfera(h, [s * R * 0.98, -0.1 + k * 0.08, 0], 0.014, { color: oscurecer(d.piel, 0.7), tipo: TIPO.brillo, k: 0.005 }); // remaches
    for (let k = -1; k <= 1; k++) E.cono(h, [s * 0.07, -0.08 + k * 0.025, R * 0.92], [s * 0.2, -0.07 + k * 0.035, R * 0.9], 0.006, 0.006, { color: '#3a3a40', tipo: TIPO.brillo, k: 0 }); // bigotes de alambre
  });
  E.cono(h, [0, 0.12, 0], [0, 0.32, -0.04], 0.012, 0.012, { color: '#8a8f99', tipo: TIPO.brillo, k: 0.01 });
  E.esfera(h, [0, 0.35, -0.04], 0.04, { color: '#ffe066', tipo: TIPO.brillo, k: 0.005 }); // bombilla
  return { R, top: 0.12, ojoR: 0.075, ojoPos: (s) => V(s * 0.095, 0.05, R * 0.88), iris: '#18a0b8', pantalla: true, boca: { y: -0.13, z: R * 0.86, ancho: 0.8 } };
}
function cabezaAlien(E, h, d) {
  const R = 0.27, o = { color: d.piel, tipo: TIPO.piel };
  E.elipsoide(h, [0, 0.06, 0], [R, R * 1.15, R * 0.95], { ...o, k: 0.03 });
  E.elipsoide(h, [0, -0.15, 0.08], [R * 0.55, R * 0.4, R * 0.55], { ...o, k: 0.08 });
  [-1, 0, 1].forEach((s) => E.esfera(h, [s * 0.11, s === 0 ? 0.17 : 0.06, R * 0.84], 0.07, { ...o, resta: true, k: 0.03 }));
  [-1, 1].forEach((s) => { E.cono(h, [s * 0.1, R * 1.1, 0], [s * 0.18, R * 1.6, -0.03], 0.018, 0.012, { ...o, k: 0.02 }); E.esfera(h, [s * 0.18, R * 1.62, -0.03], 0.04, { color: '#ff6fb0', tipo: TIPO.brillo, k: 0.01 }); });
  return { R, top: R * 1.2, ojoR: 0.065, ojoPos: (s) => V(s * 0.11, 0.06, R * 0.82), tercerOjo: V(0, 0.17, R * 0.82), iris: '#7a2ad0', boca: { y: -0.16, ancho: 0.8, sonrisa: true } };
}

// --- cabezas con forma propia (diseños de Pablo) ---
// Plátano: la cabeza es la punta del plátano, curvada hacia atrás, con el rabito y la piel abierta
function cabezaPlatano(E, h, d) {
  const Y = d.piel, o = { color: Y, tipo: TIPO.piel }, osc = mezclar(Y, '#b08a1a', 0.35);
  E.elipsoide(h, [0, -0.08, 0.0], [0.2, 0.3, 0.185], { ...o, k: 0.05 });
  E.cadena(h, [[0, 0.1, -0.01], [0, 0.24, -0.05], [0, 0.34, -0.12], [0, 0.4, -0.2]], 0.17, 0.045, { ...o, k: 0.06 });
  E.cono(h, [0, 0.39, -0.19], [0, 0.45, -0.25], 0.04, 0.034, { color: '#6a4a24', tipo: TIPO.piel, k: 0.012 }); // rabito
  E.esfera(h, [0, 0.455, -0.255], 0.036, { color: '#3e2810', tipo: TIPO.piel, k: 0.01 });
  // la piel abierta por arriba: tres tiras que se doblan hacia fuera
  for (const [ax, az, l] of [[1, 0.35, 1], [-1, 0.25, 0.9], [0.15, -1, 0.8]]) {
    const n = Math.hypot(ax, az), dx = ax / n, dz = az / n;
    const r0 = [dx * 0.13, 0.2, dz * 0.12 - 0.04];
    const r1 = [dx * 0.22, 0.31, dz * 0.2 - 0.05];
    const r2 = [dx * (0.3 + 0.04 * l), 0.24, dz * 0.27 - 0.05];
    const r3 = [dx * (0.33 + 0.05 * l), 0.1, dz * 0.29 - 0.05];
    E.cadena(h, [r0, r1, r2, r3], 0.07, 0.03, { color: osc, tipo: TIPO.piel, k: 0.03 });
    E.esfera(h, r1, 0.04, { color: mezclar(Y, '#fff4c0', 0.5), tipo: TIPO.piel, k: 0.03 }); // carne clara en el doblez
  }
  // aristas suaves y motitas marrones
  for (const a of [-2.2, -1.2, 1.2, 2.2]) E.cono(h, [Math.sin(a) * 0.19, -0.3, Math.cos(a) * 0.17], [Math.sin(a) * 0.16, 0.2, Math.cos(a) * 0.14 - 0.03], 0.008, 0.008, { color: osc, resta: true, k: 0.02 });
  [[0.14, -0.15, 0.1], [-0.15, 0.05, 0.08], [0.06, 0.2, -0.1], [-0.12, -0.25, -0.08], [0.17, 0.0, -0.05]].forEach(([x, y, z]) => E.esfera(h, [x, y, z], 0.022, { color: '#7a5420', tipo: TIPO.piel, k: 0.0 }));
  return { R: 0.2, top: 0.42, ojoR: 0.06, ojoPos: (s) => V(s * 0.078, 0.02, 0.16), iris: '#3a2410', boca: { y: -0.11, ancho: 1.05, sonrisa: true } };
}
// Cactus: columna verde con costillas y espinas, sin cuello
function cabezaCactus(E, h, d) {
  const G = d.piel, o = { color: G, tipo: TIPO.piel }, osc = oscurecer(G, 0.7);
  E.cono(h, [0, -0.32, 0], [0, 0.1, 0], 0.215, 0.205, { ...o, k: 0.04 });
  E.esfera(h, [0, 0.1, 0], 0.205, { ...o, k: 0.04 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
    if (z > 0.6) continue; // la cara queda lisa
    E.cono(h, [x * 0.22, -0.3, z * 0.22], [x * 0.19, 0.2, z * 0.19], 0.011, 0.009, { color: osc, resta: true, k: 0.02 });
    for (let j = 0; j < 4; j++) {
      const y = -0.24 + j * 0.13, b = a + Math.PI / 10, r = j === 3 ? 0.18 : 0.21;
      const p = [Math.sin(b) * r, y, Math.cos(b) * r], dd = [Math.sin(b), 0.25, Math.cos(b)];
      E.cono(h, p, [p[0] + dd[0] * 0.065, p[1] + dd[1] * 0.065, p[2] + dd[2] * 0.065], 0.011, 0.003, { color: '#f4ecd0', tipo: TIPO.piel, k: 0.0 });
    }
  }
  E.esfera(h, [0, 0.07, 0.14], 0.12, { color: mezclar(G, '#cfe89a', 0.25), tipo: TIPO.piel, k: 0.08 }); // cara un poco más clara
  // flor rosa a un lado de la cabeza
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; E.elipsoide(h, [0.14 + Math.cos(a) * 0.035, 0.27, -0.02 + Math.sin(a) * 0.035], [0.03, 0.012, 0.03], { color: '#ef5a96', tipo: TIPO.piel, k: 0.01 }); }
  E.esfera(h, [0.14, 0.28, -0.02], 0.018, { color: '#ffd23f', tipo: TIPO.piel, k: 0.005 });
  return { R: 0.21, top: 0.3, ojoR: 0.072, ojoPos: (s) => V(s * 0.085, 0.04, 0.18), iris: '#2a1a10', boca: { y: -0.1, ancho: 0.55, sonrisa: true } };
}
const CABEZAS = { platano: cabezaPlatano, cactus: cabezaCactus,  humano: cabezaHumana, paloma: cabezaPaloma, sapo: cabezaSapo, rata: cabezaRata, tejon: cabezaTejon, calavera: cabezaCalavera, llama: cabezaLlama, roca: cabezaRoca, perro: cabezaPerro, gaviota: cabezaGaviota, pato: cabezaPato, gatobot: cabezaGatobot, alien: cabezaAlien };

// ======================================================================= PELO, BARBA, BOCA
function pelo(E, h, d, info) {
  if (!d.pelo || !d.pelo.estilo) return;
  const R = info.R, o = { color: d.pelo.color, tipo: TIPO.pelo };
  const casco = () => {
    E.elipsoide(h, [0, R * 0.42, -R * 0.2], [R * 1.07, R * 0.74, R * 1.03], { ...o, k: 0.02 });
    [-1, 1].forEach((s) => E.elipsoide(h, [s * R * 0.9, R * 0.05, -R * 0.05], [R * 0.18, R * 0.4, R * 0.35], { ...o, k: 0.04 })); // patillas
  };
  switch (d.pelo.estilo) {
    case 'corto': casco(); for (let i = -2; i <= 2; i++) E.elipsoide(h, [i * R * 0.22, R * 0.62 - Math.abs(i) * 0.01, R * 0.55], [R * 0.16, R * 0.2, R * 0.25], { ...o, k: 0.03 }); break;
    case 'despeinado':
      casco();
      for (let i = 0; i < 11; i++) {
        const a = i * 0.62, b = Math.sin(i * 1.7) * 0.5;
        const base = [Math.sin(a) * R * 0.55, R * 0.8, Math.cos(a) * R * 0.48 - R * 0.12];
        E.cono(h, base, [base[0] * 1.55 + b * 0.05, R * 1.28 + (i % 3) * 0.025, base[2] * 1.5 + 0.02], 0.055, 0.012, { ...o, k: 0.03 });
      }
      break;
    case 'afro':
      E.esfera(h, [0, R * 0.5, -R * 0.42], R * 1.25, { ...o, k: 0.03 });
      for (let i = 0; i < 16; i++) E.esfera(h, [Math.sin(i * 0.63) * R * 1.05, R * 0.5 + Math.cos(i * 1.3) * R * 0.75, -R * 0.42 + Math.cos(i * 0.63) * R * 0.95], R * 0.33, { ...o, k: 0.05 });
      break;
    case 'largo':
      casco();
      E.elipsoide(h, [0, -R * 0.4, -R * 0.62], [R * 0.98, R * 1.02, R * 0.45], { ...o, k: 0.05 });
      [-1, 1].forEach((s) => { for (let k = 0; k < 3; k++) E.cono(h, [s * R * (0.78 + k * 0.08), R * 0.35, -R * 0.1 - k * 0.12], [s * R * (0.88 + k * 0.06), -R * 0.95, -R * 0.15 - k * 0.15], R * 0.17, R * 0.12, { ...o, k: 0.05 }); });
      for (let i = -2; i <= 2; i++) E.elipsoide(h, [i * R * 0.22, R * 0.6, R * 0.55], [R * 0.16, R * 0.2, R * 0.25], { ...o, k: 0.03 });
      break;
    case 'rizado':
      casco();
      E.elipsoide(h, [0, -R * 0.2, -R * 0.45], [R * 1.12, R * 0.95, R * 0.75], { ...o, k: 0.05 });
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 * 2.2, t = i / 26;
        const x = Math.sin(a) * R * (1.02 + t * 0.12), z = Math.cos(a) * R * 0.95 - R * 0.25, y = R * (0.55 - t * 1.55);
        if (z > R * 0.45 && y < R * 0.3) continue; // deja la cara libre
        E.esfera(h, [x, y, z], R * (0.24 - t * 0.05), { ...o, k: 0.05 });
      }
      for (let i = -3; i <= 3; i++) E.esfera(h, [i * R * 0.2, R * 0.62 - Math.abs(i) * 0.015, R * 0.62], R * 0.17, { ...o, k: 0.04 }); // flequillo
      break;
    case 'moño': casco(); E.esfera(h, [0, R * 1.05, -R * 0.4], R * 0.42, { ...o, k: 0.04 }); break;
    case 'cresta': for (let i = 0; i < 7; i++) { const z = R * (0.6 - i * 0.24); E.cono(h, [0, R * 0.8, z], [0, R * 1.45, z - 0.03], 0.06, 0.015, { ...o, k: 0.04 }); } break;
    case 'trenzas':
      casco();
      [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) E.esfera(h, [s * R * (0.95 + (i % 2) * 0.03), -R * 0.15 - i * 0.065, -R * 0.05], 0.052 - i * 0.004, { ...o, k: 0.03 }); });
      break;
    default: break;
  }
}
function vello(E, h, d, info) {
  const f = d.cara || {}, R = info.R;
  const o = { color: d.pelo?.color || '#2a1a10', tipo: TIPO.pelo };
  const sz = (x, y) => E.superficie(h, x, y);
  if (f.barba) {
    E.elipsoide(h, [0, -R * 0.62, R * 0.36], [R * 0.95, R * 0.58, R * 0.68], { ...o, k: 0.03 });
    [-1, 1].forEach((s) => E.elipsoide(h, [s * R * 0.78, -R * 0.15, R * 0.08], [R * 0.24, R * 0.55, R * 0.5], { ...o, k: 0.04 }));
    if (f.barba === 'larga') E.cono(h, [0, -R * 0.85, R * 0.55], [0, -R * 2.1, R * 0.58], R * 0.6, R * 0.1, { ...o, k: 0.06 });
    if (f.barba === 'trenzada') [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) E.esfera(h, [s * 0.07, -R * 1.15 - i * 0.06, R * 0.55], 0.048 - i * 0.004, { ...o, k: 0.03 }); });
  }
  if (f.bigote === 'bigoton') {
    [-1, 1].forEach((s) => E.cadena(h, [[0, -0.075], [s * 0.1, -0.095], [s * 0.19, -0.055], [s * 0.245, 0.02], [s * 0.21, 0.075]].map(([x, y]) => [x, y, sz(x, y) + 0.02]), 0.05, 0.02, { ...o, k: 0.02 }));
  } else if (f.bigote === 'manillar') { // bigotazo que cae a los lados de la boca
    [-1, 1].forEach((s) => E.cadena(h, [[0, -0.075], [s * 0.08, -0.09], [s * 0.14, -0.12], [s * 0.17, -0.17], [s * 0.17, -0.23]].map(([x, y]) => [x, y, sz(x, Math.max(y, -0.13)) + 0.004 - Math.max(0, -0.13 - y) * 0.6]), 0.036, 0.018, { ...o, k: 0.02 }));
  } else if (f.bigote === 'normal') E.elipsoide(h, [0, -0.09, sz(0, -0.09) + 0.01], [0.12, 0.034, 0.04], { ...o, k: 0.015 });
}
// Sonrisa esculpida: un surco curvo con labios
function bocaEsculpida(E, h, d, info) {
  const b = info.boca;
  if (!b || !b.sonrisa || (d.cara && d.cara.barba)) return;
  const curva = d.bocaRecta ? 0 : 0.035;
  const sz = (x, y) => E.superficie(h, x, y);
  const a = 0.085 * (b.ancho || 1);
  const pts = [-1, -0.5, 0, 0.5, 1].map((t) => { const x = t * a, y = b.y + curva * t * t; return [x, y, sz(x, y) + 0.003]; });
  const labio = mezclar(d.piel, '#a8323a', 0.35);
  E.cadena(h, pts.map(([x, y, z]) => [x, y - 0.012, z - 0.002]), 0.016, 0.016, { color: labio, tipo: TIPO.piel, k: 0.018 }); // labio inferior
  E.cadena(h, pts, 0.015, 0.015, { color: '#5a1a1e', tipo: TIPO.piel, resta: true, k: 0.01 }); // surco
  [-1, 1].forEach((s) => E.esfera(h, [s * a * 1.05, b.y + 0.03, sz(s * a, b.y + 0.03) - 0.002], 0.016, { color: mezclar(d.piel, '#ff6262', 0.12), tipo: TIPO.piel, k: 0.02 })); // comisuras
}

// ======================================================================= SOMBREROS
function sombrero(E, h, d, info) {
  if (!d.sombrero) return;
  const c = d.sombrero.color || '#2a2228';
  const o = { color: c, tipo: TIPO.tela, k: 0.012 };
  const cinta = { color: d.sombrero.cinta || '#8a1f2a', tipo: TIPO.tela, k: 0.005 };
  const y = info.top * 0.86, R = info.R;
  switch (d.sombrero.tipo) {
    case 'chistera':
      E.elipsoide(h, [0, y, 0], [0.34, 0.026, 0.34], o);
      E.cono(h, [0, y + 0.02, 0], [0, y + 0.34, 0], 0.18, 0.195, { ...o, k: 0.01 });
      E.cono(h, [0, y + 0.05, 0], [0, y + 0.09, 0], 0.187, 0.188, cinta);
      break;
    case 'bombin':
      E.elipsoide(h, [0, y, 0], [0.31, 0.026, 0.31], o);
      E.elipsoide(h, [0, y + 0.06, 0], [0.21, 0.18, 0.21], o);
      E.cono(h, [0, y + 0.02, 0], [0, y + 0.06, 0], 0.212, 0.21, cinta);
      break;
    case 'fedora':
      E.elipsoide(h, [0, y, 0], [0.37, 0.026, 0.37], o);
      E.cono(h, [0, y + 0.02, 0], [0, y + 0.15, 0], 0.2, 0.17, o);
      E.elipsoide(h, [0, y + 0.17, 0], [0.04, 0.04, 0.12], { ...o, resta: true, k: 0.03 }); // hendidura
      E.cono(h, [0, y + 0.03, 0], [0, y + 0.07, 0], 0.205, 0.2, cinta);
      break;
    case 'tricornio':
      E.elipsoide(h, [0, y + 0.02, 0], [0.24, 0.13, 0.24], o);
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3, b = a + (2 * Math.PI) / 3;
        E.cono(h, [Math.sin(a) * 0.3, y + 0.04, Math.cos(a) * 0.3], [Math.sin(b) * 0.3, y + 0.04, Math.cos(b) * 0.3], 0.045, 0.045, { ...o, k: 0.04 });
      }
      E.esfera(h, [0, y + 0.12, 0.2], 0.04, { color: '#f2e6c8', tipo: TIPO.piel, k: 0.005 });
      break;
    case 'mago':
      E.elipsoide(h, [0, y, 0], [0.38, 0.026, 0.38], o);
      E.cadena(h, [[0, y + 0.02, 0], [0.02, y + 0.3, -0.03], [0.1, y + 0.55, -0.12], [0.2, y + 0.62, -0.2]], 0.23, 0.02, { ...o, k: 0.03 });
      for (let i = 0; i < 4; i++) E.esfera(h, [Math.sin(i * 1.9) * 0.15, y + 0.1 + i * 0.08, Math.cos(i * 1.9) * 0.15], 0.02, { color: '#ffd23f', tipo: TIPO.brillo, k: 0.005 });
      break;
    case 'vikingo':
      E.elipsoide(h, [0, y - 0.04, 0], [0.29, 0.22, 0.29], { color: c, tipo: TIPO.brillo, k: 0.01 });
      E.cono(h, [-0.3, y - 0.06, 0], [0.3, y - 0.06, 0], 0.02, 0.02, { color: '#c9a23a', tipo: TIPO.brillo, k: 0.01 });
      [-1, 1].forEach((s) => E.cadena(h, [[s * 0.24, y + 0.02, 0], [s * 0.36, y + 0.1, 0], [s * 0.4, y + 0.26, 0], [s * 0.36, y + 0.38, 0]], 0.055, 0.01, { color: '#efe6d0', tipo: TIPO.piel, k: 0.02 }));
      break;
    case 'pañuelo':
      E.elipsoide(h, [0, R * 0.42, -R * 0.15], [R * 1.1, R * 0.76, R * 1.06], { ...o, k: 0.02 });
      E.esfera(h, [0, R * 0.2, -R * 1.05], 0.06, { ...o, k: 0.02 });
      [-1, 1].forEach((s) => E.cono(h, [0, R * 0.2, -R * 1.08], [s * 0.08, -R * 0.15, -R * 1.15], 0.035, 0.02, { ...o, k: 0.02 }));
      break;
    case 'cinta':
      for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; E.esfera(h, [Math.sin(a) * R * 0.96, R * 0.66, Math.cos(a) * R * 0.93 - 0.02], 0.032, { ...o, k: 0.03 }); }
      break;
    case 'cuernos':
      [-1, 1].forEach((s) => E.cadena(h, [[s * 0.1, y - 0.02, 0.02], [s * 0.17, y + 0.12, -0.02], [s * 0.13, y + 0.25, -0.12]], 0.045, 0.008, { color: c, tipo: TIPO.brillo, k: 0.02 }));
      break;
    case 'gorra': // gorra hacia atrás
      E.elipsoide(h, [0, R * 0.45, -R * 0.12], [R * 1.08, R * 0.7, R * 1.05], { ...o, k: 0.015 });
      E.elipsoide(h, [0, R * 0.55, -R * 1.15], [R * 0.6, 0.02, R * 0.4], { ...o, k: 0.02 });
      E.esfera(h, [0, R * 1.12, -R * 0.12], 0.025, { ...o, k: 0.005 });
      break;
    case 'casco': // casco de obra
      E.elipsoide(h, [0, R * 0.5, -R * 0.05], [R * 1.12, R * 0.75, R * 1.12], { color: c, tipo: TIPO.brillo, k: 0.01 });
      E.elipsoide(h, [0, R * 0.3, 0], [R * 1.3, 0.02, R * 1.3], { color: c, tipo: TIPO.brillo, k: 0.01 });
      E.cono(h, [0, R * 1.2, -R * 0.7], [0, R * 1.24, R * 0.7], 0.03, 0.03, { color: c, tipo: TIPO.brillo, k: 0.02 });
      break;
    case 'rulos':
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 1.6 - Math.PI * 0.8; E.cono(h, [Math.sin(a) * R * 0.85 - 0.04, R * 0.75 + Math.cos(i) * 0.04, Math.cos(a) * R * 0.7 - R * 0.2], [Math.sin(a) * R * 0.85 + 0.04, R * 0.75 + Math.cos(i) * 0.04, Math.cos(a) * R * 0.7 - R * 0.2], 0.035, 0.035, { color: ['#ff8fb1', '#8fd6ff', '#ffd23f'][i % 3], tipo: TIPO.brillo, k: 0.01 }); }
      break;
    case 'marinero':
      E.cono(h, [0, y - 0.02, 0], [0, y + 0.06, 0], 0.15, 0.17, { color: BLANCO, tipo: TIPO.tela, k: 0.01 });
      E.cono(h, [0, y - 0.02, 0], [0, y + 0.005, 0], 0.152, 0.152, { color: '#2a4ab0', tipo: TIPO.tela, k: 0.004 });
      break;
    case 'cubo': // yelmo de caballero abollado, con rendija para los ojos
      E.cono(h, [0, -R * 0.6, -0.01], [0, R * 0.95, -0.01], R * 1.13, R * 1.06, { color: c, tipo: TIPO.brillo, k: 0.02 });
      E.cono(h, [-R * 0.75, 0.085, R * 1.05], [R * 0.75, 0.085, R * 1.05], 0.05, 0.05, { color: c, resta: true, k: 0.015 }); // rendija
      for (let i = -2; i <= 2; i++) E.esfera(h, [i * 0.05, -0.08, R * 1.12], 0.012, { color: c, resta: true, k: 0.005 }); // agujeros de respirar
      E.esfera(h, [R * 0.65, R * 0.55, R * 0.85], 0.08, { color: c, resta: true, k: 0.04 }); // abolladura
      E.cadena(h, [[0, R * 0.95, 0], [0, R * 1.35, -0.06], [0, R * 1.25, -0.28]], 0.045, 0.02, { color: '#e8413a', tipo: TIPO.pelo, k: 0.02 });
      break;
    case 'vaquero': // sombrero de cowboy con el ala levantada a los lados
      E.elipsoide(h, [0, y, 0], [0.37, 0.024, 0.33], o);
      [-1, 1].forEach((s) => E.elipsoide(h, [s * 0.3, y + 0.05, 0], [0.08, 0.055, 0.25], { ...o, k: 0.05 }));
      E.elipsoide(h, [0, y + 0.12, 0], [0.2, 0.15, 0.18], o);
      E.elipsoide(h, [0, y + 0.27, 0], [0.05, 0.06, 0.13], { ...o, resta: true, k: 0.04 }); // hundido de la copa
      E.cono(h, [0, y + 0.02, 0], [0, y + 0.06, 0], 0.2, 0.195, cinta);
      break;
    case 'corona': { // corona de oro con piedras
      const oro = { color: '#d9a83a', tipo: TIPO.brillo, k: 0.006 };
      E.cono(h, [0, y - 0.03, 0], [0, y + 0.08, 0], 0.215, 0.225, oro);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * 0.215, z = Math.cos(a) * 0.215;
        E.cono(h, [x, y + 0.06, z], [x * 1.04, y + 0.2, z * 1.04], 0.045, 0.012, oro);
        E.esfera(h, [x * 1.05, y + 0.21, z * 1.05], 0.022, oro);
        E.esfera(h, [x * 1.06, y + 0.025, z * 1.06], 0.022, { color: i % 2 ? '#d8283a' : '#2a6ae0', tipo: TIPO.brillo, k: 0.004 });
      }
      for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; E.esfera(h, [Math.sin(a) * 0.23, y - 0.04, Math.cos(a) * 0.23], 0.04, { color: '#f4f0e6', tipo: TIPO.pelo, k: 0.03 }); } // armiño
      break;
    }
    case 'cascos': // auriculares gigantes
      E.cadena(h, [[-R * 1.05, 0, 0], [-R * 0.8, R * 0.95, 0], [0, R * 1.2, 0], [R * 0.8, R * 0.95, 0], [R * 1.05, 0, 0]], 0.03, 0.03, { color: '#2a2a30', tipo: TIPO.brillo, k: 0.01 });
      [-1, 1].forEach((s) => { E.cono(h, [s * R * 0.95, 0, 0], [s * R * 1.2, 0, 0], 0.11, 0.1, { color: c, tipo: TIPO.brillo, k: 0.01 }); });
      break;
    default: break;
  }
}
// La capucha se esculpe ANTES que la cabeza: volumen grande con un hueco para la cara
function capucha(E, h, d, R) {
  const o = { color: d.sombrero.color || '#2a2228', tipo: TIPO.tela, k: 0.03 };
  E.elipsoide(h, [0, R * 0.12, -R * 0.15], [R * 1.32, R * 1.34, R * 1.3], o);
  E.elipsoide(h, [0, -R * 1.0, -R * 0.1], [R * 1.35, R * 0.5, R * 1.1], { ...o, k: 0.08 });
  if (d.sombrero.aleta) E.cono(h, [0, R * 1.2, -R * 0.4], [0, R * 1.75, -R * 0.75], 0.09, 0.015, { ...o, k: 0.04 });
  E.elipsoide(h, [0, -R * 0.05, R * 0.75], [R * 0.95, R * 1.05, R * 0.9], { ...o, resta: true, k: 0.04 }); // hueco de la cara
}


// Yelmo abierto: se esculpe ANTES que la cabeza (como la capucha) para que el hueco no corte la cara
function yelmo(E, h, d, R) {
  const c = d.sombrero.color || '#a6adb8';
  const o = { color: c, tipo: TIPO.brillo, k: 0.012 };
  E.elipsoide(h, [0, R * 0.12, -R * 0.08], [R * 1.22, R * 1.22, R * 1.2], o);
  E.elipsoide(h, [0, -R * 0.12, R * 0.72], [R * 0.86, R * 0.92, R * 0.8], { ...o, resta: true, k: 0.04 }); // la cara al aire
  E.elipsoide(h, [0, -R * 1.25, 0], [R * 1.4, R * 0.45, R * 1.4], { ...o, resta: true, k: 0.03 }); // abierto por abajo
  E.elipsoide(h, [0, R * 0.66, R * 0.62], [R * 1.08, R * 0.3, R * 0.66], { ...o, k: 0.015 }); // visera levantada
  E.elipsoide(h, [0, R * 0.5, R * 0.98], [R * 0.9, R * 0.05, R * 0.2], { color: oscurecer(c, 0.7), tipo: TIPO.brillo, k: 0.01 }); // borde de la visera
  for (let i = 0; i < 2; i++) E.cono(h, [-R * 0.55, R * (0.6 + i * 0.13), R * 1.12], [R * 0.55, R * (0.6 + i * 0.13), R * 1.12], 0.012, 0.012, { ...o, resta: true, k: 0.004 }); // rendijas
  [-1, 1].forEach((s) => E.esfera(h, [s * R * 1.2, 0, R * 0.2], 0.05, { ...o, k: 0.01 })); // remaches de la visera
  E.cadena(h, [[0, R * 1.3, R * 0.5], [0, R * 1.42, -R * 0.1], [0, R * 1.3, -R * 0.75]], 0.035, 0.035, { ...o, k: 0.02 }); // cresta
  const pl = d.sombrero.penacho || '#d4782a';
  for (let i = 0; i < 8; i++) {
    const t = i / 7, z = R * (0.45 - t * 1.2), lado = ((i % 3) - 1) * 0.025;
    E.cadena(h, [[lado, R * 1.3, z], [lado * 2, R * 1.85 - t * 0.05, z - 0.06], [lado * 3, R * 1.75 - t * 0.2, z - 0.32 - t * 0.12]], 0.075, 0.02, { color: i % 2 ? pl : mezclar(pl, '#ffd23f', 0.25), tipo: TIPO.pelo, k: 0.03 });
  }
  E.esfera(h, [R * 0.55, R * 0.95, R * 0.55], 0.05, { ...o, resta: true, k: 0.04 }); // abolladura
}

// ======================================================================= CUERPO
function cuerpo(E, d, rig) {
  const ropa = d.ropa || {};
  const an = d.ancho || 1, ba = d.barriga || 1, g = d.brazos || 1, pl = d.piernas || 1, pies = d.pies || 1;
  const roca = d.cabezaTipo === 'roca', lata = d.cabezaTipo === 'gatobot';
  const liso = roca || lata || !!d.liso; // sin cuellos, botones, cinturón ni dobladillos (plátano, cactus…)
  const T = (tipo) => (roca ? TIPO.piedra : (lata || d.armadura) ? TIPO.brillo : tipo);
  const desnudo = ropa.musculos || ropa.desnudo;
  const torso = desnudo ? d.piel : (ropa.torso || '#555');
  const tTorso = desnudo ? TIPO.piel : T(TIPO.tela);
  const pant = ropa.pantalon || '#333';
  const mangas = desnudo || ropa.tirantes ? d.piel : (ropa.mangas || ropa.abrigoColor || ropa.torso || '#555');
  const tMangas = desnudo || ropa.tirantes ? TIPO.piel : T(TIPO.tela);
  // cadera y tronco: una pera blandita
  E.elipsoide(rig.cadera, [0, 0.03, 0], [0.205 * an, 0.14, 0.17 * ba], { color: pant, tipo: T(TIPO.tela), k: 0.03 });
  E.cono(rig.tronco, [0, 0.06, 0], [0, 0.34, 0], 0.2 * an * ba, 0.165 * an, { color: torso, tipo: tTorso, k: 0.07 });
  E.elipsoide(rig.tronco, [0, 0.17, 0.03], [0.205 * an * ba, 0.17, 0.175 * ba], { color: torso, tipo: tTorso, k: 0.06 });
  E.elipsoide(rig.pecho, [0, -0.02, 0], [0.25 * an, 0.11, 0.145 * Math.max(1, ba * 0.9)], { color: torso, tipo: tTorso, k: 0.07 });
  if (ropa.musculos || ropa.tirantes) {
    [-1, 1].forEach((s) => E.elipsoide(rig.pecho, [s * 0.1 * an, -0.04, 0.12], [0.11 * an, 0.08, 0.06], { color: ropa.tirantes || d.piel, tipo: ropa.tirantes ? TIPO.tela : TIPO.piel, k: 0.04 }));
    if (!ropa.tirantes) for (let i = 0; i < 3; i++) [-1, 1].forEach((s) => E.esfera(rig.tronco, [s * 0.055, 0.1 + i * 0.065, 0.18 * ba], 0.04, { color: d.piel, tipo: TIPO.piel, k: 0.03 }));
  }
  if (ropa.tirantes) {
    E.cono(rig.tronco, [0, 0.05, 0], [0, 0.36, 0], 0.205 * an * ba, 0.17 * an, { color: ropa.tirantes, tipo: TIPO.tela, k: 0.004 });
    [-1, 1].forEach((s) => E.cono(rig.pecho, [s * 0.12 * an, -0.05, 0.13], [s * 0.15 * an, 0.07, 0.02], 0.035, 0.03, { color: ropa.tirantes, tipo: TIPO.tela, k: 0.01 }));
  }
  if (ropa.musculos) E.elipsoide(rig.cadera, [0, 0.06, 0], [0.215 * an * ba, 0.11, 0.182 * ba], { color: pant, tipo: TIPO.tela, k: 0.008 }); // calzón
  if (roca) for (let i = 0; i < 9; i++) E.esfera(rig.tronco, [Math.sin(i * 2.3) * 0.17 * an, 0.06 + (i % 4) * 0.08, Math.cos(i * 2.3) * 0.15], 0.085, { color: oscurecer(d.piel, 0.9 + (i % 3) * 0.05), tipo: TIPO.piedra, k: 0.05 });
  if (lata) E.cono(rig.pecho, [0, 0.07, 0], [0, 0.11, 0], 0.2 * an, 0.19 * an, { color: '#3fb6a8', tipo: TIPO.tela, k: 0.01 }); // collar
  if (lata) E.esfera(rig.pecho, [0, 0.07, 0.19 * an], 0.035, { color: '#ffd23f', tipo: TIPO.brillo, k: 0.005 }); // chapita del collar
  if (lata) { // barriga de lata con cajón
    E.elipsoide(rig.tronco, [0, 0.15, 0.17 * ba], [0.12, 0.08, 0.04], { color: '#bfeee6', tipo: TIPO.brillo, k: 0.01 });
    E.cono(rig.tronco, [-0.03, 0.15, 0.22 * ba], [0.03, 0.15, 0.22 * ba], 0.012, 0.012, { color: '#3a3a40', tipo: TIPO.brillo, k: 0.005 });
    for (let i = 0; i < 6; i++) E.esfera(rig.tronco, [Math.sin(i * 1.05) * 0.2 * an, 0.3, Math.cos(i * 1.05) * 0.17], 0.014, { color: oscurecer(d.piel, 0.7), tipo: TIPO.brillo, k: 0.005 });
  }
  // detalles de ropa: cuello de camisa, botones, bajo, cinturón
  if (!desnudo && !liso && !ropa.tirantes) {
    const cuelloCol = ropa.camisa || aclarar(torso, 0.15);
    [-1, 1].forEach((s) => E.elipsoide(rig.pecho, [s * 0.06, 0.07, 0.085], [0.07, 0.025, 0.05], { color: cuelloCol, tipo: TIPO.tela, k: 0.01 }));
    E.elipsoide(rig.tronco, [0, 0.05, 0], [0.21 * an * ba, 0.022, 0.18 * ba], { color: oscurecer(torso, 0.82), tipo: TIPO.tela, k: 0.012 }); // bajo
    if (!ropa.abrigo && !ropa.poncho && !ropa.rayas && !ropa.chandal) [0.14, 0.22, 0.3].forEach((y) => E.esfera(rig.tronco, [0, y, E.superficie(rig.tronco, 0, y) + 0.004], 0.012, { color: ropa.botones || oscurecer(torso, 0.55), tipo: TIPO.brillo, k: 0.004 }));
  }
  if (!liso && !ropa.sinCinturon) {
    E.elipsoide(rig.cadera, [0, 0.12, 0], [0.212 * an * ba, 0.028, 0.18 * ba], { color: ropa.cinturon || '#3b2a20', tipo: TIPO.brillo, k: 0.006 });
    E.elipsoide(rig.cadera, [0, 0.12, 0.18 * ba], [0.03, 0.025, 0.012], { color: '#d9b23a', tipo: TIPO.brillo, k: 0.004 });
  }
  if (ropa.chaleco) [-1, 1].forEach((s) => E.elipsoide(rig.tronco, [s * 0.1 * an, 0.2, 0.07 * ba], [0.11 * an, 0.17, 0.155 * ba], { color: ropa.chaleco, tipo: TIPO.tela, k: 0.004 }));
  if (ropa.rayas) { // rayas verticales que dan la vuelta entera (camiseta, pecho y espalda)
    for (let i = -2; i <= 2; i++) {
      E.elipsoide(rig.tronco, [i * 0.085 * an, 0.21, 0.0], [0.03, 0.22, 0.212 * ba], { color: ropa.rayas[0], tipo: TIPO.tela, k: 0.004 });
      E.elipsoide(rig.pecho, [i * 0.085 * an, -0.02, 0.0], [0.03, 0.115, 0.152 * Math.max(1, ba * 0.9)], { color: ropa.rayas[0], tipo: TIPO.tela, k: 0.004 });
    }
  }
  if (ropa.abrigo) {
    const largo = ropa.abrigo === 'gabardina' ? 0.48 : 0.32;
    const ca = ropa.abrigoColor || torso;
    E.cono(rig.tronco, [0, 0.12, -0.02], [0, 0.12 - largo, -0.06], 0.215 * an, 0.3 * an, { color: ca, tipo: TIPO.tela, k: 0.04 });
    E.elipsoide(rig.tronco, [0, 0.12 - largo * 0.5, 0.3 * an], [0.03, largo * 0.6, 0.06], { color: ca, resta: true, k: 0.02 }); // abertura delantera
    [-1, 1].forEach((s) => E.elipsoide(rig.pecho, [s * 0.1 * an, -0.06, 0.12], [0.065, 0.14, 0.04], { color: oscurecer(ca, 0.85), tipo: TIPO.tela, k: 0.01 }));
    [0.1, 0.2].forEach((y) => [-1, 1].forEach((s) => E.esfera(rig.tronco, [s * 0.07, y, E.superficie(rig.tronco, s * 0.07, y) + 0.004], 0.013, { color: '#d9b23a', tipo: TIPO.brillo, k: 0.004 })));
  }
  if (ropa.sudadera) { // capucha bajada en la espalda + bolsillo canguro + cordones
    E.elipsoide(rig.pecho, [0, 0.04, -0.13], [0.17, 0.1, 0.09], { color: torso, tipo: TIPO.tela, k: 0.04 });
    E.elipsoide(rig.tronco, [0, 0.12, 0.17 * ba], [0.12, 0.06, 0.025], { color: oscurecer(torso, 0.88), tipo: TIPO.tela, k: 0.008 });
    [-1, 1].forEach((s) => E.cono(rig.pecho, [s * 0.03, 0.06, 0.12], [s * 0.035, -0.08, 0.15], 0.008, 0.008, { color: BLANCO, tipo: TIPO.tela, k: 0.004 }));
  }

  // ---- detalles especiales
  const blanco = { color: BLANCO, tipo: TIPO.tela, k: 0.004 };
  if (ropa.chandal) { // chándal: cremallera, cuello alto y rayas blancas en brazos y piernas
    E.cono(rig.tronco, [0, 0.06, E.superficie(rig.tronco, 0, 0.06) - 0.004], [0, 0.4, E.superficie(rig.tronco, 0, 0.36) - 0.004], 0.007, 0.007, { color: '#9a9aa2', tipo: TIPO.brillo, k: 0.003 });
    E.cono(rig.pecho, [0, 0.06, 0], [0, 0.14, 0], 0.11, 0.1, { color: torso, tipo: TIPO.tela, k: 0.03 });
    for (const lado of ['izq', 'der']) {
      const b = rig.brazos[lado], s = b.s, p = rig.piernas[lado];
      E.cono(b.hombro, [s * 0.084 * g, -0.01, 0], [s * 0.066 * g, -0.22, 0], 0.017, 0.015, blanco);
      E.cono(b.codo, [s * 0.066 * g, 0, 0], [s * 0.056 * g, -0.16, 0], 0.015, 0.013, blanco);
      E.cono(p.muslo, [s * 0.096 * pl, 0.0, 0], [s * 0.077 * pl, -0.3, 0], 0.017, 0.015, blanco);
      E.cono(p.rodilla, [s * 0.077 * pl, 0, 0], [s * 0.062 * pl, -0.36, 0], 0.015, 0.013, blanco);
    }
  }
  if (ropa.parches) ropa.parches.forEach((col, i) => { // remiendos cosidos en la túnica
    const x = [0.08, -0.1, 0.12, -0.06][i % 4], y = [0.1, 0.22, 0.3, 0.05][i % 4];
    E.elipsoide(rig.tronco, [x, y, E.superficie(rig.tronco, x, y) + 0.002], [0.04, 0.035, 0.012], { color: col, tipo: TIPO.tela, k: 0.004 });
  });
  if (d.armadura) { // hombreras, peto con arista y rodilleras
    [-1, 1].forEach((s) => {
      E.elipsoide(rig.pecho, [s * 0.25 * an, 0.02, 0], [0.13, 0.08, 0.13], { color: ropa.mangas || torso, tipo: TIPO.brillo, k: 0.015 });
      E.esfera(rig.pecho, [s * 0.3 * an, 0.07, 0.08], 0.018, { color: '#d9b23a', tipo: TIPO.brillo, k: 0.004 });
    });
    E.cono(rig.tronco, [0, 0.08, E.superficie(rig.tronco, 0, 0.08)], [0, 0.4, E.superficie(rig.tronco, 0, 0.36) + 0.01], 0.018, 0.018, { color: aclarar(torso, 0.2), tipo: TIPO.brillo, k: 0.015 });
    for (const lado of ['izq', 'der']) E.elipsoide(rig.piernas[lado].rodilla, [0, 0.0, 0.05], [0.07, 0.065, 0.05], { color: torso, tipo: TIPO.brillo, k: 0.01 });
  }
  if (d.espinas) { // espinas del cactus por el cuerpo y los brazos
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39, y = 0.06 + (i % 5) * 0.08, r = 0.2 * an;
      const p = [Math.sin(a) * r, y, Math.cos(a) * r * 0.9], dd = [Math.sin(a), 0.2, Math.cos(a)];
      E.cono(rig.tronco, p, [p[0] + dd[0] * 0.06, p[1] + dd[1] * 0.06, p[2] + dd[2] * 0.06], 0.011, 0.003, { color: '#f4ecd0', tipo: TIPO.piel, k: 0 });
    }
    for (const lado of ['izq', 'der']) {
      const b = rig.brazos[lado], s = b.s;
      for (let k = 0; k < 3; k++) {
        const y = -0.04 - k * 0.07, p = [s * 0.085 * g, y, 0];
        E.cono(b.hombro, p, [p[0] + s * 0.05, y + 0.01, 0.01], 0.01, 0.003, { color: '#f4ecd0', tipo: TIPO.piel, k: 0 });
        E.cono(b.hombro, [0, y - 0.03, 0.085 * g], [0, y - 0.02, 0.085 * g + 0.05], 0.01, 0.003, { color: '#f4ecd0', tipo: TIPO.piel, k: 0 });
      }
    }
  }
  if (d.manchas) d.manchas.forEach(([x, y]) => E.esfera(rig.tronco, [x, y, E.superficie(rig.tronco, x, y) - 0.008], 0.024, { color: '#7a5420', tipo: TIPO.piel, k: 0 }));
  if (ropa.bata) for (let i = 0; i < 12; i++) E.esfera(rig.tronco, [Math.sin(i * 2.1) * 0.15 * an, 0.08 + (i % 4) * 0.07, 0.12 * ba + Math.cos(i * 2.1) * 0.03], 0.02, { color: ['#ff8fb1', '#ffffff', '#ffd23f'][i % 3], tipo: TIPO.tela, k: 0.003 }); // flores
  if (ropa.poncho) ropa.poncho.forEach((col, i) => E.cono(rig.pecho, [0, 0.08 - i * 0.07, 0], [0, 0.02 - i * 0.07, 0], (0.16 + i * 0.035) * an, (0.19 + i * 0.035) * an, { color: col, tipo: TIPO.pelo, k: 0.015 }));
  if (ropa.capa) E.elipsoide(rig.pecho, [0, -0.3, -0.19], [0.28 * an, 0.4, 0.045], { color: ropa.capa, tipo: TIPO.tela, k: 0.04 });
  if (ropa.cuello === 'corbata') { E.esfera(rig.pecho, [0, 0.05, 0.13], 0.022, { color: ropa.cuelloColor || NEGRO, tipo: TIPO.tela, k: 0.006 }); E.cono(rig.pecho, [0, 0.03, 0.14], [0, -0.17, 0.19], 0.025, 0.042, { color: ropa.cuelloColor || NEGRO, tipo: TIPO.tela, k: 0.006 }); }
  if (ropa.cuello === 'pajarita') {
    const t = ropa.pajaritaGrande ? 1.6 : 1;
    [-1, 1].forEach((s) => E.elipsoide(rig.pecho, [s * 0.05 * t, 0.06, 0.15], [0.05 * t, 0.035 * t, 0.025], { color: ropa.cuelloColor || NEGRO, tipo: TIPO.tela, k: 0.01 }));
    E.esfera(rig.pecho, [0, 0.06, 0.16], 0.022 * t, { color: ropa.cuelloColor || NEGRO, tipo: TIPO.tela, k: 0.01 });
  }
  if (ropa.bufanda) { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; E.esfera(rig.pecho, [Math.sin(a) * 0.12, 0.08, Math.cos(a) * 0.1], 0.05, { color: ropa.bufanda, tipo: TIPO.pelo, k: 0.03 }); } E.cono(rig.pecho, [0.06, 0.06, 0.12], [0.1, -0.12, 0.16], 0.04, 0.035, { color: ropa.bufanda, tipo: TIPO.pelo, k: 0.02 }); }
  if (d.cadena) for (let i = 0; i < 10; i++) { const a = (i / 9) * Math.PI - Math.PI / 2; E.esfera(rig.pecho, [Math.sin(a) * 0.1, 0.06 - Math.cos(a) * 0.12, 0.14 + Math.cos(a) * 0.02], 0.014, { color: '#e8c03a', tipo: TIPO.brillo, k: 0.004 }); }
  // brazos
  const colMano = d.guantes || d.piel, tMano = T(d.guantes ? TIPO.tela : TIPO.piel);
  for (const lado of ['izq', 'der']) {
    const b = rig.brazos[lado], s = b.s;
    E.cono(b.hombro, [0, 0.01, 0], [0, -0.22, 0], 0.088 * g, 0.068 * g, { color: mangas, tipo: tMangas, k: 0.06 });
    if (ropa.musculos || ropa.tirantes) { E.elipsoide(b.hombro, [0, -0.1, 0.03], [0.07 * g, 0.085, 0.07 * g], { color: d.piel, tipo: TIPO.piel, k: 0.04 }); E.elipsoide(b.hombro, [s * 0.02, -0.02, 0], [0.09 * g, 0.07, 0.08 * g], { color: d.piel, tipo: TIPO.piel, k: 0.04 }); }
    E.cono(b.codo, [0, 0, 0], [0, -0.17, 0], 0.068 * g, 0.058 * g, { color: mangas, tipo: tMangas, k: 0.035 });
    if (tMangas !== TIPO.piel && !liso) E.elipsoide(b.codo, [0, -0.17, 0], [0.07 * g, 0.03, 0.07 * g], { color: oscurecer(mangas, 0.82), tipo: TIPO.tela, k: 0.012 }); // puño
    // mano: palma, pulgar y tres dedos gordos separados
    const m = Math.min(g, 1.35);
    E.elipsoide(b.mano, [0, -0.06, 0.005], [0.068 * m, 0.07 * m, 0.05 * m], { color: colMano, tipo: tMano, k: 0.03 });
    E.cadena(b.mano, [[s * 0.045 * m, -0.04 * m, 0.03], [s * 0.08 * m, -0.075 * m, 0.05], [s * 0.085 * m, -0.11 * m, 0.06]], 0.025 * m, 0.02 * m, { color: colMano, tipo: tMano, k: 0.018 });
    for (let k = -1; k <= 1; k++) E.cadena(b.mano, [[k * 0.03 * m, -0.11 * m, 0.012], [k * 0.034 * m, -0.15 * m, 0.022], [k * 0.033 * m, -0.18 * m, 0.04]], 0.021 * m, 0.018 * m, { color: colMano, tipo: tMano, k: 0.01 });
  }
  // piernas y zapatos con suela
  for (const lado of ['izq', 'der']) {
    const p = rig.piernas[lado];
    if (ropa.corto) { // pantalón corto, rodilla al aire y medias
      E.cono(p.muslo, [0, 0.02, 0], [0, -0.3, 0], 0.092 * pl, 0.075 * pl, { color: d.piel, tipo: TIPO.piel, k: 0.04 });
      E.cono(p.muslo, [0, 0.03, 0], [0, -0.16, 0], 0.106 * pl, 0.098 * pl, { color: pant, tipo: TIPO.tela, k: 0.02 });
      E.cono(p.rodilla, [0, 0, 0], [0, -0.12, 0], 0.075 * pl, 0.068 * pl, { color: d.piel, tipo: TIPO.piel, k: 0.03 });
      E.cono(p.rodilla, [0, -0.09, 0], [0, -0.4, 0], 0.074 * pl, 0.066 * pl, { color: ropa.medias || pant, tipo: TIPO.tela, k: 0.012 });
      E.cono(p.rodilla, [0, -0.1, 0], [0, -0.13, 0], 0.077 * pl, 0.077 * pl, { color: BLANCO, tipo: TIPO.tela, k: 0.006 });
    } else {
      E.cono(p.muslo, [0, 0.02, 0], [0, -0.3, 0], 0.1 * pl, 0.08 * pl, { color: pant, tipo: T(TIPO.tela), k: 0.045 });
      E.cono(p.rodilla, [0, 0, 0], [0, -0.4, 0], 0.08 * pl, 0.064 * pl, { color: pant, tipo: T(TIPO.tela), k: 0.03 });
    }
    if (!liso && !ropa.corto) E.elipsoide(p.rodilla, [0, -0.36, 0], [0.072 * pl, 0.03, 0.072 * pl], { color: oscurecer(pant, 0.85), tipo: TIPO.tela, k: 0.012 }); // bajo del pantalón
    const zap = ropa.zapatos || '#2a2020';
    E.elipsoide(p.pie, [0, -0.005, 0.055 * pies], [0.088 * pies, 0.062 * Math.sqrt(pies), 0.145 * pies], { color: zap, tipo: T(TIPO.brillo), k: 0.035 });
    E.elipsoide(p.pie, [0, -0.045 * Math.sqrt(pies), 0.055 * pies], [0.094 * pies, 0.022, 0.152 * pies], { color: ropa.suela || (roca ? zap : '#f1ead8'), tipo: T(TIPO.piel), k: 0.006 });
    if (pies > 1.3) E.cono(p.pie, [-0.05 * pies, 0.03, 0.08 * pies], [0.05 * pies, 0.03, 0.08 * pies], 0.008, 0.008, { color: BLANCO, tipo: TIPO.tela, k: 0.003 }); // cordones
  }
  if (d.cola) E.cadena(rig.cadera, [[0, 0, -0.17], [0.1, -0.15, -0.38], [0.25, -0.33, -0.43], [0.36, -0.43, -0.3]], 0.032, 0.01, { color: d.colaColor || '#e8a0a8', tipo: TIPO.piel, k: 0.03 });
  if (d.alas) [-1, 1].forEach((s) => E.elipsoide(rig.pecho, [s * 0.22 * an, -0.12, -0.08], [0.06, 0.2, 0.15], { color: d.alas, tipo: TIPO.pelo, k: 0.04 }));
}

// ======================================================================= PIEZAS DE LA CARA
function piezasCara(d, cab, info, E) {
  const R = info.R, f = d.cara || {};
  const sz = (x, y) => E.superficie(cab, x, y);
  const pos0 = info.ojoPos;
  // los ojos quedan metidos en su cuenca, asomando lo justo
  info.ojoPos = (s) => { const p = pos0(s); p.z = sz(p.x, p.y) - info.ojoR * (info.cuencas ? 0.3 : 0.05); return p; };
  const pielP = info.cuencas ? '#ece4d0' : (d.cabezaTipo === 'tejon' ? '#3a3a40' : (d.parpado || d.piel));
  const ojos = [-1, 1].map((s) => {
    const o = ojo(info.ojoR, pielP, d.iris || info.iris, { pantalla: info.pantalla });
    o.position.copy(info.ojoPos(s));
    if (info.ojoGiro) o.rotation.y = s * info.ojoGiro;
    cab.add(o);
    return o;
  });
  if (info.tercerOjo) { const o = ojo(info.ojoR, d.piel, d.iris || info.iris); o.position.copy(info.tercerOjo); o.position.z = sz(o.position.x, o.position.y) - info.ojoR * 0.05; cab.add(o); ojos.push(o); }
  let cejas = [];
  const colCejas = d.colorCejas || info.cejas || (d.cabezaTipo === 'humano' ? (d.pelo?.color || '#3a2418') : null);
  if (colCejas) {
    cejas = [-1, 1].map((s) => {
      const p = info.ojoPos(s);
      const y = p.y + info.ojoR + 0.035;
      const c = malla(new THREE.CapsuleGeometry(0.022, 0.085, 6, 12), arcilla(colCejas), V(p.x, y, sz(p.x, y) + 0.006), null, [0, s * 0.3, Math.PI / 2]);
      cab.add(c);
      return c;
    });
  }
  let boca = null;
  if (info.boca) {
    const z = info.boca.z ?? sz(0, info.boca.y);
    boca = bocaAbierta(z - 0.012, info.boca.y, info.boca.ancho, d.dientes || info.dientes);
    cab.add(boca);
  }
  if (info.dientes && d.cabezaTipo === 'calavera') for (let i = -2; i <= 2; i++) cab.add(malla(new THREE.BoxGeometry(0.03, 0.04, 0.02), arcilla(BLANCO), V(i * 0.04, -0.15, 0.19)));
  if (info.bigotes) [-1, 1].forEach((s) => { for (let k = -1; k <= 1; k++) cab.add(malla(new THREE.CylinderGeometry(0.003, 0.003, 0.2, 6), arcilla(info.bigotes), V(s * 0.12, -0.05 + k * 0.02, R + 0.12), null, [0, 0, Math.PI / 2 + k * 0.15])); });
  if (f.colmillos) [-1, 1].forEach((s) => cab.add(malla(new THREE.ConeGeometry(0.022, 0.08, 8), arcilla('#f0e6cc'), V(s * 0.06, -0.1, sz(s * 0.06, -0.1) + 0.01))));
  const [oi, od] = ojos;
  const r = info.ojoR;
  if (f.gafas === 'monoculo') cab.add(malla(new THREE.TorusGeometry(r + 0.014, 0.011, 8, 28), metal('#d9b23a'), od.position.clone().add(V(0, 0, r * 0.75))));
  if (f.gafas === 'sol') {
    [oi, od].forEach((o) => cab.add(malla(esfera(r * 1.12, 20), brillante(NEGRO), o.position.clone().add(V(0, 0, r * 0.7)), [1.25, 0.82, 0.32])));
    cab.add(malla(new THREE.BoxGeometry(0.06, 0.016, 0.016), brillante(NEGRO), V(0, oi.position.y + 0.02, oi.position.z + r * 0.75)));
  }
  if (f.gafas === 'redondas') [oi, od].forEach((o) => cab.add(malla(new THREE.TorusGeometry(r * 1.12, 0.009, 8, 28), metal('#c9a23a'), o.position.clone().add(V(0, 0, r * 0.8)))));
  if (f.gafas === 'luces') [oi, od].forEach((o, i) => cab.add(malla(new THREE.TorusGeometry(r * 1.15, 0.016, 8, 28), new THREE.MeshStandardMaterial({ color: i ? '#3fd0ff' : '#ff3f8a', emissive: i ? '#3fd0ff' : '#ff3f8a', emissiveIntensity: 1.2 }), o.position.clone().add(V(0, 0, r * 0.8)))));
  if (f.gafas === 'culo') [oi, od].forEach((o) => { cab.add(malla(new THREE.TorusGeometry(r * 1.25, 0.012, 8, 28), metal('#c9a23a'), o.position.clone().add(V(0, 0, r * 0.95)))); cab.add(malla(esfera(r * 1.22, 20), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 0.95, roughness: 0, thickness: 0.05, transparent: true, opacity: 0.35 }), o.position.clone().add(V(0, 0, r * 0.95)), [1, 1, 0.3])); });
  if (f.gafas === 'antifaz') {
    const m = new THREE.MeshStandardMaterial({ color: NEGRO, roughness: 0.6 });
    [oi, od].forEach((o) => cab.add(malla(new THREE.TorusGeometry(r * 1.2, 0.034, 10, 24), m, o.position.clone().add(V(0, 0, r * 0.35)), [1.15, 0.9, 1])));
    cab.add(malla(new THREE.BoxGeometry(0.06, 0.03, 0.03), m, V(0, oi.position.y, oi.position.z + r * 0.35)));
  }
  if (f.gafas === 'parche') {
    cab.add(malla(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.025, 24), arcilla(NEGRO), od.position.clone().add(V(0, 0, r * 0.75)), null, [Math.PI / 2, 0, 0]));
    const correa = malla(new THREE.TorusGeometry(R * 1.03, 0.012, 6, 48), arcilla(NEGRO), V(0, (info.centroY || 0) + 0.05, 0), info.escala || null);
    correa.rotation.set(Math.PI / 2 - 0.3, 0, 0.25);
    cab.add(correa);
    od.visible = false;
  }
  const sudor = [];
  if (f.sudor) { const gota = malla(esfera(0.028, 12), brillante('#9fd8ff'), V(R * 0.7, 0.16, R * 0.62), [0.8, 1.3, 0.8]); gota.userData.sudor = true; cab.add(gota); sudor.push(gota); }
  return { ojos, cejas, boca, R, sudor };
}


// Ficha de RummiKaos que aparece en la mano al guardársela en el bolsillo o en la manga
function fichaEnMano(rig) {
  const g = new THREE.Group();
  g.add(malla(new THREE.BoxGeometry(0.075, 0.1, 0.02), arcilla('#f6efdc')));
  const num = new THREE.Group();
  num.add(malla(new THREE.BoxGeometry(0.03, 0.007, 0.004), arcilla('#d8283a'), V(0, 0.02, 0.01)));
  num.add(malla(new THREE.BoxGeometry(0.007, 0.042, 0.004), arcilla('#d8283a'), V(0.008, -0.002, 0.01), null, [0, 0, -0.35]));
  g.add(num);
  g.position.set(0, -0.19, 0.08);
  g.rotation.set(0.4, 0, 0.2);
  g.visible = false;
  rig.brazos.der.mano.add(g);
  return g;
}

function objetoEnMano(d, rig) {
  if (!d.mano) return;
  const m = rig.brazos.der.mano;
  const pos = V(0, -0.14, 0.06);
  const add = (o) => { o.traverse((x) => { x.castShadow = true; }); m.add(o); };
  switch (d.mano) {
    case 'cartas':
      for (let i = 0; i < 4; i++) add(malla(new THREE.BoxGeometry(0.075, 0.105, 0.004), new THREE.MeshStandardMaterial({ color: i % 2 ? '#e8524a' : '#fff7e8', roughness: 0.6 }), pos, null, [0.3, 0, -0.45 + i * 0.28]));
      break;
    case 'bolsa': add(malla(esfera(0.11, 20), new THREE.MeshStandardMaterial({ map: texturaTexto('$', { fondo: '#d8c39a', tinta: '#2a2a2a', ancho: 128, alto: 128, tam: 90 }), roughness: 0.9 }), V(0, -0.17, 0.05), [1, 1.1, 1])); break;
    case 'bomba': add(malla(esfera(0.09, 20), brillante('#1d1d22'), V(0, -0.15, 0.05))); add(malla(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), arcilla('#c9a36a'), V(0, -0.04, 0.05))); break;
    case 'balon': add(malla(esfera(0.11, 24), metal('#e0b83a'), V(0, -0.17, 0.06))); break;
    case 'dado': add(malla(new THREE.IcosahedronGeometry(0.08, 0), new THREE.MeshStandardMaterial({ color: '#efe6d4', roughness: 0.4, flatShading: true }), V(0, -0.15, 0.05))); break;
    case 'billetes': for (let i = 0; i < 3; i++) add(malla(new THREE.BoxGeometry(0.12, 0.06, 0.004), arcilla('#7fae7a'), V(0, -0.13, 0.06 + i * 0.006), null, [0.2, 0, i * 0.2])); break;
    case 'movil': add(malla(new THREE.BoxGeometry(0.06, 0.11, 0.012), brillante('#1d1d22'), pos, null, [0.3, 0, 0])); break;
    case 'cafe': { const t = malla(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 20), arcilla(BLANCO), V(0, -0.15, 0.06)); t.add(malla(new THREE.TorusGeometry(0.025, 0.008, 8, 16), arcilla(BLANCO), V(0.05, 0, 0))); add(t); break; }
    case 'batido': add(malla(new THREE.CylinderGeometry(0.04, 0.035, 0.16, 20), brillante('#ff6fa8'), V(0, -0.16, 0.06))); break;
    case 'espada': add(malla(new THREE.BoxGeometry(0.035, 0.32, 0.02), arcilla('#b5683a'), V(0, -0.06, 0.07), null, [-0.6, 0, 0])); break;
    case 'desatascador': { const p = new THREE.Group(); p.add(malla(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), arcilla('#b5683a'))); p.add(malla(new THREE.SphereGeometry(0.06, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), arcilla('#e8413a'), V(0, 0.15, 0), null, [Math.PI, 0, 0])); p.position.set(0, -0.1, 0.07); p.rotation.x = -0.5; add(p); break; }
    case 'patatas': add(malla(new THREE.BoxGeometry(0.1, 0.12, 0.05), arcilla('#e8413a'), V(0, -0.16, 0.06))); for (let i = 0; i < 5; i++) add(malla(new THREE.BoxGeometry(0.012, 0.07, 0.012), arcilla('#ffd23f'), V(-0.03 + i * 0.015, -0.08, 0.06), null, [0, 0, (i - 2) * 0.15])); break;
    case 'selfie': { const p = new THREE.Group(); p.add(malla(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 8), metal('#c0c0c8'))); p.add(malla(new THREE.TorusGeometry(0.06, 0.012, 8, 24), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff4d0', emissiveIntensity: 1 }), V(0, 0.2, 0))); p.position.set(0, -0.08, 0.07); p.rotation.x = -0.9; add(p); break; }
    case 'chicle': break;
    default: break;
  }
}

// ======================================================================= MONTAJE
const cache = new Map(); // nombre -> promesa de geometría

/**
 * Crea un personaje. Devuelve { grupo, rig, cara, listo } listo para el animador.
 * El cuerpo de plastilina se hornea en segundo plano y aparece en cuanto está (`listo` es una promesa).
 */

// ======================================================================= PERSONAJES ESCULPIDOS CON ESQUELETO (.glb)
// Los personajes del taller (herramientas/escultura/nuevos) traen su propio esqueleto: cadera, columna, pecho, cuello,
// cabeza, hombros, codos, manos, muslos, rodillas y pies. Aquí se conectan al MISMO rig que mueve el Animador:
// el Animador gira unos huesos «fantasma» y cada fotograma se copian a los huesos del modelo (sincronizar).
const modelosCargados = new Map();
function cargarModelo(id) {
  if (!modelosCargados.has(id)) modelosCargados.set(id, new GLTFLoader().loadAsync(`/models/${id}.glb?v=7`));
  return modelosCargados.get(id);
}
function fichaModelo() { // la ficha que se esconden, a la escala del modelo
  const g = new THREE.Group();
  g.add(malla(new THREE.BoxGeometry(0.05, 0.068, 0.014), arcilla('#f6efdc')));
  g.add(malla(new THREE.BoxGeometry(0.024, 0.006, 0.004), arcilla('#d8283a'), V(0, 0.018, 0.008)));
  g.add(malla(new THREE.BoxGeometry(0.006, 0.036, 0.004), arcilla('#d8283a'), V(0.004, -0.004, 0.008), null, [0, 0, -0.35]));
  g.position.set(0, -0.085, 0.035); g.rotation.set(0.3, 0, 0.15); g.visible = false;
  return g;
}
function crearDesdeModelo(d, variante = 'original') {
  const grupo = new THREE.Group();
  const O = () => new THREE.Object3D();
  const rig = { cadera: O(), tronco: O(), pecho: O(), cuello: O(), cabeza: O(), brazos: {}, piernas: {} };
  rig.cadera.position.set(0, 0.5, 0);
  for (const [lado, s] of [['izq', -1], ['der', 1]]) {
    rig.brazos[lado] = { hombro: O(), codo: O(), mano: O(), s };
    rig.piernas[lado] = { muslo: O(), rodilla: O(), pie: O() };
  }
  const cuerpo = new THREE.Group(); // va donde el Animador pone la cadera (sentado: a la altura de la silla)
  grupo.add(cuerpo);
  const ficha = fichaModelo();
  const ESC = d.escalaModelo || 1.75;
  let H = null;
  const listo = cargarModelo(d.modelo).then((g) => {
    const obj = acabado(clonarConEsqueleto(g.scene), { variante });
    const b = (n) => obj.getObjectByName(n) || null;
    obj.updateMatrixWorld(true);
    const pc = new THREE.Vector3(); (b('cadera') || obj).getWorldPosition(pc);
    obj.scale.setScalar(ESC); obj.position.set(-pc.x * ESC, -pc.y * ESC, -pc.z * ESC); // la articulación de la cadera, en el origen
    obj.traverse((m) => { m.userData = { ...m.userData, ...grupo.userData }; if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; } });
    cuerpo.add(obj);
    // el lado «der» del juego está en +X, que en el modelo es la izquierda del personaje (_I)
    H = { tronco: b('columna'), pecho: b('pecho'), cuello: b('cuello'), cabeza: b('cabeza'), brazos: {}, piernas: {} };
    for (const [lado, L] of [['izq', 'D'], ['der', 'I']]) {
      H.brazos[lado] = { hombro: b('hombro_' + L), codo: b('codo_' + L), mano: b('mano_' + L) };
      H.piernas[lado] = { muslo: b('muslo_' + L), rodilla: b('rodilla_' + L), pie: b('pie_' + L) };
    }
    if (H.brazos.der.mano) H.brazos.der.mano.add(ficha);
    return obj;
  });
  const cp = (src, dst) => { if (dst) { dst.rotation.copy(src.rotation); dst.scale.copy(src.scale); } };
  const sincronizar = () => {
    cuerpo.position.copy(rig.cadera.position); cuerpo.rotation.copy(rig.cadera.rotation);
    cuerpo.position.z += 0.18; // un poco más cerca de la mesa: así los brazos llegan y las manos descansan en el borde
    if (!H) return;
    cp(rig.tronco, H.tronco); cp(rig.pecho, H.pecho); cp(rig.cuello, H.cuello); cp(rig.cabeza, H.cabeza);
    for (const lado of ['izq', 'der']) {
      const a = rig.brazos[lado], h = H.brazos[lado]; cp(a.hombro, h.hombro); cp(a.codo, h.codo); cp(a.mano, h.mano);
      // los modelos tienen brazos más cortos y manos grandes: hombro menos adelantado, codo algo más doblado
      // y la muñeca relajada (dorso hacia arriba), para que las manos descansen en el borde de la mesa
      const s = lado === 'izq' ? 1 : -1;
      if (h.hombro) { h.hombro.rotation.x += 0.3; h.hombro.rotation.z += 0.08 * s; }
      if (h.codo) h.codo.rotation.x -= 0.15;
      if (h.mano) { h.mano.rotation.x += 0.3; h.mano.rotation.y -= 0.5 * s; h.mano.scale.multiplyScalar(0.8); }
      const p = rig.piernas[lado], q = H.piernas[lado]; cp(p.muslo, q.muslo); cp(p.rodilla, q.rodilla); cp(p.pie, q.pie);
    }
  };
  grupo.scale.setScalar((d.escala || 1) * 1.15); // a la altura de la mesa
  // sin piezas sueltas en la cara: los ojos y la boca están esculpidos en el modelo
  return { grupo, rig, cara: { ojos: [], cejas: [], boca: null, sudor: [], ficha, top: 0.3 }, listo, sincronizar };
}

export function crearPersonaje(d, { enSegundoPlano = true, resolucion, acabado: variante } = {}) {
  if (d.modelo) return crearDesdeModelo(d, variante);
  const grupo = new THREE.Group();
  const H = () => new THREE.Bone();
  const rig = { cadera: H(), tronco: H(), pecho: H(), cuello: H(), cabeza: H(), brazos: {}, piernas: {} };
  rig.cadera.position.set(0, 0.5, 0);
  rig.cadera.add(rig.tronco); rig.tronco.position.y = 0.02;
  rig.tronco.add(rig.pecho); rig.pecho.position.y = 0.42;
  rig.pecho.add(rig.cuello); rig.cuello.position.y = 0.06;
  const cuelloLargo = d.cabezaTipo === 'llama' ? 0.45 : 0.08;
  rig.cuello.add(rig.cabeza);
  rig.cabeza.position.y = cuelloLargo + ({ sapo: 0.16, roca: 0.2, gatobot: 0.22, pato: 0.24 }[d.cabezaTipo] ?? 0.27);
  rig.cabeza.scale.setScalar(1.22 * (d.cabezaGrande || 1));
  const huesos = [rig.cadera, rig.tronco, rig.pecho, rig.cuello, rig.cabeza];
  for (const [lado, s] of [['izq', -1], ['der', 1]]) {
    const hombro = H(), codo = H(), mano = H();
    hombro.position.set(s * 0.25 * (d.ancho || 1), 0, 0);
    codo.position.y = -0.22; mano.position.y = -0.2;
    hombro.add(codo); codo.add(mano); rig.pecho.add(hombro);
    rig.brazos[lado] = { hombro, codo, mano, s };
    const muslo = H(), rodilla = H(), pie = H();
    muslo.position.set(s * 0.11, 0, 0.02);
    rodilla.position.y = -0.3; pie.position.y = -0.45;
    muslo.add(rodilla); rodilla.add(pie); rig.cadera.add(muslo);
    rig.piernas[lado] = { muslo, rodilla, pie };
    huesos.push(hombro, codo, mano, muslo, rodilla, pie);
  }
  grupo.add(rig.cadera);
  // postura de escultor: brazos y piernas algo abiertos para que no se fundan con el cuerpo
  for (const [lado, s] of [['izq', -1], ['der', 1]]) { rig.brazos[lado].hombro.rotation.z = s * 0.5; rig.piernas[lado].muslo.rotation.z = s * 0.1; }
  grupo.updateMatrixWorld(true);

  const E = new Escultor(huesos);
  cuerpo(E, d, rig);
  const R0 = 0.26 * (d.cabeza || 1);
  if (d.sombrero?.tipo === 'capucha') capucha(E, rig.cabeza, d, R0);
  if (d.sombrero?.tipo === 'yelmo') yelmo(E, rig.cabeza, d, R0);
  if (!['sapo', 'roca', 'gatobot', 'pato'].includes(d.cabezaTipo)) {
    const lana = d.cabezaTipo === 'llama';
    E.cono(rig.cuello, [0, -0.03, 0], [0, cuelloLargo + 0.04, lana ? 0.03 : 0], lana ? 0.09 : (d.cuelloAncho || 0.068), lana ? 0.08 : (d.cuelloAncho || 0.06), { color: d.cabezaTipo === 'calavera' ? '#ece4d0' : (d.colorCuello || d.piel), tipo: lana ? TIPO.pelo : TIPO.piel, k: 0.05 });
  }
  const info = (CABEZAS[d.cabezaTipo] || cabezaHumana)(E, rig.cabeza, d);
  pelo(E, rig.cabeza, d, info);
  vello(E, rig.cabeza, d, info);
  bocaEsculpida(E, rig.cabeza, d, info);
  if (d.sombrero?.tipo !== 'capucha') sombrero(E, rig.cabeza, d, info);

  const clave = (d.nombre || JSON.stringify(d)) + '|' + (resolucion || 0);
  if (!cache.has(clave)) cache.set(clave, enSegundoPlano ? E.construirEnSegundoPlano(resolucion) : Promise.resolve(E.construir(resolucion)));
  // inversas del esqueleto en la postura de escultor (el grupo aún está en el origen)
  const inversas = huesos.map((b) => b.matrixWorld.clone().invert());
  const listo = cache.get(clave).then((geo) => {
    const m = new THREE.SkinnedMesh(geo, materialPlastilina());
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.userData = { ...grupo.userData };
    grupo.add(m);
    m.bind(new THREE.Skeleton(huesos, inversas), new THREE.Matrix4());
    return m;
  });
  // vuelta a la postura neutra (el animador se encarga a partir de aquí)
  for (const lado of ['izq', 'der']) { rig.brazos[lado].hombro.rotation.z = 0; rig.piernas[lado].muslo.rotation.z = 0; }

  const cara = piezasCara(d, rig.cabeza, info, E);
  if (d.ropa?.texto) {
    const ba = d.barriga || 1, an = d.ancho || 1;
    const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.3 * an, 0.09), new THREE.MeshStandardMaterial({ map: texturaTexto(d.ropa.texto, { fondo: d.ropa.chaleco || d.ropa.tirantes || d.ropa.torso, tinta: '#f4f1ea' }), roughness: 0.8 }));
    cartel.position.set(0, 0.24, 0.03 + 0.175 * ba + 0.014);
    rig.tronco.add(cartel);
  }
  // nada en las manos: las manos quedan libres para jugar, guardarse fichas y esconderlas
  const fichaMano = fichaEnMano(rig);
  grupo.scale.setScalar(d.escala || 1);
  return { grupo, rig, cara: { ...cara, top: info.top, ficha: fichaMano }, listo };
}
