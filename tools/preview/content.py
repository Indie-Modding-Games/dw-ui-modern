#!/usr/bin/env python3
"""Gathers what the preview reads of the game's packs into build/preview: the texts of the languages (texts/), the
fonts that the game lends (ui/fonts/) and the pictures (pictures/), with every colouring that the recorded states name and the
models of the Digimon. Run it again after recording new states.

  content.py --ui <UI pack> <content pack>...      the packs from the lowest to the highest
  content.py --language de,ja <content pack>...    only the texts of these languages, over those in English

Needs Pillow and PyYAML. The packs are the player's own: nothing of build/ goes into the repository.
"""
import argparse, json, re, shutil
from pathlib import Path

import yaml
from PIL import Image

from models import models

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "build/preview"
APP = ROOT / "app/src"
RECOLOURED = re.compile(r"(\w[\w/.-]*)\?palette=(\d+)")
SCREEN_PICTURES = ("ui", "texture")
PICTURES = ("*.png", "*.webp")
CHANNEL = 31


def flat(prefix, node):
    if isinstance(node, dict):
        for key, value in node.items():
            yield from flat(f"{prefix}.{key}", value)
    elif node is not None:
        yield prefix, str(node)


def words_of(file):
    """A text file as it is written: its "yes" is a key, not a truth."""
    return yaml.load(file.read_text(encoding="utf-8"), yaml.BaseLoader) or {}


def texts(packs, language):
    found = {}
    for pack in packs:
        for folder in ("text", "localization"):
            for file in sorted((pack / folder / language).glob("*.yaml")):
                found.update(flat(file.stem, words_of(file)))
        for file in sorted(pack.glob(f"digimon/*/text/{language}.yaml")):
            found[f"species.digimon_names.{file.parents[1].name}"] = words_of(file).get("name", "")
    return found


def colours(palette):
    """RGBA of a line of 15-bit colours, the first bits red; 0000 is clear."""
    for word in palette.split():
        value = int(word, 16)
        yield tuple(round((value >> shift & CHANNEL) * 255 / CHANNEL) for shift in (0, 5, 10)) + (255 if value else 0,)


def recolour(source, number, target):
    source = source.resolve()
    meta = yaml.safe_load(source.with_name(f"{source.stem}_meta.yaml").read_text())
    table = list(colours(meta["palettes"][number]))
    picture = Image.open(source)
    made = Image.new("RGBA", picture.size)
    made.putdata([table[index] for index in picture.getdata()])
    target.parent.mkdir(parents=True, exist_ok=True)
    made.save(target)


def greyed(source, target):
    picture = Image.open(source).convert("RGBA")
    grey = picture.convert("L")
    Image.merge("RGBA", (grey, grey, grey, picture.getchannel("A"))).save(target)


def pictures(packs, ui):
    out = BUILD / "pictures"
    shutil.rmtree(out, ignore_errors=True)
    for pack in (*packs, ui):
        for folder in SCREEN_PICTURES:
            for file in (file for kind in PICTURES for file in (pack / folder).rglob(kind)):
                target = out / file.relative_to(pack)
                place(file, target)
    users = [*(BUILD / "states").glob("*.json"), *APP.rglob("*.ts*")]
    named = {match for user in users for match in RECOLOURED.findall(user.read_text())}
    for reference, number in sorted(named):
        found = [file for pack in packs if (file := pack / f"{reference}.png").exists()]
        if found:
            recoloured = out / f"{reference}@{number}.png"
            recolour(found[-1], int(number), recoloured)
            greyed(recoloured, out / f"{reference}@{number}@grey.png")
        else:
            print(f"no picture {reference}")


def place(file, target):
    """Link the file there; Windows lets only some users make links, so copy it for the others."""
    target.parent.mkdir(parents=True, exist_ok=True)
    target.unlink(missing_ok=True)
    try:
        target.symlink_to(file.resolve())
    except OSError:
        shutil.copyfile(file, target)


def fonts(packs):
    for font in json.loads((ROOT / "app/game-fonts.json").read_text()):
        for file in (file for pack in packs for file in pack.glob(f"{font['id']}.*")):
            target = BUILD / file.relative_to(next(pack for pack in packs if file.is_relative_to(pack)))
            place(file, target)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--ui", type=Path)
    parser.add_argument("--language", default="en")
    parser.add_argument("packs", type=Path, nargs="+")
    options = parser.parse_args()
    (BUILD / "texts").mkdir(parents=True, exist_ok=True)
    english = texts(options.packs, "en")
    for language in options.language.split(","):
        found = english | texts(options.packs, language)
        (BUILD / f"texts/{language}.json").write_text(json.dumps(found, ensure_ascii=False))
        print(f"{language}: {len(found)} texts")
    fonts(options.packs)
    if options.ui:
        pictures(options.packs, options.ui)
        models(options.packs, BUILD / "pictures/runtime/digimon")


if __name__ == "__main__":
    main()
