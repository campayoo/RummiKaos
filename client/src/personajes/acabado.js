// acabado.js — El acabado de los personajes: vinilo de coleccionista.
// Cambia los materiales del .glb por uno físico con un poco de terciopelo (sheen), barniz en ojos y gafas,
// y una luz de recorte en el borde de la silueta para que se despeguen del fondo en la taberna oscura.
//
// Además, cada personaje se puede «mejorar» con acabados que se desbloquean jugando (ver ACABADOS en catalogo.js):
//   original · noche (desaturado, recorte frío) · cromo · oro · neón (cuerpo oscuro con el borde encendido)
// El color se transforma en el shader, así que no hace falta otro modelo por acabado.
import * as THREE from 'three';

const BRILLANTES = /ojo|gafa|cristal|pixel|pantalla/i; // se quedan como están en todos los acabados
const LACADOS = /vinilo/i; // el cuerpo de vinilo: brillante, pero sí cambia de color

// Ajustes de cada acabado: cómo se transforma el color, el material y la luz del borde
export const ESTILOS = {
  original: { modo: 0, recorte: '#ffb36b', fuerza: 0.45 },
  noche: { modo: 1, recorte: '#8fb4ff', fuerza: 0.7, rug: 0.65 },
  cromo: { modo: 2, recorte: '#d8e4ff', fuerza: 0.35, metal: 0.95, rug: 0.18, tinte: '#d9dee8' },
  oro: { modo: 2, recorte: '#ffd27a', fuerza: 0.4, metal: 0.95, rug: 0.22, tinte: '#e8b44a' },
  neon: { modo: 3, recorte: '#2ee6d6', fuerza: 1.6, rug: 0.4, tinte: '#ff3fa4' }
};

function preparar(material, est, brillo) {
  const recorte = new THREE.Color(est.recorte), tinte = new THREE.Color(est.tinte || '#ffffff');
  const fuerza = brillo ? est.fuerza * 0.4 : est.fuerza, modo = brillo ? 0 : est.modo;
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uRecorte = { value: recorte };
    sh.uniforms.uFuerza = { value: fuerza };
    sh.uniforms.uTinte = { value: tinte };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uRecorte; uniform float uFuerza; uniform vec3 uTinte;
        float lumi(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${modo === 1 ? 'diffuseColor.rgb = mix(vec3(lumi(diffuseColor.rgb)), diffuseColor.rgb, 0.45) * 0.72;' : ''}
        ${modo === 2 ? 'diffuseColor.rgb = uTinte * (0.35 + 0.85 * lumi(diffuseColor.rgb));' : ''}
        ${modo === 3 ? 'diffuseColor.rgb = mix(diffuseColor.rgb * 0.16, uTinte * 0.12, 0.3);' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float borde = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        totalEmissiveRadiance += uRecorte * pow(borde, ${modo === 3 ? '2.2' : '3.0'}) * uFuerza;`);
  };
  material.customProgramCacheKey = () => `acabado-${modo}-${est.recorte}-${fuerza}-${est.tinte || ''}`;
  return material;
}

/**
 * Da el acabado a un modelo ya cargado (vale para mallas con esqueleto).
 * @param {THREE.Object3D} obj
 * @param {{ variante?: keyof ESTILOS }} [o]
 */
export function acabado(obj, { variante = 'original' } = {}) {
  const est = ESTILOS[variante] || ESTILOS.original;
  const hechos = new Map();
  obj.traverse((m) => {
    if (!m.isMesh || !m.material) return;
    const viejo = m.material;
    if (hechos.has(viejo)) { m.material = hechos.get(viejo); return; }
    const brillo = BRILLANTES.test(viejo.name || ''), lacado = !brillo && LACADOS.test(viejo.name || '');
    const metal = !brillo && est.metal ? est.metal : 0;
    const nuevo = new THREE.MeshPhysicalMaterial({
      name: viejo.name, color: viejo.color, map: viejo.map, vertexColors: viejo.vertexColors, side: viejo.side,
      emissive: viejo.emissive, emissiveIntensity: viejo.emissiveIntensity ?? 1,
      roughness: brillo ? 0.12 : (est.rug ?? (lacado ? 0.2 : Math.min(0.75, (viejo.roughness ?? 0.5) + 0.1))), metalness: metal,
      sheen: brillo || metal || lacado ? 0 : 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color('#fff1dc'),
      clearcoat: brillo || lacado ? 1 : metal ? 0.6 : 0.15, clearcoatRoughness: brillo ? 0.05 : 0.4
    });
    preparar(nuevo, est, brillo);
    hechos.set(viejo, nuevo);
    m.material = nuevo;
  });
  return obj;
}
