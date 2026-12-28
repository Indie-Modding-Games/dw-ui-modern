#!/usr/bin/env python3
"""Draws the pictures round the minimap: the sun, the moon, the way out and the north of each skin."""
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

ASSETS = Path(__file__).resolve().parents[2] / "app/src/assets/minimap"
FULL = 512
# Twice as many pixels as each takes on screen at 720 lines: the UI has no smaller copies of a picture.
SIDES = {"sun": 40, "moon": 40, "door": 30, "north_retro": 24, "north_astra": 24}
OUTLINE = 0.09
INK = (10, 15, 24)


def arc(x, y, radius):
    return [(x + radius * math.cos(math.tau * at / 72), y + radius * math.sin(math.tau * at / 72)) for at in range(72)]


ARCH = [(0.12, 0.97), (0.12, 0.42), (0.2, 0.2), (0.36, 0.06), (0.5, 0.03), (0.64, 0.06), (0.8, 0.2), (0.88, 0.42), (0.88, 0.97)]
WAY = [(0.34, 0.97), (0.34, 0.5), (0.5, 0.34), (0.66, 0.5), (0.66, 0.97)]
NORTH = [(0.5, 0.14), (0.98, 0.86), (0.02, 0.86)]
DRAWINGS = {
    "sun": (arc(0.5, 0.5, 0.5), None, "#ffe14a"),
    "moon": (arc(0.5, 0.5, 0.5), arc(0.72, 0.36, 0.34), "#fff6cf"),
    "door": (ARCH, WAY, "#ffb347"),
    "north_retro": (NORTH, None, "#efc63c"),
    "north_astra": (NORTH, None, "#fff371"),
}


def mask(shape):
    made = Image.new("L", (FULL, FULL))
    places = [tuple((OUTLINE + at * (1 - 2 * OUTLINE)) * FULL for at in point) for point in shape]
    ImageDraw.Draw(made).polygon(places, fill=255)
    return made


def drawing(side, shape, ink, colour):
    inside = mask(shape)
    outline = OUTLINE * (1 - 2 * OUTLINE) * FULL
    ring = inside.copy()
    draw = ImageDraw.Draw(ring)
    places = [tuple((OUTLINE + at * (1 - 2 * OUTLINE)) * FULL for at in point) for point in shape]
    draw.line([*places, places[0]], fill=255, width=round(2 * outline))
    for x, y in places:
        draw.ellipse((x - outline, y - outline, x + outline, y + outline), fill=255)
    if ink:
        inside = ImageChops.subtract(inside, mask(ink))
    picture = Image.new("RGB", ring.size, INK)
    picture.paste(Image.new("RGB", ring.size, colour), mask=inside)
    picture.putalpha(ring)
    return picture.resize((side, side), Image.Resampling.BOX)


ASSETS.mkdir(parents=True, exist_ok=True)
for name, parts in DRAWINGS.items():
    drawing(SIDES[name], *parts).save(ASSETS / f"{name}.png", optimize=True)
