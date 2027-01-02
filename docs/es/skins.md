# Hacer una skin

Una skin es un conjunto de interfaces que cumplen el contrato del juego. Lo fijo es ese contrato: qué dice el juego y qué
comandos espera. Lo demás es de la skin: dónde va cada cosa, cómo se mueve y qué se dibuja. Puede dibujar ella misma
las pantallas que quiera y tomar las demás de su base, con sus colores, hojas e imágenes por encima. Hacen falta Node 24, git y este repositorio; el
juego no se compila, ni hace falta para trabajar en la skin: el simulador enseña las pantallas en un navegador.

```sh
node tools/skin.mjs setup             # la primera vez
node tools/skin.mjs new ../mi_skin    # empieza una sobre Retro; con `astra` detrás, sobre Astra
node tools/skin.mjs dev ../mi_skin    # el simulador, que sigue cada cambio
node tools/skin.mjs check ../mi_skin  # dice lo que no cumple este contrato
node tools/skin.mjs test ../mi_skin   # check y todas las escenas del simulador; necesita Chrome
node tools/skin.mjs build ../mi_skin  # check y la carpeta que instala el jugador
```

[`skins/example`](../../skins/example) es una skin pequeña que toca cada parte. La carpeta de la tuya puede estar en
cualquier sitio, en un repositorio propio.

## La carpeta

Solo es obligatorio `skin.json`. Lo que la skin no tiene es lo de su base.

| Archivo | Qué hace |
| --- | --- |
| `skin.json` | Quién es y sobre qué va |
| `tokens.json` | Los colores y las fuentes que cambian |
| `styles/x.over.css` | Reglas que van encima de las de la hoja `x.css` |
| `styles/x.css` | Ocupa el lugar de la `x.css` de la base, entera |
| `art/x.png` | Ocupa el lugar de una imagen de la base |
| `assets/x.png` | Ocupa el lugar de una imagen que comparten las dos bases |
| `fonts/body.ttf`, `fonts/small.ttf` | Ocupan el lugar de las dos fuentes |
| `screens/<nombre>.tsx` | Ocupa el lugar de una pantalla entera |

[Qué puede cambiar una skin](skin-reference.md) tiene la lista de tokens, hojas, imágenes y pantallas.

Hay dos maneras de cambiar una pantalla, y una skin puede mezclarlas:

- **Vestirla**: tokens, hojas e imágenes sobre la de la base. Llega a todas las pantallas y sigue sola los cambios de este
  repositorio, pero cada cosa se queda donde la pone la base.
