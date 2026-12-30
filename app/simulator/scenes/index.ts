import type { Recording } from "../../mocks/recorded/state";
import type { ScreenName } from "../../src/contract/names";
import type { SkinId } from "../../src/skins/ids";
import type { Language } from "../content/languages";
import type { Backdrop } from "../stage/pictures";
import { CALENDAR } from "./calendar";
import { type Changes, readScene } from "./read";

type Name = Readonly<Record<Language, string>>;

const name = (en: string, es: string): Name => ({ en, es });

export const GROUPS = [
  { id: "title", name: name("Title", "Título") },
  { id: "field", name: name("Field", "Campo") },
  { id: "menus", name: name("Menus", "Menús") },
  { id: "counters", name: name("Shops and counters", "Tiendas y mostradores") },
  { id: "battle", name: name("Battle", "Combate") },
  { id: "cups", name: name("Cups", "Torneos") },
] as const;

interface Entry {
  id: string;
  group: (typeof GROUPS)[number]["id"];
  name: Name;
  /** Its screens, the one with the input last. */
  open: readonly ScreenName[];
  backdrop: Backdrop;
  /** The keys that lead to its page, once its screens are open. */
  keys?: Readonly<Record<SkinId, readonly string[]>>;
  /** What it has besides what was recorded. */
  own?: Changes;
  /** Where closing its last screen leads. */
  back?: string;
}

const FIELD = ["hud", "care_hud"] as const;

/** The options opened at the title are a page of the pause menu. */
const OPTIONS: Changes = {
  setting: { "pause_menu.at_title": true, "pause_menu.start_page": "options" },
};

/** The recording has a third mode, of a mod for the tests. */
const MODES: Changes = { setting: { "new_game_mode.count": 2 } };

const inBoth = (...keys: string[]) => ({ pixel: keys, astra: keys });

