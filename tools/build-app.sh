#!/usr/bin/env bash
# Builds the screens into packs/ui_modern/ui/addons/modern/app. The Node packages are those of the
# Orion checkout in ORION_DIR (`packages/tooling/dev.sh setup` there), so nothing is installed here.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ORION_DIR:?set it to a checkout of Orion at the commit in orion.ref}"

if [[ $(git -C "$ORION_DIR" rev-parse HEAD) != "$(<orion.ref)" ]]; then
  echo "$ORION_DIR is not at $(<orion.ref)" >&2
  exit 1
fi

packages=$(realpath "$ORION_DIR/apps/hud/node_modules")
mkdir -p build/node/@adoriona build/node/@types build/node/@vitejs build/fonts
for name in react vite @types/react @vitejs/plugin-react \
  @adoriona/orion-{host,preview,react,vite}; do
  ln -sfn "$(realpath "$packages/$name")" "build/node/$name"
done
ln -sfn "$(realpath "$ORION_DIR/packages/orion-dom")" build/node/@adoriona/orion-dom
ln -sfn ../build/node app/node_modules
# The game's asset ids are lower-case.
cp "$ORION_DIR/packages/fonts/NotoSans-Regular.ttf" build/fonts/noto_sans.ttf
cp "$ORION_DIR/packages/fonts/NotoSans-Bold.ttf" build/fonts/noto_sans_bold.ttf

# A hook called only sometimes breaks the whole UI the moment its condition changes.
"$ORION_DIR/node_modules/.bin/oxlint" -A all -D react/rules-of-hooks --react-plugin app/src

# Each folder only uses those that docs/en/architecture.md lets it.
node tools/architecture/check.mjs

cd app
# The build writes src/host.d.ts, which the check of the types reads.
node node_modules/vite/bin/vite.js build --configLoader native
node "$ORION_DIR/node_modules/typescript/bin/tsc" -p .
python3 ../tools/licenses.py screens "$ORION_DIR" ../build/screens-licenses.txt
