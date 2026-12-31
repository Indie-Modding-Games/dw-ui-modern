#!/usr/bin/env python3
"""The licences of what this interface brings into a package. A text that several components share is written once.

tools/licenses.py library <Orion's folder> <output.txt> <Rust target>: Orion and the crates of its C library.
tools/licenses.py screens <Orion's folder> <output.txt>: the npm packages and the fonts that go into the
screens."""

import json
import subprocess
import sys
from pathlib import Path

NAMES = ("license", "licence", "copying", "notice", "copyright", "unlicense")
PIXEL_FONTS = """Pixel Body and Pixel Small are drawn from the fonts 9x15 and 7x13 of the X11 misc-fixed collection:
"Public domain font. Share and enjoy.\""""
SAIRA = Path(__file__).resolve().parents[1] / "app/fonts/saira_ofl.txt"
NPM = ("react", "react-reconciler", "scheduler")
MIT = """Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."""


def texts(folder: Path) -> list[str]:
    """The licence files of a package, also those of the sources it carries one folder down."""
    files = sorted(file for file in [*folder.iterdir(), *folder.glob("*/*")]
                   if file.is_file() and file.name.lower().startswith(NAMES) and file.suffix not in (".rs", ".c", ".h"))
    return [file.read_text(encoding="utf-8", errors="replace").strip() for file in files]


def crate_texts(package: dict) -> list[str]:
    found = texts(Path(package["manifest_path"]).parent)
    if found:
        return found
    if "MIT" not in package["license"]:
        sys.exit(f"{package['name']} ships no licence file and is not under the MIT License: {package['license']}")
    authors = ", ".join(package["authors"]) or f"the authors of {package['name']} ({package['repository']})"
    return [f"MIT License\n\nCopyright (c) {authors}\n\n{MIT}"]


def shipped(orion: Path, target: str) -> list[dict]:
    command = ["cargo", "metadata", "--locked", "--format-version", "1", "--filter-platform", target]
    data = json.loads(subprocess.run(command, cwd=orion, check=True, capture_output=True, encoding="utf-8").stdout)
    packages = {package["id"]: package for package in data["packages"]}
    nodes = {node["id"]: node for node in data["resolve"]["nodes"]}
    waiting = [key for key, package in packages.items() if package["name"] == "orion-capi"]
    seen = set()
    while waiting:
        key = waiting.pop()
        if key in seen:
            continue
        seen.add(key)
        waiting += [dep["pkg"] for dep in nodes[key]["deps"] if any(kind["kind"] is None for kind in dep["dep_kinds"])]
    return sorted((packages[key] for key in seen if packages[key]["source"]), key=lambda package: package["name"])


def npm(orion: Path, name: str) -> tuple[str, list[str]]:
    found = sorted((orion / "node_modules/.pnpm").glob(f"{name}@*/node_modules/{name}"))
    if not found:
        sys.exit(f"{name} is not installed in {orion}")
    about = json.loads((found[-1] / "package.json").read_text(encoding="utf-8"))
    return f"{name} {about['version']} ({about['license']})", texts(found[-1])


def main() -> None:
    what, orion, out = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    if what == "library":
        parts = [("Orion (Apache-2.0)", [(orion / "LICENSE").read_text(encoding="utf-8").strip()])]
        parts += [(f"{crate['name']} {crate['version']} ({crate['license']})", crate_texts(crate))
                  for crate in shipped(orion, sys.argv[4])]
    else:
        fonts = (orion / "packages/fonts/OFL.txt").read_text(encoding="utf-8").strip()
        parts = [npm(orion, name) for name in NPM]
        parts += [("Noto Sans (OFL-1.1)\nNoto Sans CJK (OFL-1.1), Copyright 2014-2021 Adobe, cut down", [fonts]),
                  ("Pixel Body, Pixel Small (public domain)", [PIXEL_FONTS]),
                  ("Saira Semi Condensed (OFL-1.1)", [SAIRA.read_text(encoding="utf-8").strip()])]
    owners: dict[str, list[str]] = {}
    for name, found in parts:
        for text in found:
            owners.setdefault(text, []).append(name)
    line = "=" * 80
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n\n".join(f"{line}\n{chr(10).join(names)}\n{line}\n\n{text}" for text, names in owners.items())
                   + "\n", encoding="utf-8")
    print(f"{out}: {len(parts)} components, {len(owners)} texts")


main()
