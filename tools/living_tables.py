#!/usr/bin/env python3
"""tools/living_tables.py <classic UI pack>: brings over the scenes of the living card tables, which its
ui/card_duel/living holds as Lua, and the dark pictures beside them. A scene becomes JSON, with the
named numbers of a row in an object at its end; its colours become classes, since Orion tints an
image only by its sheet. Run it by hand when a scene changes. Needs Pillow."""

import json
import re
import sys
from pathlib import Path

from PIL import Image

LIVING = Path(__file__).resolve().parents[1] / "app/src/screens/duel/living"
SHEET = LIVING.parents[2] / "styles/duel-living-tints.css"
TOKEN = re.compile(r'--[^\n]*|\s+|(?P<sign>[{}=,])|"(?P<text>[^"]*)"|(?P<number>-?\d+(?:\.\d+)?)|(?P<word>\w+)')
WORDS = {"true": True, "false": False}


def tokens(source):
    for found in TOKEN.finditer(source):
        if found.lastgroup:
            yield found.lastgroup, found[found.lastgroup]


def value_at(read, at):
    """The value that starts at a token, and the token after it."""
    kind, text = read[at]
    if kind == "text":
        return text, at + 1
    if kind == "number":
        return float(text) if "." in text else int(text), at + 1
    if kind == "word":
        return WORDS[text], at + 1
    rows, named, at = [], {}, at + 1
    while read[at][1] != "}":
        if read[at + 1][1] == "=":
            named[read[at][1]], at = value_at(read, at + 2)
        else:
            row, at = value_at(read, at)
            rows.append(row)
        if read[at][1] == ",":
            at += 1
    return (rows + [named] if named else rows) if rows else named, at + 1


def main():
    living = Path(sys.argv[1]) / "ui/card_duel/living"
    colours = set()
    for folder in ("scenes", "sides"):
        (LIVING / folder).mkdir(exist_ok=True)
    for file in sorted((living / "tables").glob("*.lua")):
        source = file.read_text().partition(" = ")[2]
        colours |= set(re.findall(r'"#(\w{6})"', source))
        scene, _ = value_at(list(tokens(source)), 0)
        text = json.dumps(scene, separators=(",", ":"))
        (LIVING / f"scenes/{file.stem}.json").write_text(f"{text}\n")
        Image.open(living / f"sides/{file.stem}.webp").convert("RGB").save(LIVING / f"sides/{file.stem}.png", optimize=True)
    rules = (f".tint-{colour} {{\n  -orion-tint: #{colour};\n}}\n" for colour in sorted(colours))
    SHEET.write_text("/* Written by tools/living_tables.py. */\n" + "".join(rules))


if __name__ == "__main__":
    main()
