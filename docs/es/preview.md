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
plugin pequeño. `content.py` junta los textos y las imágenes que nombran las pantallas. Todo sale del contenido del propio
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
