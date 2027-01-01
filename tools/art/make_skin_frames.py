#!/usr/bin/env python3
"""Makes the frames and the icons of the two skins in app/src/skins/<skin>/art, from the sheets of the classic UI
(2 pixels per dp) and with Astra's windows drawn here:
    tools/art/make_skin_frames.py <dw-ui-classic>/packs/ui_classic/ui [menu|day|retro|astra|cards|market|online]...
"""

import sys
from pathlib import Path

from PIL import Image, ImageChops

SOURCES = Path(__file__).resolve().parents[2] / "app/src"
SKINS = SOURCES / "skins"
MENU = SOURCES / "assets/menu"
DAY = SOURCES / "assets/day"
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
}
ARROW = (336, 96, 20, 28)
ARROW_COLORS = {"arrow": "#b6e4f7", "arrow_on": "#efc63c", "arrow_end": "#3a4a5c"}


MENU_ICONS = ("partner", "items", "player", "praise", "scold", "settings", "sleep")
MENU_ICON = 128
DAY_PART = 102
ROD = (384, 672, 96, 96)
RETRO_CARER = (0, 192, 64, 64)
RETRO_HEART = (168, 256, 24, 24)
RETRO_NEEDS = {"hunger": 64, "toilet": 96, "tired": 128, "danger": 160}
FACES = {
    "happy": (468, 84),
    "sad": (501, 84),
    "happy_liked": (534, 84),
    "happy_disliked": (0, 120),
    "sad_liked": (33, 120),
    "sad_disliked": (66, 120),
    "strict": (99, 120),
    "lenient": (132, 120),
}
FACE = 33
CARDS = {
    "card": (0, 0, 252, 228),
    "tube": (264, 0, 54, 186),
    "hunger": (336, 0, 120, 120),
    "toilet": (468, 0, 120, 120),
    "happiness": (336, 132, 120, 120),
    "discipline": (468, 132, 120, 120),
}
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


