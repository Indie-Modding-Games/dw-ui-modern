"""The evolution chart as the game publishes it, to add species to it (see species.py)."""

NONE = -1
SLOTS = 6
SHEET = "texture/etcdat/sboy?palette={}"
WAYS = ("from", "to")
CHART = "player.chart."


class Chart:
    def __init__(self, setting):
        """From the settings of a scene, with the game's own species on it."""
        self.cells = []
        for at in range(int(setting[f"{CHART}count"])):
            start = f"{CHART}{at}."
            cell = {name.removeprefix(start): value for name, value in setting.items() if name.startswith(start)}
            for way in WAYS:
                cell[way] = [int(cell.pop(f"{way}.{slot}")) for slot in range(SLOTS)]
            self.cells.append(cell)
        self.places = {cell["id"]: at for at, cell in enumerate(self.cells)}
        self.asked = {}
        self.megas = []

    def of_level(self, level):
        return [at for at, cell in enumerate(self.cells) if cell["level"] == level]

    def add(self, species, name, level, icon, palette, asks, mega=False):
        """A species after the last one, with the small picture of another; `asks` is what it takes to become it."""
        picture = self.cells[self.places[icon]]
        number = max(cell["index"] for cell in self.cells) + 1
        self.places[species] = len(self.cells)
        self.cells.append({"id": species, "index": number, "level": level, "name": name, "palette": palette,
                           "source": SHEET.format(palette), "u": picture["u"], "v": picture["v"], "x": NONE, "y": NONE,
                           **{way: [NONE] * SLOTS for way in WAYS}})
        self.asked[number] = asks
        if mega:
            self.megas.append(species)
        return self.places[species]

    def join(self, parent, child):
        """As the game does it: a way more goes after the last, and there may be more than the original's six."""
        ahead, behind = self.cells[parent]["to"], self.cells[child]["from"]
        if child not in ahead:
            last = max((slot for slot, other in enumerate(ahead) if other != NONE), default=NONE)
            ahead[last + 1:last + 2] = [child]
        if parent not in behind:
            free = behind.index(NONE) if NONE in behind else len(behind)
            behind[free:free + 1] = [parent]

    def setting(self):
        most = max(len(cell[way]) for cell in self.cells for way in WAYS)
        said = {f"{CHART}count": len(self.cells), f"{CHART}mega": ",".join(self.megas)}
        for at, cell in enumerate(self.cells):
            for name, value in cell.items():
                if name not in WAYS:
                    said[f"{CHART}{at}.{name}"] = value
            for way in WAYS:
                for slot, other in enumerate(cell[way] + [NONE] * (most - len(cell[way]))):
                    said[f"{CHART}{at}.{way}.{slot}"] = other
        return said | {f"evoreq.req.{number}": asks for number, asks in self.asked.items()}
