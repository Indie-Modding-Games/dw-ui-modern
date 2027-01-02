"""What it takes to become a species, from the rules' words to the line that the game publishes."""

MARGIN = 5
# The rules ask for a tenth of these two.
TENTHS = ("hp", "mp")
STATS = {"hp": "hp", "mp": "mp", "offense": "off", "defense": "def", "speed": "spd", "brains": "brn"}
BONUS = {"discipline": "disc", "happiness": "happy", "battles": "battles", "techs": "techs"}
# A Rookie's rule marks with it the stats of which one has to be the highest.
FAVOURED = 1
SPECIAL = "special:"


def line(rule, number_of, gate=False):
    """`number_of` gives the number of a species from its name."""
    rows = ["gate:"] if gate else []
    # The game has no words for one without these two.
    if not rule or not {"care", "weight"} & rule.keys():
        return "|".join([*rows, SPECIAL])
    care, weight = rule.get("care", 0), rule.get("weight", 0)
    rows.append(f"care:0-{care}" if rule.get("care_is_maximum") else f"care:{care}+")
    rows.append(f"weight:{max(weight - MARGIN, 0)}-{weight + MARGIN}")
    stats = {name: rule[name] for name in STATS if name in rule}
    top = FAVOURED in stats.values()
    rows.append("stats:top" if top else "stats:min")
    for name, value in stats.items():
        rows.append(f"{STATS[name]}:" + ("" if top else f"{value * (10 if name in TENTHS else 1)}+"))
    extra = [f"from:{number_of(rule['from'])}"] if "from" in rule else []
    extra += [f"{short}:{rule[name]}+" for name, short in BONUS.items() if name in rule]
    return "|".join([*rows, *(["bonus:", *extra] if extra else [])])