def fitted(picture, side):
    """The whole picture in the middle of a square."""
    picture.thumbnail((side, side), Image.Resampling.LANCZOS)
    out = Image.new("RGBA", (side, side))
    out.paste(picture, ((side - picture.width) // 2, (side - picture.height) // 2))
    return out


def grey(picture):
    """The shades of a picture without its colour."""
    shades = picture.convert("L").point(lambda shade: min(255, shade * 3 // 2))
    return Image.merge("RGBA", (shades, shades, shades, picture.getchannel("A")))


def tinted(picture, color):
    """The shape of a picture in one colour."""
    out = Image.new("RGBA", picture.size, color)
    out.putalpha(picture.getchannel("A"))
    return out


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


RAISED = (368, 128, 24, 24)
RARITIES = (216, 84, 180, 36)


def drawn(ui):
    """Retro's small pictures of the game, with the cells of assets/drawn at half their size, its
    print of the cups' board and its medals; and the little cards that show a rarity, in both skins."""
    assets = ui / "skins/pixel/assets"
    icons = opened(assets / "icons.png")
    frames = opened(assets / "frames.png")
    pictures = {name: opened(assets / f"{name}.png") for name in ("items", "pictures", "bracket_board")}
    pictures["brackets"] = Image.new("RGBA", (2 * BRACKET + 8,) * 2, CLEAR)
    pictures["brackets"].paste(cut(frames, 128, 96, BRACKET, BRACKET), (0, 0))
    pictures["brackets"].paste(cut(frames, 200, 96, BRACKET, BRACKET), (BRACKET + 8, BRACKET + 8))
    pictures["raised"] = tinted(cut(frames, *RAISED), "#69c2ff")
    pictures["rarities"] = cut(opened(assets / "glyphs.png"), *RARITIES)
    sharp = opened(ui / "skins/devvago/assets/glyphs.png")
    save({"rarities": cut(sharp, *(2 * side for side in RARITIES))}, ASTRA)
    pictures |= {"medal": cut(icons, 57, 144, 30, 48), "medal_locked": cut(icons, 105, 144, 30, 48)}
    save(pictures, RETRO)


def retro(ui):
    assets = ui / "skins/pixel/assets"
    sheet = opened(assets / "frames.png")
    pictures = {name: cut(sheet, *rect) for name, rect in RETRO_PARTS.items()}
    for column, name in enumerate(("box", "half", "over", "thin")):
        pictures[name] = cut(sheet, column * BOX, 0, BOX, BOX)
    size = 2 * BRACKET + 8
    for name, box in (("window", "box"), ("window_half", "half"), ("window_over", "over")):
        window = stretched(pictures[box], size)
        window.alpha_composite(cut(sheet, 128, 96, BRACKET, BRACKET))
        window.alpha_composite(cut(sheet, 200, 96, BRACKET, BRACKET), (size - BRACKET, size - BRACKET))
        pictures[name] = window
    strips = opened(assets / "bar_fills.png")
    for row, name in enumerate(("strip_hp", "strip_mp", "strip_rd")):
        pictures[name] = cut(strips, 0, 20 * row, 400, 20)
    icons, glyphs = opened(assets / "icons.png"), opened(assets / "glyphs.png")
    pictures["glyphs"], pictures["marks"] = glyphs, opened(assets / "marks.png")
    for column in range(2):
        glyphs.paste(cut(icons, 96 + 36 * column, 257, 36, 33), (396 + 36 * column, 84))
    pictures["plate"] = shaded((0x4C, 0x6A, 0x8C, 255), (0x2B, 0x3E, 0x5A, 255), (0x1C, 0x2A, 0x3E, 255), height=40)
    pictures["carer"] = cut(icons, *RETRO_CARER)
    pictures["online_back"] = opened(assets / "online_back.png")
    pictures["heart"] = cut(icons, *RETRO_HEART)
    save({"heart": pictures["heart"]}, ASTRA)
    for name, left in RETRO_NEEDS.items():
        pictures[name] = cut(icons, left, 192, 32, 32)
    for name, corner in FACES.items():
        pictures[name] = cut(glyphs, *corner, FACE, FACE)
    pictures |= {name: tinted(cut(sheet, *ARROW), color) for name, color in ARROW_COLORS.items()}
    save(pictures, RETRO)


BLACK = (0, 0, 0, 255)
RIM = (0xA0, 0x7A, 0x5A, 255)
ORANGE = (0xEE, 0xA3, 0x5C, 255)
NIGHT = (0x18, 0x2B, 0x3A)
DEEP = (0x0D, 0x1A, 0x24)
LIFTED = (0x22, 0x3A, 0x4C)
CLEAR = (0, 0, 0, 0)



SHARPNESS = 2
# How much of the field a window hides.
GLASS = 0xCC


def framed(fill, line=RIM, size=48, wide=2):
    """A window: one straight line around a flat fill, in dp."""
    out = Image.new("RGBA", (size * SHARPNESS, size * SHARPNESS), line)
    edge = wide * SHARPNESS
    out.paste(fill, (edge, edge, size * SHARPNESS - edge, size * SHARPNESS - edge))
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


def ramp(left, right, width=78, height=4):
    """The fill of a meter, that goes from one colour to another along it."""
    out = Image.new("RGBA", (width, height))
    for x in range(width):
        colour = tuple(round(a + (b - a) * x / (width - 1)) for a, b in zip(left, right))
        out.paste((*colour, 255), (x, 0, x + 1, height))
    return out


def vital():
    """The plate of a bar of the partner, with the well its bar fills, in pixels of three dp."""
    wide, high = 104, 8
    dark, deep, fill, lit, glow, well = "#0d1a24", "#182b3a", "#182b3a", "#a07a5a", "#a07a5a", "#0d1a24"
    out = Image.new("RGBA", (wide, high))

    def box(left, top, right, bottom, colour):
        out.paste(colour, (left, top, right + 1, bottom + 1))

    box(1, 0, wide - 2, high - 1, dark)
    box(0, 1, wide - 1, high - 2, dark)
    box(1, 1, wide - 2, high - 2, fill)
    box(1, 1, wide - 2, 1, lit)
    box(1, 2, 1, 4, lit)
    box(2, 6, wide - 2, 6, deep)
    box(wide - 2, 2, wide - 2, 5, deep)
    box(15, 1, 70, 6, "#223a4c")
    box(15, 2, 16, 4, glow)
    box(69, 2, 70, 3, glow)
    box(17, 2, 68, 5, well)
    box(71, 1, 71, 6, deep)
    for corner in ((1, 1), (wide - 2, 1), (1, 6), (wide - 2, 6)):
        out.putpixel(corner, (4, 6, 8, 255))
    return out


def notched(colour, size=12, line=2):
    """The outline of a cell without its four corners, in pixels of three dp."""
    out = Image.new("RGBA", (size, size), colour)
    out.paste(CLEAR, (line, line, size - line, size - line))
    for x in (0, size - 1):
        for y in (0, size - 1):
            out.putpixel((x, y), CLEAR)
    for x in (line, size - line - 1):
        for y in (line, size - line - 1):
            out.putpixel((x, y), colour)
    return out


ASTRA_ARROW = (360, 168, 72, 72)


def astra(ui):
    glyphs = opened(ui / "skins/devvago/assets/glyphs.png")
    pictures = {name: cut(glyphs, *rect) for name, rect in STATS.items()}
    arrow = cut(glyphs, *ASTRA_ARROW).transpose(Image.Transpose.ROTATE_270)
    pictures["arrow_up"] = cut(glyphs, *ASTRA_ARROW)
    for name, colour in (("arrow", "#b4cad6"), ("arrow_on", "#eea35c"), ("arrow_end", "#4d5c66")):
        pictures[name] = ImageChops.multiply(grey(arrow), Image.new("RGBA", arrow.size, colour))
    pictures["tab_on"] = framed(ORANGE, ORANGE)
    pictures["tab"] = framed((*NIGHT, GLASS))
    pictures["window"] = framed((*NIGHT, GLASS))
    pictures["window_over"] = framed((*NIGHT, 0xF2))
    pictures["hint"] = framed((*NIGHT, GLASS))
    pictures["name"] = framed((*DEEP, GLASS))
    pictures["corners"] = framed(CLEAR, ORANGE, wide=3)
    cards = opened(ui / "skins/devvago/assets/needs_cards.png")
    for name, rect in CARDS.items():
        pictures[name] = cut(cards, *rect)
    pictures["card"] = framed((*NIGHT, GLASS), size=126).crop((0, 0, 252, 228))
    pictures["card"].paste(RIM, (0, 224, 252, 228))
    pictures["tube"] = Image.new("RGBA", (54, 186), RIM)
    pictures["tube"].paste(CLEAR, (6, 6, 48, 180))
    pictures["danger"] = opened(ui / "skins/devvago/assets/danger.png")
    pictures["plate"] = shaded(RIM, (*NIGHT, GLASS), (*NIGHT, GLASS))
    pictures["glyphs"], pictures["marks"] = glyphs, opened(ui / "skins/devvago/assets/marks.png")
    pictures["online_back"] = opened(ui / "skins/devvago/assets/main_menu_background.png")
    pictures["cursor"] = notched(ORANGE)
    pictures["map_box"] = shaded(RIM, (*NIGHT, GLASS), (*NIGHT, GLASS), 4)
    pictures["vital"] = vital()
    pictures["fill_pink"] = ramp(ORANGE[:3], ORANGE[:3])
    pictures["fill_blue"] = ramp((0x7F, 0xB6, 0xD3), (0x7F, 0xB6, 0xD3))
    save(pictures, ASTRA)


CARD_ROWS = 1950
CARD_LIGHTS = [(150 + 342 * at, 1959, 330, 330) for at in range(4)]
CARD_GLOWS = {"glow_play": (1746, 1818), "glow_chosen": (1884, 1818), "glow_shadow": (12, 1959)}


def card_table(ui):
    """The frames, backs and pieces of the card table, with its lights in a row of their own."""
    for skin, out in (("pixel", RETRO), ("devvago", ASTRA)):
        art = opened(ui / f"skins/{skin}/card_duel/art.png")
        lights = Image.new("RGBA", (1368, 330), CLEAR)
        for at, rect in enumerate(CARD_LIGHTS):
            lights.paste(cut(art, *rect), (342 * at, 0))
        glows = {name: cut(art, *corner, 126, 126) for name, corner in CARD_GLOWS.items()}
        save({"cards": cut(art, 0, 0, art.width, CARD_ROWS), "card_lights": lights, **glows}, out)


SHELF = (4, 35)


def shelf(line, top, bottom, foot=None):
    """The lit edge the packs stand on, at twice its size."""
    picture = shaded(line, top, bottom, 4, SHELF[1] + 8).crop((4, 4, 8, SHELF[1] + 4))
    picture.paste(line, (0, 0, SHELF[0], 5 if foot else 4))
    if foot:
        picture.paste(foot, (0, SHELF[1] - 4, *SHELF))
    return picture


def market(_ui):
    """The shelf of the pack shop, and the windows Astra has there."""
    shelves = {
        "pixel": shelf((0xB6, 0xE4, 0xF7, 255), (0x5F, 0x93, 0xC4, 255), (0x1D, 0x33, 0x50, 255), (0x0B, 0x10, 0x1C, 255)),
        "devvago": shelf(RIM, (*LIFTED, 255), (*NIGHT, 255)),
    }
    for skin, out in (("pixel", RETRO), ("devvago", ASTRA)):
        save({"shelf": shelves[skin]}, out)
    box = shaded(RIM, (*NIGHT, GLASS), (*NIGHT, GLASS))
    save({"market_box": box}, ASTRA)


ONLINE_CELL = 48
ONLINE_ICONS = [
    (4, 0, 40, 48),
    (48, 3, 48, 42),
    (96, 1, 48, 46),
    (144, 2, 48, 44),
    (192, 1, 48, 46),
    (241, 0, 46, 48),
    (288, 0, 48, 48),
    (336, 0, 48, 48),
    (2, 48, 44, 48),
    (48, 52, 48, 40),
    (101, 48, 38, 48),
]
WOOD = (377, 0, 196, 160)
UP_ARROW = (432, 136, 36, 32)


def online(ui):
    """Retro's icons of the online screens, in the order of assets/online/icons.png, the wood of a campaign and a scroll arrow,
    and the plate of Astra's questions."""
    icons = opened(ui / "skins/pixel/assets/icons.png")
    sheet = Image.new("RGBA", (ONLINE_CELL * len(ONLINE_ICONS), ONLINE_CELL), CLEAR)
    for at, rect in enumerate(ONLINE_ICONS):
        sheet.paste(fitted(cut(icons, *rect), ONLINE_CELL), (ONLINE_CELL * at, 0))
    wood = cut(opened(ui / "skins/pixel/assets/online_art.png"), *WOOD)
    up = cut(opened(ui / "skins/pixel/assets/frames.png"), *UP_ARROW)
    save({"online": sheet, "online_wood": wood, "up": up}, RETRO)
    plate = shaded(ORANGE, (*LIFTED, 0xF2), (*LIFTED, 0xF2))
    save({"plate_focus": plate}, ASTRA)


PARTS = {
    "menu": menu_icons,
    "drawn": drawn,
    "retro": retro,
    "astra": astra,
    "cards": card_table,
    "market": market,
    "online": online,
}
for part in sys.argv[2:] or PARTS:
    PARTS[part](Path(sys.argv[1]))
