# RUMMIKAOS · Plan de desarrollo

Rummikub online en primera persona, con trampas y caos, en una taberna 3D con personajes de plastilina.
Autor: Pablo Campayo Viñes · Repo: `campayoo/RUMMIKAOS` (privado hasta terminar; luego público para el portfolio).

---

## 0. Lo que necesito al empezar
- [ ] La carpeta del proyecto creada y con permiso para escribir en ella.
- [ ] Acceso a GitHub en esa sesión (`gh auth login` hecho, o el conector de GitHub) para crear el repo **privado** `RUMMIKAOS`.
- [ ] Node 20 o superior instalado (`node -v`).

## 1. Arquitectura
```
RUMMIKAOS/
├─ package.json          npm start = compila el cliente + arranca el servidor
├─ server/               Node + Express + Socket.IO (EL QUE MANDA)
│  ├─ index.js           servidor HTTP + sockets + servir /dist
│  ├─ salas.js           crear/unirse con código de 4 letras, bots que rellenan
│  ├─ reglas.js          Rummikub puro (mazo, grupos, escaleras, comodines, 30 pts)
│  ├─ partida.js         turnos de 30 s, trampas, acusaciones, retos, eventos
│  ├─ bots.js            IA de los bots (jugar, hacer trampa, acusar, mirar)
│  ├─ validar.js         validación de cada mensaje (esquemas + límites)
│  └─ test/              pruebas de reglas y de seguridad (npm test)
├─ client/               Vite + Three.js
│  ├─ escena/            taberna, luces, velas, objetos, física
│  ├─ personajes/        personajes 3D hechos a mano + esqueleto + animaciones
│  ├─ ui/                menú, sala, personalizar, HUD, ruleta, minijuegos, resultados, ajustes
│  ├─ red.js             conexión con el servidor e interpolación
│  └─ controles.js       ratón, teclado y táctil
├─ public/models/        (opcional) .glb de Meshy/Tripo que sustituyen a los hechos a mano
└─ README.md
```

## 2. Fases (cada una termina funcionando y con commit + push)

### Fase 1 · Base
- [ ] `npm init`, Express + Socket.IO + Vite + Three.js. `npm start` lo compila y lo arranca todo.
- [ ] Repo privado `RUMMIKAOS`, `.gitignore`, README inicial y licencia.

### Fase 2 · Reglas en el servidor
- [ ] 106 fichas, reparto de 14, robar.
- [ ] Validar grupos y escaleras con comodines, primera bajada de 30 puntos.
- [ ] **Reorganizar la mesa**: mover fichas entre jugadas. Al acabar el turno la mesa entera debe ser válida; si no, se revierte.
- [ ] Turno de 30 s por movimiento; al agotarse, roba y pasa.
- [ ] Victoria y recuento de puntos.
- [ ] Pruebas automáticas (`npm test`).

### Fase 3 · Online y seguridad
- [ ] Salas de 2 a 4 con código; si falta gente, bots. Reconexión si se cae alguien.
- [ ] **Cada cliente solo recibe SU mano.** Las fichas de los demás nunca salen del servidor.
- [ ] Todo mensaje se valida: tipo, tamaño, que sea tu turno y que las fichas sean tuyas.
- [ ] Límite de mensajes por segundo por jugador; se expulsa a quien abuse.
- [ ] Reloj, azar y resultados de minijuegos calculados en el servidor.
- [ ] Nombres y apodos saneados (sin HTML), con longitud máxima.
- [ ] Cabeceras de seguridad (helmet) y CORS limitado.
- [ ] Trampas del juego decididas en el servidor (manga, espiar, acusar).

### Fase 4 · Taberna 3D
- [ ] Mesa redonda con tapete, sillas, atril de madera y fichas 3D con número y color.
- [ ] Iluminación como en tus imágenes: velas con luz cálida que parpadea, lámpara, casi nada de luz ambiente, ACES, sombras suaves, bloom y viñeta. Fondo desenfocado (profundidad de campo) en calidad alta.
- [ ] Ambiente: barriles, estanterías con botellas, vasos, dados, fichas de póker, cartas sueltas, gato, jukebox y diana.
- [ ] Objetos con física: pelota que se lanza y rebota (golpea cabezas), dados, vasos que se caen.

