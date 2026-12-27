#!/usr/bin/env python3
"""Makes the frames and the icons of the two skins in app/src/skins/<skin>/art, from the sheets of the classic UI
(2 pixels per dp) and with Astra's windows drawn here:
    tools/art/make_skin_frames.py <dw-ui-classic>/packs/ui_classic/ui
"""

import sys
from pathlib import Path

from PIL import Image

SOURCES = Path(__file__).resolve().parents[2] / "app/src"
SKINS = SOURCES / "skins"
MENU = SOURCES / "assets/menu"
RETRO = SKINS / "pixel/art"
ASTRA = SKINS / "astra/art"

BOX = 80
SLICE = 32
BRACKET = 68

RETRO_PARTS = {
    "row": (320, 0, 40, 40),
    "corners": (0, 96, 120, 120),
    "cursor": (272, 96, 36, 44),
    "more": (424, 96, 44, 32),
    "key": (0, 240, 40, 76),
    "tab": (48, 240, 120, 96),
    "tab_on": (176, 240, 120, 96),
    "fill_hp": (304, 240, 20, 32),
    "fill_mp": (328, 240, 20, 32),
    "fill_st": (352, 240, 20, 32),
    "fill_gd": (376, 240, 20, 32),
    "fill_rd": (400, 240, 20, 32),
    "fill_pk": (424, 240, 20, 32),
    "fill_bl": (448, 240, 20, 32),
    "arrow_left": (312, 96, 20, 28),
    "arrow_right": (336, 96, 20, 28),
}


MENU_ICONS = ("partner", "items", "player", "praise", "scold", "settings", "sleep")
MENU_ICON = 128
ROD = (384, 672, 96, 96)
RETRO_CARER = (0, 192, 64, 64)
STATS = {"stat_hp": (330, 240, 66, 66), "stat_mp": (396, 240, 66, 66), "stat_off": (462, 240, 66, 66)}


def opened(path):
    return Image.open(path).convert("RGBA")


def save(pictures, folder):
    folder.mkdir(parents=True, exist_ok=True)
    for name, picture in pictures.items():
        picture.save(folder / f"{name}.png", optimize=True)


def menu_icons(ui):
    """The commands of the pause menu, the same in both skins but for the carer."""
    sheet = opened(ui / "skins/devvago/assets/menu_icons.png")
    icons = {name: cut(sheet, at * MENU_ICON, 0, MENU_ICON, MENU_ICON) for at, name in enumerate(MENU_ICONS)}
    icons["calendar"] = opened(ui / "icons/calendar.png")
    icons["carer"] = opened(ui / "icons/carer.png")
    icons["fish"] = cut(opened(ui / "icons/items.png"), *ROD)
    del icons["settings"]
    save(icons, MENU)


def cut(sheet, left, top, width, height):
    return sheet.crop((left, top, left + width, top + height))


def stretched(box, size):
    """A nine-slice box at another size, with its corners as they are."""
    middle, wide = BOX - 2 * SLICE, size - 2 * SLICE
    out = Image.new("RGBA", (size, size))
    spans = [(0, SLICE, 0, SLICE), (SLICE, middle, SLICE, wide), (SLICE + middle, SLICE, SLICE + wide, SLICE)]
    for x, width, to_x, to_width in spans:
        for y, height, to_y, to_height in spans:
            part = cut(box, x, y, width, height)
            out.paste(part.resize((to_width, to_height), Image.Resampling.NEAREST), (to_x, to_y))
    return out


def retro(ui):
    assets = ui / "skins/pixel/assets"
    sheet = opened(assets / "frames.png")
    pictures = {name: cut(sheet, *rect) for name, rect in RETRO_PARTS.items()}
    for column, name in enumerate(("box", "half", "over", "thin")):
        pictures[name] = cut(sheet, column * BOX, 0, BOX, BOX)
    size = 2 * BRACKET + 8
    for name, box in (("window", "box"), ("window_half", "half")):
        window = stretched(pictures[box], size)
        window.alpha_composite(cut(sheet, 128, 96, BRACKET, BRACKET))
        window.alpha_composite(cut(sheet, 200, 96, BRACKET, BRACKET), (size - BRACKET, size - BRACKET))
        pictures[name] = window
    strips = opened(assets / "bar_fills.png")
    for row, name in enumerate(("strip_hp", "strip_mp", "strip_rd")):
        pictures[name] = cut(strips, 0, 20 * row, 400, 20)
    pictures["carer"] = cut(opened(assets / "icons.png"), *RETRO_CARER)
    save(pictures, RETRO)


BLACK = (0, 0, 0, 255)
CYAN = (0x90, 0xD9, 0xFA, 255)
DEEP_CYAN = (0x4A, 0x9F, 0xC5, 255)


GOLD = (0xFF, 0xD6, 0x00, 255)
DEEP_GOLD = (0xBD, 0x84, 0x00, 255)


def lined(fill, light=CYAN, deep=DEEP_CYAN, size=16):
    """A frame with three lines above and below and four at the sides, one pixel each."""
    out = Image.new("RGBA", (size, size), fill)
    last = size - 1
    rings = [(0, BLACK, BLACK, BLACK), (1, light, deep, deep), (2, BLACK, light, light), (3, None, BLACK, BLACK)]
    for at, level, left, right in reversed(rings):
        for along in range(at, size - at):
            if level:
                out.putpixel((along, at), level)
                out.putpixel((along, last - at), level)
        for along in range(min(at, 2), size - min(at, 2)):
            out.putpixel((at, along), left)
            out.putpixel((last - at, along), right)
    for x, y, inner_x, inner_y in [(0, 0, 1, 1), (last, 0, -1, 1), (0, last, 1, -1), (last, last, -1, -1)]:
        out.putpixel((x, y), (0, 0, 0, 0))
        out.putpixel((x + inner_x, y + inner_y), BLACK)
        out.putpixel((x + 2 * inner_x, y + 2 * inner_y), light)
    return out


def shaded(line, top, bottom, width=2, height=128):
    """A box whose fill goes from one colour to another, inside a line."""
    out = Image.new("RGBA", (3 * width, height), line)
    for y in range(width, height - width):
        part = (y - width) / (height - 2 * width - 1)
        colour = tuple(round(a + (b - a) * part) for a, b in zip(top, bottom))
        for x in range(width, 2 * width):
            out.putpixel((x, y), colour)
    return out


def astra(ui):
    glyphs = opened(ui / "skins/devvago/assets/glyphs.png")
    pictures = {name: cut(glyphs, *rect) for name, rect in STATS.items()}
    pictures["window"] = lined((0x0B, 0x1C, 0x2D, 0xF2))
    pictures["corners"] = lined((0, 0, 0, 0), GOLD, DEEP_GOLD)
    pictures["plate"] = shaded((0x72, 0xC7, 0xFF, 255), (0x15, 0x36, 0x53, 0xF5), (0x0A, 0x19, 0x29, 0xF5))
    save(pictures, ASTRA)


UI = Path(sys.argv[1])
menu_icons(UI)
retro(UI)
astra(UI)
