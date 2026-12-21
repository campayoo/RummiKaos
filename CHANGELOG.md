# Cambios

Todas las versiones de RummiKaos. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones, [SemVer](https://semver.org/lang/es/).

## [1.13.0] - 2026-12-21

### Añadido
- **Una isla nueva, el doble de grande:**
  - el pueblo con su plaza, su torre del reloj y el puerto con un crucero;
  - el faro sobre un cabo con acantilados y un arco de roca;
  - la colina de los molinos de viento y el bosque del norte;
  - el río con un puente rojo y otro de madera, y la playa del este;
  - el volcán en el centro, con su cascada, su cráter de lava y su humo.
- **117 casillas y dos cruces.** El jugador elige el camino: un atajo arriesgado o un rodeo tranquilo. Retroceder vuelve por donde se vino.
- **Casillas nuevas:** desafío de reflejos (parar la aguja), tres cofres, pregunta, tienda, apuesta a cara o cruz, cañón y teletransporte.
- **Retos especiales:**
  - rondas de 2 contra 2 y de todos contra el líder;
  - dados dobles en la última ronda;
  - el desafío del volcán para ganar (si fallas, hay erupción);
  - un evento nuevo: el volcán ruge.
- **Duración elegible en la sala:** corta, normal o larga.
- **Animaciones nuevas:**
  - supersaltos con estela de estrellas;
  - el vuelo del cañón con humo;
  - teletransporte con columna de luz;
  - el barco que cruza el mar de verdad;
  - cámara lenta dando vueltas al ganador;
  - una corona para el que va primero;
  - celebración por turnos al acabar cada ronda;
  - temblor de cámara en las erupciones.
- 5 pruebas nuevas de la isla (57 en total).

### Cambiado
- **Colores más suaves en toda la isla**, que no cansan la vista: hierba, arena, mar, cielo y casillas en tonos naturales.
- La interfaz de la isla, sin emojis.

### Arreglado
- **Los dados enseñaban el 6 cuando salía un 1, y al revés.** Ahora las seis caras están comprobadas una por una.

## [1.12.0] - 2026-12-10

### Añadido
- **Sección «Isla Fiesta» en la web de documentación**, con su entrada en el menú:
  - capturas;
  - cómo se juega una ronda;
  - la tabla de casillas;
  - objetos, duelos y eventos;
  - cómo se gana y cómo se elige el modo.
- La documentación del código también recoge la Isla Fiesta: carpetas y los mensajes `modo` e `isla`.
- Prueba nueva: con cuatro humanos que no tocan nada, la Isla Fiesta llega sola hasta el final (52 pruebas).

### Cambiado
- **Animaciones de la isla:**
  - Al empezar, los personajes caen del cielo y botan.
  - Un anillo dorado marca de quién es el turno.
  - Al caer en una casilla sale una onda de su color.
  - El atajo del barco lleva un barquito de verdad.
  - El cambio de sitio hace girar a los dos jugadores, con una nube de polvo.
  - Al llegar al faro, confeti.
- **La pantalla de la isla:** las caras de la pista de arriba avanzan al mismo ritmo que los personajes, y los mensajes entran con un saltito.

### Arreglado
- **Si la pestaña se queda en segundo plano**, las animaciones pendientes ya no se acumulan: al volver, todo está en su sitio.
- **Al volver la conexión**, se quita el aviso de «conexión perdida» y sale «Conectado de nuevo».

## [1.11.0] - 2026-12-10

### Cambiado
- **Personajes rehechos:**
  - **Gruyère:** ahora es un triángulo de queso con agujeros grandes, chistera, monóculo y pajarita.
  - **La Cuajada:** una tortilla de patatas redonda a la que le falta una porción, con su interior jugoso.
  - **Brava:** una patata con salsa brava chorreando, alioli y palillo.
  - **Don Tocino:** un chaleco de verdad, con botones y corbata.
  - **Don Oso:** pelo y barriga clara, con un delantal de tabernero de verdad.
- **La isla, más viva:** cascada del alto del faro a una charca, rocas en los acantilados, flores, nubes que pasan y gaviotas volando.

## [1.10.0] - 2026-12-10

### Cambiado
- **La votación elige una sola vez.** Gana el minijuego más votado y se juega directamente. Solo si hay empate gira la ruleta, entre las tres cartas, y se para en una de las empatadas. Cada carta enseña sus votos.
- **Sin segunda baraja.** Si el minijuego ya se ha votado, la presentación va directa al título.
- **La isla ya no es plana.** Tiene tres alturas (la playa del muelle, la meseta del mercado y la taberna, y el alto del faro), con acantilados de roca que dan sombra, rampas por donde pasa el camino y un volcán humeante al fondo.
- **Los dados, como en las fiestas de consola:** se quedan encima de la cabeza del que tira y enseñan su número ahí. El marcador de la tirada es más pequeño.
- **Al avanzar**, un círculo encima de la cabeza cuenta las casillas que quedan.
- **Al retroceder**, el personaje se aplasta del golpe, sale un «−3» rojo, retrocede a saltitos de espaldas levantando polvo y acaba mareado con estrellitas. El tobogán y el rayo lo hacen girar como una peonza.

## [1.9.0] - 2026-12-09

### Añadido
- **Isla Fiesta, mucho más completa:**
  - Votación del minijuego entre tres, con ruleta si hay empate.
  - Duelos 1 contra 1 cuando caes donde hay otro: el que gana avanza 3 y el otro retrocede 3.
  - Eventos cada 3 rondas: ola gigante, viento a favor, tiburón, remolino, lluvia de dados y día de regalos.
  - Casillas de regalo y 4 objetos: dado extra, dados trucados, trampa y rayo.
  - Tiradas en grande: los dados vuelan hacia la cámara y el total sale enorme.
- **Esconder en la manga arrastrando**: desde el atril de la taberna o desde la mesa, sueltas la ficha en la manga. Tocarla la saca.
- 4 pruebas nuevas (50 en total).

### Cambiado
- **Empates justos en todos los minijuegos**: mismo resultado = mismo puesto y mismo premio, y el podio lo marca como empate (antes se sorteaba sin avisar).
- **Mesa 3D más fiable**: mientras arrastras, las demás fichas se apartan para dejar el hueco donde caerá. Meter una ficha en medio de un grupo o una escalera ya no salta, y la jugada más cercana es la que recibe la ficha.
- **La isla va más fluida**: las olas las mueve la tarjeta gráfica, las palmeras y los puestos se dibujan de una vez, y si va a tirones baja la calidad sola.

### Arreglado
- Si escondías o sacabas una ficha en mitad de tu turno con la mesa abierta, el atril de la mesa no se enteraba.
- La isla sigue sola si se queda sin nada pendiente, y un error en un paso ya no la para.

## [1.8.0] - 2026-12-09

### Añadido
- **Isla Fiesta**, el modo tablero (como el de las fiestas de consola), para jugar online:
  - El anfitrión elige el modo en la sala.
  - Cada ronda empieza con un minijuego de los 32. El 1º tira 3 dados, el 2º tira 2 y el 3º y el 4º tiran 1.
  - Un camino de 52 casillas por cuatro zonas (el Muelle, el Mercado, la Taberna y el Faro), con casillas de +3, −3, dado extra, cambio de sitio, tormenta, barco y tobogán.
  - La isla en 3D, con la cámara siguiendo al que tira, los dados girando sobre su cabeza y una pista con la cara de cada uno.
  - Gana el primero que llega al faro, o el que vaya más lejos tras 12 rondas.
- Pestaña «Isla Fiesta» en la guía del juego.
- 3 pruebas nuevas (46 en total).

## [1.7.0] - 2026-12-09

### Añadido
- **30 personajes nuevos (80 en total)**, con tres grupos nuevos en el catálogo:
  - Animales: Saltarín, Don Tocino, Croac, Frac, Melenas, Lechera, Modorro y Queso Gris.
  - Oficios: Monsieur Gratín, Manguera, Órbita, Capitana Ancla, Sabueso, Certificada y Abracadabra.
  - De la barra: Cortado, Espumosa, Puntería, As de Oros, Doña Infusión, Tic-Tac y Agitado.
  - Y más comida: Rajita, Tropi, Brava, Rellena, Gemelas, Fresquito, Don Ajo y La Cuajada.
- **16 minijuegos nuevos (32 en total)**: Cohete de gaseosa, Comilona de churros, Carrera de caracoles, Regata de barreños (2 contra 2), Pesca rápida, Aparca el carrito, Paracaídas, Bolos de botellas, Salto de rana, La ruleta, Tres puertas, Cuentas de taberna, ¿De quién es la sombra?, ¿Cuántas fichas?, Mayor o menor y ¿Quién falta?

### Cambiado
- Los 50 personajes de antes, mejorados:
  - ojos con iris, pupila, brillo y pestañas;
  - una boca que va con su carácter (risa, dientes, boca de «o»…);
  - cuerpos de distinta altura y anchura;
  - ropa con textura de tela, costuras y cuello.
- Retratos nuevos para todos.

## [1.6.1] - 2026-12-03

### Arreglado
- Caza topos: cuando un bot le daba a un topo, el topo desaparecía para todos y casi no se veían. Ahora cada uno caza los suyos: solo se esconde el que le das tú, y los golpes de los demás se ven como un aplastón.

### Cambiado
- README y web del juego en plan escaparate: portada limpia, GIF de una ronda entera y «lo que lo hace distinto» con cuatro capturas.

## [1.6.0] - 2026-12-03

### Añadido
- **Pantalla de instrucciones antes de cada minijuego**, como en las fiestas de consola:
  - vista previa del escenario en marcha;
  - los pasos, uno a uno;
  - el mando animado: qué tecla y a qué ritmo;
  - los cuatro jugadores. Cada uno pulsa «¡Listo!» (los bots también) y, en cuanto están todos o se acaba el plazo, cuenta atrás 3, 2, 1… ¡Ya!
- **4 minijuegos nuevos (ya son 16)**:
  - Diana: tres dardos con una mirilla que tiembla.
  - Caza topos: cinco agujeros; ¡a los gatos no!
  - Luz roja, luz verde: correr solo en verde.
  - Colores trampa: el color de la tinta, no la palabra.
- **Animación al robar**:
  - la ficha sale del pozo, vuela a tu atril, se da la vuelta y brilla;
  - abajo sale una carta «Has robado» con la ficha;
  - cuando roba otro, ves volar una ficha boca abajo hacia él;
  - al empezar la partida, el reparto también vuela.

### Cambiado
- **Tablero más suave**:
  - las fichas se deslizan de un sitio a otro en vez de saltar;
  - al arrastrar, la ficha sigue al ratón con suavidad y se inclina;
  - al pasar el ratón por encima, se levanta y el cursor cambia (coger / arrastrando).
- Las fichas que devuelves al pozo vuelan hacia él, y las que escondes se van hacia ti.
- **Minijuegos**:
  - «¡Ya!» al empezar;
  - destellos a tus pies con cada pulsación;
  - tu nombre resaltado con una flecha;
  - la cámara vuelve suave desde la vista previa.

## [1.5.0] - 2026-12-03

### Añadido
- **21 personajes nuevos, ya son 50**:
  - De la huerta: Raíz, Kétchup, Lágrima y Fresi.
  - De la cocina: Doble, Yema, Maki y Gruyère.
  - Dulces: Cucurucho, Remolino, Chips y Pop.
  - Gente de la noche: El Tiburón, DJ Aullido, Raposo y Don Oso.
  - Cosas raras: Tictac, Doble Seis, Mechita, Ocho y Potus.

### Cambiado
- Retratos, reparto y capturas rehechos con los 50 personajes.

## [1.4.0] - 2026-12-03

### Añadido
- **10 personajes nuevos**, esculpidos por código: Agrio (limón), Doña Berenjena, Boleto (seta), Porción (pizza), Churro, Magda (magdalena), El Búho (camarero), La Gata (jugadora de póker), Abollada (lata) y Chispa (bombilla). Ya son 29.

### Cambiado
- **Coger y lanzar con el clic derecho**: mantenlo sobre la pelota o cualquier objeto para cogerlo, apunta moviendo el ratón y suéltalo para lanzarlo. Cuanto más lo mantienes, más fuerte sale. Funciona también mirando la mesa. Clic derecho sobre alguien sigue siendo un puñetazo.
- El polvo de la lámpara es más fino y redondo.
- Retratos y reparto rehechos con los 29 personajes.

## [1.3.0] - 2026-12-03

### Añadido
- **Acabados**: los personajes se mejoran con puntos de taberna (2 por partida, 5 por victoria, 1 por minijuego ganado, 1 por pillada). Noche, cromo, oro y neón; el servidor valida el acabado y todos en la mesa lo ven.
- **Catálogo nuevo**: escaparate 3D con peana y foco, gestos (saludar, bailar, celebrar), búsqueda, filtros por grupo, nivel de taberna y marca del acabado elegido en cada retrato. Se maneja con el teclado.
- Etalonaje final (viñeta, contraste y grano fino) y brillo moderado también en calidad media.
- Cono de luz de la lámpara con polvo flotando.

### Cambiado
- El cuerpo de vinilo de los personajes se ve lacado y cambia de color con el acabado.

## [1.2.0] - 2026-12-02

### Añadido
- **7 personajes nuevos**, ya son 19: El Gorila, Don Cannoli, La Cobra, Seis, CRT, Rata de Bar y El Catrín. Nuevo grupo en el catálogo: «Gente de la noche».
- Retratos de los personajes con fondo oscuro y halo de color.
- **5 minijuegos nuevos**, ya son 12: Los trileros, Globo explosivo, Cuenta hasta diez, Simón dice y Torre de fichas.
- **Última palabra**: quien vacía el atril no gana al momento; los demás tienen 8 segundos para acusarle. Si escondía fichas y nadie le pilla, gana igual.
- **Pelea en la taberna**: mantén pulsado un objeto (pelota, dados, jarras, botellas, el pato, fichas de póker, un plátano, una taza, un zapato, un libro, un cojín) para cogerlo y suéltalo para lanzarlo. Si le da a alguien, se lleva el golpe. Puñetazo con <kbd>F</kbd> o clic derecho.
- Animaciones de golpe y de puñetazo; destello y temblor de pantalla al recibir.
- Acabado nuevo de los personajes: vinilo con terciopelo, barniz en ojos y gafas y luz de recorte cálida.

### Cambiado
- **Dirección visual nueva, más adulta**: taberna de noche (papel pintado verde botella, madera oscura, luz de luna y bombillas de filamento), interfaz de cristal ahumado con líneas finas y ámbar, tipografías Big Shoulders Display y Barlow.
- Minijuegos en un plató nocturno con focos y tiras de luz; rótulos y tarjetas rediseñados; podio de metal con brasas en lugar de confeti.
- Textos sin emojis ni onomatopeyas.
- El contador de fichas de cada jugador incluye las que tiene escondidas.
- README reescrito y web de documentación con el estilo nuevo.

### Quitado
- Quedarte sin fichas con algo en la manga ya no te castiga con 3 fichas: ahora decide la última palabra.

## [1.1.0] - 2026-12-02

### Añadido
- **Rondas con minijuego**: cuando los 4 jugadores han jugado su turno se acaba la ronda y sale un minijuego para todos, con presentación de cartas, reglas y cuenta atrás. El reloj del turno se para y, al acabar, el siguiente turno empieza entero.
- **Minijuegos en 3D** con los personajes de la partida, cada uno con su escenario: Carrera de mantequilla (sartén gigante), Ojo al huevo, ¡Que salte la tostada! (4 tostadoras), Croqueta caliente (explota), Cuenta patos (lago con patos y señuelos), Tira y afloja (2 contra 2 sobre tomate) y La tarta sorpresa.
- Podio en 3D con confeti y tabla de premios al acabar cada minijuego: 1º devuelve 2 fichas al pozo, 2º devuelve 1, 3º nada y 4º roba 1 (nunca te deja sin fichas).
- Botón gigante «¡PULSA!» para jugar los minijuegos en el móvil.
- Atril agrupado: al ordenar por número o por color, los tríos y las escaleras se juntan con borde turquesa. Manteniendo pulsada una de sus fichas se arrastra el grupo entero.
- Escaleras que se parten: si sueltas una ficha repetida al lado de su gemela (un 5 junto al 5 de 1-2-3-4-5-6-7-8), la escalera se divide en dos. Sacar una ficha del medio también la parte.
- Información de la ronda junto al reloj: «Ronda 2 · minijuego en 3 turnos».
- Pestaña «Minijuegos» en la guía.

### Cambiado
- Al confirmar la jugada (✓) pasa el turno al siguiente.
- 45 segundos por turno (antes 30 por movimiento).
- Espiar: te inclinas un momento y vuelves solo.
- Esconder usa la ficha que has tocado en la mesa o la última que tocaste en el atril, y avisa si no se puede.
- El evento sorpresa «fiesta» ahora se llama «baile».

### Quitado
- Los retos 1 contra 1 (botón «Retar» y tecla `R`): ahora los minijuegos son para todos, cada ronda.

### Arreglado
- Te quedabas inclinado de lado tras espiar.
- Esconder fallaba a veces sin avisar (con la mesa abierta, o con varias fichas tocadas).
- El reloj del turno seguía corriendo durante los minijuegos.

## [1.0.0] - 2026-12-01

Primera versión pública.

### Añadido
- 5 personajes nuevos: Tembleque, Brocolino, Rosco, Tufo y Guindi. Ya son 12.
- Catálogo de personajes nuevo: ordenado por grupos (huerta, cocina, dulces y cosas raras), con tu personaje en 3D que puedes girar y que te saluda.
- Duelos rehechos: sin ruleta. Se barajan las cartas de los minijuegos, sale uno con su premio y sus reglas, cuenta atrás y a jugar. Todo dibujado a pantalla completa, también para los que miran.
- 3 minijuegos nuevos en los duelos: ¡Que salte la tostada!, Croqueta caliente y Cuenta patos. Los de siempre tienen aspecto nuevo: Ojo al huevo y Carrera de mantequilla (la rival se ve avanzar en directo).
- Pantalla de carga con barra de progreso.
- Menú nuevo: el personaje se cambia con flechas y se ve su descripción.
- Guía «Cómo se juega» dentro del juego, con pestañas de objetivo, jugadas, trampas y controles.
- Menú de pausa (☰ o `Esc`) con la guía, los ajustes y salir de la partida.
- Enlaces de invitación: el botón «Copiar enlace» de la sala rellena el código al abrirlo.
- Sala con los 4 sitios a la vista: quién está, quién es el anfitrión y qué sitios ocupará un bot.
- Podio al final de la partida.
- Avisos cortos para los errores (jugada no válida, sin conexión…).
- Ajustes: mostrar u ocultar las teclas en los botones y pantalla completa.
- Web de documentación en GitHub Pages: guía del juego con probador de jugadas y documentación del código.
- Integración continua con GitHub Actions: pruebas, compilación y publicación de la web.
- Licencia MIT.

### Cambiado
- Los errores se muestran como avisos en vez de en el narrador.
- El escultor de personajes deja los modelos directamente en `client/public/models` (`npm run personajes`).
- README reescrito.

### Quitado
- Páginas de prueba, personajes y herramientas que ya no se usaban.

## [0.1.0] - 2026-11-26

- Primera versión jugable: servidor online seguro, reglas de Rummikub, bots, taberna 3D, trampas, duelos 1 contra 1 y eventos sorpresa.

[1.0.0]: https://github.com/campayoo/RummiKaos/releases/tag/v1.0.0
[0.1.0]: https://github.com/campayoo/RummiKaos/commits/main
