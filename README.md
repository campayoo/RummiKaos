# RUMMIKAOS 🎲

**Rummikub online en primera persona, con trampas, en una taberna llena de personajes de plastilina.**
Proyecto de portfolio de **Pablo Campayo Viñes** (2º DAM · IES Abastos).

Siéntate a la mesa con tus amigos (o con bots) y juega una partida de Rummikub de verdad, con sus grupos, escaleras y comodines. Pero aquí todo vale:
- esconde fichas en la manga;
- inclínate para espiar al de al lado;
- acusa a quien creas que hace trampa;
- lanza una pelota a la cabeza de un rival;
- y provócale con emotes.

---

## ▶️ Jugar

Requisito: **Node.js 20 o superior**.

```bash
npm install
npm start
```

Abre **http://localhost:3000**. Para jugar en clase, los demás entran con la IP de tu ordenador, por ejemplo `http://192.168.1.25:3000`.

1. Escribe tu nombre y elige personaje.
2. **Crear sala** te da un código de 4 letras. Tus amigos lo usan en **Unirse**.
3. El anfitrión pulsa **Empezar**. Los huecos libres se rellenan con bots.

## 🎮 Controles

| Acción | Ordenador | Móvil / tablet |
|---|---|---|
| Mirar alrededor | Arrastrar con el ratón | Arrastrar con el dedo |
| Seleccionar ficha | Clic en el atril | Tocar en el atril |
| Mover fichas a la mesa | `V` (abre el tablero) | Botón «Mover fichas» |
| Robar / pasar | `D` | Botón |
| Esconder en la manga | `H` | Botón |
| Acusar | `A` | Botón |
| Espiar izquierda / derecha | `Q` / `E` | Botones ← → |
| Emotes | `1` a `8` | Botón ☺ |
| Tocar objetos (pelota, velas, gato, dados…) | Clic | Toque |

## 📜 Reglas

- 106 fichas: números del 1 al 13 en 4 colores (dos de cada) y 2 comodines. Cada jugador empieza con 14.
- **Grupo**: 3 o 4 fichas del mismo número y distinto color. **Escalera**: 3 o más seguidas del mismo color.
- La **primera bajada** debe sumar 30 puntos, solo con fichas tuyas.
- Después puedes **reorganizar toda la mesa**, siempre que al final todas las jugadas sean válidas y no te lleves fichas de la mesa.
- **30 segundos por movimiento.** Si se acaba el tiempo sin jugar, robas una ficha y pasa el turno.
- Gana quien se quede sin fichas. Si se acaba el pozo y nadie puede jugar, gana quien tenga menos puntos.

### Las trampas (el caos)

- **Manga**: escondes hasta 2 fichas. Quien te esté mirando en ese momento puede verlo. Si te quedas sin fichas con algo en la manga, te caen 3 de castigo.
- **Acusar** (una vez por turno): si el acusado tenía fichas en la manga, las devuelve y roba 2. Si era inocente, robas tú 2.
- **Espiar**: te inclinas y ves 2 fichas del vecino… pero puede pillarte. Además, todos ven tu personaje inclinarse.
- **Miradas**: la cabeza de tu personaje sigue a tu cámara y los demás lo ven en directo.

## 🛡️ Seguridad (por qué no se puede hacer trampa de verdad)

- **El servidor manda**: reparte, baraja, valida cada jugada y lleva el reloj.
- **Cada jugador solo recibe sus fichas.** Las de los demás nunca salen del servidor, así que abrir las herramientas de desarrollo no sirve de nada.
- **Cada mensaje se valida**: tipo, tamaño, turno, propiedad de las fichas, y límites a los giros de cabeza y a los emotes.
- **Límite de mensajes por segundo.** A quien inunda el servidor se le desconecta.
- Los nombres se limpian antes de mostrarse. Las cabeceras de seguridad (CSP, nosniff, frame) van en todas las respuestas, y los mensajes tienen tamaño máximo.
- Las trampas del juego (manga, espiar, acusar) también las decide el servidor, con sus reglas.

## 🧱 Tecnología

- **Servidor**: Node.js + Express + Socket.IO (`server/`).
- **Cliente**: Three.js + Vite (`client/`). Taberna con velas que parpadean, sombras suaves, bloom y tone mapping ACES.
- **Personajes**: 34 personajes de plastilina **hechos por código** (`client/src/personajes/`), cada uno con su esqueleto. Las animaciones (respirar, parpadear, mirar, celebrar, asustarse, llorar y 8 emotes) también son procedurales.
- **Pruebas**: `npm test` (reglas, partida completa entre bots, seguridad de la vista y validación de entradas).

```
server/   reglas.js · partida.js · bots.js · salas.js · validar.js · index.js · test/
client/   index.html · src/ (main, red, mundo, tablero, escena/, personajes/) · public/retratos/
```

## 🗺️ Hoja de ruta

Ver [PLAN.md](PLAN.md). Próximo: retos 1 contra 1 con ruleta y minijuegos, eventos sorpresa, sonidos y despliegue en Render.

---
© Pablo Campayo Viñes. Diseño de personajes original del autor.
