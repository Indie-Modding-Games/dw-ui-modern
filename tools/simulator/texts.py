#!/usr/bin/env python3
"""Writes the texts of the simulator (app/simulator/public/texts): all those of the engine's own packs, which its
repository has, and of the game's content only the ones that a scene or a screen names.

  texts.py --engine <dw-engine> --content <extracted content>

The engine's are read at the commit of engine.ref. Run it after scenes.py.
"""
import argparse, io, json, re, subprocess, sys, tarfile, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "preview"))
import content

ROOT = content.ROOT
OUT = ROOT / "app/simulator/public/texts"
SCENES = ROOT / "app/simulator/scenes/data"
PACKS = "packages/content/packs"
SCREENS = ROOT / "app/src"
# It writes the keys of its items from their numbers.
BAG = ROOT / "app/simulator/scenes/bag-slots.ts"
ITEM = re.compile(r"^  (\d+): \{", re.MULTILINE)
FAMILY = re.compile(r"\bmain\.[a-z_]+")
KEY = re.compile(r"[\w-]+(?:\.[\w-]+)+")


def engine_packs(engine, languages, folder):
    commit = (ROOT / "engine.ref").read_text().strip()
    translations = [f"{PACKS}/{language}-translation" for language in languages if language != "en"]
    packed = subprocess.run(["git", "-C", engine, "archive", commit, f"{PACKS}/game/localization", f"{PACKS}/game/text", *translations],
                            check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(packed)) as archive:
        archive.extractall(folder, filter="data")
    return Path(folder) / PACKS


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--engine", type=Path, required=True)
    parser.add_argument("--content", type=Path, required=True)
    options = parser.parse_args()
    languages = json.loads((ROOT / "app/simulator/content/languages.json").read_text())
    named = {key for file in SCENES.glob("*.json") for key in KEY.findall(file.read_text(encoding="utf-8"))}
    named |= {key for file in SCENES.parent.rglob("*.ts") for key in KEY.findall(file.read_text(encoding="utf-8"))}
    screens = [file.read_text(encoding="utf-8") for file in SCREENS.rglob("*.ts*")]
    named |= {key for text in screens for key in KEY.findall(text)}
    items = [f"{int(number):04}" for number in ITEM.findall(BAG.read_text(encoding="utf-8"))]
    named |= {f"main.item_{kind}.{item}" for kind in ("names", "descs") for item in items}
    # A screen may put the number of a text after the name of its family.
    families = {name for text in screens for name in FAMILY.findall(text)}
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder:
        packs = engine_packs(options.engine, languages, folder)
        for language in languages:
            own = content.texts([packs / "game"], language)
            english = content.texts([options.content / "base"], "en")
            translated = content.texts([packs / f"{language}-translation"], language)
            game = {key: text for key, text in {**english, **translated}.items() if key in named or key.rpartition(".")[0] in families}
            found = dict(sorted({**game, **own}.items()))
            text = json.dumps(found, ensure_ascii=False, indent=2)
            (OUT / f"{language}.json").write_text(text + "\n", encoding="utf-8", newline="\n")
            print(language, len(found), "texts,", len(game), "of the game")


if __name__ == "__main__":
    main()
