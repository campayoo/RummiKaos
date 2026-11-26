// prueba.js — Página de prueba: todos los personajes 2D con botones para cada emoción y reacción.
import { Personaje2D, EMOCIONES } from './plastilina2d.js';
import { CATALOGO_2D } from './catalogo2d.js';

const NOMBRE = { neutral: '😐 Neutral', feliz: '😄 Feliz', sospecha: '🤨 Sospecha', miedo: '😰 Miedo', victoria: '🏆 Victoria' };
const lista = document.getElementById('lista');
const barra = document.getElementById('barra');
const personajes = [];

for (const [clave, def] of Object.entries(CATALOGO_2D)) {
  const carta = document.createElement('article');
  carta.className = 'carta';
  carta.innerHTML = `<div class="escena"><div class="vela" style="left:14px"></div><div class="vela" style="right:16px;height:26px"></div><div class="peana"></div></div>
    <h2>${def.nombre}</h2><p>${def.bio}</p><div class="botones"></div>`;
  lista.appendChild(carta);
  const p = new Personaje2D(def, carta.querySelector('.escena'));
  p.clave = clave;
  personajes.push(p);
  const botones = carta.querySelector('.botones');
  const marcar = (b) => { botones.querySelectorAll('button').forEach((x) => x.classList.remove('on')); b.classList.add('on'); };
  EMOCIONES.forEach((e) => {
    const b = document.createElement('button');
    b.textContent = NOMBRE[e];
    if (e === 'neutral') b.classList.add('on');
    b.onclick = () => { p.ponerEmocion(e); marcar(b); };
    botones.appendChild(b);
  });
  const acciones = [['🫨 Empujar', 'b-empujar', () => p.empujar()], ['🚶 Andar', 'b-empujar', () => p.andar(3)], ['🚨 ¡Pillado!', 'b-pillar', () => p.pillar()]];
  for (const [txt, cls, fn] of acciones) { const b = document.createElement('button'); b.textContent = txt; b.className = cls; b.onclick = fn; botones.appendChild(b); }
}

// barra global
EMOCIONES.forEach((e) => {
  const b = document.createElement('button');
  b.textContent = NOMBRE[e];
  b.onclick = () => personajes.forEach((p) => p.ponerEmocion(e));
  barra.appendChild(b);
});
const globales = [
  ['🫨 Terremoto', 'b-empujar', () => personajes.forEach((p, i) => setTimeout(() => p.empujar(), i * 40))],
  ['🚶 Desfile', 'b-empujar', () => personajes.forEach((p) => p.andar(4))],
  ['🚨 ¡Todos pillados!', 'b-pillar', () => personajes.forEach((p, i) => setTimeout(() => p.pillar(), i * 90))],
  ['🎲 Al azar', '', () => personajes.forEach((p) => p.ponerEmocion(EMOCIONES[Math.floor(Math.random() * EMOCIONES.length)]))]
];
for (const [txt, cls, fn] of globales) { const b = document.createElement('button'); b.textContent = txt; b.className = cls; b.onclick = fn; barra.appendChild(b); }
window.personajes = personajes;
