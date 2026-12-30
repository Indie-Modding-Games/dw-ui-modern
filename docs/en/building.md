# Building and running

You need a clone of dw-engine at the commit in `engine.ref` or later, and a clone of Orion at the commit in `orion.ref`
with its own setup done (`packages/tooling/dev.sh setup`). Nothing is installed here: the scripts use Orion's Rust
target folder and its Node packages.

```sh
export ORION_DIR=~/code/orion
tools/stage-orion.sh    # Orion's C library, into build/orion/<this computer>
tools/build-app.sh      # the screens, into packs/ui_modern, with the type check
```

Then build the game from the engine's folder. The paths must be absolute:

```sh
export DWE_UI_BACKEND_DIRS="orion=$HOME/code/dw-ui-modern"
packages/tooling/dev.sh build --target dwe-game --target dw_ui_modern_tests
```

Put a copy of `packs/ui_modern` next to the engine's `ui_classic` in one folder (packs cannot be links), set
`DWE_UI_PACKS` to that folder and start the game. The interface is in the options, or in `settings.yaml` as
`ui_addon: modern`.

## Another system

`tools/stage-orion.sh` takes the Rust name of a system and fills a folder of its own for it, so several can be ready at
once. Next to the library it writes the system libraries that this library needs, as Rust tells them. CMake picks the
folder of the system it builds for; `ORION_TARGET` names another one.

| System | Name | It also needs |
|---|---|---|
| Linux | `x86_64-unknown-linux-gnu` | |
| Windows, from Linux | `x86_64-pc-windows-msvc` | `clang-cl`, `llvm-lib` and the files of xwin, in `WINSYSROOT` |
| Android | `aarch64-linux-android` | the NDK, in `ANDROID_NDK_HOME`; the API level is `ANDROID_API` |
| macOS | `aarch64-apple-darwin`, `x86_64-apple-darwin` | Xcode |

Rust must have the system first: `rustup target add <name>`. Only Linux has been built and run whole. The library
builds for Windows from Linux. Android waits for the bindings in [what we would ask of Orion](orion-requests.md).

## In a package of the game

A game built with `DWE_UI_BACKEND_DIRS` installs what this interface needs with `cmake --install`: its pack, `UI_ADDONS`
at the root (the id `modern`, from which the launcher knows that this game can open it) and the licences of Orion, its
crates and React in `licenses/orion`. Run both scripts first; without the screens or the library, the configure or the
install step stops. `tools/stage-orion.sh` also stops when the library names a folder of the computer that built it, as
the game's packages do.

The packages that players get don't run those scripts. `tools/bundle.sh <target>...` packs this folder, already built, into
an archive for each system, and every push to main publishes them as the release `bundles-<commit>`
(`.github/workflows/bundles.yml`). The engine pins one of those releases in `packages/tooling/package/ui_modern.sha256`: to
give its players a newer interface, copy the release's `SHA256SUMS` over that file.

## Checks

- `dw_ui_modern_tests` runs the host with small bundles and the real screens, on a renderer that draws nothing. One test
  replays a session recorded on the engine's recording backend and compares what comes back.
- `tools/build-app.sh` fails on a type error and on a hook called only sometimes, and Orion's Vite plugin on CSS it does
  not support.
- `dw_ui_modern_schema <file>` writes `app/host.schema.json` again after the engine's contract changes.

## Pictures

`tools/art/make_icons.py <dw-ui-classic folder>` copies the drawn icons of the classic UI and draws the ones that are ours
into `app/src/assets`.
`tools/cut_names.py <game pack>` cuts the game's Chinese, Japanese and Korean fonts down to the names of the languages,
for the first start. All are run by hand when their source changes.
