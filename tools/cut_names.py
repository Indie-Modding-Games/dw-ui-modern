#!/usr/bin/env python3
"""tools/cut_names.py <game pack>: cuts the fonts that the game lends down to the languages' own
names, into app/fonts. The first start shows those names before a language is chosen. Needs
fontTools; run it by hand when a language is added."""

import json
import re
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parents[1]

pack = Path(sys.argv[1])
english = (pack / "localization/en/language.yaml").read_text(encoding="utf-8")
names = dict(re.findall(r'^native\.(\w+): "(.+)"$', english, re.MULTILINE))
for font in json.loads((ROOT / "app/game-fonts.json").read_text()):
    source = next(pack.glob(f"{font['id']}.otf"))
    target = ROOT / "app/fonts" / source.name
    target.parent.mkdir(exist_ok=True)
    subset.main([str(source), f"--text={names[font['language']]}", f"--output-file={target}", "--no-hinting",
                 "--name-IDs=0,1,2,13,14"])
    print(f"{target.relative_to(ROOT)}: {target.stat().st_size} bytes, {names[font['language']]}")
