#!/usr/bin/env python3
"""Draws the bubble's tail, app/src/assets/bubble_tail.png: 22x11 dp at four pixels each. Needs Pillow."""

from pathlib import Path

from PIL import Image, ImageDraw

INK = (5, 12, 26, 255)
PAPER = (242, 240, 225, 255)
SCALE, FINER = 4, 4
WIDTH, HEIGHT, RIM = 22, 11, 3

unit = SCALE * FINER
picture = Image.new("RGBA", (WIDTH * unit, HEIGHT * unit), INK[:3] + (0,))
draw = ImageDraw.Draw(picture)
slope = RIM * 2**0.5
for colour, inset in ((INK, 0), (PAPER, slope)):
    points = [(inset, 0), (WIDTH - inset, 0), (WIDTH / 2, HEIGHT - inset)]
    draw.polygon([(x * unit, y * unit) for x, y in points], fill=colour)
out = Path(__file__).parent.parent / "app/src/assets/bubble_tail.png"
picture.resize((WIDTH * SCALE, HEIGHT * SCALE), Image.BOX).save(out, optimize=True)
