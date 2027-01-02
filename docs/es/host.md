# Cómo funciona el host

El host es una biblioteca estática con una entrada, `dwe_ui_backend_entry_orion`. Incluye dos headers ajenos:
`dwe_ui_backend.h`, la interfaz C del motor para backends de UI, y `orion.h`. Todo corre en el hilo de UI del juego.

| El motor pide | El host hace |
|---|---|
| create | Lee el bundle del pack de UI a una carpeta privada, arranca Orion con el esquema del host y borra la carpeta al final. Las imágenes son ficheros `.picture` en el pack, porque una versión publicada convierte cada PNG en textura, y aquí recuperan su `.png` |
| `set_look` | Fija la vista en dp y la escala; el tamaño, la escala, el idioma, la fuente y el skin son el estado `host.look`. Las fuentes que apunta `game_fonts.json` son del juego: cada una pasa a Orion la primera vez que su idioma está en uso |
| `settings_changed` | Guarda las claves y, en el update, lee cada una una vez y fija `setting.<nombre>`; un nombre con índice es una lista |
| `fire_event` | Emite `event.<nombre>` |
| pantallas | Estado `screen.<nombre>` y `host.top`; una pantalla sin hacer cuenta como abierta y se apunta una vez en el log |
| `tick` | Los pasos de menú son acciones de Orion y el evento `host.step` para las pantallas. El dispositivo en uso es el estado `host.device`; la familia del mando y los controles del jugador son `host.controls`, y cada cambio vuelve a pedir los nombres de las teclas |
| `event` | Puntero, rueda y el arrastre de una lista. Un giro de la rueda que no mueve ninguna lista, y cada paso de un arrastre, es el evento `host.wheel` |
| `update` | Corre Orion y responde sus comandos, hasta seis rondas por frame, y luego pinta. El estado `host.scrolled` dice cuántas páginas ha bajado una lista larga, para la barra de al lado |
| `draw_list` | La última lista pintada |

Un comando de las pantallas llega al juego por su prefijo: `command.` y `report.` se mandan, `query.` y `action.` se
responden, y `host.` es del propio host (textos, nombres de teclas, sonidos de menú, abrir y cerrar pantallas).

Si Orion se detiene por un error propio o pasa sus límites, el host lo apunta una vez y la UI se queda como estaba; el
juego sigue.

## El esquema

`Schema.cpp` convierte la tabla del contrato del motor en el esquema de host de Orion, tanto al arrancar el juego como en
la herramienta que escribe `app/host.schema.json`. Un test comprueba que el archivo es el que da el contrato.

## Pintar

Orion entrega rectángulos, letras e imágenes en píxeles. `Painter` los convierte en la geometría del motor con colores
premultiplicados:

- Las letras, las esquinas redondas y el color liso comparten las páginas de un atlas, así que una pantalla cuesta un
  dibujo por página.
- Los recortes son rectángulos y se cortan en la CPU, la posición y la textura a la vez.
- Una lista igual a la anterior conserva su geometría: no se construye ni se sube nada.
- Una imagen se sube cuando un cuadro la muestra por primera vez. Mostrada entera o en trozos grandes lleva copias más
  pequeñas para encoger con suavidad; una hoja de trozos pequeños no, porque sus vecinos se mezclarían.
- El minimapa es una imagen `host:minimap` en el layout de CSS; el host dibuja en esa caja su mapa, su marco y sus
  marcadores.
- Lo que el juego presta por nombre, como la figura del compañero, es una imagen `host:runtime/<nombre>`. El host la pide
  en cada frame y dibuja la textura del propio juego.

## Puntero

En una ventana la UI toma todos los clics. Sobre el campo solo toma lo que Orion dice que está bajo el puntero: lo que
hay ahí es `pointer-events: none` menos sus botones, así que lo demás va al juego.

El ratón se lleva el foco a la entrada en la que entra, así que solo una está señalada. Un ratón quieto no: lo que
eligieron las teclas se queda cuando una lista se mueve debajo. Su primer movimiento en la ventana solo dice dónde está.
Las filas de una pregunta y las letras de un nombre las elige el juego, que las encuentra por sus clases (`row-<n>`,
`cell-<fila>-<columna>`).

Un dedo llega como el puntero, porque el juego no manda un toque aparte. Cualquier lista lo sigue, y también al botón
izquierdo mantenido. Las listas cuyo cursor es del juego (los mostradores, la rocola) oyen la rueda y el arrastre con
`useWheel` y mueven el cursor fila a fila. El botón derecho vuelve atrás en una ventana, como la tecla de cancelar.

Un paso del mando o de las teclas va primero a Orion. Cuando una dirección movió el foco, el host pone el sonido de
mover, y las pantallas oyen cada paso como `host.step`.
