import { scene } from "../scene";
import { FIELD } from "../shared";

/** Every so many is missing, so what is had and what is not stand side by side. */
const most = (count: number, missing: number): number[] =>
  Array.from({ length: count }, (_, at) => (at % missing === missing - 1 ? 0 : 1));

const SPECIES = 61;
const RESIDENTS = 50;
const RAISED = most(SPECIES, 3).flatMap((has, at) => (has ? [at + 1] : []));
const RECRUITED = most(RESIDENTS, 4).join(",");
const CARDS = most(66, 5).map((has, at) => has * (1 + (at % 3)));
const MEDALS = [1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0];

/** How the partner stands with what it can become: its points, and what it has of each thing asked. */
const SCORES = {
  5: "3,3,4|0:1|32:1|:1|412:1|356:1|298:1|271:1|:0|64:0|12:0",
  8: "4,3,4|0:1|32:1|:1|2380:1|356:1|:1|0:1|12:0",
  47: "3,3,4|0:1|32:0|:1|2380:1|356:1|271:1|:1|0:1|12:0",
};

const ITEMS = "/texture/etcdat/item?palette=";
const tool = (id: string, picture: object) => ({
  gauge: "",
  gauge_full: false,
  icon: "",
  icon_rect: "",
  id,
  owned: true,
  sprite: "",
  ...picture,
});

const PERKS = [
  "",
  "fishing_line_bonus=1",
  "battle_bits_percent=5",
  "fishing_line_bonus=2,learn_roll_bonus=1",
  "birth_lifetime_hours=12",
  "battle_bits_percent=10",
  "move_regen_percent_per_hour=1",
  "birth_lifetime_hours=24,learn_roll_bonus=2",
  "battle_bits_percent=20",
  "fishing_line_bonus=4,move_regen_percent_per_hour=2",
];

/** Far into the game, with the perks that a pack can bring. */
export const playerFull = scene({
  id: "player-full",
  name: { en: "Player: far into the game", es: "Jugador: partida avanzada" },
  open: [...FIELD, "pause_menu"],
  backdrop: "city",
  back: "field",
  keys: {
    pixel: ["ArrowRight", "ArrowRight", "Enter"],
    astra: ["ArrowRight", "ArrowRight", "Enter"],
  },
  own: {
    setting: {
      "player.name": "Mameo",
      "player.level": 6,
      "player.chart.raised": RAISED.join(","),
      "player.cards.copies": CARDS.join(","),
      "player.city.recruited": RECRUITED,
      "player.city.prosperity": 72,
      "player.medals.held": MEDALS.join(","),
      "player.perks.on": true,
      ...Object.fromEntries(
        Object.entries(SCORES).map(([species, score]) => [`evoreq.partner.${species}`, score]),
      ),
      ...Object.fromEntries(PERKS.map((line, at) => [`player.perks.level.${at + 1}`, line])),
    },
    query: {
      "player.profile[]": {
        bits: 184250,
        cards: CARDS,
        items: [1, 1, 1],
        level: 6,
        medals: MEDALS.filter((held) => held === 1).length,
        name: "Mameo",
        raised: 14,
        seconds: 137_220,
      },
      "player.tools[]": [
        tool("old_rod", { icon: `${ITEMS}20`, icon_rect: "64 112 16 16", sprite: "player-item-0" }),
        tool("amazing_rod", {
          icon: `${ITEMS}9`,
          icon_rect: "80 112 16 16",
          sprite: "player-item-1",
        }),
        tool("poop_kit", { icon: "/ui/items/poop_kit.png", icon_rect: "0 0 16 16", gauge: "3/5" }),
        tool("player_item_2", { sprite: "player-item-2" }),
        tool("player_item_3", { sprite: "player-item-3" }),
      ],
    },
  },
});
