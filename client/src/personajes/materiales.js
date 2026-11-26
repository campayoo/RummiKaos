// materiales.js — Material "plastilina": mate, con un poco de brillo suave y huellas en la superficie.
import * as THREE from 'three';

let relieve = null;
// Textura de relieve con manchitas, como las huellas de los dedos en la plastilina
function texturaRelieve() {
  if (relieve) return relieve;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = 1 + Math.random() * 6;
    const v = 110 + Math.random() * 40;
    g.fillStyle = `rgba(${v},${v},${v},0.25)`;
    g.beginPath(); g.ellipse(x, y, r * 1.6, r, Math.random() * Math.PI, 0, Math.PI * 2); g.fill();
  }
  relieve = new THREE.CanvasTexture(c);
  relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping;
  relieve.repeat.set(2, 2);
  return relieve;
}

const cache = new Map();
export function arcilla(color, { brillo = 0.15, rugosidad = 0.62 } = {}) {
  const clave = `${color}|${brillo}|${rugosidad}`;
  if (cache.has(clave)) return cache.get(clave);
  const c = new THREE.Color(color);
  const m = new THREE.MeshPhysicalMaterial({
    color: c,
    roughness: rugosidad,
    metalness: 0,
    sheen: 0.35,
    sheenRoughness: 0.8,
    sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.35),
    clearcoat: brillo,
    clearcoatRoughness: 0.6,
    bumpMap: texturaRelieve(),
    bumpScale: 0.5
  });
  cache.set(clave, m);
  return m;
}

export const metal = (color) => new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.3 });
export const brillante = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 });

// Textura con texto (para el chaleco SECURITY, la bolsa de $, etc.)
export function texturaTexto(texto, { fondo = '#151518', tinta = '#f4f1ea', ancho = 256, alto = 96, tam = 46 } = {}) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  const g = c.getContext('2d');
  g.fillStyle = fondo; g.fillRect(0, 0, ancho, alto);
  g.fillStyle = tinta; g.font = `bold ${tam}px Arial, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(texto, ancho / 2, alto / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Rayas (poncho, camiseta de fútbol…)
export function texturaRayas(colores, { vertical = false, n = 8 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const paso = 128 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = colores[i % colores.length];
    if (vertical) g.fillRect(i * paso, 0, paso, 128); else g.fillRect(0, i * paso, 128, paso);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
