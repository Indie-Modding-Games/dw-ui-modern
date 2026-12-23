# Building and running

You need a clone of dw-engine at the commit in `engine.ref` or later, and a clone of Orion at the commit in `orion.ref`
with its own setup done (`packages/tooling/dev.sh setup`). Nothing is installed here: the scripts use Orion's Rust
target folder and its Node packages.

```sh
export ORION_DIR=~/code/orion
tools/stage-orion.sh    # Orion's C library, into build/orion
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

## Checks

- `dw_ui_modern_tests` runs the host with small bundles and the real screens, on a renderer that draws nothing. One test
  replays a session recorded on the engine's recording backend and compares what comes back.
- `tools/build-app.sh` fails on a type error and on a hook called only sometimes, and Orion's Vite plugin on CSS it does
  not support.
- `dw_ui_modern_schema <file>` writes `app/host.schema.json` again after the engine's contract changes.

## Pictures

`tools/art/make_icons.py <dw-ui-classic folder>` copies the drawn icons of the classic UI and draws the ones that are ours
into `app/src/assets`. `tools/measure_letters.py <regular font> <bold font>` writes `app/src/parts/letter-widths.ts`. Both
are run by hand when their source changes.
