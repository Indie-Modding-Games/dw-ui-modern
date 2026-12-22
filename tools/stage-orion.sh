#!/usr/bin/env bash
# Builds Orion's C library at the commit of orion.ref and puts it, with its header, in build/orion.
# ORION_DIR is a clone of Orion; its target folder is reused.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
orion=${ORION_DIR:?set ORION_DIR to a clone of Orion}
wanted=$(cat "$root/orion.ref")
have=$(git -C "$orion" rev-parse HEAD)
if [[ $have != "$wanted" ]]; then
  echo "$orion is at $have, not at $wanted (orion.ref)" >&2
  exit 1
fi
(cd "$orion" && cargo build --release --offline -p orion-capi)
mkdir -p "$root/build/orion/lib" "$root/build/orion/include"
cp "$orion/target/release/liborion_capi.a" "$root/build/orion/lib/"
cp "$orion/packages/orion-capi/include/orion.h" "$root/build/orion/include/"
