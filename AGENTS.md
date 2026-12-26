# Happy the Christmas — notas para el agente

## El reto

Codex Community Hackathon en Santa Cruz, Bolivia. En equipos de dos, crear un videojuego 3D inspirado en Navidad con Codex para el desarrollo y Tripo para personajes, objetos o escenarios. Historia, género y mecánicas libres.

- Entrega antes de las 17:00 de Bolivia. Ejecuta `date` y planifica el tiempo. Prioriza un juego pequeño que funcione.
- Video de hasta dos minutos y demo en vivo. Desde el inicio deben verse el objetivo, la acción, la Navidad y los modelos de Tripo. Muestra una victoria y una derrota.
- Responde brevemente en español. Código y comentarios en inglés, textos de pantalla en español.

## Estructura

Vite y Three.js con módulos JavaScript en una página estática, sin frameworks, motor de física ni cuentas. Un Worker de Cloudflare sirve la compilación y un Durable Object gestiona las rondas en línea.

- `src/config.js` reúne los textos, ajustes locales de tiempo, vidas, cantidades y velocidades, roles de modelos, modos, mapas, controles, armas, paquetes, música original y animaciones.
- Mantén los demás módulos pequeños, con una responsabilidad y un comentario inicial de una línea.
- `index.html`, `package.json`, `package-lock.json` y `vite.config.js` definen la entrada, dependencias, puerto estricto e inventario GLB.
- `wrangler.jsonc` define los archivos estáticos, el enlace de Arena con SQLite y los tiempos.
- `server/worker.js` gestiona /room, plazos, paquetes únicos, anfitrión y difusión WebSocket. `server/round.js` controla participantes, círculo, corazones, muertes y clasificación.
- `src/net.js` es el cliente WebSocket con sincronización del reloj e interpolación de poses. Ver Online en README.
- `src/feed.js` muestra las bajas recientes y el marcador en línea mientras se mantiene pulsado Tab.
- `src/results.js` presenta el resultado de Masacre, el podio, la clasificación y el confeti de victoria.
- `src/lobby.js` gestiona el nombre, la conexión, la cuenta atrás y la clasificación.
- `src/online.js` conecta sala, combate y cámara de espectador. `src/fighters.js` dibuja jugadores remotos y corazones. `src/bots.js` simula los juguetes del anfitrión y reproduce sus poses.
- `server/test-room.mjs` prueba tres clientes durante dos rondas con WebSocket de Node.
- `server/test-pages.mjs` comprueba dos jugadores y un espectador tardío en tres páginas de Chromium, las poses, los juguetes y las entregas. Con `--combat` también verifica disparos, golpes y espectadores.
- `src/main.js` inicia el juego y avanza la simulación.
- `src/game.js` gestiona modos, controles, movimiento, saltos, pisotones, duelos, reapariciones, victoria y derrota.
- `src/stage.js` anima los personajes y coloca el trineo junto al árbol. `src/camera.js` encuadra la acción.
- `src/world.js`, `src/sky.js` y `src/forest.js` crean el claro, el clima y el bosque.
- `src/models.js` carga GLB y elige alternativas de `src/shapes.js`, `src/characters.js`, `src/gingerbread.js` y `src/trees.js`.
- `src/cane.js` ajusta el arma a la mano animada, limita su tamaño y coloca el bastón del menú.
- `src/weapons.js` construye las siete armas. `src/attacks.js` gestiona objetivos, rebotes y bombas.
- `src/loot.js` coloca salteñas y restaura corazones.
- `src/drops.js` gestiona paracaídas, entregas con semilla en línea y armas de enemigos locales.
- `src/ranged.js` gestiona puntería, disparos, cohetes, fuegos artificiales y proyectiles enemigos.
- `src/stunts.js` anima cortes, aplastamientos, lanzamientos, estelas y explosiones.
- `src/acting.js` construye armas de juguetes y anima las poses del jugador y los enemigos.
- `src/gore.js` gestiona sangre, manchas y restos. `src/particles.js` genera confeti y estelas en la nieve.
- `src/sound.js` comparte el contexto de audio, silencio y efectos. `src/music.js` programa el bucle Web Audio y los cambios de tempo.
- `src/ui.js` y `src/style.css` presentan modos, mapas, menús, controles de práctica, munición, combos y minimapa.
- `public/models/` contiene modelos GLB de Tripo. Consulta su README para los nombres.
- `README.md` explica el juego, controles, ejecución y créditos de Tripo y Codex.

