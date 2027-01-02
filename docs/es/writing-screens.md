# Escribir pantallas

Una pantalla es un componente en `app/src/screens`, apuntado en `SCREENS` (`App.tsx`) con su nombre en el contrato del
motor. El host la abre y la cierra; `useActive()` dice si es la pantalla que toma la entrada. Una pantalla que falta en la
lista sigue contando como abierta para el juego, y el host lo dice una vez en el log.

## Hablar con el juego

Todo sale de `app/src/contract`. Los nombres y los tipos son los del contrato: `host.schema.json` se genera de él y
`host.d.ts` de ese archivo, así que un nombre mal escrito no compila.

| Hook o llamada | Qué hace |
|---|---|
| `useSetting(name)` | Un valor que publica el juego. Un nombre con índice (`player.card.<n>.icon`) es una lista. |
| `usePlaces(name)` | Esa lista leída por sus lugares: `places.text("0.label")`, `places.on("1.known")`. |
| `useQuery(name)`, `useQueryWith(name, args)` | Una respuesta, que se vuelve a pedir cuando el juego dice que cambió. |
| `useText(key, values)` | Un texto en el idioma del jugador. El que cuenta (`{days:day\|days}`) lo rellena el juego, que sabe los plurales. |
| `usePrompt(action)` | La tecla o el botón de una acción, en el dispositivo en uso. |
| `send(name, value)`, `act(name, ...args)` | Un comando, o una acción con argumentos. |
| `useStep(listener)` | Los pasos de menú para los que Orion no tiene acción: pestañas, menú. |
| `openScreen`, `closeScreen`, `cue` | Pantallas y sonidos de menú. |

Los ajustes llegan en el frame en que cambian. Las consultas y los textos se responden antes de dibujar ese
frame, hasta seis rondas de preguntas, así que una pantalla nueva sale completa.

Una consulta se vuelve a pedir con `<módulo>.changed`, con el evento de su mismo nombre y con los que se le den. El
`source` del contrato dice qué ajustes levantan un evento: `carer.changed` avisa de la puntuación y la bolsa, no del
aviso que sigue al jugador, así que `CareHud` lee ese con `useSetting`.

## Foco y sonidos

`useRows` lleva el foco de una página: empieza donde se le dice y vuelve a su entrada cuando se cierra una ventana que
tenía encima. Lo mueve Orion; `data-focus-wrap` en la caja hace que dé la vuelta. Los sonidos de mover, aceptar y
cancelar los pone el host, así que una pantalla solo pide el de lo que mueve ella, como sus pestañas.

## Qué se vuelve a dibujar

El código corre sin JIT, así que lo que un paso del cursor vuelve a dibujar es casi todo su coste. Cuatro costumbres lo
mantienen pequeño:

- Cada valor se lee en la parte que lo enseña. `Rack` no lee nada, así que un paso solo repite los sobres y la caja de
  datos.
- Una parte pequeña que se repite mucho (`Cut`, `MarketIcon`, `PriceTag`) es un `memo`.
- Una lista o un objeto que se crea en cada dibujado pasa por `useKept`, que conserva lo que no ha cambiado para que el
  `memo` lo vea igual.
- Los dibujos grandes se leen antes de que se abra la pantalla que los enseña: se nombran en `EarlyPictures`. Los
  demás se reparten entre los fotogramas (`PictureQueue`), así que un dibujo puede salir unos fotogramas después que su
  pantalla.

## Ventanas pequeñas y teléfonos

Una ventana de menos de 360 líneas, o una interfaz más grande en las opciones, deja menos dp que los del diseño.
`contract/needs.ts` dice lo mínimo para lo que está pensada cada pantalla (960 x 720 un menú que no tenga línea ahí) y
`Fitted` la dibuja tan pequeña como haga falta para que se vea entera. Una pantalla que va dentro pregunta a `useRoom`,
`useWindow` y `useInsets`, nunca a `host.look`, y así mide el espacio que le han dado. Lo que va sobre el campo no pide
nada: solo se queda en su esquina.

