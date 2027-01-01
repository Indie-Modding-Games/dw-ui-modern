#!/usr/bin/env bash
# tools/stage-orion.sh [target]: builds Orion's C library at the commit of orion.ref for a Rust target (this computer's
# when left out) and puts it in build/orion/<target>, with its header, the system libraries it links and the licences
# of its crates.
# ORION_DIR is a clone of Orion; its target folder is reused. Rust must have the target: rustup target add <target>.
# Windows from Linux: clang-cl and llvm-lib, with the files of xwin in WINSYSROOT (/opt/xwin/sysroot).
# Android: the NDK in ANDROID_NDK_HOME, for the API level in ANDROID_API (33).
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
orion=${ORION_DIR:?set ORION_DIR to a clone of Orion}
host=$(rustc -vV | sed -n 's/^host: //p')
target=${1:-$host}
wanted=$(<"$root/orion.ref")
have=$(git -C "$orion" rev-parse HEAD)
if [[ $have != "$wanted" ]]; then
  echo "$orion is at $have, not at $wanted (orion.ref)" >&2
  exit 1
fi
if [[ ! -d $(rustc --print target-libdir --target "$target") ]]; then
  echo "Rust has no $target here: rustup target add $target" >&2
  exit 1
fi

# No folder of this computer may be named in the library: a package of the game that names one is refused.
cargo_home=$(realpath "${CARGO_HOME:-$HOME/.cargo}")
source=$(realpath "$orion")
RUSTFLAGS="${RUSTFLAGS:-} --remap-path-prefix=$cargo_home=cargo --remap-path-prefix=$source=orion"
export RUSTFLAGS
maps="-ffile-prefix-map=$cargo_home=cargo -ffile-prefix-map=$source=orion"
[[ $target != *-pc-windows-msvc ]] || maps=${maps//-ffile/\/clang:-ffile}
suffix=${target//-/_}
export "CFLAGS_$suffix=$maps"

# The C compiler of the target for the JavaScript engine, under the names that the cc crate reads.
use_compiler() {
  export "CC_$suffix=$1" "AR_$suffix=$2" "CFLAGS_$suffix=$maps ${3:-}"
}

library=liborion_capi.a
case $target in
  *-pc-windows-msvc)
    library=orion_capi.lib
    # The static runtime, as the game's.
    export RUSTFLAGS="$RUSTFLAGS -C target-feature=+crt-static"
    [[ $host == *-windows-* ]] || use_compiler clang-cl llvm-lib "/winsysroot${WINSYSROOT:-/opt/xwin/sysroot}"
    ;;
  *-linux-android)
    ndk=${ANDROID_NDK_HOME:?set ANDROID_NDK_HOME to the NDK}
    bin=$(echo "$ndk"/toolchains/llvm/prebuilt/*/bin)
    use_compiler "$bin/$target${ANDROID_API:-33}-clang" "$bin/llvm-ar"
    # bindgen reads the engine's headers with this computer's libclang, so it is told where the NDK's are.
    export "BINDGEN_EXTRA_CLANG_ARGS_$suffix=--sysroot=${bin%/bin}/sysroot --target=$target${ANDROID_API:-33}"
    ;;
  *-apple-darwin)
    export MACOSX_DEPLOYMENT_TARGET=${MACOSX_DEPLOYMENT_TARGET:-13.3}
    ;;
esac

log=$(mktemp)
trap 'rm -f "$log"' EXIT
(cd "$orion" && cargo rustc --release --locked -p orion-capi --crate-type staticlib --target "$target" \
  -- --print native-static-libs) 2> >(tee "$log" >&2)

stage=$root/build/orion/$target
mkdir -p "$stage/lib" "$stage/include"
cp "$orion/target/$target/release/$library" "$stage/lib/"
cp "$orion/packages/orion-capi/include/orion.h" "$stage/include/"
# One name a line. The C and compiler runtimes are left to the program's own link.
sed -n 's/^.*native-static-libs: //p' "$log" | tail -1 | sed 's/-framework /-framework:/g' | tr ' ' '\n' |
  sed 's/^-l//; s/\.lib$//; s/^-framework:/-framework /' |
  grep -vE '^(c|gcc_s|gcc|/defaultlib:.*|)$' | awk '!seen[$0]++' >"$stage/lib/system-libraries.txt"
python3 "$root/tools/licenses.py" library "$orion" "$stage/licenses.txt" "$target"
named=$(strings -n 6 "$stage/lib/$library" | grep -F -e "$HOME/" -e "$source/" || true)
if [[ -n $named ]]; then
  echo "$library names a folder of this computer:" >&2
  printf '%s\n' "${named::400}" >&2
  exit 1
fi
echo "$stage"
