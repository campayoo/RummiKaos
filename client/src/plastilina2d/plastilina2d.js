// plastilina2d.js — Personajes 2D de "plastilina" hechos con SVG (sin imágenes).
//
// Cómo se consigue el aspecto de claymation:
//  · cada pieza se rellena con un degradado radial (brillo arriba a la izquierda, sombra abajo a la derecha);
//  · un filtro SVG (feTurbulence + feDisplacementMap) deforma un poco los bordes, como modelado a mano;
//  · otro ruido fino iluminado (feDiffuseLighting) imprime "huellas" y granito en la superficie;
//  · una sombra interior marca el volumen, y los ojos llevan brillo de barniz.
// El cuerpo está separado en partes (cabeza, ojos, párpados, cejas, boca, torso, brazos, piernas,
// cola, sombrero) que se animan con muelles: respiración, parpadeo, tambaleo "ragdoll" y la
// reacción de "¡PILLADO!".

const SVGNS = 'http://www.w3.org/2000/svg';
export const EMOCIONES = ['neutral', 'feliz', 'sospecha', 'miedo', 'victoria'];

// ======================================================================= utilidades de color
function hexA(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function aHex([r, g, b]) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mezcla(a, b, t) { const A = hexA(a), B = hexA(b); return aHex(A.map((v, i) => v + (B[i] - v) * t)); }
const aclarar = (c, t = 0.3) => mezcla(c, '#ffffff', t);
const oscurecer = (c, t = 0.3) => mezcla(c, '#1a0c08', t);

// ======================================================================= definiciones compartidas (filtros y degradados)
let defs = null;
const degradados = new Map();
function asegurarDefs() {
  if (defs) return defs;
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs>
    <!-- Plastilina: bordes blanditos + granito con relieve + sombra interior -->
    <filter id="pl-arcilla" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="4" result="ondas"/>
      <feDisplacementMap in="SourceGraphic" in2="ondas" scale="3" xChannelSelector="R" yChannelSelector="G" result="blando"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="11" result="grano"/>
      <feDiffuseLighting in="grano" surfaceScale="1.6" diffuseConstant="1.05" lighting-color="#ffffff" result="relieve">
        <feDistantLight azimuth="225" elevation="58"/>
      </feDiffuseLighting>
      <feComponentTransfer in="relieve" result="relieveSuave"><feFuncR type="linear" slope="0.35" intercept="0.72"/><feFuncG type="linear" slope="0.35" intercept="0.72"/><feFuncB type="linear" slope="0.35" intercept="0.72"/></feComponentTransfer>
      <feBlend in="blando" in2="relieveSuave" mode="multiply" result="conGrano"/>
      <feComposite in="conGrano" in2="blando" operator="in" result="pieza"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="difuso"/>
      <feOffset in="difuso" dx="-3" dy="-4" result="desplazado"/>
      <feComposite in="SourceAlpha" in2="desplazado" operator="out" result="borde"/>
      <feFlood flood-color="#2a1006" flood-opacity="0.38"/>
      <feComposite in2="borde" operator="in" result="sombraInterior"/>
      <feComposite in="sombraInterior" in2="blando" operator="in" result="sombraRecortada"/>
      <feMerge><feMergeNode in="pieza"/><feMergeNode in="sombraRecortada"/></feMerge>
    </filter>
    <filter id="pl-sombra" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="pl-brillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>`;
  document.body.prepend(svg);
  defs = svg.querySelector('defs');
  return defs;
}
// Degradado radial de plastilina para un color
function grad(color) {
  asegurarDefs();
  if (degradados.has(color)) return `url(#${degradados.get(color)})`;
  const id = 'pl-g' + degradados.size;
  const g = document.createElementNS(SVGNS, 'radialGradient');
  g.setAttribute('id', id);
  g.setAttribute('cx', '0.36'); g.setAttribute('cy', '0.3'); g.setAttribute('r', '0.85');
  g.innerHTML = `<stop offset="0" stop-color="${aclarar(color, 0.38)}"/><stop offset="0.45" stop-color="${color}"/><stop offset="1" stop-color="${oscurecer(color, 0.45)}"/>`;
  defs.appendChild(g);
  degradados.set(color, id);
  return `url(#${id})`;
}

// ======================================================================= piezas de dibujo
const E = (cx, cy, rx, ry, color, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${grad(color)}" ${extra}/>`;
const C = (cx, cy, r, color, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${grad(color)}" ${extra}/>`;
const P = (d, color, extra = '') => `<path d="${d}" fill="${grad(color)}" ${extra}/>`;
const T = (d, color, w = 4, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const FILTRO = 'filter="url(#pl-arcilla)"';

// Cabeza y orejas según la especie
function dibujarCabeza(d) {
  const piel = d.piel, piel2 = d.piel2 || aclarar(piel, 0.45);
  const { rx, ry } = d.cabeza;
  let o = '';
  // orejas detrás de la cabeza
  const orejas = {
    redondas: () => [-1, 1].map((s) => C(100 + s * rx * 0.78, 98 - ry * 0.72, rx * 0.36, piel) + C(100 + s * rx * 0.78, 98 - ry * 0.72, rx * 0.22, d.orejaDentro || '#f2a0a8')).join(''),
    grandes: () => [-1, 1].map((s) => E(100 + s * rx * 0.95, 98 - ry * 0.55, rx * 0.5, rx * 0.46, piel) + E(100 + s * rx * 0.95, 98 - ry * 0.55, rx * 0.32, rx * 0.3, d.orejaDentro || '#f2a0a8')).join(''),
    puntiagudas: () => [-1, 1].map((s) => P(`M${100 + s * rx * 0.25},${98 - ry * 0.75} Q${100 + s * rx * 0.75},${98 - ry * 1.6} ${100 + s * rx * 0.95},${98 - ry * 0.35} Z`, piel) + P(`M${100 + s * rx * 0.4},${98 - ry * 0.72} Q${100 + s * rx * 0.72},${98 - ry * 1.3} ${100 + s * rx * 0.82},${98 - ry * 0.45} Z`, piel2)).join(''),
    branquias: () => [-1, 1].map((s) => [0, 1, 2].map((k) => P(`M${100 + s * rx * 0.85},${86 + k * 12} q${s * 26},${-10 + k * 6} ${s * 30},${-2 + k * 8} q${s * -10},6 ${s * -30},${6}`, d.branquias || '#ff6f9a')).join('')).join(''),
    ninguna: () => ''
  };
  o += `<g class="orejas" ${FILTRO}>${(orejas[d.orejas] || orejas.ninguna)()}</g>`;
  // cabeza
  let forma = E(100, 98, rx, ry, piel);
  if (d.cabeza.forma === 'pera') forma = P(`M${100 - rx},${98} C${100 - rx},${98 - ry * 1.35} ${100 + rx},${98 - ry * 1.35} ${100 + rx},${98} C${100 + rx * 1.12},${98 + ry * 1.05} ${100 - rx * 1.12},${98 + ry * 1.05} ${100 - rx},${98} Z`, piel);
  let marcas = '';
  if (d.antifaz) marcas += P(`M${100 - rx * 0.95},${88} Q100,${70} ${100 + rx * 0.95},${88} Q${100 + rx * 0.9},${110} 100,${104} Q${100 - rx * 0.9},${110} ${100 - rx * 0.95},${88} Z`, d.antifaz);
  if (d.franja) marcas += E(100, 72, rx * 0.2, ry * 0.75, d.franja);
  if (d.cara) marcas += E(100, 112, rx * 0.72, ry * 0.55, d.cara);
  if (d.manchas) marcas += d.manchas.map(([x, y, r]) => C(100 + x, 98 + y, r, oscurecer(piel, 0.15))).join('');
  // hocicos
  const h = d.hocico;
  let hocico = '';
  if (h === 'morro') hocico = E(100, 120, rx * 0.42, ry * 0.3, piel2) + E(100, 110, 9, 7, d.nariz || '#2a1a18');
  if (h === 'morroLargo') hocico = E(100, 122, rx * 0.36, ry * 0.32, piel) + E(100, 131, rx * 0.3, ry * 0.24, piel2) + E(100, 120, 10, 8, d.nariz || '#ff8fa0');
  if (h === 'pico') hocico = P(`M${100 - 15},${112} Q100,${104} ${100 + 15},${112} Q${100 + 6},${142} 100,${146} Q${100 - 6},${142} ${100 - 15},${112} Z`, d.pico || '#ffb02e');
  if (h === 'picoPato') hocico = E(100, 124, 24, 10, d.pico || '#ff8a2a') + E(100, 132, 20, 7, oscurecer(d.pico || '#ff8a2a', 0.15));
  if (h === 'colmillos') hocico = [-1, 1].map((s) => P(`M${100 + s * 10},${132} q${s * 4},34 ${s * 2},44 q${s * -6},-4 ${s * -10},-42 Z`, '#fbf3e2')).join('') + E(100, 124, rx * 0.46, ry * 0.26, piel2) + E(100, 114, 11, 8, d.nariz || '#3a2422');
  if (h === 'nariz') hocico = E(100, 116, 11 * (d.narizTam || 1), 9 * (d.narizTam || 1), d.nariz || mezcla(piel, '#e05050', 0.35));
  o += `<g class="cabeza-forma" ${FILTRO}>${forma}${marcas}</g>`;
  o += `<g class="hocico" ${FILTRO}>${hocico}</g>`;
  return o;
}

function dibujarCuerpo(d) {
  const torso = d.ropa?.color || d.piel, piel = d.piel;
  let o = '';
  // torso de pera
  o += P('M64,205 C58,170 70,140 100,140 C130,140 142,170 136,205 C134,226 66,226 64,205 Z', d.ropa?.tipo === 'nada' ? piel : torso);
  if (d.barriga) o += E(100, 190, 26, 26, d.barriga);
  const r = d.ropa || {};
  if (r.tipo === 'chaleco') o += P('M70,152 L92,150 L96,218 L72,214 Z', r.chaleco) + P('M130,152 L108,150 L104,218 L128,214 Z', r.chaleco);
  if (r.tipo === 'gabardina') o += P('M64,160 C58,200 56,228 64,236 L96,236 L100,152 Z', r.chaleco) + P('M136,160 C142,200 144,228 136,236 L104,236 L100,152 Z', r.chaleco) + P('M82,148 L100,170 L92,148 Z', oscurecer(r.chaleco, 0.12)) + P('M118,148 L100,170 L108,148 Z', oscurecer(r.chaleco, 0.12));
  if (r.tipo === 'rayas') o += [0, 1, 2, 3].map((k) => `<rect x="66" y="${154 + k * 16}" width="68" height="7" rx="3" fill="${grad(r.raya)}"/>`).join('');
  if (r.tipo === 'tirantes') o += P('M78,150 L84,150 L86,215 L80,215 Z', r.raya) + P('M122,150 L116,150 L114,215 L120,215 Z', r.raya);
  if (r.botones) o += [168, 184, 200].map((y) => C(100, y, 3.2, r.botones)).join('');
  if (r.cinturon) o += `<rect x="64" y="204" width="72" height="9" rx="4" fill="${grad(r.cinturon)}"/>` + `<rect x="94" y="203" width="12" height="11" rx="2" fill="${grad('#e8c03a')}"/>`;
  if (r.texto) o += `<text x="100" y="${r.tipo === 'chaleco' ? 186 : 182}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="11" fill="#f4f1ea" letter-spacing="0.5">${r.texto}</text>`;
  if (r.pajarita) o += P('M100,150 L84,142 L84,160 Z', r.pajarita) + P('M100,150 L116,142 L116,160 Z', r.pajarita) + C(100, 150, 5, r.pajarita);
  if (r.corbata) o += P('M96,150 L104,150 L108,190 L100,200 L92,190 Z', r.corbata);
  if (r.collar) o += P('M74,148 Q100,162 126,148 L126,156 Q100,170 74,156 Z', r.collar);
  return `<g class="torso" ${FILTRO}>${o}</g>`;
}

function dibujarBrazo(d, s) {
  const color = d.manga || d.ropa?.chaleco || d.ropa?.color || d.piel;
  const mano = d.guantes || d.mano || d.piel;
  if (d.brazos === 'alas') return `<g ${FILTRO}>${P(`M0,0 Q${s * 22},14 ${s * 14},44 Q${s * 4},50 ${s * -4},40 Q${s * -2},16 0,0 Z`, d.piel)}${[0, 1, 2].map((k) => P(`M${s * (4 + k * 5)},${38 + k * 2} q${s * 2},10 ${s * -4},12 q${s * -2},-6 0,-12Z`, oscurecer(d.piel, 0.15))).join('')}</g>`;
  if (d.brazos === 'tentaculos') return `<g ${FILTRO}>${P(`M-6,0 Q${s * 30},18 ${s * 18},46 Q${s * 10},58 ${s * 22},54 Q${s * 4},70 ${s * 4},46 Q${s * 10},22 6,0 Z`, d.piel)}${[14, 24, 34].map((y) => C(s * (12 + y * 0.12), y, 2.6, aclarar(d.piel, 0.5))).join('')}</g>`;
  return `<g ${FILTRO}>${P(`M-9,0 C${s * 8},-2 ${s * 14},20 ${s * 10},38 L${s * -2},40 C${s * -6},24 -8,8 -9,0 Z`, color)}${E(s * 5, 44, 12, 11, mano)}${E(s * 13, 38, 5, 6, mano)}</g>`;
}
function dibujarPierna(d) {
  const p = d.pantalon || d.piel, z = d.zapato || oscurecer(d.piel, 0.2);
  if (d.piernas === 'tentaculos') return `<g ${FILTRO}>${P('M-8,0 Q-14,20 -4,30 Q6,36 10,28 Q2,24 6,0 Z', d.piel)}</g>`;
  if (d.piernas === 'patasAve') return `<g ${FILTRO}>${T('M0,0 L0,28', d.pata || '#ff8a2a', 5)}${T('M-10,32 L0,28 L10,32 M0,28 L0,34', d.pata || '#ff8a2a', 4)}</g>`;
  const pie = d.pies || 1;
  return `<g ${FILTRO}>${P('M-9,0 L9,0 L8,26 L-8,26 Z', p)}${E(3 * pie, 30, 15 * pie, 8, z)}</g>`;
}
function dibujarCola(d) {
  if (!d.cola) return '';
  const c = d.colaColor || d.piel;
  const formas = {
    rata: T('M0,0 C30,8 44,-20 58,-6', c, 5),
    zorro: P('M0,0 C20,-30 50,-28 52,-8 C40,-14 22,-6 0,8 Z', c) + P('M40,-22 C48,-24 54,-16 52,-8 C46,-12 42,-14 36,-14 Z', '#ffffff'),
    gato: T('M0,0 C26,0 30,-40 16,-52', c, 9),
    pez: P('M0,0 L30,-16 L26,0 L30,16 Z', c),
    rizo: T('M0,0 C14,-4 16,-18 6,-18 C-2,-18 0,-8 8,-8', c, 5)
  };
  return `<g ${FILTRO}>${formas[d.cola] || ''}</g>`;
}
function dibujarSombrero(d) {
  const h = d.sombrero;
  if (!h) return '';
  const { ry } = d.cabeza;
  const y = 98 - ry * 0.88;
  const c = h.color || '#2a2228';
  const formas = {
    chistera: P(`M70,${y} L130,${y} L126,${y - 4} Q127,${y - 52} 122,${y - 58} L78,${y - 58} Q73,${y - 52} 74,${y - 4} Z`, c) + E(100, y, 46, 8, c) + `<rect x="75" y="${y - 16}" width="50" height="9" fill="${grad(h.cinta || '#8a1f2a')}"/>`,
    fedora: E(100, y + 2, 50, 9, c) + P(`M74,${y} Q72,${y - 34} 100,${y - 38} Q128,${y - 34} 126,${y} Z`, c) + `<rect x="74" y="${y - 10}" width="52" height="7" fill="${grad(h.cinta || '#2a1a10')}"/>`,
    bombin: E(100, y + 2, 44, 8, c) + P(`M72,${y} Q70,${y - 40} 100,${y - 42} Q130,${y - 40} 128,${y} Z`, c) + `<rect x="72" y="${y - 9}" width="56" height="6" fill="${grad(h.cinta || '#8a1f2a')}"/>`,
    gorra: P(`M62,${y + 8} Q62,${y - 30} 100,${y - 32} Q138,${y - 30} 138,${y + 8} Z`, c) + P(`M120,${y + 4} Q150,${y + 2} 156,${y + 12} Q130,${y + 14} 118,${y + 10} Z`, oscurecer(c, 0.1)) + C(100, y - 31, 4, c),
    marinero: E(100, y + 2, 34, 8, '#2a4ab0') + P(`M70,${y} Q70,${y - 20} 100,${y - 22} Q130,${y - 20} 130,${y} Z`, '#f8f8f4'),
    casco: P(`M58,${y + 14} Q58,${y - 36} 100,${y - 38} Q142,${y - 36} 142,${y + 14} Z`, c) + E(100, y + 14, 50, 7, c) + `<rect x="96" y="${y - 38}" width="8" height="50" rx="4" fill="${grad(aclarar(c, 0.2))}"/>`
  };
  return `<g ${FILTRO}>${formas[h.tipo] || ''}</g>`;
}
function dibujarObjeto(d) {
  const formas = {
    cartas: [0, 1, 2].map((k) => `<rect x="${-8 + k * 6}" y="${-14 - k * 2}" width="18" height="26" rx="3" fill="${k % 2 ? '#e8524a' : '#fff7e8'}" stroke="#3b1f0e" stroke-width="1.2" transform="rotate(${-20 + k * 18})"/>`).join(''),
    bolsa: `<g ${FILTRO}>${E(0, 0, 15, 16, '#d8c39a')}${E(0, -15, 6, 4, '#b89a6a')}</g><text x="0" y="6" text-anchor="middle" font-family="Arial Black" font-size="15" fill="#3a2a10">$</text>`,
    dado: `<g ${FILTRO}><rect x="-11" y="-11" width="22" height="22" rx="5" fill="${grad('#fbf6ea')}"/></g>${[[-5, -5], [5, 5], [0, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#e8413a"/>`).join('')}`,
    fichas: [0, 1, 2, 3].map((k) => `<ellipse cx="0" cy="${-k * 5}" rx="12" ry="5" fill="${['#e8413a', '#3c7bf0', '#2f9e63', '#ffc93c'][k]}" stroke="#3b1f0e" stroke-width="1"/>`).join(''),
    batido: `<g ${FILTRO}><rect x="-8" y="-24" width="16" height="30" rx="4" fill="${grad('#ff6fa8')}"/></g>`,
    patatas: `<g ${FILTRO}><rect x="-11" y="-6" width="22" height="20" rx="3" fill="${grad('#e8413a')}"/></g>${[-6, -2, 2, 6].map((x, i) => `<rect x="${x - 1.5}" y="${-18 + (i % 2) * 3}" width="3" height="14" rx="1" fill="#ffd23f"/>`).join('')}`
  };
  return formas[d.objeto] || '';
}

// Bocas: una por expresión (se cruzan con un pequeño "aplastón")
function dibujarBocas(d) {
  const tinta = '#3a0e10', lengua = '#ff7f8a', diente = '#fffaf0';
  const ancho = d.boca?.ancho || 1;
  const a = (v) => v * ancho;
  const bocas = {
    neutral: T(`M${a(-12)},0 Q0,3 ${a(12)},0`, tinta, 4.5),
    feliz: `<path d="M${a(-17)},-4 Q0,${22} ${a(17)},-4 Q0,4 ${a(-17)},-4 Z" fill="${tinta}"/><ellipse cx="0" cy="9" rx="${a(8)}" ry="5" fill="${lengua}"/>`,
    sospecha: T(`M${a(-12)},3 Q${a(2)},5 ${a(14)},-5`, tinta, 4.5),
    miedo: `<ellipse cx="0" cy="4" rx="${a(11)}" ry="14" fill="${tinta}"/><rect x="${a(-8)}" y="-9" width="${a(16)}" height="6" rx="2" fill="${diente}"/><ellipse cx="0" cy="13" rx="${a(6)}" ry="3.5" fill="${lengua}"/>`,
    victoria: `<path d="M${a(-22)},-6 Q0,${30} ${a(22)},-6 Q0,6 ${a(-22)},-6 Z" fill="${tinta}"/><path d="M${a(-17)},-3 Q0,2 ${a(17)},-3 L${a(16)},2 Q0,6 ${a(-16)},2 Z" fill="${diente}"/><ellipse cx="0" cy="13" rx="${a(10)}" ry="6" fill="${lengua}"/>`
  };
  return EMOCIONES.map((e) => `<g class="boca boca-${e}" style="opacity:${e === 'neutral' ? 1 : 0}">${bocas[e]}</g>`).join('');
}

function dibujarOjo(d, s) {
  const r = d.ojos?.tam || 13;
  const iris = d.ojos?.iris || '#7b5a2e';
  const id = `pl-ojo-${d._id}-${s < 0 ? 'i' : 'd'}`;
  const lid = d.parpado || d.piel;
  return `<g class="ojo">
    <clipPath id="${id}"><ellipse cx="0" cy="0" rx="${r}" ry="${r * 1.12}"/></clipPath>
    <ellipse cx="0" cy="0" rx="${r}" ry="${r * 1.12}" fill="${grad('#fbf8f0')}"/>
    <g clip-path="url(#${id})">
      <g class="iris"><circle r="${r * 0.58}" fill="${grad(iris)}"/><circle r="${r * 0.32}" fill="#111014"/><circle cx="${-r * 0.22}" cy="${-r * 0.25}" r="${r * 0.15}" fill="#ffffff"/><circle cx="${r * 0.2}" cy="${r * 0.18}" r="${r * 0.07}" fill="#ffffff"/></g>
      <rect class="parpado" x="${-r - 2}" y="${-r * 1.12 - 2}" width="${r * 2 + 4}" height="${r * 2.4}" fill="${grad(lid)}" transform="translate(0,${-r * 2.4})"/>
      <rect class="parpado-inf" x="${-r - 2}" y="${r * 1.12 - 2}" width="${r * 2 + 4}" height="${r * 2.4}" fill="${grad(lid)}"/>
    </g>
    <ellipse cx="0" cy="0" rx="${r}" ry="${r * 1.12}" fill="none" stroke="${oscurecer(lid, 0.35)}" stroke-width="1.6"/>
    <ellipse cx="${-r * 0.35}" cy="${-r * 0.55}" rx="${r * 0.32}" ry="${r * 0.18}" fill="#ffffff" opacity="0.7" filter="url(#pl-brillo)"/>
    <path class="ojo-feliz" d="M${-r * 0.85},${r * 0.2} Q0,${-r * 0.9} ${r * 0.85},${r * 0.2}" fill="none" stroke="#2a1010" stroke-width="4" stroke-linecap="round" opacity="0"/>
  </g>`;
}

// ======================================================================= personaje
let contador = 0;

export class Personaje2D {
  /** @param {object} def ficha del catálogo  @param {HTMLElement} contenedor */
  constructor(def, contenedor) {
    asegurarDefs();
    this.def = { ...def, _id: ++contador };
    const d = this.def;
    const el = document.createElementNS(SVGNS, 'svg');
    el.setAttribute('viewBox', '0 -10 200 270');
    el.setAttribute('class', 'plastilina2d');
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', d.nombre);
    const ojoY = d.ojos?.y ?? 92, ojoX = d.ojos?.sep ?? 20;
    const bocaY = d.boca?.y ?? 130;
    const cejaColor = d.cejas || oscurecer(d.piel, 0.55);
    el.innerHTML = `
      <ellipse class="sombra-suelo" cx="100" cy="246" rx="46" ry="9" fill="#1a0c06" opacity="0.45" filter="url(#pl-sombra)"/>
      <g class="raiz">
        <g class="cola" transform="translate(126,212)">${dibujarCola(d)}</g>
        <g class="pierna pierna-i" transform="translate(86,212)">${dibujarPierna(d)}</g>
        <g class="pierna pierna-d" transform="translate(114,212)">${dibujarPierna(d)}</g>
        <g class="cuerpo">
          <g class="brazo brazo-i" transform="translate(68,154)">${dibujarBrazo(d, -1)}</g>
          ${dibujarCuerpo(d)}
          <g class="cabeza">
            ${dibujarCabeza(d)}
            <g class="mejillas" opacity="0">${[-1, 1].map((s) => `<ellipse cx="${100 + s * (ojoX + 16)}" cy="${ojoY + 24}" rx="10" ry="6" fill="#ff5a6a" opacity="0.45" filter="url(#pl-brillo)"/>`).join('')}</g>
            <g class="ojo-i" transform="translate(${100 - ojoX},${ojoY})">${dibujarOjo(d, -1)}</g>
            <g class="ojo-d" transform="translate(${100 + ojoX},${ojoY})">${dibujarOjo(d, 1)}</g>
            ${d.gafas === 'sol' ? `<g class="gafas" ${FILTRO}>${E(100 - ojoX, ojoY, 17, 13, '#1a1a1e')}${E(100 + ojoX, ojoY, 17, 13, '#1a1a1e')}<rect x="${100 - 6}" y="${ojoY - 4}" width="12" height="4" fill="#1a1a1e"/></g>` : ''}
            ${d.gafas === 'monoculo' ? `<circle cx="${100 + ojoX}" cy="${ojoY}" r="17" fill="none" stroke="${grad('#e0b43a')}" stroke-width="3.5"/>${T(`M${100 + ojoX + 12},${ojoY + 12} Q${100 + ojoX + 26},${ojoY + 40} ${100 + ojoX + 10},${ojoY + 70}`, '#c9a23a', 1.5)}` : ''}
            ${d.gafas === 'parche' ? `<g ${FILTRO}>${E(100 + ojoX, ojoY, 16, 15, '#151316')}</g>${T(`M${100 + ojoX - 16},${ojoY - 6} L${100 - d.cabeza.rx},${ojoY - 26} M${100 + ojoX + 14},${ojoY - 8} L${100 + d.cabeza.rx},${ojoY - 14}`, '#151316', 3)}` : ''}
            <g class="ceja ceja-i" transform="translate(${100 - ojoX},${ojoY - (d.ojos?.tam || 13) - 9})"><rect x="-12" y="-3.5" width="24" height="7" rx="3.5" fill="${grad(cejaColor)}"/></g>
            <g class="ceja ceja-d" transform="translate(${100 + ojoX},${ojoY - (d.ojos?.tam || 13) - 9})"><rect x="-12" y="-3.5" width="24" height="7" rx="3.5" fill="${grad(cejaColor)}"/></g>
            ${d.bigote ? `<g class="bigote" ${FILTRO}>${P(`M100,${bocaY - 10} C88,${bocaY - 18} 66,${bocaY - 18} 56,${bocaY - 2} C50,${bocaY + 6} 44,${bocaY - 2} 46,${bocaY - 10} C50,${bocaY - 2} 58,${bocaY - 22} 80,${bocaY - 20} C90,${bocaY - 19} 96,${bocaY - 16} 100,${bocaY - 14} Z`, d.bigote)}${P(`M100,${bocaY - 10} C112,${bocaY - 18} 134,${bocaY - 18} 144,${bocaY - 2} C150,${bocaY + 6} 156,${bocaY - 2} 154,${bocaY - 10} C150,${bocaY - 2} 142,${bocaY - 22} 120,${bocaY - 20} C110,${bocaY - 19} 104,${bocaY - 16} 100,${bocaY - 14} Z`, d.bigote)}</g>` : ''}
            <g class="bocas" transform="translate(100,${bocaY})">${dibujarBocas(d)}</g>
            <g class="sudor" opacity="0">${[[-1, 0], [1, 0.3]].map(([s, dl]) => `<path class="gota" d="M0,-8 Q7,3 0,8 Q-7,3 0,-8 Z" fill="#9fdcff" stroke="#4aa8e0" stroke-width="1" transform="translate(${100 + s * (d.cabeza.rx * 0.82)},${ojoY - 18 + dl * 10})"/>`).join('')}</g>
            <g class="sombrero">${dibujarSombrero(d)}</g>
          </g>
          <g class="brazo brazo-d" transform="translate(132,154)">${dibujarBrazo(d, 1)}<g class="objeto" transform="translate(8,50)">${dibujarObjeto(d)}</g></g>
        </g>
        <g class="bocadillo" opacity="0" transform="translate(100,-4)"><path d="M-46,-14 Q-48,-30 -30,-30 L30,-30 Q48,-30 46,-14 Q48,2 30,2 L8,2 L0,12 L-6,2 L-30,2 Q-48,2 -46,-14 Z" fill="#fff7e6" stroke="#3b1f0e" stroke-width="2.5"/><text x="0" y="-9" text-anchor="middle" font-family="Bungee, Arial Black, Arial" font-size="13" fill="#e8413a">¡PILLADO!</text></g>
      </g>`;
    contenedor.appendChild(el);
    this.el = el;
    const q = (s) => el.querySelector(s);
    this.p = {
      raiz: q('.raiz'), cuerpo: q('.cuerpo'), cabeza: q('.cabeza'), sombra: q('.sombra-suelo'),
      brazoI: q('.brazo-i'), brazoD: q('.brazo-d'), piernaI: q('.pierna-i'), piernaD: q('.pierna-d'), cola: q('.cola'),
      cejaI: q('.ceja-i'), cejaD: q('.ceja-d'), ojoI: q('.ojo-i'), ojoD: q('.ojo-d'), sombrero: q('.sombrero'), orejas: q('.orejas'),
      irisI: q('.ojo-i .iris'), irisD: q('.ojo-d .iris'), lidI: q('.ojo-i .parpado'), lidD: q('.ojo-d .parpado'), lidIi: q('.ojo-i .parpado-inf'), lidDi: q('.ojo-d .parpado-inf'),
      felizI: q('.ojo-i .ojo-feliz'), felizD: q('.ojo-d .ojo-feliz'),
      bocas: Object.fromEntries(EMOCIONES.map((e) => [e, q('.boca-' + e)])), bocasG: q('.bocas'),
      sudor: q('.sudor'), mejillas: q('.mejillas'), bocadillo: q('.bocadillo')
    };
    this.ojoX = ojoX; this.ojoY = ojoY; this.bocaY = bocaY; this.r = d.ojos?.tam || 13;
    // estado de la animación
    this.emocion = 'neutral';
    this.fase = Math.random() * 10;
    this.t = 0;
    this.parpadeo = 2 + Math.random() * 3;
    this.cierre = 0;
    this.mirada = { x: 0, y: 0, tx: 0, ty: 0, t: 0 };
    // muelles (valor, velocidad)
    const M = () => ({ x: 0, v: 0 });
    this.m = { x: M(), y: M(), inclina: M(), cabeza: M(), brazoI: M(), brazoD: M(), sombrero: M(), aplasta: M(), boca: M(), sacudida: M() };
    this.objetivoX = 0;
    this.pillado = 0;
    this.andando = 0;
    this.arrastre = null;
    this.ponerEmocion('neutral');
    this.activarArrastre();
    Personaje2D.todos.add(this);
    Personaje2D.arrancar();
  }

  // ---------------- API ----------------
  ponerEmocion(e) {
    if (!EMOCIONES.includes(e)) return;
    if (e !== this.emocion) { this.m.boca.v -= 8; this.m.aplasta.v += 3; }
    this.emocion = e;
    for (const [k, g] of Object.entries(this.p.bocas)) g.style.opacity = k === e ? 1 : 0;
    const feliz = e === 'victoria';
    [this.p.felizI, this.p.felizD].forEach((x) => x.setAttribute('opacity', feliz ? 1 : 0));
    this.el.querySelectorAll('.ojo > ellipse, .ojo > g').forEach((x) => { x.style.opacity = feliz ? 0 : 1; });
    this.p.mejillas.setAttribute('opacity', e === 'feliz' || e === 'victoria' ? 1 : 0);
  }
  /** Empujón: tambaleo tipo ragdoll */
  empujar(fuerza = (Math.random() < 0.5 ? -1 : 1) * 220) { this.m.x.v += fuerza; this.m.inclina.v -= fuerza * 0.012; this.m.cabeza.v += fuerza * 0.02; this.m.brazoI.v += fuerza * 0.03; this.m.brazoD.v += fuerza * 0.03; this.m.sombrero.v -= fuerza * 0.025; }
  /** Darse un paseo de lado a lado (las extremidades se bambolean) */
  andar(segundos = 3) { this.andando = segundos; }
  /** Reacción al pillarle una mentira */
  pillar() {
    this.antesDePillado = this.pillado > 0 ? this.antesDePillado : this.emocion;
    this.pillado = 1.9;
    this.ponerEmocion('miedo');
    this.m.y.v -= 330; this.m.aplasta.v -= 6; this.m.sombrero.v += 14; this.m.cabeza.v -= 6;
    this.m.brazoI.v -= 30; this.m.brazoD.v += 30;
  }
  destruir() { Personaje2D.todos.delete(this); this.el.remove(); }

  // Agarrar y lanzar con el ratón o el dedo
  activarArrastre() {
    this.el.addEventListener('pointerdown', (e) => {
      const r = this.el.getBoundingClientRect();
      this.arrastre = { x0: e.clientX, y0: e.clientY, bx: this.m.x.x, by: this.m.y.x, escala: 270 / r.height, ult: e.clientX, vel: 0 };
      this.el.setPointerCapture(e.pointerId);
      this.m.aplasta.v += 4;
    });
    this.el.addEventListener('pointermove', (e) => {
      const a = this.arrastre;
      if (!a) return;
      const nx = a.bx + (e.clientX - a.x0) * a.escala, ny = a.by + (e.clientY - a.y0) * a.escala;
      const dx = nx - this.m.x.x;
      this.m.x.v = dx * 30; this.m.x.x = nx; this.m.y.x = Math.min(0, ny); this.m.y.v = 0;
      a.vel = (e.clientX - a.ult) * a.escala * 60; a.ult = e.clientX;
    });
    const soltar = () => { if (!this.arrastre) return; this.m.x.v = this.arrastre.vel; this.arrastre = null; };
    this.el.addEventListener('pointerup', soltar);
    this.el.addEventListener('pointercancel', soltar);
  }

  // ---------------- animación ----------------
  muelle(m, objetivo, k, c, dt) { m.v += (k * (objetivo - m.x) - c * m.v) * dt; m.x += m.v * dt; }

  update(dt) {
    this.t += dt;
    const t = this.t + this.fase, m = this.m, e = this.emocion;
    // paseo
    if (this.andando > 0) { this.andando -= dt; this.objetivoX = Math.sin(this.t * 1.6) * 38; } else this.objetivoX = 0;
    if (!this.arrastre) {
      this.muelle(m.x, this.objetivoX, 60, 9, dt);
      // gravedad con rebote
      m.y.v += 1400 * dt; m.y.x += m.y.v * dt;
      if (m.y.x > 0) { m.y.x = 0; if (m.y.v > 120) { m.aplasta.v -= m.y.v * 0.025; m.y.v *= -0.35; } else m.y.v = 0; }
    }
    const vx = m.x.v;
    const enAire = m.y.x < -2;
    // ragdoll: el cuerpo se inclina contra la velocidad y cabeza/brazos/sombrero van con retraso
    const miedo = e === 'miedo';
    const temblor = miedo ? Math.sin(t * 55) * 1.6 : 0;
    this.muelle(m.inclina, -vx * 0.045 + (e === 'sospecha' ? 4 : 0), 90, 10, dt);
    this.muelle(m.cabeza, -vx * 0.06 + Math.sin(t * 1.3) * 2.5 + (e === 'sospecha' ? -8 : 0) + (e === 'victoria' ? Math.sin(t * 9) * 6 : 0), 70, 8, dt);
    this.muelle(m.sombrero, -vx * 0.08 + (enAire ? -10 : 0), 40, 5, dt);
    const brazos = {
      neutral: [8 + Math.sin(t * 1.6) * 3, -8 - Math.sin(t * 1.6) * 3],
      feliz: [20, -25 + Math.sin(t * 8) * 25],
      sospecha: [10, -105],
      miedo: [118 + Math.sin(t * 30) * 12, -118 - Math.sin(t * 31) * 12],
      victoria: [128 + Math.sin(t * 7) * 10, -128 + Math.sin(t * 7) * 10]
    }[e];
    const balanceo = this.andando > 0 ? Math.sin(this.t * 10) * 30 : 0;
    this.muelle(m.brazoI, brazos[0] + vx * 0.12 + balanceo + (enAire ? 40 : 0), 60, 7, dt);
    this.muelle(m.brazoD, brazos[1] + vx * 0.12 - balanceo - (enAire ? 40 : 0), 60, 7, dt);
    this.muelle(m.aplasta, 0, 140, 9, dt);
    this.muelle(m.boca, 0, 160, 10, dt);
    // pillado: sacudida y bocadillo
    if (this.pillado > 0) {
      this.pillado -= dt;
      if (this.pillado <= 0) this.ponerEmocion(this.antesDePillado || 'neutral');
    }
    const pill = Math.max(0, this.pillado);
    const sacude = pill > 0 ? Math.sin(this.t * 60) * 4 * Math.min(1, pill) : 0;
    // respiración + aplastar/estirar
    const resp = 1 + Math.sin(t * 2.2) * 0.018;
    const sq = 1 + m.aplasta.x * 0.04;
    const P_ = this.p;
    P_.raiz.setAttribute('transform', `translate(${m.x.x + sacude + temblor},${m.y.x}) translate(100,240) scale(${1 / sq},${sq}) translate(-100,-240)`);
    P_.cuerpo.setAttribute('transform', `rotate(${m.inclina.x},100,236) translate(100,212) scale(1,${resp}) translate(-100,-212)`);
    P_.cabeza.setAttribute('transform', `rotate(${m.cabeza.x},100,140) translate(0,${Math.sin(t * 2.2) * 1.2 - (pill > 0 ? 6 : 0)})`);
    P_.brazoI.setAttribute('transform', `translate(68,154) rotate(${m.brazoI.x})`);
    P_.brazoD.setAttribute('transform', `translate(132,154) rotate(${m.brazoD.x})`);
    P_.sombrero.setAttribute('transform', `rotate(${m.sombrero.x},100,60) translate(0,${pill > 1.4 ? -16 * (pill - 1.4) / 0.5 : 0})`);
    if (P_.orejas) P_.orejas.setAttribute('transform', `rotate(${-m.cabeza.x * 0.3},100,98)`);
    const paso = this.andando > 0 || Math.abs(vx) > 40 ? Math.sin(this.t * 12) * 22 : 0;
    P_.piernaI.setAttribute('transform', `translate(86,212) rotate(${paso + (enAire ? 18 : 0)})`);
    P_.piernaD.setAttribute('transform', `translate(114,212) rotate(${-paso - (enAire ? 18 : 0)})`);
    P_.cola.setAttribute('transform', `translate(126,212) rotate(${Math.sin(t * (e === 'feliz' || e === 'victoria' ? 12 : 2)) * (e === 'feliz' || e === 'victoria' ? 18 : 6) - vx * 0.05})`);
    P_.sombra.setAttribute('rx', String(46 * (1 + m.y.x / 500)));
    P_.sombra.setAttribute('cx', String(100 + m.x.x));
    P_.bocasG.setAttribute('transform', `translate(100,${this.bocaY}) scale(${1 - m.boca.x * 0.03},${1 + m.boca.x * 0.05})`);
    // cejas
    const cejas = { neutral: [0, 0, 0], feliz: [-4, -10, 10], sospecha: [3, 16, 22], miedo: [-7, -22, 22], victoria: [-6, -14, 14] }[e];
    const r = this.r;
    P_.cejaI.setAttribute('transform', `translate(${100 - this.ojoX},${this.ojoY - r - 9 + cejas[0] - (e === 'sospecha' ? -2 : 0)}) rotate(${cejas[1]})`);
    P_.cejaD.setAttribute('transform', `translate(${100 + this.ojoX},${this.ojoY - r - 9 + cejas[0] + (e === 'sospecha' ? -6 : 0)}) rotate(${e === 'sospecha' ? -6 : cejas[2]})`);
    // ojos: mirada, parpadeo, sospecha entrecerrada, susto con ojos saltones
    this.mirada.t -= dt;
    if (this.mirada.t <= 0) { this.mirada.t = 0.6 + Math.random() * 1.8; this.mirada.tx = (Math.random() - 0.5) * r * 0.7; this.mirada.ty = (Math.random() - 0.5) * r * 0.4; }
    if (e === 'sospecha') { this.mirada.tx = r * 0.45 * Math.sign(Math.sin(this.t * 0.7) || 1); this.mirada.ty = 0; }
    this.mirada.x += (this.mirada.tx - this.mirada.x) * Math.min(1, dt * 12);
    this.mirada.y += (this.mirada.ty - this.mirada.y) * Math.min(1, dt * 12);
    this.parpadeo -= dt;
    if (this.parpadeo <= 0) { this.cierre = 1; this.parpadeo = 2 + Math.random() * 3.5; }
    this.cierre = Math.max(0, this.cierre - dt * 7);
    const base = { neutral: 0.18, feliz: 0.1, sospecha: 0.55, miedo: 0, victoria: 0 }[e];
    const inferior = e === 'sospecha' ? 0.25 : e === 'feliz' ? 0.18 : 0;
    const cierre = Math.max(base, Math.sin(this.cierre * Math.PI) > 0.01 ? 1 - Math.abs(this.cierre * 2 - 1) : 0);
    const pupila = miedo ? 0.62 : 1;
    const salto = pill > 0 ? 1.35 : 1;
    for (const [ojo, iris, lid, lidI, x] of [[P_.ojoI, P_.irisI, P_.lidI, P_.lidIi, 100 - this.ojoX], [P_.ojoD, P_.irisD, P_.lidD, P_.lidDi, 100 + this.ojoX]]) {
      ojo.setAttribute('transform', `translate(${x},${this.ojoY}) scale(${salto})`);
      iris.setAttribute('transform', `translate(${this.mirada.x + (miedo ? Math.sin(this.t * 40) : 0)},${this.mirada.y}) scale(${pupila})`);
      lid.setAttribute('transform', `translate(0,${-r * 2.4 + cierre * r * 2.3})`);
      lidI.setAttribute('transform', `translate(0,${-inferior * r * 1.2})`);
    }
    // sudor que cae cuando hay miedo
    P_.sudor.setAttribute('opacity', miedo ? 1 : 0);
    if (miedo) P_.sudor.setAttribute('transform', `translate(0,${(this.t * 40) % 24})`);
    // bocadillo de pillado
    P_.bocadillo.setAttribute('opacity', pill > 0 ? Math.min(1, pill * 3) : 0);
    P_.bocadillo.setAttribute('transform', `translate(100,${-4 - Math.max(0, pill - 1.5) * 30}) scale(${pill > 0 ? 1 + Math.sin(this.t * 20) * 0.04 : 1})`);
  }

  static arrancar() {
    if (Personaje2D.bucle) return;
    let ultimo = performance.now();
    const paso = (ahora) => {
      const dt = Math.min(0.05, (ahora - ultimo) / 1000);
      ultimo = ahora;
      for (const p of Personaje2D.todos) p.update(dt);
      Personaje2D.bucle = requestAnimationFrame(paso);
    };
    Personaje2D.bucle = requestAnimationFrame(paso);
  }
}
Personaje2D.todos = new Set();
Personaje2D.bucle = null;
