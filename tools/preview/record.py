#!/usr/bin/env python3
"""Plays a route of the engine's autotest with the classic interface and keeps, for every screenshot of it, the picture and
what the game was publishing: build/preview/states/<name>.json and build/preview/today/<name>.png. The preview of the
screens starts from those states (app/mocks).

  record.py --game <dwe-game> --content <folder> --packs <UI packs>
            --contract <packages/content/packs/ui/contract.yaml> <route.yaml> [--prefix shop-] [-- <game arguments>]
"""
import argparse, itertools, json, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
RECORDER = Path(__file__).with_name("recorder")
STATE = re.compile(rb"@state (\w+) (\S+) (.*)$")
MORE = re.compile(rb"@more (.*)$")
PLACE = re.compile(r"<\w+>")
INDEXED = re.compile(r'name: "([^"]+)"\n\s+index: \[([^\]]*)\]')
SHOT = re.compile(rb"screenshot ([\w-]+): done")
# Queries with arguments: what they are asked with. The rest are asked with none.
SLOTS, OPTIONS = 60, 160


def arguments(query, schema):
    if query in ("bag.slot",):
        return [[slot] for slot in range(SLOTS)]
    if query in ("options.get", "options.locked", "options.follows_host", "options.available"):
        return [[name] for name in schema["setting"]["state"] if "." not in name][:OPTIONS]
    if query in ("bag.field", "options.value_of", "naming.cell", "online.error_key", "online.notice_key"):
        return []
    return [[]]


def lua(value):
    if isinstance(value, dict):
        return "{" + ",".join(f"{key}={lua(item)}" for key, item in value.items()) + "}"
    if isinstance(value, list):
        return "{" + ",".join(map(lua, value)) + "}"
    return json.dumps(value)


def spelled(names, contract):
    """The names with every identifier the contract gives an <id> place; the recorder counts the <n> itself."""
    sets = {each["name"]: each.get("values", []) for each in yaml.safe_load(contract.read_text())["id_sets"]}
    places = {}
    for file in contract.with_suffix("").glob("*.yaml"):
        for name, index in INDEXED.findall(file.read_text()):
            places[name] = [place.strip() for place in index.split(",")]
    for name in names:
        parts = PLACE.split(name)
        values = [sets.get(place) or [token] for token, place in zip(PLACE.findall(name), places.get(name, []))]
        if len(values) < len(parts) - 1:
            yield name
            continue
        for chosen in itertools.product(*values):
            yield "".join(part + str(token) for part, token in zip(parts, (*chosen, "")))


def install(folder, contract):
    schema = json.loads((ROOT / "app/host.schema.json").read_text())["modules"]
    shutil.copytree(RECORDER, folder)
    names = {"settings": sorted(spelled(schema["setting"]["state"], contract)), "screens": sorted(schema["screen"]["state"]),
             "queries": [{"name": name, "args": arguments(name, schema)} for name in schema["query"]["commands"]]}
    (folder / "names.lua").write_text("Names = " + lua(names) + "\n")


def display_number():
    number = 560
    while Path(f"/tmp/.X11-unix/X{number}").exists() or Path(f"/tmp/.X{number}-lock").exists():
        number += 1
    return number


def play(options, folder):
    install(folder / "data/indie-modding-games/dwe/ui/addons/recorder", options.contract)
    for name in ("config", "cache", "saves", "shots"):
        (folder / name).mkdir()
    if options.saves:
        shutil.copytree(options.saves, folder / "saves", dirs_exist_ok=True)
    route = {"device": "keyboard", **yaml.safe_load(options.route.read_text()), "name": "record",
             "timeout": options.timeout - 30}
    (folder / "route.yaml").write_text(yaml.safe_dump(route, sort_keys=False))
    display = display_number()
    screen = subprocess.Popen(["Xvfb", f":{display}", "-screen", "0", "1280x720x24", "-nolisten", "tcp"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    env = dict(os.environ, DISPLAY=f":{display}", SDL_AUDIO_DRIVER="dummy", DWE_UI_PACKS=str(options.packs),
               **{f"XDG_{name.upper()}_HOME": str(folder / name) for name in ("config", "data", "cache")})
    command = [str(options.game), "--content", str(options.content), "--lang", "en", "--size", "1280x720", "--ui-skin", "modern",
               "--saves", str(folder / "saves"), "--autotest", str(folder / "route.yaml"), "--shots", str(folder / "shots"),
               *options.arguments]
    try:
        with (folder / "run.log").open("w") as log:
            subprocess.run(command, cwd=options.cwd, env=env, stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT,
                           timeout=options.timeout, check=False)
    except subprocess.TimeoutExpired:
        print("timed out")
    finally:
        screen.terminate()
        screen.wait(timeout=10)


def keep(options, folder):
    states, today = ROOT / "build/preview/states", ROOT / "build/preview/today"
    for made in (states, today):
        made.mkdir(parents=True, exist_ok=True)
    now = {"setting": {}, "query": {}, "screen": {}}
    kept, start = 0, b""
    for line in (folder / "run.log").read_bytes().split(b"\n"):
        if found := MORE.search(line):
            start += found[1]
        elif found := STATE.search(line):
            now[found[1].decode()][found[2].decode()] = json.loads(start + found[3])
            start = b""
        elif found := SHOT.search(line):
            shot = found[1].decode()
            name = options.prefix + shot
            (states / f"{name}.json").write_text(json.dumps(now, ensure_ascii=False, sort_keys=True))
            for picture in (folder / "shots").glob(f"*-{shot}-*.png"):
                shutil.copy(picture, today / f"{name}.png")
            kept += 1
        elif b"FAIL" in line or b"recorder" in line and b"rror" in line:
            print(line[:300].decode(errors="replace"))
    print(options.route.name, kept, "states")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("route", type=lambda text: Path(text).resolve())
    for name in ("game", "content", "packs", "contract"):
        parser.add_argument(f"--{name}", type=lambda text: Path(text).resolve(), required=True)
    parser.add_argument("--cwd", type=Path, default=Path.cwd())
    parser.add_argument("--saves", type=Path)
    parser.add_argument("--prefix", default="")
    parser.add_argument("--timeout", type=int, default=600)
    parser.add_argument("--log", type=Path, help="keep the game's log here")
    split = sys.argv.index("--") if "--" in sys.argv else len(sys.argv)
    options = parser.parse_args(sys.argv[1:split])
    options.arguments = sys.argv[split + 1:]
    (ROOT / "build/preview").mkdir(parents=True, exist_ok=True)
    folder = Path(tempfile.mkdtemp(prefix="run-", dir=ROOT / "build/preview"))
    try:
        play(options, folder)
        if options.log:
            shutil.copy(folder / "run.log", options.log)
        keep(options, folder)
    finally:
        shutil.rmtree(folder)


if __name__ == "__main__":
    main()
