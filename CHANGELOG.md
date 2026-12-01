# Cambios

Todas las versiones de RummiKaos. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones, [SemVer](https://semver.org/lang/es/).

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

[1.0.0]: https://github.com/campayoo/RUMMIKAOS/releases/tag/v1.0.0
[0.1.0]: https://github.com/campayoo/RUMMIKAOS/commits/main
