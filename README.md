# Happy the Christmas

**Jugar ahora:** https://happy-the-christmas.michi-hack-web.workers.dev  
**Video de la demo:** https://youtu.be/wjhkTejy2sg

Los juguetes se volvieron salvajes. Lleva los regalos al trineo. Que salpique.

Juego navideño en 3D en tercera persona, con combates y violencia sangrienta de caricatura. En los dos modos locales, recoge los ocho regalos marcados en dorado y llévalos al trineo junto al árbol grande.

- **Masacre** te da 90 segundos y tres corazones. Los peluches y las galletas de jengibre pueden atacarte, pelear entre sí y robar armas.
- **Entrenamiento** deja los controles a la vista y te permite practicar con galletas inofensivas y paquetes de armas sin límite de tiempo.
- **En línea** enfrenta a jugadores y juguetes en Noche de paz. Gana el último en pie. La sala necesita al menos dos personas.

## Cómo jugar

- Elige un modo. En las partidas locales también eliges el mapa. Haz clic en **Jugar** o presiona **Enter**.
- Muévete con **WASD** o las **flechas**. Mantén **Shift** para correr.
- Salta con **Espacio** y cae encima de un juguete para aplastarlo.
- Elige un arma con **1–4**. Ponte de frente al objetivo y ataca con **clic izquierdo**, **J** o **F**. En los modos locales, encadena bajas en 2,6 segundos para hacer un combo.
- Recoge los paquetes turquesa que caen en paracaídas para equiparte con armas a distancia. Selecciónalas con **5** y mantén presionado el ataque para disparar. El cono indica el alcance y la dispersión. La pantalla muestra la munición restante.
- Pasa por encima de los regalos dorados para recogerlos. El minimapa marca los regalos en dorado, los peluches en rojo, las galletas en naranja y el árbol central con un triángulo.
- En Masacre pierdes si se acaba el tiempo o te quedas sin corazones. Esquiva los disparos rojos y aprovecha los dos segundos de protección después de cada golpe.
- En los tres modos, el registro de la esquina muestra quién eliminó a quién y con qué arma.
- Al terminar Masacre, la cámara se queda en el lugar del desenlace. El resumen distingue victoria, muerte y tiempo agotado. Muestra la causa, las bajas, el mejor combo, los regalos recogidos y entregados, y el tiempo jugado. **Volver a jugar** repite el mapa y **Menú** permite elegir otro modo.
- En una partida local, presiona **R** para reiniciar o haz clic en **Volver a jugar** para conservar el modo y el mapa. El ícono del altavoz controla la música y los efectos.

## Armas

| Tecla | Arma | Ataque |
| --- | --- | --- |
| 1 | Katana de caramelo | Parte en dos a los juguetes cercanos. |
| 2 | Pez espada congelado | Ensarta un juguete y lo lanza por el claro. |
| 3 | Shuriken de estrella navideña | Rebota entre hasta tres juguetes. |
| 4 | Regalo bomba | Explota en un radio de 4,5 m y puede empujarte. |

Los paquetes turquesa pueden traer una **Gatling de bolas de nieve** (32 disparos), una **escopeta cascanueces** (7) o una **bazuca de fuegos artificiales** (4). Cada paquete reemplaza el arma a distancia anterior. Si te quedas sin munición, vuelves a la katana.

## Mapas

- **Noche de paz** ofrece un bosque nevado bajo la luna.
- **Lago helado** tiene menos árboles y hielo resbaladizo al atardecer.
- **Taller en llamas** tiene 16 enemigos, niebla naranja y brasas flotantes.

## Cómo ejecutarlo

Necesitas Node.js 22.12 o posterior, npm y un navegador compatible con WebGL 2.

```sh
npm install
npm run dev
```