- **Dibujarla**: una [pantalla propia](#una-pantalla-propia), con su distribución y sus animaciones. Lo que la base añada
  después a esa pantalla hay que llevarlo a la tuya.

### skin.json

```json
{
  "$schema": "../dw-ui-modern/app/skin-package/skin.schema.json",
  "contract": 1,
  "id": "mi_skin",
  "name": "Mi skin",
  "version": "0.1.0",
  "author": "Yo",
  "description": "Qué aspecto tiene.",
  "base": "pixel"
}
```

- `id`: de 2 a 32 letras minúsculas sin tilde, cifras y `_`, con una letra delante. El juego lo guarda, así que después no
  cambia.
- `name`: lo que lee el jugador en las opciones, hasta 64 letras.
- `base`: `pixel` (Retro) o `astra`.
- `contract`: el número de este contrato para el que se hizo la skin.

## Las reglas

1. **Los colores** son `#rrggbb` o `#rrggbbaa`. En una hoja, `$nombre` es el valor de un token.
2. **Una hoja se llama como una de la base.** Si tiene otro nombre, ninguna pantalla la lleva.
3. **El CSS es la parte que conoce Orion**, que no es todo el del navegador. La compilación se para en lo que no conoce y
   dice la línea. Un píxel de CSS es un dp: la ventana tiene 720 de alto.
4. **Una imagen que sustituye a otra tiene su tamaño**, porque las hojas y el código la recortan por píxeles. Una imagen
   nueva puede tener cualquiera: una hoja de `styles/` la nombra como `url("../art/mia.png")`.
5. **Todas las letras de una fuente son igual de anchas**: 9/15 del tamaño en `body.ttf` y 7/13 en `small.ttf`. Las
   pantallas cuentan letras para saber si un texto cabe. Las letras que no tenga la fuente salen de las del juego.
   La fuente de Astra tiene letras de varios anchos; la de un paquete no puede.
6. **Lo que la base hace en el código se queda**: cuántas filas se ven a la vez o cuánto puede medir un texto no está en
   las hojas. Si una skin lo necesita, sustituye la pantalla.
7. **Las imágenes, fuentes y nombres son tuyos o puedes compartirlos.** No pongas en la skin lo que hayas sacado de un
   juego.

## Una pantalla propia

`screens/<nombre>.tsx` exporta por defecto un componente sin props. El juego la abre y la cierra, y el simulador también.

```tsx
import { send, useSetting, useStep } from "dw-ui/contract/game";
import { useText } from "dw-ui/contract/text";
import "./field_item_notice.css";

export default function FieldItemNotice() {
  const item = useText(useSetting("field_item_notice.item") ?? "");
  useStep((step) => {
    if (step === "confirm") send("field_item_notice_ok");
  });
  return <div className="mi-aviso">{item}</div>;
}
```

- **Hace todo lo que hace la de la base.** El juego espera los mismos comandos: un aviso que nunca envía su respuesta deja
  el juego parado. Lee antes la de la base, en `app/src/screens`; `SCREENS`, en `app/src/App.tsx`, dice cuál es.
- **Lo que lee y envía** sale de `dw-ui/contract/`. [Escribir pantallas](writing-screens.md) explica cada llamada, y
  `check` avisa de un nombre equivocado.
- **La lógica puede venir hecha.** `dw-ui/contract/screens/<nombre>` sabe lo que hace una pantalla sin dibujar nada:
  `care_menu` da las necesidades, sus textos y cómo atenderlas, y `partner_menu`, los huecos de la bolsa, lo que se
  puede hacer con cada uno y el filtro por tipo. `pause_menu/` tiene las opciones, lo que hace cada una y
  `categories.ts`, que las reparte por tema: una opción nueva del juego se apunta ahí. `new_game/` tiene las reglas y el aleatorizador.
  En las demás, la pantalla usa `useSetting`, `useQuery` y `send`.
- **Los textos propios** de una skin que viaja aparte pasan por `useWords`, de `dw-ui/contract/own-text`: una tabla por
  idioma, y la clave del texto del juego para los idiomas que no tenga. Los de Astra y los de la base están en
  `orion.yaml` de dw-languages, en los 27 idiomas, y se leen con `useText("orion.…")`: lo cuenta
  [el simulador](preview.md#una-página-web-con-las-pantallas).
- **Dónde va y cuánto ocupa** lo puede decir ella, al lado del componente. Si no lo dice, es lo de la base:

  ```tsx
  import type { OwnScreen } from "dw-ui/contract/own-screen";

  export const place: OwnScreen["place"] = "picture"; // "middle", "side" o "picture"
  export const room = { width: 1000, height: 480 }; // lo mínimo que necesita, en dp
  ```

- **Se anima** con las transiciones y `@keyframes` de Orion, que mueven `opacity`, `transform` y los colores, o desde el
  código con `requestAnimationFrame`. Al cerrarse, el juego la quita en el acto: no hay animación de salida.
- **Un ejemplo completo** es la pantalla de cuidados de Astra, `app/src/skins/astra/screens/care_menu.tsx`, frente a la
  común, `app/src/screens/care/CareMenu.tsx`: la misma lógica con otra distribución. Su
  `screens/partner_menu.tsx` abre una ventana distinta para la bolsa y para el compañero.
- Su hoja va a su lado y también admite `$nombre`. Da a sus clases nombres propios, porque las hojas de todas las
  pantallas conviven. Sus otros componentes llevan mayúscula: `screens/MiCaja.tsx`.
- Solo usa `react` y `dw-ui/`: una skin no tiene paquetes propios.

## Qué se mantiene y qué puede cambiar

| Parte | Entre versiones de este repositorio |
| --- | --- |
| `skin.json`, los nombres de tokens, imágenes y pantallas, los tamaños de las imágenes, el ancho de las letras, `dw-ui/contract/` | Se mantiene. Si algo se quita o cambia, sube el número del contrato |
| Tokens, imágenes, hojas y pantallas nuevas | Pueden llegar en cualquier momento; la skin los toma de su base |
| Las hojas y sus clases | Pueden cambiar con una pantalla. `check` avisa de una clase que ya no está |
| `dw-ui/parts/`, `dw-ui/screens/` y el resto del código | Pueden cambiar sin aviso |

Una skin se compila con una versión de este repositorio y lleva dentro todo su código, así que un cambio aquí nunca rompe
una ya instalada. Para tener las pantallas nuevas, actualiza el repositorio y vuelve a pasar `setup`, `test` y `build`.

## Instalarla

`build` deja la skin en `build/skins/<id>`. El jugador copia esa carpeta, o un `.zip` de ella, en `ui/addons` dentro de los
datos del juego, y la elige en las opciones como otra interfaz:

| Sistema | Carpeta |
| --- | --- |
| Windows | `%APPDATA%\indie-modding-games\dwe\ui\addons` |
| Linux | `~/.local/share/indie-modding-games/dwe/ui/addons` |

El juego tiene que llevar el backend de esta interfaz y ser tan nuevo como el `orion.ref` del repositorio que compiló la
skin. Uno anterior puede no conocer algo de sus hojas: escribe `unsupported property` en su registro y no muestra nada.

## Lo que el simulador no enseña

Tiene escenas de los momentos más usados, no de todas las pantallas, y sus comandos no juegan. El texto y las imágenes los
dibuja el navegador, así que puede haber diferencias pequeñas. Antes de compartir una skin que sustituye pantallas,
pruébalas en el juego.

## Cuando cambia este contrato

Para quien mantiene este repositorio: `CONTRACT` está en `app/skin-package/manifest.ts`. Súbelo, ahí y en `app/skin-package/skin.schema.json`,
cuando se quite o cambie algo de la primera fila de arriba, y explica aquí qué tiene que hacer una skin. Después de
cambiar tokens, hojas, imágenes o pantallas, ejecuta `node tools/skin.mjs reference`.