`useTouch` dice que el jugador usa los botones de la pantalla. Las opciones, el mapa y el nombre tienen una disposición
para eso, con filas que se pueden pulsar con el dedo y sin pistas de teclas. `BesideTouch` aparta de los botones de la
derecha un menú que está en el centro de un móvil ancho.

## Skins

La interfaz tiene dos skins, Retro (`pixel`) y Astra (`astra`), apuntados en `app/src/skins/skins.ts` con el nombre que
lee el jugador y el valor que guarda el juego para cada uno. Una pantalla importa su hoja de `styles/` como siempre y la
compilación hace de ella una tabla por skin:

- `$nombre` en una hoja es el valor que le da el skin en `skins/<skin>/tokens.json`: colores y fuentes.
- `skins/<skin>/x.over.css` va encima de `styles/x.css`, y `skins/<skin>/x.css` ocupa su lugar.
- Lo que una hoja no puede decir, como el espacio de un texto o cuántas filas se ven a la vez, es un valor `PerSkin` que
  se lee con `useSkin`. Un componente nunca pregunta qué skin está puesto.
- Si un skin quiere otra distribución u otras animaciones, dibuja la pantalla él mismo en
  `skins/<skin>/screens/<nombre>.tsx`, apuntada en el `index.ts` de ahí. Lo que la pantalla sabe y puede hacer pasa a
  `contract/screens/<nombre>.ts`, y lo usan las dos: así la lógica está una sola vez.

Cualquiera puede hacer otro como una carpeta aparte, sobre uno de estos dos: [Hacer una skin](skins.md) dice en qué puede
confiar. Cambiar un token, una imagen, el nombre de una pantalla o `app/src/contract` es cambiar ese contrato.

`tools/art/make_skin_frames.py` hace los marcos y los iconos de `skins/<skin>/art`. Las ventanas son imágenes de nueve
partes en `border-image`; `0 fill / 0` dibuja una imagen sobre toda la caja, así un icono puede ser otro en cada skin. Las
letras de las dos fuentes son todas igual de anchas, así que `FitText` sabe si un texto cabe y lo dibuja más estrecho
cuando no.

## Las mesas del duelo de cartas

El asiento del rival nombra la mesa, y el paquete de las cartas tiene sus imágenes. Una mesa con escena en
`screens/duel/living/scenes` se mueve: `LivingTable` coloca sus piezas una vez y `Player` escribe sus lugares en cada
cuadro, sin React. Lo que pasa en el duelo le llega por `answer` (`living/living.ts`) y un clic por `touch`. Una mesa sin
escena, o sin las láminas de imágenes que la escena nombra, muestra su imagen quieta.

Las dos criaturas son imágenes que dibuja el juego (`side.<n>.figure`); con «Criaturas de la mesa» en Quietas quedan las
pintadas de la escena. `tools/living_tables.py <paquete de la interfaz clásica>` vuelve a escribir las escenas cuando una
cambia allí.

## CSS

Un píxel de CSS es un dp, 720 por el alto de una ventana 4:3 o más ancha. Orion admite una parte de CSS y la compilación
nombra lo que rechaza. Algunas costumbres ayudan:

- Los anchos incluyen el relleno y el borde.
- Un valor que cambia va en `style`: el ancho de una barra, la opacidad de un panel. Un `transform` mueve una caja sin
  rehacer el layout.
- Lo que cuelga de un punto del campo usa `useHang` (`screens/hud/over-field.ts`), que lo deja en píxeles enteros.
- Un icono de una hoja es un `Sprite`; uno de los packs, con el rectángulo que da el juego, es un `PackIcon`.
- El texto es normal o negrita. Otro grosor necesita su archivo de fuente en `vite.config.ts`.
- El chino, el japonés y el coreano comparten caracteres, cada uno con sus formas: un texto en un idioma propio lleva la clase
  que da `lettersOf(language)` (`parts/letters.ts`).
- Lo que Orion aún no hace está en [lo que le pediríamos](orion-requests.md).