Abre [localhost:5173](http://localhost:5173). Si el juego ya está en marcha, abre esa dirección directamente. Ejecuta `npm run build` para generar el sitio estático en `dist/`.

## Modelos y configuración

Consulta [public/models/](public/models/README.md) para saber cómo incorporar los archivos GLB. Cuando falta un modelo, el juego usa uno integrado de Three.js. Las reglas, los textos y los ajustes de escala y orientación están en [src/config.js](src/config.js). La consola del navegador expone `window.game` para hacer pruebas.

## Online

### Entrar en una partida

Elige **En línea → Jugar** y confirma tu nombre de juguete. El navegador lo recuerda para la próxima partida. La sala muestra quién está conectado. Al llegar el segundo jugador empieza una cuenta de **30 segundos** que se cancela si vuelve a quedar uno solo. Si llegas tarde, entras directamente como espectador. La franja superior indica el tiempo y cuántos siguen en pie. Jugarás automáticamente en la próxima ronda.

Apareces cerca del trineo con tres corazones. Usa los mismos controles de movimiento y ataque. Los personajes con nombre y corazones son rivales. Busca paquetes turquesa para equiparte. Solo el primero en recoger cada paquete obtiene el arma. En esta modalidad se juega por supervivencia, sin entregas de regalos, curaciones ni reapariciones.

Al caer, tu puesto aparece unos segundos y la cámara sigue a un superviviente. Como espectador puedes cambiar de combatiente con **←**, **→** o **clic**. Mantén **Tab** para ver el marcador en vivo mientras juegas o miras la partida.

Al terminar, verás al ganador, el podio y una tabla con los puestos, las bajas, quién eliminó a cada combatiente y el arma utilizada. El campeón recibe una lluvia de confeti. Si se cumplen los **240 segundos**, deciden los corazones restantes, luego las bajas y por último el orden de entrada. La sala muestra la clasificación y abre otra cuenta atrás tras 12 segundos si aún hay dos personas. Pulsa **Esc** o **Salir** para desconectarte. Si se pierde la conexión, usa **Reintentar** para volver a la sala.

### Probar en local

El Worker sirve `dist/` y dirige `/room` a una sala global llamada Arena. Estos comandos inician una prueba con tres segundos de cuenta atrás.

```sh
npm run build
npx wrangler dev --port 8787 --var COUNTDOWN_SECONDS:3
```

Abre [localhost:8787](http://localhost:8787) en dos ventanas. Para automatizar la prueba, cierra antes las partidas manuales y ejecuta los comandos de uno en uno en otra terminal.

```sh
node server/test-room.mjs
node server/test-pages.mjs --combat
```

La primera prueba usa tres conexiones WebSocket durante dos rondas. Cubre entradas tardías, paquetes únicos, bajas, clasificación y cambio de anfitrión. La segunda abre tres páginas ocultas de Chromium. Dos jugadores comprueban la cuenta atrás, las poses recíprocas, los juguetes, los paquetes y el marcador. La tercera página entra tarde, recibe las poses en vivo y cambia de cámara con las flechas y un clic. Con `--combat` coloca a los jugadores frente a frente y equipa al atacante con una bala para verificar el disparo, dos golpes de katana y el modo espectador. Guarda capturas en la carpeta temporal. Si Chromium está en otra ruta, indica el ejecutable con la variable `CHROME`.

Para usar Vite con el Worker local en marcha, inicia el cliente con `VITE_ROOM_URL=ws://127.0.0.1:8787/room npm run dev`. Por defecto el cliente conecta con el mismo dominio y usa WebSocket seguro en HTTPS. Para la publicación del equipo, Wrangler usa el nombre `happy-the-christmas`, los archivos compilados y la migración SQLite de `wrangler.jsonc`.

### Sincronización

- [La sala](src/lobby.js) recibe el estado inicial y la lista de nombres del [cliente WebSocket](src/net.js). El reloj se calcula con la hora del servidor. En la consola, `window.game.online` expone `phase`, `id`, `players`, `remotes` y `bots`. Los últimos dos son mapas por identificador.
- [La ronda](src/online.js) usa la semilla del servidor para distribuir las posiciones iniciales y generar los mismos paquetes en todos los clientes. El servidor confirma quién obtiene cada paquete.
- Cada jugador simula su movimiento y envía su pose unas 12 veces por segundo. Los demás interpolan las muestras y reproducen las acciones. El atacante detecta los impactos y los comunica con `reportHit`. [El servidor](server/round.js) controla corazones, muertes, puestos y clasificación. La detección de impactos depende del cliente y no incluye protección contra trampas.
- El anfitrión simula los [juguetes](src/bots.js) que completan el grupo hasta 12 participantes. Recibe sus impactos por `toyHit` y transmite sus posiciones con `sendBots`, incluso si está como espectador. Si se desconecta, [el Worker](server/worker.js) transfiere la simulación y las últimas poses a otro participante. Al vaciarse la sala termina la partida.

## Créditos

- **Tripo** — modelos 3D del protagonista, los peluches enemigos, el árbol central y el muñeco de nieve.
- **Codex** — código del juego, modelos integrados de Three.js, música original y efectos de Web Audio.
