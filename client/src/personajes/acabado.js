// acabado.js — El acabado de los personajes: vinilo de coleccionista.
// Cambia los materiales del .glb por uno físico con un poco de terciopelo (sheen), barniz en ojos y gafas,
// y una luz de recorte cálida en el borde de la silueta para que se despeguen del fondo en la taberna oscura.
import * as THREE from 'three';

const BRILLANTES = /ojo|vinilo|gafa|cristal/i;

function conRecorte(material, color, fuerza) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uRecorte = { value: new THREE.Color(color) };
    sh.uniforms.uFuerza = { value: fuerza };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRecorte; uniform float uFuerza;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float borde = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        totalEmissiveRadiance += uRecorte * pow(borde, 3.0) * uFuerza;`);
  };
  material.customProgramCacheKey = () => `recorte-${color}-${fuerza}`;
  return material;
}

/**
 * Da el acabado a un modelo ya cargado (vale para mallas con esqueleto).
 * @param {THREE.Object3D} obj
 * @param {{ recorte?: string, fuerza?: number }} [o]
 */
export function acabado(obj, { recorte = '#ffb36b', fuerza = 0.45 } = {}) {
  const hechos = new Map();
  obj.traverse((m) => {
    if (!m.isMesh || !m.material) return;
    const viejo = m.material;
    if (hechos.has(viejo)) { m.material = hechos.get(viejo); return; }
    const brillo = BRILLANTES.test(viejo.name || '');
    const nuevo = new THREE.MeshPhysicalMaterial({
      name: viejo.name, color: viejo.color, map: viejo.map, vertexColors: viejo.vertexColors, side: viejo.side,
      roughness: brillo ? 0.12 : Math.min(0.75, (viejo.roughness ?? 0.5) + 0.1), metalness: 0,
      sheen: brillo ? 0 : 0.5, sheenRoughness: 0.55, sheenColor: new THREE.Color('#fff1dc'),
      clearcoat: brillo ? 1 : 0.15, clearcoatRoughness: brillo ? 0.05 : 0.5
    });
    conRecorte(nuevo, recorte, brillo ? fuerza * 0.4 : fuerza);
    hechos.set(viejo, nuevo);
    m.material = nuevo;
  });
  return obj;
}
