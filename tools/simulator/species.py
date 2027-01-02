#!/usr/bin/env python3
"""Puts on the evolution chart of two scenes the species that the game's own one does not have.

  species.py --engine <dw-engine> --content <extracted content>

player-all gets those that the engine's rules add with every option on, and player-crowd as many again that nobody
made. The rules are read at the commit of engine.ref. Run it after scenes.py, which gives both scenes the rest.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "preview"))
import asks, content, crowd
from chart import Chart

ROOT = content.ROOT
DATA = ROOT / "app/simulator/scenes/data"
RULES = "packages/content/packs/game/rules"
EVERY = f"{RULES}/todas/all_species.yaml"
# The hidden ones, and what the step to Mega changes of them.
HIDDEN = (f"{RULES}/oculto/species_extra.yaml", f"{RULES}/oculto_mega/mega_step.yaml")
# The place that the rules give a species on the original chart tells its level, unless they say it.
LEVELS = {67: 2, 104: 3, 141: 4, 189: 4, 250: 5, 274: 5, 298: 5}
# What an earlier run wrote: the cells, and what those after the game's own ask.
WRITTEN = re.compile(r"player\.chart\.\d+\.|evoreq\.req\.(?:6[3-9]|[7-9]\d|\d{3,})$")
HOURS = "6,24,72,144,120"
# Every so many is not known yet.
UNKNOWN_EVERY = 6
# How the partner, an Agumon, stands with the one that the rules add after it.
SCORES = {"varm": "2:3:4|0:1|32:0|:1|5600:1|356:1|:0|4:0"}


def rules(engine, path):
    commit = (ROOT / "engine.ref").read_text().strip()
    said = subprocess.run(["git", "-C", engine, "show", f"{commit}:{path}"], check=True, capture_output=True).stdout
    return yaml.safe_load(said.decode("utf-8"))


def patches(engine):
    """What the rules say of each species, and which ones are Megas. What the hidden ones say of one goes first."""
    hidden, step = (rules(engine, path) for path in HIDDEN)
    own = {species: patch | step["species"].get(species, {}) for species, patch in hidden["species"].items()}
    return rules(engine, EVERY)["species"] | step["species"] | own, step["mega"]


def gather(chart, species, megas, names):
    """Puts them on the chart, and then the ways: one may lead to another that comes later."""
    for name, patch in species.items():
        look = patch["chart"]
        level = patch.get("level", LEVELS[look["x"]])
        chart.add(name, names[f"species.digimon_names.{name}"], level, look["icon"], look["palette"], "", name in megas)
    for name, patch in species.items():
        at = chart.places[name]
        number_of = lambda other: chart.cells[chart.places[other]]["index"]
        chart.asked[number_of(name)] = asks.line(patch.get("requirement"), number_of, "gate" in patch)
        for parent in patch.get("evolves_from", []):
            chart.join(chart.places[parent], at)
        for child in patch.get("evolves_to", []):
            chart.join(at, chart.places[child])


def write(scene, chart, known):
    file = DATA / f"{scene}.json"
    said = json.loads(file.read_text(encoding="utf-8"))
    # Only what the common scene does not say already.
    common = json.loads((DATA / "common.json").read_text(encoding="utf-8"))["setting"]
    scores = {f"evoreq.partner.{chart.cells[chart.places[name]]['index']}": score for name, score in SCORES.items()}
    setting = {name: value for name, value in said["setting"].items() if not WRITTEN.match(name)}
    added = chart.setting() | scores | {"evoreq.hours": HOURS, "player.chart.raised": ",".join(map(str, known))}
    said["setting"] = setting | {name: value for name, value in added.items() if common.get(name) != value}
    file.write_text(json.dumps(said, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    ways = [len([other for other in cell["to"] if other >= 0]) for cell in chart.cells]
    print(scene, len(chart.cells), "species,", len(known), "known, at most", max(ways), "ways from one")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--engine", type=Path, required=True)
    parser.add_argument("--content", type=Path, required=True)
    options = parser.parse_args()
    chart = Chart(json.loads((DATA / "common.json").read_text(encoding="utf-8"))["setting"])
    gather(chart, *patches(options.engine), content.texts([options.content / "base"], "en"))
    numbers = lambda: [cell["index"] for at, cell in enumerate(chart.cells) if at % UNKNOWN_EVERY != UNKNOWN_EVERY - 1]
    write("player-all", chart, numbers())
    crowd.gather(chart)
    write("player-crowd", chart, numbers())


if __name__ == "__main__":
    main()
