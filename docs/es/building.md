# Compilar y correr

Hacen falta un clon de dw-engine en el commit de `engine.ref` o uno posterior, y un clon de Orion en el commit de
`orion.ref` con su preparación hecha (`packages/tooling/dev.sh setup`). Aquí no se instala nada: los scripts usan la
carpeta `target` de Rust y los paquetes de Node de Orion.

```sh
export ORION_DIR=~/code/orion
tools/stage-orion.sh    # la biblioteca C de Orion, en build/orion/<este equipo>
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

## Otro sistema

`tools/stage-orion.sh` recibe el nombre que Rust da a un sistema y llena una carpeta propia para él, así que varios pueden
estar listos a la vez. Junto a la biblioteca escribe las del sistema que ella necesita, según las dice Rust. CMake toma la
carpeta del sistema para el que compila; `ORION_TARGET` nombra otra.

| Sistema | Nombre | Además necesita |
|---|---|---|
| Linux | `x86_64-unknown-linux-gnu` | |
| Windows, desde Linux | `x86_64-pc-windows-msvc` | `clang-cl`, `llvm-lib` y los archivos de xwin, en `WINSYSROOT` |
| Android | `aarch64-linux-android` | el NDK, en `ANDROID_NDK_HOME`; el nivel de API es `ANDROID_API` |
| macOS | `aarch64-apple-darwin`, `x86_64-apple-darwin` | Xcode |

Rust debe tener antes el sistema: `rustup target add <nombre>`. Solo Linux se ha compilado y corrido entero. La biblioteca
compila para Windows desde Linux. Android espera las definiciones de
[lo que pediríamos a Orion](orion-requests.md).

## En un paquete del juego

Un juego compilado con `DWE_UI_BACKEND_DIRS` instala con `cmake --install` lo que esta interfaz necesita: su paquete,
`UI_ADDONS` en la raíz (el id `modern`, por el que el lanzador sabe que este juego puede abrirla) y las licencias de Orion,
de sus crates y de React en `licenses/orion`. Antes hay que correr los dos scripts; sin las pantallas o la biblioteca, la
configuración o la instalación se detiene. `tools/stage-orion.sh` también se detiene cuando la biblioteca nombra una
carpeta de la computadora que la compiló, igual que los paquetes del juego.

Los paquetes que reciben los jugadores no corren esos scripts. `tools/bundle.sh <sistema>...` empaqueta esta carpeta, ya
compilada, en un archivo por sistema, y cada push a main los publica como la versión `bundles-<commit>`
(`.github/workflows/bundles.yml`). El motor fija una de esas versiones en `packages/tooling/package/ui_modern.sha256`: para
dar a sus jugadores una interfaz más nueva, se copia el `SHA256SUMS` de la versión sobre ese archivo.

## Comprobaciones

- `dw_ui_modern_tests` corre el host con bundles pequeños y con las pantallas de verdad, sobre un renderizador que no
  dibuja nada. Un test repite una sesión grabada en el backend de grabación del motor y compara lo que vuelve.
- `tools/build-app.sh` falla con un error de tipos y con un hook que se llama solo a veces, y el plugin de Vite de Orion
  con el CSS que no admite.
- `dw_ui_modern_schema <archivo>` vuelve a escribir `app/host.schema.json` cuando cambia el contrato del motor.

## Imágenes

`tools/art/make_icons.py <carpeta de dw-ui-classic>` copia los iconos dibujados de la interfaz clásica y dibuja los
nuestros en `app/src/assets`. `tools/cut_names.py <paquete del juego>` recorta las fuentes del juego de
chino, japonés y coreano a los nombres de los idiomas, para el primer inicio. Se corren a mano cuando cambia lo que leen.
