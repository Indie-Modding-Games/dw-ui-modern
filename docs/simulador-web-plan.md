# Plan: simulador web de la UI (`dw-ui-modern`)

## Objetivo

Una **página web estática** que enseñe las pantallas del juego en su contexto, sin ejecutar `dw-engine`, con un panel
discreto para cambiar de skin, idioma, pantalla y escenario. Cada vista tiene una URL que se puede compartir.

Las pantallas son las mismas de `app/src`: el simulador no las copia ni las modifica. Solo ocupa el lugar del juego.

## Estado

Fases 0, 1, 2 y 3 hechas, con 44 escenarios. Falta la 4, la publicación. En esto se aparta de lo planeado:

- **Los estados no están escritos a mano.** Son grabaciones del juego real (`tools/simulator/scenes.py`), en inglés y en
  español, sin los ajustes ni los datos personales de quien grabó. Solo el calendario es inventado: el juego con el que se
  grabó no lo publicaba.
- **El foco sí funciona.** `simulator/orion/focus.ts` copia la navegación de Orion, con teclado incluido.
- **El modo DOM de Orion se ajusta al compilar** (`DOM_EDITS`): foco, botones, dibujos del juego y velocidad. Si Orion
  cambia esas líneas, el build se detiene.
- **Los textos** incluyen los del juego que nombra algún escenario o pantalla (295 por idioma), no solo los del motor.
- `simulator/public/texts` y `tools/simulator/texts.py` ocupan el lugar de `web/demo` y `demo_texts.py`.
- La comprobación es `npm run simulator:check` (`tools/simulator/check.mjs`).

Sin la copia del jugador faltan algunas imágenes: los retratos, las lápidas del calendario y el cuadro del torneo en Astra.
El calendario tampoco las tiene con ella, porque el motor de `engine.ref` no las trae.

## Qué se comprobó antes de empezar

Se hizo un prototipo desechable, fuera del repo, con Orion en el commit de `orion.ref`:

- `vite build` genera una página estática que muestra `main_menu` y `pause_menu` en Chrome, servida
  desde una subcarpeta y **sin compilar el WASM de Orion**.
- La skin y la pantalla cambian **sin recargar**: basta con `host.set("host.look", …)` y `host.set("screen.<x>", …)`.
- La salida ocupa unos 12 MB (8,4 MB son imágenes) y su JavaScript unos 400 kB con gzip.
- Los textos de la interfaz están en el repo del motor (MIT), en `packages/content/packs/game/localization`: 2654 por
  idioma, unos 150 kB. Con el clon local, que no está en `engine.ref`, cubren unas 893 de las 936 claves que cita `app/src`.

Aún **sin comprobar**: el escalado del escenario, el cambio de idioma en vivo y las pantallas con datos.

## Requisitos previos

