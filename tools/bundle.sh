#!/usr/bin/env bash
# tools/bundle.sh <target>...: packs what a build of the game needs to link this interface, one archive for each Rust
# target, into build/bundles. Each holds the folder that DWE_UI_BACKEND_DIRS takes, so the game's build needs neither
# Rust nor Node. SHA256SUMS names them under the release that carries them, bundles-<commit>.
# Run tools/build-app.sh and tools/stage-orion.sh <target> first.
set -euo pipefail
cd "$(dirname "$0")/.."

release=bundles-$(git rev-parse --short=12 HEAD)
rm -rf build/bundles
mkdir -p build/bundles
for target in "$@"; do
  name=dw-ui-modern-$target
  tar --sort=name --owner=0 --group=0 --numeric-owner --mtime="@$(git log -1 --format=%ct)" --mode=u=rwX,go=rX \
    --transform "s,^,$name/," -cf - \
    LICENSE CMakeLists.txt UI_ADDONS cmake host/src packs build/screens-licenses.txt "build/orion/$target" |
    xz -9 >"build/bundles/$name.tar.xz"
done
cd build/bundles
sha256sum ./*.tar.xz | sed "s,  \./,  $release/," >SHA256SUMS
cat SHA256SUMS