Actualiza esta lista al añadir archivos o cambiar responsabilidades.

## Modelos de Tripo

- Cada rol (`player`, `gift`, `enemy`, `plush3`, `llama`, `saltena`, `rival`, `tree`, `goal`, `sleigh` y nuevos) busca `public/models/<rol>.glb` y usa una figura integrada si falta. Comprueba la existencia antes de cargar porque el servidor de desarrollo devuelve HTML para rutas ausentes.
- Ajusta cada modelo a la altura de config.js y apóyalo en el suelo independientemente de la escala original. Usa `turn` para corregir la orientación y la primera animación de cada modelo articulado.
- Los modelos de Tripo son pesados. Usa pocas copias o `THREE.InstancedMesh` para elementos repetidos como árboles.

## Ejecución y pruebas

```sh
npm run dev  # Si localhost:5173 ya responde, usa ese servidor
npm run build  # Obligatorio antes de dar el trabajo por terminado
npx wrangler dev --port 8787 --var COUNTDOWN_SECONDS:3  # Sala local con dist
node server/test-room.mjs  # Otra terminal, sala vacía
node server/test-pages.mjs --combat  # Con la prueba anterior terminada y la sala vacía
node ../../tools/look.mjs http://localhost:5173 --wait 3
node ../../tools/look.mjs http://localhost:5173 --click "Jugar" --wait 4
```

`look.mjs` abre un navegador oculto e imprime la ruta de un JPEG, el texto visible y los errores de consola y red. Abre e inspecciona la imagen tras cada cambio visual y corrige los errores antes de continuar.

Expón `window.game` con al menos `state` (fase, tiempo, vidas, regalos pendientes y bajas), `begin()`, `jump()`, `attack()` y `player` para pruebas desde la consola.

## Rondas en línea

- En Vite usa `VITE_ROOM_URL=ws://127.0.0.1:8787/room` al arrancar para conectar al Worker local. En Wrangler usa el origen de la página. Recompila al cambiar el cliente servido desde dist.
- Mantén `window.game.online` con `phase`, `players`, `remotes` y `bots`. Verifica dos jugadores y un espectador tardío en tres páginas. Comprueba las poses, los paquetes, la cámara y Tab.
- Los espectadores tardíos usan la instantánea de la ronda sin crear un luchador propio. Deben poder cambiar de objetivo y entrar automáticamente en la ronda siguiente.
- Conserva el autor y el arma de cada baja en la clasificación del servidor y la tabla en vivo. Comprueba el podio y el confeti del ganador.
- Solo el anfitrión simula juguetes y sigue haciéndolo al morir. Al cambiar de anfitrión, recupera sus poses. El servidor decide corazones, bajas y clasificación. Aísla el reinicio, la curación y las victorias por regalos de los modos locales.
- El valor de 3 segundos es para pruebas. La configuración normal es de 30 segundos de cuenta atrás y 240 segundos por ronda.

## Resultados locales

- En Masacre verifica los tres desenlaces (victoria, muerte y tiempo agotado), la cámara sobre el lugar de la partida, las estadísticas, el reinicio y la vuelta al menú.
- El registro de bajas también debe funcionar con galletas de Entrenamiento, duelos entre juguetes y ataques diferidos.

## Prioridades y entrega

- Avanza en pasos pequeños que dejen el juego jugable. Prioriza la posición y escala de los modelos, una mecánica propia y los efectos visibles en el video (partículas, sacudidas, sonidos Web Audio y cuenta atrás roja).
- Ningún secreto en el código.
- Comprueba que compila, la consola está limpia, se puede ganar, perder y volver a jugar en ambos casos, y el README está completo.