| Problema | Efecto | Arreglo |
| --- | --- | --- |
| `app/skin-sheets.ts` compara rutas con `\` y con `/` | En Windows falla **también el build del juego** | `normalizePath` de Vite en `SOURCES` y en `resolveId`. Con eso compilaron los dos builds |
| `orion-vite` crea el glob de los mocks con `\` | En Windows, la vista previa actual se queda sin mocks | Se corrige en Orion. La web no depende de ello: importa los mocks directamente |
| El clon local de Orion no está en `orion.ref` | Falta `rewriteCss`, que usan las skins | `git checkout` del commit de `orion.ref` y `pnpm install` |
| `tools/build-app.sh` crea enlaces simbólicos | Git Bash puede copiar en vez de enlazar | Comprobarlo en Windows. Si falla, usar WSL o uniones (`junction`) |

El arreglo de `skin-sheets.ts` va en su propio commit, porque es útil aunque el simulador no se haga.

## Decisiones de diseño

### 1. Modo DOM, sin WASM

La web usa solo el modo `dom` de `orion-preview`. El WASM exige compilar Rust y no admite todas las imágenes a la vez.

`orion-preview` importa el WASM aunque no se use, así que la configuración web sustituye ese módulo por uno vacío.

El modo DOM tiene dos límites, que el README debe decir:

- El navegador coloca los textos, así que **no es exacto al píxel**. Para comparar con el juego sigue estando `shots.mjs`.
- No conoce el foco de Orion, así que `simulator/orion/focus.ts` lo pone. El mando no se lee.

### 2. Una configuración de Vite aparte

`vite.config.ts` sigue siendo la del juego. `vite.simulator.config.ts` es la de la web, y lo común pasa a `vite.shared.ts`. Así
no hay condiciones por modo en el build que se distribuye con el juego. La configuración web:

- quita el `build.lib` que impone `orion-vite` y usa `app/simulator.html` como entrada;
- usa `base: "./"`, porque GitHub Pages sirve desde una subcarpeta;
- omite `keptPictures` y `lentFonts`, que son del pack;
- declara **todas** las fuentes, también las CJK: si falta una, el lint de CSS detiene el build;
- escribe en `build/simulator/`, que ya está ignorado;
- en desarrollo sirve `app/simulator.html` antes que la página propia de `orion-vite`.

`index.html` tiene que quedar en la raíz de la salida: las rutas de las imágenes son relativas a la página.

### 3. El estado ya existe: no se crea otro store

`connectMocks` guarda el estado, avisa a React y valida cada valor contra `host.schema.json`. Un store propio lo
duplicaría. Solo falta poder **cambiar la grabación** que leen los mocks, hoy fijada al cargar la página.

Un escenario tiene la misma forma que una grabación de `record.py` (`setting`, `query`, `screen`), de modo que ambos usan
el mismo camino. Para aplicar uno:

1. cerrar las pantallas abiertas y esperar a que React las desmonte;
2. cambiar la grabación actual;
3. publicar todos los `setting.*`, también los vacíos, para que no quede nada del escenario anterior;
4. abrir las pantallas nuevas y poner `host.top`.

Cerrar antes de abrir es necesario: `field`, `player` y `weather` no tienen evento `.changed`, y sus respuestas solo se
vuelven a pedir cuando un componente se monta. En los demás módulos se puede emitir `event.<módulo>.changed`.

### 4. Órdenes: pocas y explícitas

Por defecto una orden va al registro, como ahora. Solo tienen efecto las que hacen falta para moverse: abrir y cerrar
pantallas, `open_menu`, y elegir skin e idioma. **No se simulan reglas del juego.** Para ver un resultado se crea otro
escenario.

### 5. Escenario a escala

El juego diseña para 960×720 y escala a la ventana (`host/src/Fit.cpp`); los mocks usan los píxeles del navegador. La web
copia la regla `unitOf`, da al escenario el tamaño lógico y lo amplía con CSS. `host.look` recibe el tamaño del
escenario, no `innerWidth`. Esto también permite elegir tamaños fijos, como el de un móvil.

Detrás de la UI hay un **fondo** por escenario: una imagen o un color, sin mapa ni personajes en 3D.

### 6. Panel fuera de Orion

HTML y TypeScript normales, sin React ni dependencias. Va en un *shadow root* para que sus estilos no se mezclen con
los del juego. Se abre con un botón pequeño o con `F2`, y mientras tiene el foco sus teclas no llegan a la UI.

### 7. La URL es la única fuente

Sin `localStorage`: un enlace debe verse igual para todos. El panel actualiza la URL con `history.replaceState`.

| Parámetro | Valor | Por defecto |
| --- | --- | --- |
| `scene` | id del escenario | `title` |
| `open` | pantallas sueltas, la última con la entrada | las del escenario |
| `skin` | `pixel` o `astra` | `pixel` |
| `language` | `en`, `es` | `en` |
| `pad` | `letters`, `shapes`, `positions`, `touch` | teclado |
| `size` | `1280x720` y similares | la ventana |
| `cut` | `izq,arriba,der,abajo` | sin recorte |

Se conservan los nombres que ya usan los mocks. Un valor desconocido vuelve al valor por defecto.

**Atención con la skin:** el juego guarda Astra como `devvago`, y `?skin=astra` muestra hoy Retro sin avisar. La web
convierte el id con el campo `saved` de `SKINS`.

## Datos de demostración

- **Textos:** un script los extrae del motor en el commit de `engine.ref` y solo guarda las claves que usa la app. Se
  versionan `en` y `es`, para que el build no necesite el motor. Reutiliza `texts()` de `content.py`.
- **Estados:** escritos a mano en TypeScript, con valores inventados y tipados con `SettingName`, `QueryName` y `Answer`.
  `conform` rellena en silencio lo que falta, así que sin tipos una errata pasaría inadvertida.
- **Imágenes:** las de `app/src/assets` y las skins ya están en el build. Las que se piden con `host.image` vienen del
  contenido del jugador: **no se publican**. En su lugar va una imagen neutra.
- Las grabaciones de `build/preview` siguen en local y nunca entran en `build/simulator`.

## Estructura

```text
app/
  web.html                la página; sale como index.html
  vite.shared.ts          fuentes y plugins comunes
  vite.simulator.config.ts      build web
  mocks/recorded/state.ts la grabación actual pasa a poder cambiarse
  web/
    main.ts               arranca Orion, los mocks y el panel
    address.ts            URL <-> opciones
    simulation.ts         aplica escenario, skin, idioma y tamaño
    stage.ts              tamaño y escala
    panel/                panel.ts, panel.css
    scenes/               un archivo por escenario, e index.ts
    demo/texts/           en.json, es.json
