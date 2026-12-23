# Compilar y correr

Hacen falta un clon de dw-engine en el commit de `engine.ref` o uno posterior, y un clon de Orion en el commit de
`orion.ref` con su preparación hecha (`packages/tooling/dev.sh setup`). Aquí no se instala nada: los scripts usan la
carpeta `target` de Rust y los paquetes de Node de Orion.

```sh
export ORION_DIR=~/code/orion
tools/stage-orion.sh    # la biblioteca C de Orion, en build/orion
tools/build-app.sh      # las pantallas, en packs/ui_modern, con la revisión de tipos
```

Luego se compila el juego desde la carpeta del motor. Las rutas deben ser absolutas:

```sh
export DWE_UI_BACKEND_DIRS="orion=$HOME/code/dw-ui-modern"
packages/tooling/dev.sh build --target dwe-game --target dw_ui_modern_tests
```

Pon una copia de `packs/ui_modern` junto al `ui_classic` del motor en una misma carpeta (los packs no pueden ser
enlaces), apunta `DWE_UI_PACKS` a esa carpeta y arranca el juego. La interfaz se elige en las opciones, o en
`settings.yaml` con `ui_addon: modern`.

## Comprobaciones

- `dw_ui_modern_tests` corre el host con bundles pequeños y con las pantallas de verdad, sobre un renderizador que no
  dibuja nada. Un test repite una sesión grabada en el backend de grabación del motor y compara lo que vuelve.
- `tools/build-app.sh` falla con un error de tipos y con un hook que se llama solo a veces, y el plugin de Vite de Orion
  con el CSS que no admite.
- `dw_ui_modern_schema <archivo>` vuelve a escribir `app/host.schema.json` cuando cambia el contrato del motor.

## Imágenes

`tools/art/make_icons.py <carpeta de dw-ui-classic>` copia los iconos dibujados de la interfaz clásica y dibuja los
nuestros en `app/src/assets`. `tools/measure_letters.py <fuente normal> <fuente negrita>` escribe
`app/src/parts/letter-widths.ts`. Los dos se corren a mano cuando cambia lo que leen.