### Fase 5 · Personajes 3D (hechos por mí, inspirados en tus imágenes)
Construidos con geometría suave (esferas, cápsulas, formas esculpidas), material mate tipo plastilina y huellas sutiles en la textura. Cada uno lleva un **esqueleto propio**: cadera, tronco, cuello, cabeza, brazos, manos, ojos y párpados.

Cabezones, ojos saltones, narices grandes y expresiones exageradas. Primera tanda:

| Personaje | Rasgos clave |
|---|---|
| Don Bigotón | chistera, monóculo, bigote retorcido, levita granate |
| Ramón el Nervioso | esmoquin, pajarita enorme, gotas de sudor |
| Detective Paloma | cabeza de paloma, gabardina, cartas en la mano |
| Sapo Segurata | sapo gordo, parche, chaleco «SECURITY» |
| Rata Tahúr | hocico, orejas grandes, chaleco amarillo, cola |
| Tejón Bombín | cara blanca y negra, bombín |
| Manolo el Ladrón | antifaz, traje, saco con «$» |
| Huesitos | esqueleto con pañuelo y bomba |
| Llamarada | llama con poncho de rayas |
| Chiqui el Llorón | afro gigante, camiseta de fútbol, lágrimas |
| El Forzudo | músculos, bigote, cinta en la frente |
| El Chaval | capucha, gorra, billetes |

Segunda tanda: los de fantasía (enano, mago, orco chamán, caballera, pirata, gólem, diablilla, elfa, ninja, bardo, alquimista, bárbara, pícaro, clérigo, goblin), cactus vaquero, plátano con gafas, Capitán Dado…

- [ ] **Animaciones** (por código sobre el esqueleto): sentado respirando, pensar, celebrar, asustarse (manos arriba), llorar, robar ficha, bajar jugada, señalar para acusar, desmayo/ragdoll al perder un reto.
- [ ] **Emotes** (teclas 1–8 / rueda en móvil): saludar, reír, aplaudir, llorar, señalar «¡te pillé!», encogerse de hombros, golpear la mesa, bailar. Bocadillo + sonido + tiempo de espera controlado por el servidor.
- [ ] **La cabeza sigue a la cámara**: tu personaje gira cabeza y cuello (y un poco el tronco) hacia donde miras. Se envía unas 10 veces por segundo, el servidor la limita a giros posibles y los demás la ven suavizada. Q/E inclina el cuerpo entero y los demás ven que espías.
- [ ] **Bots con mirada**: miran a quien juega, al que hace trampa y a la pelota.
- [ ] **Personalización**: personaje base, colores, sombreros, gafas, barbas y accesorios, que todos ven.
- [ ] Si algún día añades un `.glb` de Meshy o Tripo con el mismo nombre, sustituye al hecho a mano.

### Fase 6 · Pantallas y móvil
- [ ] Menú, sala con código, personalizar, partida, ruleta del reto, minijuegos, eventos, resultados con premios, pausa y ajustes. Mismo estilo que el lienzo.
- [ ] **Móvil y tablet**: arrastrar para mirar, botones grandes, atril deslizable, rueda de emotes y vista horizontal recomendada.
- [ ] **Calidad automática**: baja sombras, resolución y efectos si el dispositivo va lento (objetivo: 60 fps en PC y 30 en móvil).
- [ ] Accesibilidad: fichas con símbolo además de color, opción de menos destellos y textos grandes.

### Fase 7 · Caos
- [ ] Retos 1 contra 1 (apuesta, ruleta y minijuego): Machaca el espacio, Clic en verde, Memoria, Suma relámpago, Pulso…
- [ ] Eventos: terremoto, apagón (solo luz de velas), intercambio forzoso, impuesto, lluvia de fichas.

### Fase 8 · Pulido y entrega
- [ ] Pruebas en Chrome, Firefox, Safari y vista móvil, con 4 pestañas a la vez.
- [ ] Repaso de errores (cliente y servidor sin excepciones sin capturar), README final con capturas y commit.
- [ ] (Más adelante) desplegar en Render como EGG WARS y hacer público el repo.

## 3. Lo que no se puede prometer
- **Ningún juego online es 100 % inhackeable.** Con el servidor mandando, nadie puede ver fichas ajenas ni saltarse las reglas desde el navegador. Es el estándar de los juegos online serios.
- **Los personajes hechos a mano se parecerán a tus diseños**, pero no serán idénticos a imágenes renderizadas con IA. Para ese nivel exacto existe el camino Meshy/Tripo → `.glb`, que el juego ya acepta.
