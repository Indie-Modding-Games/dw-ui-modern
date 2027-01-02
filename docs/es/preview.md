# Ver las pantallas sin el juego

La vista en el navegador dibuja las pantallas con Orion a partir de lo que publicaba el juego real en un momento. Cada
captura queda al lado de la del propio juego en ese momento.

## Grabar

```sh
tools/preview/record.py --game <dwe-game> --content <carpeta> --packs <packs de UI> \
  --contract <motor>/packages/content/packs/ui/contract.yaml --prefix care- ruta.yaml -- --map ...
tools/preview/content.py --ui <packs de UI>/ui_classic <contenido>/base <contenido>/game
```

`record.py` recorre una ruta del autotest del motor con la interfaz clásica. En cada captura guarda la imagen
(`build/preview/today`) y los ajustes, las respuestas y las pantallas abiertas (`build/preview/states`), que escribe un
plugin pequeño. `content.py` junta los textos y las imágenes que nombran las pantallas, y los modelos que dibuja el simulador. Todo sale del contenido del propio
jugador, así que se queda en `build/`.

## Comparar

```sh
ORION_DIR=<orion> tools/preview/shots.mjs care-pause_main
ORION_DIR=<orion> tools/preview/shots.mjs partner-partner_open:e,ArrowDown
```

Cada palabra es un estado con las teclas que se pulsan tras dos puntos. Se abren las pantallas que estaban abiertas en el
juego; `OPEN=hud,dialog` abre otras, la última con la entrada. En `build/preview/pairs` quedan la imagen de hoy, la de la vista y lo que cambia.
`MODE=dom` deja que dibuje el navegador.

`SIZE=1600x720 CUT=90,0,0,0` es un móvil cuya muesca ocupa 90 px de la izquierda: izquierda, arriba, derecha, abajo.
Los textos y los botones no la tocan; los fondos sí pasan por debajo. `SCALE=1.5` es el tamaño de la interfaz de las
opciones.

`PAD=letters` (o `shapes`, `positions`) enseña los botones de un mando. `TEXTS=de` usa los textos de un idioma que haya
escrito `content.py --language en,es,de`. Una pantalla con muchas imágenes grandes, como el armador de mazos, necesita
`MODE=dom`, porque el Orion del navegador no puede tenerlas todas a la vez; `STILL=5` espera a las lentas.

Para probar una pantalla a mano, arranca Vite en `app` y abre `/?state=care-pause_main`: las flechas,
Enter y Esc hacen lo mismo que en el juego, `q` y `e` cambian de pestaña y `m` es la tecla de menú.

## Lo que no enseña

Los mocks (`app/mocks`) responden con lo grabado y no juegan: una orden solo cambia el ajuste de su nombre. Las imágenes
que dibuja el propio juego, como el minimapa y la figura del compañero, son cajas lisas.

## Una página web con las pantallas

`app/simulator` es una página aparte que enseña las mismas pantallas sin el juego: un escenario, una skin, un idioma, un tipo de
controles y un tamaño de ventana, todo en su dirección, que se puede compartir. El engranaje o `F2` abre su panel.

```sh
cd app
npm run simulator           # la página mientras se trabaja, con las imágenes del jugador si content.py las juntó
npm run simulator:build     # la página para publicar, en build/simulator
npm run simulator:build:own # la misma con las imágenes del jugador, en build/simulator-own; no se publica nunca
npm run simulator:check     # abre cada escenario en las dos skins y los dos idiomas y dice qué ha fallado
```

Las imágenes que se pueden compartir, como las del calendario, están en `app/simulator/public/pictures` junto a su licencia,
y se ven sin la copia del jugador.

Una escena es un momento del juego: un archivo que dice qué es (`app/simulator/scenes/<grupo>/<escena>.ts`) y lo que
publicaba el juego entonces (`app/simulator/scenes/data`). Para añadir una:

1. Se graba en cada idioma y se pone el nombre de su estado en `app/simulator/scenes/list.yaml`.
2. Se escribe su archivo en la carpeta de su grupo y se nombra en el `index.ts` de esa carpeta.
3. Se vuelven a escribir los datos y los textos:

```sh
tools/simulator/scenes.py app/simulator/scenes/list.yaml <estados en inglés> <estados en español>
tools/simulator/species.py --engine <dw-engine> --content <contenido extraído>
tools/simulator/texts.py --languages <dw-languages> --content <contenido extraído>
```

Los textos son los de [dw-languages](https://github.com/Indie-Modding-Games/dw-languages) en el commit de `languages.ref`.
Para añadir o corregir uno, se cambia allí, se ve aquí con `--draft` y, cuando esté fusionado, se pone su commit en
`languages.ref`. `texts.py` escribe los 27 idiomas para el simulador y copia `orion.yaml`, las palabras que solo dicen
estas ventanas, a `packs/ui_modern/localization`, de donde las lee el juego: esa copia no se edita nunca.

Una palabra ocupa más en unos idiomas que en otros. `LANGUAGES=de,el,ru npm run simulator:check` abre cada escena en
esos, y `LANGUAGES=all`, en todos.

Solo hacen algo las órdenes de `app/simulator/simulation/moves.ts`. La bolsa (`simulation/bag.ts`) mueve, ordena, usa y tira
como el juego, y la tienda (`simulation/shop.ts`) vende y compra a sus precios, hasta que se muestra otra escena. El navegador coloca los textos, así que no es exacta
al píxel; para eso está `shots.mjs`. Lo que dibuja el propio juego, y el mundo, son dibujos nuestros.
`vite.simulator.config.ts` cambia unas líneas del modo DOM de Orion y detiene el build si ya no están.
