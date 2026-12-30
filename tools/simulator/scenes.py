#!/usr/bin/env python3
"""Makes the scenes of the simulator (app/simulator/scenes/data) from recorded states.

  scenes.py <list.yaml> <states folder>...     the folders in the order of LANGUAGES

The list gives each scene the name of its state: `field: tour-field`. A state recorded in another language goes in as
what it changes, and what most scenes share is kept once, in common.json. Nothing of the player's own settings stays.
"""
import argparse, json
from collections import Counter
from pathlib import Path

import yaml

OUT = Path(__file__).resolve().parents[2] / "app/simulator/scenes/data"
LANGUAGES = ("en", "es")
KINDS = ("setting", "query")
# What says something of the player or the computer, or is the page's to say.
OWN = ("online.profile", "online_", "coop.code", "coop.typed", "graphics.", "ui_addon", "ui_skin", "language", "safe_area.")
GONE = None


def read(folder, state):
    recorded = json.loads((folder / f"{state}.json").read_text(encoding="utf-8"))
    return {kind: {name: value for name, value in recorded[kind].items()
                   if value is not None and not name.startswith(OWN)} for kind in KINDS}


def changes(before, after):
    """What turns one state into the other; a name that goes away is null."""
    changed = {}
    for kind in KINDS:
        now, then = after[kind], before[kind]
        changed[kind] = {name: now.get(name, GONE) for name in sorted({*now, *then}) if now.get(name) != then.get(name)}
    return changed


def shared(states):
    """The value that most of the states give a name."""
    common = {}
    for kind in KINDS:
        counts = {}
        for state in states:
            for name, value in state[kind].items():
                counts.setdefault(name, Counter())[json.dumps(value, ensure_ascii=False, sort_keys=True)] += 1
        most = {name: count.most_common(1)[0] for name, count in counts.items()}
        common[kind] = {name: json.loads(text) for name, (text, times) in sorted(most.items()) if times * 2 > len(states)}
    return common


def write(name, content):
    text = json.dumps(content, ensure_ascii=False, separators=(",", ":"))
    (OUT / f"{name}.json").write_text(text + "\n", encoding="utf-8", newline="\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("list", type=Path)
    parser.add_argument("states", type=Path, nargs="+")
    options = parser.parse_args()
    names = yaml.safe_load(options.list.read_text(encoding="utf-8"))
    first, *others = options.states
    scenes = {scene: read(first, state) for scene, state in names.items()}
    common = shared(list(scenes.values()))
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.json"):
        old.unlink()
    write("common", common)
    for scene, state in names.items():
        content = changes(common, scenes[scene])
        for language, folder in zip(LANGUAGES[1:], others):
            if (folder / f"{state}.json").exists():
                content[language] = changes(scenes[scene], read(folder, state))
        write(scene, content)
    print(len(names), "scenes,", sum(file.stat().st_size for file in OUT.glob("*.json")) // 1024, "KB")


if __name__ == "__main__":
    main()
