# Cómo está organizado el proyecto

Qué es el producto, qué finge ser el juego y qué es el simulador. `node tools/architecture/check.mjs` comprueba que las
carpetas cumplen esta página, y `tools/build-app.sh` lo ejecuta.

## Las cuatro partes

| Carpeta | Qué es | ¿Va en el juego? |
| --- | --- | --- |
| `app/src` | **El producto**: las pantallas, con Retro y Astra | Sí |
| `app/mocks` | **Los mocks**: responden lo que respondería el juego, a partir de una grabación, y no deciden nada | No |
| `app/simulator` | **El simulador**: las escenas, la ventana, el panel y lo que lleva de una escena a otra | No |
| `skins/` | **Skins propias**: carpetas sobre Retro o Astra, que pueden estar fuera de este repositorio | Se instalan aparte |

Aparte, `app/skin-package` es lo que permite compilar con una skin propia, y `host/` es el C++ que ejecuta el producto en el
juego.

```mermaid
flowchart BT
  simulator["app/simulator"] --> mocks["app/mocks"]
  simulator --> src["app/src"]
  mocks -->|contrato| src
  skins["skins/"] -->|contrato| src
```

Una flecha dice quién usa a quién. De `app/src` no sale ninguna: el producto no conoce a nadie más, así que nada de aquí
puede cambiar el juego sin querer.

**¿Mock o simulador?** Si responde a una pregunta de una pantalla, es un mock. Si elige qué se enseña, es el simulador:
`simulation/moves.ts` lo es, porque dice que la tecla de menú lleva a la escena `pause`.

## Dentro del simulador

Cada carpeta se ocupa de una cosa y solo usa las que tiene encima en esta tabla.

| Carpeta | De qué se ocupa |
| --- | --- |
| `orion/` | Lo que le falta al modo DOM de Orion: el foco y sus teclas, las imágenes que dibuja el juego, reglas más rápidas |
| `content/` | Qué idiomas y pantallas hay, y los textos que se publican |
| `stage/` | La ventana: su tamaño, su escala y lo que hay detrás |
| `scenes/` | Las escenas: un archivo por cada una, en la carpeta de su grupo |
| `view/` | Qué se enseña (escena, skin, idioma...) y cómo lo dice la dirección |
| `simulation/` | Lleva una vista a las pantallas, a través de los mocks |
| `panel/` | El panel: un archivo por control |

`main.ts` une las piezas y `vite/` construye la página. El panel, la dirección y las órdenes del juego solo conocen
`Viewer` (`simulation/viewer.ts`): la vista y cómo cambiarla.

## Dónde se añade cada cosa

| Para añadir | Se toca |
| --- | --- |
| Una escena | Su archivo, el `index.ts` de su grupo, `list.yaml` y sus datos ([cómo](preview.md#una-página-web-con-las-pantallas)) |
| Un control del panel | Un archivo en `panel/controls` y su lugar en el `index.ts` de ahí |
| Algo que dice la dirección | `View` y `FIRST` en `view/view.ts`, y `PARTS` en `view/address.ts`; los tipos piden cada uno |
| Una orden que lleva a una escena | `MOVES` en `simulation/moves.ts` |
| Algo que puede cambiar una skin | [El contrato de una skin](skins.md#cuando-cambia-este-contrato) |
| Una pantalla con distribución propia en Retro o Astra | Su archivo en `app/src/skins/<skin>/screens`, su lugar en el `index.ts` de ahí y su lógica en `app/src/contract/screens` ([cómo](writing-screens.md#skins)) |
| Una carpeta, o un uso de otra | `tools/architecture/layers.mjs` y esta página |

## Qué mira la comprobación

- Cada carpeta solo usa las que le permite `tools/architecture/layers.mjs`.
- No hay círculos entre los archivos de `app/simulator` y `app/skin-package`.
- Cada escena tiene su archivo, su nombre en `list.yaml` y sus datos.

Del resto se ocupan los tipos: una escena que lleva a otra que no existe no compila.

## Por qué es así

Las decisiones se escriben como [registros de decisión](https://github.com/Indie-Modding-Games/dw-engine-docs/blob/main/docs/es/adr/index.md) en dw-engine-docs, donde las comparten todas
las partes del proyecto: cuál era el problema, qué se decidió y qué se descartó. La que cambie cómo se organiza este
repositorio, qué puede hacer una skin o de dónde sale algo lleva su propio registro.
