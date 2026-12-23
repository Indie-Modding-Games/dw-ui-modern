#!/usr/bin/env python3
"""Writes how wide the letters are, for the names the game places and the texts squeezed into their room.

  measure_letters.py <noto_sans.ttf> <noto_sans_bold.ttf>
"""
import sys
from pathlib import Path

from PIL import ImageFont

OUT = Path(__file__).resolve().parents[1] / "app/src/parts/letter-widths.ts"
EM = 1000
# First and last letter: Latin, Greek and Cyrillic, and the signs of a text.
RANGES = [(0x20, 0x17F), (0x370, 0x45F), (0x2010, 0x2026)]
PER_LINE = 18


def table(name, path):
    font = ImageFont.truetype(path, EM)
    lines = ["", f"export const {name}: LetterWidths = ["]
    for first, last in RANGES:
        widths = [str(round(font.getlength(chr(code)))) for code in range(first, last + 1)]
        lines += ["  [", f"    {first},", "    // prettier-ignore", "    ["]
        lines += ["      " + ", ".join(widths[at : at + PER_LINE]) + "," for at in range(0, len(widths), PER_LINE)]
        lines += ["    ],", "  ],"]
    return [*lines, "];"]


def main():
    plain, bold = sys.argv[1:]
    head = ["/** Made by tools/measure_letters.py: thousandths of the letters' size, from the first one on. */",
            "export type LetterWidths = readonly (readonly [first: number, widths: readonly number[]])[];"]
    OUT.write_text("\n".join([*head, *table("PLAIN_WIDTHS", plain), *table("BOLD_WIDTHS", bold)]) + "\n")


main()
