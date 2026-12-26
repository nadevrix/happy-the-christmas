# Happy the Christmas

**Jugar ahora:** https://happy-the-christmas.michi-hack-web.workers.dev  
**Video de la demo:** https://youtu.be/wjhkTejy2sg

Los juguetes se volvieron salvajes. Lleva los regalos al trineo. Que salpique.

Juego navideño en 3D en tercera persona, con combates y violencia sangrienta de caricatura. Recoge los ocho regalos marcados en dorado y llévalos al trineo junto al árbol grande.

- **Masacre** te da 90 segundos y tres corazones. Los peluches y las galletas de jengibre pueden atacarte, pelear entre sí y robar armas.
- **Entrenamiento** deja los controles a la vista y te permite practicar con galletas inofensivas y paquetes de armas sin límite de tiempo.

## Cómo jugar

- Elige un modo y un mapa. Haz clic en **Jugar** o presiona **Enter**.
- Muévete con **WASD** o las **flechas**. Mantén **Shift** para correr.
- Salta con **Espacio** y cae encima de un juguete para aplastarlo.
- Elige un arma con **1–4**. Ponte de frente al objetivo y ataca con **clic izquierdo**, **J** o **F**. Encadena bajas en 2,6 segundos para hacer un combo.
- Recoge los paquetes turquesa que caen en paracaídas para equiparte con armas a distancia. Selecciónalas con **5** y mantén presionado el ataque para disparar. El cono indica el alcance y la dispersión. La pantalla muestra la munición restante.
- Pasa por encima de los regalos para recogerlos. El minimapa marca los regalos en dorado, los peluches en rojo, las galletas en naranja y el árbol central con un triángulo.
- Entrega los ocho regalos para ganar. En Masacre pierdes si se acaba el tiempo o te quedas sin corazones. Esquiva los disparos rojos y aprovecha los dos segundos de protección después de cada golpe.
- Presiona **R** para reiniciar o haz clic en **Volver a jugar** para conservar el modo y el mapa. El ícono del altavoz controla la música y los efectos.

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

## Créditos

- **Tripo** — modelos 3D del protagonista, los peluches enemigos, el árbol central y el muñeco de nieve.
- **Codex** — código del juego, modelos integrados de Three.js, música original y efectos de Web Audio.
