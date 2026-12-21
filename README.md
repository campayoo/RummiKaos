<div align="center">

<img src="docs/img/portada.jpg" alt="La taberna de RummiKaos en primera persona: la mesa verde, el atril con las fichas y un rival al otro lado" width="900">

# RummiKaos

**Rummikub en 3D con trampas, para cuatro, en el navegador.**
Esconde fichas, espía al de al lado, acusa al tramposo y, cada ronda, juégatela en un minijuego.

[![Pruebas](https://github.com/campayoo/RummiKaos/actions/workflows/pruebas.yml/badge.svg)](https://github.com/campayoo/RummiKaos/actions/workflows/pruebas.yml)
[![Versión](https://img.shields.io/github/v/release/campayoo/RummiKaos?label=versi%C3%B3n&color=e3a33b)](https://github.com/campayoo/RummiKaos/releases/latest)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-3a9a91)](LICENSE)
![Node 20+](https://img.shields.io/badge/node-%E2%89%A5%2020-555)
![Three.js](https://img.shields.io/badge/Three.js-r170-1b1712)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-1b1712)

**[Guía y documentación](https://campayoo.github.io/RummiKaos/)** · [Descargar](https://github.com/campayoo/RummiKaos/releases/latest) · [Empezar](#empezar) · [Cómo está hecho](#cómo-está-hecho) · [Cambios](CHANGELOG.md)

</div>

---

<div align="center">
<img src="docs/img/partida.gif" alt="Una ronda de RummiKaos: se reparten las fichas volando, se juega, sale la ruleta de minijuegos, la pantalla de instrucciones con «¡Listo!», la cuenta atrás, Caza topos y el podio" width="720">
<br><sub>Una ronda entera: reparto, turno, ruleta, instrucciones, Caza topos y podio.</sub>
</div>

## Qué es

Un Rummikub de verdad (106 fichas, grupos, escaleras, comodines y primera bajada de 30) jugado en primera persona, sentado a la mesa de una taberna de noche con otros tres jugadores o bots.

La gracia está en lo que no dicen las reglas: puedes **esconder fichas en la manga**, **inclinarte para ver las del vecino** o **acusar** a quien creas que hace trampa. Cada personaje gira la cabeza hacia donde mira su jugador, así que los demás ven a quién vigilas… y quién te vigila a ti.

## Lo que lo hace distinto

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/partida.jpg" alt="La mesa de la taberna con el atril y los rivales"><br><b>Trampas a la vista.</b> Esconder, espiar y acusar son parte del juego, y se notan: la cabeza de tu personaje te delata.</td>
    <td width="50%" valign="top"><img src="docs/img/instrucciones.jpg" alt="Pantalla de instrucciones de Caza topos con la vista previa y los cuatro jugadores"><br><b>32 minijuegos entre rondas.</b> Antes de cada uno, su pantalla de instrucciones con vista previa, mando animado y «¡Listo!» de cada jugador.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/img/catalogo.jpg" alt="Catálogo de personajes con el escaparate 3D y los acabados"><br><b>80 personajes que se mejoran.</b> Esculpidos por código con su esqueleto. Jugando ganas puntos de taberna para acabados de noche, cromo, oro o neón.</td>
    <td valign="top"><img src="docs/img/diana.jpg" alt="Diana: cuatro mirillas de colores sobre una diana gigante"><br><b>Multijugador justo.</b> El servidor manda: valida cada jugada, cada uno recibe solo lo suyo y los minijuegos de reflejos no dependen del ping.</td>
  </tr>
</table>

<details>
<summary><b>Los 80 personajes</b></summary>
<br>
<img src="docs/img/reparto.jpg" alt="Los 80 personajes de RummiKaos" width="860">
</details>

## Cómo se juega

| | |
|---|---|
| **Objetivo** | Quedarte sin fichas en el atril antes que nadie. Empiezas con 14. |
| **Tu turno** | 45 segundos. Bajas jugadas y confirmas (✓), o robas del pozo. Al confirmar, pasa el turno. |
| **Jugadas** | Grupo: 3 o 4 del mismo número y distinto color. Escalera: 3 o más seguidas del mismo color. La primera bajada suma 30 con fichas tuyas; después puedes rehacer toda la mesa. |
| **La manga** | Esconde hasta 2 fichas. El contador público las sigue contando, así que nadie lo nota por los números. Quien te esté mirando en ese momento puede verte. |
| **Acusar** | Una vez por turno. Si el acusado tenía algo en la manga, lo devuelve y roba 2. Si era inocente, robas tú 2. |
| **Espiar** | Te inclinas un momento y ves 2 fichas del vecino. Todos ven cómo te inclinas. |
| **Última palabra** | Quien vacía el atril no gana al momento: los demás tienen 8 segundos para acusarle. Si escondía fichas y le pillan, sigue la partida. Si nadie le pilla, gana aunque las tuviera en la manga. |
| **Rondas** | Cuando los cuatro han jugado, minijuego. El reloj del turno se para y después el turno empieza entero. |
| **Premios** | 1º devuelve 2 fichas al pozo, 2º devuelve 1, 3º se queda igual y 4º roba 1. En el 2 contra 2, los que ganan devuelven 1 y los que pierden roban 1. Un minijuego nunca te deja sin fichas. |
| **Pelea** | Mantén el clic derecho sobre la pelota o cualquier objeto para cogerlo, apunta y suelta para lanzarlo (cuanto más lo mantienes, más fuerte). <kbd>F</kbd> o clic derecho sobre alguien para darle un puñetazo. No cambia la partida; sirve para picarse. |
| **Acabados** | Jugar suma puntos de taberna (2 por partida, 5 si ganas, 1 por minijuego ganado y 1 por pillar a un tramposo). Con ellos se desbloquean acabados para cualquier personaje: noche (4), cromo (10), oro (20) y neón (35). Se eligen en el catálogo y los demás te ven con él. |
| **Eventos** | De vez en cuando: terremoto (todos pasan una ficha a la izquierda), apagón, el gato, ronda relámpago y baile. |

## Isla Fiesta: el modo tablero

![La isla: el pueblo y el puerto al sur, el faro sobre el cabo, los molinos, el río con su puente rojo y el volcán en el centro](docs/img/isla.jpg)

El segundo modo de juego, al estilo de los tableros de fiesta de consola. El anfitrión lo elige en la sala, con su duración: **corta** (8 rondas, un dado más cada ronda), **normal** (12) o **larga** (16).

**La isla.** Unas 117 casillas desde la plaza del pueblo, junto al puerto, hasta la cima del volcán. El camino pasa por las colinas de los molinos, el bosque, el río y la playa, y sube en espiral por el volcán.

**Los cruces.** En dos sitios el camino se divide y cada jugador elige:
- en las colinas: el atajo de los molinos (corto, con cañón y peligros) o la costa (larga y tranquila);
- en el río: el puente rojo (corto y arriesgado) o la playa (larga, con tienda y cofres).

**Cada ronda:**
1. **Votación.** Salen tres minijuegos y cada uno vota el suyo. Gana el más votado; solo si hay empate gira una ruleta entre los tres.
2. **Minijuego.** El 1º tira 3 dados, el 2º tira 2, el 3º y el 4º tiran 1. Si empatáis, mismo puesto y mismos dados.
3. **Tiradas.** Antes de tirar puedes usar un objeto. Los dados salen encima de la cabeza y un contador marca las casillas que quedan.
4. **Duelos.** Si caes en la casilla de otro, minijuego 1 contra 1: el que gana avanza 3 y el otro retrocede 3.

**Retos especiales:**
- **2 contra 2**: la pareja que queda mejor tira 3 dados cada uno.
- **Todos contra el líder**: si el líder gana, tira 4; si no, los demás tiran 2.
- **Última ronda**: dados dobles para todos.
- **Eventos cada 3 rondas**: ola gigante, viento a favor, tiburón, remolino, lluvia de dados, día de regalos y el volcán que ruge.

**Las casillas:**

| Casilla | Qué pasa |
|---|---|
| +3 / −3 | Supersalto hacia delante o charco hacia atrás |
| Dado | Tiras otro dado |
| Cambio | Te cambias el sitio con el de delante |
| Tormenta | Los demás retroceden 2 |
| Barco | Atajo de 7 casillas por el mar |
| Tobogán | Resbalas 6 hacia atrás |
| Cañón | Te dispara 6 casillas hacia delante |
| Teletransporte | Apareces en una casilla al azar |
| Regalo | Un objeto |
| Tienda | Eliges uno de tres objetos |
| Cofres | Tres cofres: uno da +5, otro un objeto y otro −3 |
| Pregunta | Si aciertas +3; si fallas −2 |
| Apuesta | Cara o cruz contra otro jugador: 3 casillas en juego |
| Desafío | Para la aguja en la zona verde: si lo clavas, +4 |

**Los objetos** (hasta 3, se usan antes de tirar): dado extra, dados trucados (solo 4, 5 y 6), trampa (quien caiga retrocede 5) y rayo (el primero retrocede 4).

**Cómo se gana.** Hay que llegar a la cima del volcán y superar su desafío (una aguja más rápida). Si fallas, hay erupción y la lava te hace resbalar 5 casillas. Si se acaban las rondas, gana quien esté más cerca de la cima.

## Los minijuegos

Treinta y dos, todos para cuatro a la vez y con los personajes de la partida. No se repite ninguno hasta que han salido todos.

Antes de cada uno sale su pantalla de instrucciones, como en las fiestas de consola: una vista previa del escenario en marcha, los pasos, el mando animado (qué tecla y a qué ritmo) y los cuatro jugadores. Cada uno pulsa «¡Listo!» (los bots también) y, en cuanto están todos, cuenta atrás.

| | Minijuego | Qué hay que hacer |
|---:|---|---|
| 01 | Carrera de mantequilla | Pulsar sin parar para patinar hasta la meta. |
| 02 | Ojo al huevo | Pulsar justo cuando se raje. Si te adelantas, último. |
| 03 | Punto de tostado | Parar la tostada en la franja dorada. |
| 04 | Croqueta caliente | Pasarla a la izquierda antes de que te explote en las manos. |
| 05 | Cuenta patos | Contar solo los patos que cruzan el estanque, no la basura. |
| 06 | Tira y afloja | Dos contra dos tirando de un espagueti sobre tomate. |
| 07 | La tarta sorpresa | Elegir una de cinco tartas: fresas o nata a la cara. |
| 08 | Los trileros | Seguir la ficha bajo los cubiletes; gana quien acierta antes. |
| 09 | Globo explosivo | Hinchar todo lo que te atrevas; cada globo revienta en un punto secreto. |
| 10 | Cuenta hasta diez | El reloj se esconde a los 3 segundos; párale a ciegas en los 10. |
| 11 | Simón dice | Repetir una secuencia de cinco colores sin fallar. |
| 12 | Torre de fichas | Soltar la ficha que va y viene; lo que sobresale se cae. |
| 13 | Diana | Tres dardos con una mirilla que tiembla; el centro vale 50. |
| 14 | Caza topos | Darle a los topos que asoman por cinco agujeros, pero no a los gatos. |
| 15 | Luz roja, luz verde | Correr machacando solo en verde; si te pillan en rojo, atrás. |
| 16 | Colores trampa | Elegir el color de la tinta, no el que dice la palabra. |
| 17 | Cohete de gaseosa | Agitar la botella sin parar: la más agitada llega más alto. |
| 18 | Comilona de churros | Comer machacando, pero parar en seco cuando sale la guindilla. |
| 19 | Carrera de caracoles | Pulsar con ritmo: si vas demasiado rápido, el caracol resbala. |
| 20 | Regata de barreños | Dos contra dos remando en un barreño hasta la otra orilla. |
| 21 | Pesca rápida | Tirar de la caña en cuanto el corcho se hunda (tres picadas). |
| 22 | Aparca el carrito | Frenar el carrito lo más cerca de la pared sin chocar. |
| 23 | Paracaídas | Abrirlo lo más tarde posible sin estamparse. |
| 24 | Bolos de botellas | Dos tiradas con una flecha que va y viene. |
| 25 | Salto de rana | Batir justo antes de la línea; si la pisas, nulo. |
| 26 | La ruleta | Parar tu ruleta y que la suerte decida los puntos. |
| 27 | Tres puertas | Tres rondas eligiendo puerta: 1 punto, 3 puntos o una trampa. |
| 28 | Cuentas de taberna | Elegir el resultado bueno de cada cuenta, cuanto antes mejor. |
| 29 | ¿De quién es la sombra? | Adivinar qué cliente de la taberna es por su sombra. |
| 30 | ¿Cuántas fichas? | Un montón de fichas se ve un momento: ¿cuántas había? |
| 31 | Mayor o menor | Adivinar si la siguiente carta será mayor o menor. |
| 32 | ¿Quién falta? | Cinco clientes posan; uno se va. ¿Quién? |

## Empezar

Necesitas [Node.js](https://nodejs.org) 20 o superior.

```bash
git clone https://github.com/campayoo/RummiKaos.git
cd RummiKaos
npm install
npm start
```

Abre `http://localhost:3000`. En Windows también vale doble clic en `arrancar_juego.bat`.

1. Elige personaje, escribe tu nombre y pulsa **Crear sala**.
2. Pasa el código de 4 letras o el enlace (**Copiar enlace**). En la misma red, los demás entran con tu IP: `http://192.168.1.25:3000`.
3. El anfitrión pulsa **Empezar**. Los sitios libres los ocupan bots.

### Controles

| Acción | Teclado y ratón | Táctil |
|---|---|---|
| Mirar alrededor | Arrastrar | Arrastrar |
| Abrir o cerrar la mesa | <kbd>V</kbd> | Mover fichas |
| Robar o pasar | <kbd>D</kbd> | Robar / pasar |
| Esconder la ficha elegida | <kbd>H</kbd> | Esconder |
| Acusar | <kbd>A</kbd> | Acusar |
| Espiar | <kbd>Q</kbd> / <kbd>E</kbd> | ← → |
| Mover un grupo entero del atril | Mantener pulsada una ficha con borde turquesa | Igual |
| Coger y lanzar un objeto | Mantener el clic derecho y soltar | Igual |
| Puñetazo | <kbd>F</kbd> o clic derecho sobre alguien | — |
| Minijuego | <kbd>Espacio</kbd>, <kbd>1</kbd>–<kbd>5</kbd> | Botón o tocar |
| Gestos | <kbd>1</kbd>–<kbd>8</kbd> | Gestos |
| Pausa, guía y ajustes | <kbd>Esc</kbd> | ☰ |

## Cómo está hecho

```mermaid
flowchart LR
  subgraph Navegador["Navegador (uno por jugador)"]
    UI[Pantallas y HUD] --> Mundo[Taberna 3D · Three.js]
    Mundo --> Mesa[Mesa y atril 3D]
    Mundo --> Pelea[Lanzar y golpes]
    UI --> Fiesta[Minijuegos 3D]
  end
  subgraph Servidor["Servidor Node"]
    Salas[Salas y reloj] --> Partida[Partida]
    Partida --> Reglas[Reglas]
    Partida --> FiestaS[Minijuegos]
    Partida --> Caos[Eventos]
    Salas --> Bots[Bots]
  end
  Navegador <-- Socket.IO --> Servidor
```

| Parte | Tecnología |
|---|---|
| Servidor | Node.js, Express y Socket.IO |
| Cliente | Three.js y Vite, JavaScript con módulos, sin frameworks |
| Personajes | Escultor propio por campos de distancias, exportado a glTF con esqueleto |
| Pruebas | `node --test`: 57 pruebas de reglas, partidas completas entre bots (también en la Isla Fiesta), los 32 minijuegos, la pantalla de «¡Listo!» y validación |
| Integración continua | GitHub Actions: pruebas, compilación y publicación de la web |

Algunas decisiones que importan:

- **El servidor es la única fuente de verdad.** Baraja, reparte, valida cada jugada, lleva el reloj y decide los minijuegos. El navegador solo pide y dibuja.
- **Cada jugador recibe solo lo suyo.** La vista que manda el servidor se hace por jugador: tus fichas, tu manga y el número de fichas de los demás, nunca cuáles.
- **Los bots juegan con la misma API que un humano.** No pueden hacer nada que tú no puedas.
- **Los empates se explican solos.** Mismo resultado en un minijuego = mismo puesto y mismo premio; el podio lo marca como empate.
- **A prueba de atascos.** Si la Isla Fiesta se queda sin nada pendiente unos segundos, sigue sola; un error en un paso no la para.
- **Los minijuegos de reflejos no dependen de la red.** En la Torre de fichas y en la Diana el navegador dice cuánto llevaba moviéndose la ficha al pulsar, y el servidor solo lo acepta dentro de un margen de 300 ms. Así no penaliza el ping, y adelantarse no sirve.
- **Lanzar es local; acertar se confirma.** Cada navegador simula el vuelo del objeto. Solo el que lo lanzó dice a quién le ha dado, y el servidor limita la frecuencia.

```
client/
  index.html            todas las pantallas
  public/models/        los 80 personajes (.glb)
  src/
    main.js             pantallas, HUD, teclado y eventos
    mundo.js            escena, cámara, calidad gráfica, clics
    escena/             la taberna, las fichas 3D y la pelea
    fiesta/             minijuegos: escenarios 3D y rótulos
    isla/               la Isla Fiesta: el terreno, la isla 3D y su pantalla
    personajes/         catálogo, animaciones y acabado
server/
  partida.js            una partida de principio a fin
  fiesta.js             los minijuegos 1 a 16 (y el sistema de la fiesta)
  fiesta2.js            los minijuegos 17 a 32
  isla.js · isla_mapa.js  la Isla Fiesta: reglas y tablero (un grafo con cruces)
  reglas.js · bots.js · caos.js · salas.js · validar.js
  test/                 pruebas con node --test
herramientas/escultura/ el escultor de personajes
docs/                   la web de GitHub Pages
```

| Comando | Qué hace |
|---|---|
| `npm start` | Compila el cliente y arranca el servidor en el puerto 3000 |
| `npm run dev:servidor` + `npm run dev:cliente` | Desarrollo con recarga en caliente (Vite en el 5173) |
| `npm test` | Pruebas |
| `npm run personajes` | Vuelve a esculpir los personajes en `client/public/models/` |

La [documentación del código](https://campayoo.github.io/RummiKaos/#codigo) entra en detalle: qué pasa en un turno, los mensajes entre navegador y servidor y cómo se esculpen los personajes.

## Seguridad

- Todo lo que llega al servidor se valida: tipo, tamaño, turno y dueño de cada ficha. Los nombres se limpian.
- Límite de mensajes por segundo; a quien inunda el servidor se le desconecta.
- Cabeceras de seguridad (CSP, `nosniff`, sin iframes ajenos) en todas las respuestas.

## Autor y licencia

Hecho por [Pablo Campayo Viñes](https://github.com/campayoo), 2º de DAM en el IES Abastos (Valencia).

Código bajo licencia [MIT](LICENSE) © 2026 Pablo Campayo Viñes.

<sub>Rummikub es una marca registrada de Kodkod. RummiKaos es un proyecto de clase sin relación con ella.</sub>
