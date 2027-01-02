#!/usr/bin/env python3
"""Writes the texts of the simulator (app/simulator/public/texts): all those of the
interface, which dw-languages has, and of the game's content only the ones that a scene or a screen names.

  texts.py --languages <dw-languages> --content <extracted content>

They are read at the commit of languages.ref, or with --draft as they are on disk, to try a text before it is
committed. Run it after scenes.py.

The words of our own screens, which the game does not have, go into the pack too (packs/ui_modern/localization).
"""
import argparse, io, json, re, subprocess, sys, tarfile, tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "preview"))
import content

ROOT = content.ROOT
OUT = ROOT / "app/simulator/public/texts"
CARRIED = ROOT / "packs/ui_modern/localization"
# The file of each language with the words of our own screens.
OURS = "orion.yaml"
SCENES = ROOT / "app/simulator/scenes/data"
PACKS = "packs"
INTERFACE = f"{PACKS}/game_texts"
SCREENS = ROOT / "app/src"
# It writes the keys of its items from their numbers.
BAG = ROOT / "app/simulator/scenes/bag-slots.ts"
ITEM = re.compile(r"^  (\d+): \{", re.MULTILINE)
FAMILY = re.compile(r"\bmain\.[a-z_]+")
KEY = re.compile(r"[\w-]+(?:\.[\w-]+)+")


def pinned_packs(repository, languages, folder):
    """The packs of dw-languages at the commit of languages.ref, in the folder."""
    commit = (ROOT / "languages.ref").read_text().strip()
    translations = [f"{PACKS}/{language}-translation" for language in languages if language != "en"]
    packed = subprocess.run(["git", "-C", repository, "archive", commit, INTERFACE, *translations],
                            check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(packed)) as archive:
        archive.extractall(folder, filter="data")
    return Path(folder) / PACKS


def carry(packs, language):
    """Gives the pack our own words, as the game reads the texts of every pack."""
    target = CARRIED / language / OURS
    target.parent.mkdir(parents=True, exist_ok=True)
    text = (packs / "game_texts/localization" / language / OURS).read_text(encoding="utf-8")
    target.write_text(text, encoding="utf-8", newline="\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--languages", type=Path, required=True)
    parser.add_argument("--content", type=Path, required=True)
    parser.add_argument("--draft", action="store_true")
    options = parser.parse_args()
    languages = json.loads((ROOT / "app/simulator/content/languages.json").read_text(encoding="utf-8"))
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
        packs = options.languages / PACKS if options.draft else pinned_packs(options.languages, languages, folder)
        for language in languages:
            carry(packs, language)
            own = content.texts([packs / "game_texts"], language)
            english = content.texts([options.content / "base"], "en")
            translated = content.texts([packs / f"{language}-translation"], language)
            game = {key: text for key, text in {**english, **translated}.items() if key in named or key.rpartition(".")[0] in families}
            found = dict(sorted({**game, **own}.items()))
            text = json.dumps(found, ensure_ascii=False, indent=2)
            (OUT / f"{language}.json").write_text(text + "\n", encoding="utf-8", newline="\n")
            print(language, len(found), "texts,", len(game), "of the game")


if __name__ == "__main__":
    main()