tools/preview/demo_texts.py
```

También cambian `mocks/host.mock.ts` (textos y `look` dejan de ser constantes; rutas sin `/` inicial), `package.json`
(`dev:web`, `build:web`), `tsconfig.json` (incluir `web`) y `docs/{en,es}/preview.md`. **`app/src` no cambia**: si algo lo
pide, se discute antes.

## Fases

Cada fase es un PR que se puede revisar y fusionar por separado.

### Fase 0: el build en Windows

Arreglar `skin-sheets.ts`.

**Hecho cuando:** `vite build` del juego termina en Windows y en Linux da el mismo resultado que antes.

### Fase 1: página estática

`vite.shared.ts`, `vite.simulator.config.ts`, `index.html`, `web/main.ts` y los textos `en`/`es`.

**Hecho cuando:**

- `build/simulator`, servida desde una subcarpeta, muestra el título con textos reales en las dos skins;
- no hay errores en la consola ni peticiones 404;
- `app.js` del juego no cambia.

### Fase 2: simulación y panel

`simulation.ts`, `address.ts`, `stage.ts`, el panel y tres escenarios: `title`, `field` y `pause`.

**Hecho cuando:**

- skin, idioma, escenario y pantalla cambian sin recargar;
- ir de A a B deja lo mismo que abrir B directamente;
- copiar la URL en otra ventana reproduce la vista;
- a 1280×720, 1920×1080 y 1600×720 la UI se ve completa.

### Fase 3: escenarios

En este orden, uno o dos por PR: diálogo, compañero y bolsa, tienda, combate, dormir y guardar, mapa, cartas, torneo y
en línea. El panel ofrece las 74 pantallas de `SCREENS` desde la fase 2; las que no tienen datos se marcan «sin datos».

**Hecho cuando:** cada escenario se revisa en las dos skins y los dos idiomas, sin claves de texto a la vista.

### Fase 4: publicación

Un flujo de GitHub Actions que descarga Orion en `orion.ref`, construye y publica en GitHub Pages. Documentación en
`docs/{en,es}/preview.md`.

**Hecho cuando:** un cambio en `main` actualiza la página sin pasos manuales.

## Pruebas

- **Tipos:** `tsc` incluye `web/`.
- **Datos:** una prueba recorre los escenarios y falla si un ajuste, una pregunta o una pantalla no existe en
  `host.schema.json`, o si falta un texto.
- **Humo:** Chrome sin ventana abre cada escenario en las dos skins y falla ante excepciones, 404 o cero capas. Puede
  reutilizar partes de `shots.mjs`, que hoy asume `google-chrome` en Linux.

## Riesgos

| Riesgo | Respuesta |
| --- | --- |
| Orion cambia y rompe los ajustes de su plugin | Versión fijada en `orion.ref`; los ajustes, juntos en `vite.simulator.config.ts`, y la prueba de humo |
| El contrato cambia y los escenarios quedan viejos | Los tipos y la prueba de datos lo detectan |
| El simulador crece hasta imitar el juego | Decisión 4: escenarios nuevos en vez de reglas |
| Se publica contenido del jugador | Sus imágenes solo entran con `--mode own`, que escribe en otra carpeta |

## Fuera del alcance

Emular el motor, conectarse a un juego real, cambiar el contrato o el host C++, el modo WASM en la web, sonido, 3D y
otros idiomas además de `en` y `es`.

## Por decidir

Ninguna bloquea las fases 0 a 2.

1. **¿Se pueden publicar los 295 textos del juego original?** Si no, `texts.py` puede dejarlos fuera.
2. **¿Dónde se publica?** Se propone GitHub Pages de este repo. Hace falta el visto bueno de quien lo mantiene, también
   para mostrar en público el arte que ya contiene.
