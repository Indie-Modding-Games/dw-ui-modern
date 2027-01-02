"""Digimon that nobody made, to see how a chart stands with many more than the game's.

They come from the game's own and lead to them. Nothing is drawn by lot, so the scene is always the same.
"""
import asks

COUNTS = {1: 8, 2: 12, 3: 30, 4: 40, 5: 30, 6: 24}
MEGA = 6
# The level whose small pictures they borrow, for that which the game does not have.
LAST_DRAWN = 5
PALETTES = 4
STEP = 7
STARTS = ("Aro", "Bel", "Cor", "Dra", "Eri", "Fal", "Gor", "Hyu", "Ixo", "Jun", "Kai", "Lum")
ENDS = ("", "ka", "ri", "to", "ne", "zu")
# Some names are as long as those of the series get.
TITLES = ("", "", "", "Metal", "", "", "Waru", "", "", "Venom ", "", "Imperial ", "")
STATS = ("hp", "mp", "offense", "defense", "speed", "brains")
SCALES = {1: 0, 2: 0, 3: 20, 4: 100, 5: 400, 6: 700}


def name_of(turn):
    start, end = STARTS[turn % len(STARTS)], ENDS[turn // len(STARTS) % len(ENDS)]
    title = TITLES[turn % len(TITLES)]
    joined = title and not title.endswith(" ")
    again = " X" if turn >= len(STARTS) * len(ENDS) else ""
    return f"{title}{start.lower() if joined else start}{end}mon{again}"


def rule_of(turn, level, parent):
    """From one that asks nothing it could tell to one that asks for everything."""
    if turn % 9 == 0 or level < 3:
        return None
    rule = {"care": turn % 11, "care_is_maximum": turn % 2 == 0, "weight": 5 + turn * 5 % 90}
    rule |= {stat: SCALES[level] + 10 * (turn % 9) for stat in STATS[:1 + turn % len(STATS)]}
    extra = {"from": parent, "discipline": 90, "happiness": 60, "battles": 15 * level, "techs": 7 * level}
    return rule | {name: extra[name] for name in list(extra)[turn % 2:1 + turn % 2 + turn % 4]}


def gather(chart):
    """Puts them all on the chart."""
    turn = 0
    for level, count in COUNTS.items():
        pictures = [chart.cells[at]["id"] for at in chart.of_level(min(level, LAST_DRAWN))]
        before = chart.of_level(level - 1)
        for row in range(count):
            # One of each eight comes from nobody, as those that an item brings.
            ways = min(turn % 8, 3) if before else 0
            parents = list(dict.fromkeys(before[(row * STEP + way * STEP * 2) % len(before)] for way in range(ways)))
            parent = chart.cells[parents[0]]["id"] if parents else None
            rule = rule_of(turn, level, parent) if parent else None
            line = asks.line(rule, lambda species: chart.cells[chart.places[species]]["index"], gate=turn % 10 == 4)
            at = chart.add(f"made_{turn}", name_of(turn), level, pictures[row % len(pictures)], turn % PALETTES, line,
                           mega=level == MEGA)
            for other in parents:
                chart.join(other, at)
            turn += 1
