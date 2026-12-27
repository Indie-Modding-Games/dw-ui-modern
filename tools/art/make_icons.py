#!/usr/bin/env python3
"""Makes the app's icons from the ones of dw-ui-classic, so both interfaces show the same drawings.

  make_icons.py <dw-ui-classic folder>
"""
import shutil
import sys
from pathlib import Path

from PIL import Image

UI = Path(sys.argv[1]) / "packs/ui_classic/ui"
ASSETS = Path(__file__).resolve().parents[2] / "app/src/assets"
SIDE = 128
COPIES = {
    "icons/items.png": "drawn/items.png",
    "icons/pictures.png": "drawn/pictures.png",
    "icons/medal.png": "drawn/medal.png",
    "icons/medal_locked.png": "drawn/medal_locked.png",
    "icons/online.png": "online/icons.png",
    "online_profile/icons/device.png": "online/device.png",
    "skins/modern/assets/need_icons.png": "need_icons.png",
    "skins/modern/assets/boost_arrows.png": "boost_arrows.png",
    "icons/arrows.png": "arrows.png",
    "world_map/icons_atlas.png": "map/icons.png",
    "skins/modern/card_duel/art.png": "cards/sheet.png",
    "touch/icon_accept.png": "touch/icon_accept.png",
    "touch/icon_back.png": "touch/icon_back.png",
}
MARKET = UI / "card_market/art"
# Drawn in a square place too, where they need room around.
SQUARED = ["shine", "crown", "table", "title"]
BOARD_TILE = "skins/modern/card_market/board.png"
BOARD_SIZE = (1230, 209)
# Upper left corner of a glow of the cards' sheet, and its side.
GLOWS = {"play": (1746, 1818), "chosen": (1884, 1818), "shadow": (12, 1959)}
GLOW_SIDE = 126
# Top and bottom of each bar, in the order of parts/Fade.tsx: Orion has no gradients.
FADES = [
    ("#ff7a1e", "#a83208"), ("#37b6ea", "#1f78b0"), ("#5cc04a", "#2c7a2c"), ("#9a62f0", "#5a30a8"),
    ("#ff6ab8", "#b0388a"), ("#ffd685", "#a87a2c"), ("#ffd98a", "#b88a2c"), ("#dfe8f4", "#8a94a4"),
    ("#fff0a0", "#efb52a"), ("#e6ebf2", "#aab2be"), ("#58b8ff", "#2c7fc0"), ("#c07bff", "#7a3ac0"),
    ("#fff0a0", "#ffcf3a"), ("#54657d", "#1a2433"), ("#ffe27a", "#ffe27a"),
]
FADE_WIDTH, FADE_HEIGHT = 4, 32
# From left to right: a deck that lacks cards and one that is ready, in the order of screens/deck/DeckPanel.tsx.
BARS = [("#f2a93b", "#ffe08a"), ("#4fb85a", "#a8ec8a")]
BAR_WIDTH, BAR_HEIGHT = 64, 4
WEATHER = ["clear", "cloudy", "light_rain", "heavy_rain", "light_snow", "heavy_snow", "fog", "storm", "wind"]


def strip(pictures):
    made = Image.new("RGBA", (SIDE * len(pictures), SIDE))
    for place, picture in enumerate(pictures):
        made.paste(picture, (place * SIDE, 0))
    return made


def tinted(picture, colour):
    solid = Image.new("RGBA", picture.size, colour)
    return Image.composite(solid, Image.new("RGBA", picture.size), picture.getchannel("A"))


def fades():
    made = Image.new("RGB", (FADE_WIDTH * len(FADES), FADE_HEIGHT))
    for place, (top, bottom) in enumerate(FADES):
        ends = [Image.new("RGB", (FADE_WIDTH, 1), colour) for colour in (top, bottom)]
        for line in range(FADE_HEIGHT):
            made.paste(Image.blend(*ends, line / (FADE_HEIGHT - 1)), (place * FADE_WIDTH, line))
    return made


def bars():
    made = Image.new("RGB", (BAR_WIDTH, BAR_HEIGHT * len(BARS)))
    for place, (left, right) in enumerate(BARS):
        ends = [Image.new("RGB", (1, BAR_HEIGHT), colour) for colour in (left, right)]
        for column in range(BAR_WIDTH):
            made.paste(Image.blend(*ends, column / (BAR_WIDTH - 1)), (column, place * BAR_HEIGHT))
    return made


def tiled(tile, size):
    made = Image.new("RGBA", size)
    for left in range(0, size[0], tile.width):
        for top in range(0, size[1], tile.height):
            made.paste(tile, (left, top))
    return made


def squared(picture):
    side = max(picture.size)
    made = Image.new("RGBA", (side, side))
    made.paste(picture, ((side - picture.width) // 2, (side - picture.height) // 2))
    return made


def card_art():
    """The pictures of the cards and their shop."""
    (ASSETS / "market").mkdir(exist_ok=True)
    for picture in MARKET.glob("*.png"):
        shutil.copy(picture, ASSETS / "market" / picture.name)
    for name in SQUARED:
        squared(Image.open(MARKET / f"{name}.png").convert("RGBA")).save(ASSETS / f"market/{name}_square.png")
    sheet = Image.open(ASSETS / "cards/sheet.png").convert("RGBA")
    for name, (left, top) in GLOWS.items():
        sheet.crop((left, top, left + GLOW_SIDE, top + GLOW_SIDE)).save(ASSETS / f"cards/glow_{name}.png")
    tiled(Image.open(UI / BOARD_TILE).convert("RGBA"), BOARD_SIZE).save(ASSETS / "market/board.png")
    fades().save(ASSETS / "fades.png")
    bars().save(ASSETS / "deck_bars.png")


def main():
    for source, target in COPIES.items():
        (ASSETS / target).parent.mkdir(exist_ok=True)
        shutil.copy(UI / source, ASSETS / target)
    strip([Image.open(UI / f"icons/weather/{kind}.png").convert("RGBA") for kind in WEATHER]).save(ASSETS / "weather_icons.png")
    card_art()


main()