/** In the order of the panel. The state that the game published in each one is in data. */
const ENTRIES = [
  {
    id: "title",
    group: "title",
    name: name("Main menu", "Menú principal"),
    open: ["main_menu"],
    backdrop: "none",
  },
  {
    id: "saves",
    group: "title",
    name: name("Saved games", "Partidas"),
    open: ["save_slots"],
    backdrop: "none",
    back: "title",
  },
  {
    id: "slots-ask",
    group: "title",
    name: name("A question", "Una pregunta"),
    open: ["save_slots", "dialog"],
    backdrop: "none",
    back: "saves",
  },
  {
    id: "modes",
    group: "title",
    name: name("New game: mode", "Partida nueva: modo"),
    open: ["new_game_mode"],
    backdrop: "none",
    back: "title",
    own: MODES,
  },
  {
    id: "mode-rules",
    group: "title",
    name: name("New game: rules", "Partida nueva: reglas"),
    open: ["new_game_rules"],
    backdrop: "none",
    back: "modes",
  },
  {
    id: "randomizer",
    group: "title",
    name: name("New game: randomizer", "Partida nueva: aleatorio"),
    open: ["new_game_randomizer"],
    backdrop: "none",
    back: "mode-rules",
  },
  {
    id: "greeting",
    group: "title",
    name: name("Greeting", "Bienvenida"),
    open: ["story_textbox"],
    backdrop: "none",
    back: "title",
  },
  {
    id: "naming",
    group: "title",
    name: name("Naming", "Elegir el nombre"),
    open: ["naming_box"],
    backdrop: "none",
    back: "title",
  },
  {
    id: "options",
    group: "title",
    name: name("Options", "Opciones"),
    open: ["main_menu", "pause_menu"],
    backdrop: "none",
    back: "title",
    own: OPTIONS,
  },
  {
    id: "field",
    group: "field",
    name: name("File City", "Ciudad File"),
    open: FIELD,
    backdrop: "city",
  },
  {
    id: "talk",
    group: "field",
    name: name("Talk", "Conversación"),
    open: [...FIELD, "story_textbox"],
    backdrop: "wild",
  },
  {
    id: "choice",
    group: "field",
    name: name("A choice", "Una elección"),
    open: [...FIELD, "money_box", "story_textbox"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "found",
    group: "field",
    name: name("Found item", "Objeto encontrado"),
    open: [...FIELD, "field_item_notice"],
    backdrop: "wild",
  },
  {
    id: "throw-away",
    group: "field",
    name: name("Full bag", "Bolsa llena"),
    open: [...FIELD, "story_textbox", "discard_menu"],
    backdrop: "wild",
    back: "field",
  },
  {
    id: "award",
    group: "field",
    name: name("Medal won", "Medalla ganada"),
    open: [...FIELD, "award_notice"],
    backdrop: "inside",
  },
  {
    id: "dev-menu",
    group: "field",
    name: name("Developer menu", "Menú de desarrollo"),
    open: [...FIELD, "dev_menu"],
    backdrop: "city",
    back: "field",
  },
  {
    id: "pause",
    group: "menus",
    name: name("Pause", "Pausa"),
    open: [...FIELD, "pause_menu"],
    backdrop: "city",
    back: "field",
  },
  {
    id: "status",
    group: "menus",
    name: name("Partner", "Compañero"),
    open: [...FIELD, "partner_menu"],
    backdrop: "city",
    back: "pause",
  },
  {
    id: "techniques",
    group: "menus",
    name: name("Techniques", "Técnicas"),
    open: [...FIELD, "partner_menu"],
    backdrop: "city",
    back: "pause",
    keys: { pixel: ["ArrowRight"], astra: ["Enter"] },
  },
  {
    id: "bag",
    group: "menus",
    name: name("Bag", "Bolsa"),
    open: [...FIELD, "partner_menu"],
    backdrop: "city",
    back: "pause",
  },
  {
    id: "player",
    group: "menus",
    name: name("Player", "Jugador"),
    open: [...FIELD, "pause_menu"],
    backdrop: "city",
    back: "field",
    keys: inBoth("ArrowRight", "ArrowRight", "Enter"),
  },
  {
    id: "care",
    group: "menus",
    name: name("Care", "Cuidados"),
    open: [...FIELD, "care_menu"],
    backdrop: "city",
    back: "field",
  },
  {
    id: "collections",
    group: "menus",
    name: name("Collections", "Colecciones"),
    open: [...FIELD, "collections"],
    backdrop: "city",
    back: "player",
  },
  {
    id: "collections-cups",
    group: "menus",
    name: name("Collections: cups", "Colecciones: copas"),
    open: [...FIELD, "collections"],
    backdrop: "city",
    back: "player",
    keys: inBoth("e"),
  },
  {
    id: "calendar",
    group: "menus",
    name: name("Calendar", "Calendario"),
    open: ["calendar"],
    backdrop: "none",
    back: "pause",
    own: CALENDAR,
  },
  {
    id: "map",
    group: "menus",
    name: name("World map", "Mapa del mundo"),
    open: ["world_map"],
    backdrop: "island",
    back: "field",
  },
  {
    id: "shop",
    group: "counters",
    name: name("Shop", "Tienda"),
    open: [...FIELD, "shop_menu"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "shop-description",
    group: "counters",
    name: name("Shop: an item", "Tienda: un objeto"),
    open: [...FIELD, "shop_menu"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "card-shop",
    group: "counters",
    name: name("Card shop", "Tienda de cartas"),
    open: [...FIELD, "money_box", "card_shop"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "card-packs",
    group: "counters",
    name: name("Cards of the packs", "Cartas de los sobres"),
    open: [...FIELD, "money_box", "card_shop"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "trade",
    group: "counters",
    name: name("Trade", "Trueque"),
    open: [...FIELD, "trade_menu"],
    backdrop: "wild",
    back: "field",
  },
  {
    id: "trade-ask",
    group: "counters",
    name: name("Trade: the question", "Trueque: la pregunta"),
    open: [...FIELD, "trade_menu"],
    backdrop: "wild",
    back: "trade",
  },
  {
    id: "bank",
    group: "counters",
    name: name("Item keeper", "Guardián de objetos"),
    open: [...FIELD, "item_keeper"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "save-machine",
    group: "counters",
    name: name("Save machine", "Máquina de guardado"),
    open: [...FIELD, "save_machine"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "job-rules",
    group: "counters",
    name: name("Shop job: rules", "Trabajo en la tienda: reglas"),
    open: [...FIELD, "shop_haggle", "shop_job_rules"],
    backdrop: "wild",
    back: "field",
  },
  {
    id: "haggle",
    group: "counters",
    name: name("Shop job: a customer", "Trabajo en la tienda: un cliente"),
    open: [...FIELD, "shop_haggle"],
    backdrop: "wild",
    back: "field",
  },
  {
    id: "battle",
    group: "battle",
    name: name("Battle", "Combate"),
    open: ["battle"],
    backdrop: "battle",
  },
  {
    id: "battle-bag",
    group: "battle",
    name: name("Bag in a battle", "Bolsa en combate"),
    open: ["battle", "partner_menu"],
    backdrop: "battle",
    back: "battle",
  },
  {
    id: "folder-battle",
    group: "battle",
    name: name("Battle with a folder", "Combate con carpeta"),
    open: ["battle"],
    backdrop: "battle",
  },
  {
    id: "schedule",
    group: "cups",
    name: name("Schedule", "Programa"),
    open: [...FIELD, "tournament_schedule"],
    backdrop: "inside",
    back: "field",
  },
  {
    id: "bracket",
    group: "cups",
    name: name("Bracket", "Cuadro"),
    open: ["tournament_bracket"],
    backdrop: "arena",
    back: "schedule",
  },
  {
    id: "match",
    group: "cups",
    name: name("The rivals", "Los rivales"),
    open: ["tournament_match"],
    backdrop: "arena",
    back: "bracket",
  },
  {
    id: "cup-battle",
    group: "cups",
    name: name("Battle of a cup", "Combate de copa"),
    open: ["battle"],
    backdrop: "arena",
  },
  {
    id: "curling",
    group: "cups",
    name: name("Curling", "Curling"),
    open: [...FIELD, "curling_hud"],
    backdrop: "arena",
  },
] as const satisfies readonly Entry[];

export type SceneId = (typeof ENTRIES)[number]["id"];

export interface Scene extends Entry {
  id: SceneId;
  back?: SceneId;
  read: (language: Language) => Promise<Recording>;
}

export const FIRST_SCENE: SceneId = "title";

export const SCENES: readonly Scene[] = ENTRIES.map((entry: Entry) => ({
  ...(entry as Entry & { id: SceneId; back?: SceneId }),
  read: (language) => readScene(entry.id, language, entry.own),
}));

export const sceneOf = (id: SceneId): Scene => SCENES.find((scene) => scene.id === id)!;
