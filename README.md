<div align="center">

# 🎲 RummiKaos

**Rummikub online en 3D, con trampas, minijuegos en 3D cada ronda y eventos sorpresa.**

Siéntate a la mesa con tus amigos (o con bots) y juega una partida de Rummikub de verdad.<br>
Pero aquí puedes esconder fichas en la manga, espiar al de al lado y acusar al tramposo.

[![Pruebas](https://github.com/campayoo/RummiKaos/actions/workflows/pruebas.yml/badge.svg)](https://github.com/campayoo/RummiKaos/actions/workflows/pruebas.yml)
[![Versión](https://img.shields.io/github/v/release/campayoo/RummiKaos?label=versi%C3%B3n&color=ff5a5f)](https://github.com/campayoo/RummiKaos/releases/latest)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-ffc93c)](LICENSE)
![Node 20+](https://img.shields.io/badge/node-%E2%89%A5%2020-34d1bf)

[**📖 Guía y documentación**](https://campayoo.github.io/RummiKaos/) · [**⬇️ Descargar**](https://github.com/campayoo/RummiKaos/releases/latest) · [**📝 Cambios**](CHANGELOG.md)

<img src="docs/img/partida.jpg" alt="Una partida de RummiKaos en la taberna" width="820">

</div>

## ✨ Qué tiene

- 🎲 **Rummikub de verdad**: 106 fichas, grupos, escaleras, comodines y primera bajada de 30 puntos.
- 🤫 **Trampas**: esconde fichas en la manga, espía al vecino y acusa a quien creas que hace trampa.
- 🎉 **Un minijuego en 3D al final de cada ronda** (cuando los 4 habéis jugado tu turno), al estilo de las fiestas de consola, con vuestros personajes: Carrera de mantequilla, Ojo al huevo, ¡Que salte la tostada!, Croqueta caliente, Cuenta patos, Tira y afloja (2 contra 2) y La tarta sorpresa. Los primeros devuelven fichas al pozo y el último roba.
- 🧩 **Mesa cómoda**: al ordenar tu atril, los tríos y escaleras se juntan y los arrastras enteros manteniendo pulsado; si dejas una ficha repetida al lado de su gemela en una escalera, la escalera se parte en dos.
- ⚡ **Eventos sorpresa**: terremoto, apagón, el gato, ronda relámpago y baile.
- 🧑‍🍳 **12 personajes** esculpidos por código, con esqueleto, animaciones y 8 emotes. Su cabeza sigue a tu cámara y los demás ven a quién miras.
- 🍺 **Una taberna llena de cosas** con las que enredar: pelota, gato, gramola, dardos, tele…
- 🤖 **Bots** que juegan con las mismas reglas que tú, para rellenar la mesa.
- 📱 **Ordenador y móvil**: ratón, teclado o pantalla táctil, con tres niveles de calidad gráfica.
- 🛡️ **A prueba de tramposos de verdad**: el servidor decide todo y cada jugador solo recibe sus fichas.

## ▶️ Jugar

Necesitas **[Node.js](https://nodejs.org) 20 o superior**.

```bash
git clone https://github.com/campayoo/RummiKaos.git
cd RummiKaos
npm install
npm start
```

Abre **http://localhost:3000**. En Windows también puedes hacer doble clic en `arrancar_juego.bat`.

1. Elige personaje con las flechas, escribe tu nombre y pulsa **Crear sala**.
2. Comparte el código de 4 letras o pulsa **Copiar enlace**. Tus amigos entran con tu IP, por ejemplo `http://192.168.1.25:3000`, en el mismo wifi.
3. El anfitrión pulsa **Empezar**. Los sitios vacíos los ocupan bots.

<table>
  <tr>
    <td><img src="docs/img/menu.jpg" alt="Menú principal con el selector de personaje"></td>
    <td><img src="docs/img/sala.jpg" alt="Sala de espera con el código de la sala"></td>
  </tr>
  <tr>
    <td><img src="docs/img/mesa.jpg" alt="La mesa vista desde arriba para mover fichas"></td>
    <td><img src="docs/img/guia.jpg" alt="La guía del juego abierta en la pausa"></td>
  </tr>
</table>

## 🎮 Controles

| Acción | Ordenador | Móvil o tablet |
|---|---|---|
| Mirar alrededor | Arrastrar con el ratón | Arrastrar con el dedo |
| Abrir o cerrar la mesa para mover fichas | `V` | Mover fichas |
| Robar o pasar | `D` | Robar / pasar |
| Esconder en la manga | `H` | Esconder |
| Acusar | `A` | Acusar |
| Espiar a la izquierda o a la derecha | `Q` / `E` | ← y → |
| Pulsar en el minijuego | `Espacio` | El botón gigante |
| Elegir tarta en el minijuego | `1` a `5` | Tocar la tarta |
| Mover un grupo entero del atril | Mantener pulsada una ficha con borde turquesa | Igual |
| Emotes | `1` a `8` | 😄 |
| Pausa, guía y ajustes | `Esc` | ☰ |

## 📜 Reglas en un minuto

- Cada jugador empieza con **14 fichas**. Gana quien se queda antes sin ninguna.
- **Grupo**: 3 o 4 fichas del mismo número y distinto color. **Escalera**: 3 o más seguidas del mismo color.
- La **primera bajada** tiene que sumar 30 puntos, solo con fichas tuyas. Después puedes reorganizar toda la mesa.
- **45 segundos por turno**. Al confirmar (✓) tu jugada pasa el turno; si se acaba el tiempo, robas una ficha y pasa el turno.
- **Rondas**: cuando los 4 habéis jugado, minijuego para todos con el reloj parado. 1º devuelve 2 fichas, 2º devuelve 1, 3º nada y 4º roba 1.
- **Manga**: hasta 2 fichas escondidas. **Acusar**: si aciertas, el otro devuelve lo escondido y roba 2; si fallas, robas tú 2.

La guía completa, con un probador de jugadas, está en la **[web de documentación](https://campayoo.github.io/RummiKaos/#guia)** y dentro del juego (botón **❓ Cómo se juega**).

## 🧱 Cómo está hecho

| Parte | Tecnología |
|---|---|
| Servidor | Node.js, Express y Socket.IO |
| Cliente | Three.js y Vite, JavaScript con módulos, sin frameworks |
| Personajes | Escultor propio por campos de distancias, exportado a glTF con esqueleto |
| Pruebas | `node --test` (reglas, partida completa entre bots y validación) |
| Integración continua | GitHub Actions: pruebas, compilación y publicación de la web |

```
client/                 el juego en el navegador
  index.html            todas las pantallas
  public/models/        los 12 personajes (.glb)
  src/                  main, mundo 3D, red, tablero, escena/, fiesta/ (minijuegos 3D) y personajes/
server/                 la partida: salas, reglas, fiesta (minijuegos), caos, bots y validación
herramientas/escultura/ el escultor que genera los personajes
docs/                   la web de GitHub Pages
```

La **[documentación del código](https://campayoo.github.io/RummiKaos/#codigo)** explica la arquitectura, qué pasa en un turno, los mensajes entre el navegador y el servidor, la seguridad y cómo se esculpen los personajes.

### Comandos

| Comando | Qué hace |
|---|---|
| `npm start` | Compila el cliente y arranca el servidor en el puerto 3000 |
| `npm run dev:servidor` y `npm run dev:cliente` | Desarrollo con recarga en caliente (Vite en el puerto 5173) |
| `npm test` | Pruebas |
| `npm run personajes` | Vuelve a esculpir los personajes en `client/public/models/` |

## 🛡️ Seguridad

- **El servidor manda**: reparte, baraja, valida cada jugada y lleva el reloj.
- **Cada jugador solo recibe sus fichas.** Las de los demás nunca salen del servidor.
- **Todo lo que llega se valida**: tipo, tamaño, turno y dueño de cada ficha. Los nombres se limpian.
- **Límite de mensajes por segundo**, y a quien inunda el servidor se le desconecta.
- Cabeceras de seguridad (CSP, `nosniff`, sin iframes ajenos) en todas las respuestas.

## 👤 Autor

Hecho por **[Pablo Campayo Viñes](https://github.com/campayoo)**, 2º de DAM en el IES Abastos (Valencia).

## 📄 Licencia

[MIT](LICENSE) © 2026 Pablo Campayo Viñes. Puedes usar y modificar el código siempre que mantengas el aviso de autoría.

*Rummikub es una marca registrada de Kodkod. RummiKaos es un proyecto de clase sin relación con ella.*
