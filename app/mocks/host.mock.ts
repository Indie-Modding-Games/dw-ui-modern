import type { AnyMock, MockHost } from "@adoriona/orion-host/mock";
import { padControl } from "./pad";
import { image } from "./recorded/pictures";
import { device, look, player } from "./recorded/player";
import { parameter } from "./recorded/state";
import { filled, texts } from "./recorded/texts";
import { setOpen } from "./recorded/windows";

const KEYS: Readonly<Record<string, string>> = {
  confirm: "Space",
  nav_up: "Up",
  nav_down: "Down",
  nav_left: "Left",
  nav_right: "Right",
  trade: "T",
  "key:enter": "Enter",
  "key:backspace": "Backspace",
  cancel: "Ctrl",
  menu: "Tab",
  settings: "Esc",
  care: "C",
  alt: "E",
  extra: "Q",
  scoop: "X",
  battle_stance_aggressive: "W",
  battle_stance_hold: "A",
  battle_stance_distance: "D",
  battle_stance_defend: "S",
  battle_target: "G",
  battle_slot_1: "1",
  battle_slot_2: "2",
  battle_slot_3: "3",
  battle_slot_4: "4",
  tab_previous: "Q",
  tab_next: "E",
  move_up: "W",
  move_down: "S",
  move_left: "A",
  move_right: "D",
  card_redraw: "C",
  card_look: "V",
  deck_remove: "Del",
  deck_side: "Tab",
  deck_filters: "V",
  deck_complete: "A",
  deck_rename: "R",
  deck_menu: "M",
  world_map: "M",
  map_goal: "G",
  map_home: "H",
  map_filters: "V",
  map_search: "B",
  map_legend: "L",
};
const KEY_NAMES: Readonly<Record<string, string>> = { Esc: "escape", Del: "delete" };
/** The keys the preview gives no action of Orion, and those that are a menu step as well. */
const STEPS: Readonly<Record<string, string>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Enter: "confirm",
  Escape: "cancel",
  q: "tab_previous",
  e: "tab_next",
  m: "menu",
};

/** The name of a key in the language of the texts. */
const named = (key: string): string =>
  texts[`prompt.key.${KEY_NAMES[key] ?? key.toLowerCase()}`] ?? key;

const NAMED = "control:";
/** Each language has its own name in every language. */
const NATIVE = "language.native.";
const PADS = ["generic", "xbox"];

/** A control named by itself: `control:key:space`, `control:gamepad:south`. */
function controlOf(control: string) {
  const [device, way] = control.split(":");
  const name = way.replace(/(stick)_(up|down|left|right)$/, "$1");
  const pad = device === "gamepad";
  const family = PADS.map((pads) => texts[`prompt.family.${pads}.${name}`]).find(Boolean);
  const face = pad && /^(south|east|west|north)$/.test(name);
  const number = name.replace("keypad_", "");
  const keypad = texts["prompt.key.keypad"]?.replace("{key}", number);
  return {
    label:
      (pad && family) ||
      texts[`prompt.${device}.${name}`] ||
      (number === name ? name.toUpperCase() : keypad),
    symbol: "",
    kind: face ? "face" : "button",
    face: "letters",
    touch: false,
    position: face ? name : "",
  };
}

const keyOf = (action: string) => ({
  label: named(KEYS[action] ?? action),
  symbol: action.startsWith("nav_") ? action.replace("nav_", "@") : "",
  kind: "key",
  face: "letters",
  touch: false,
  position: "",
});

export default {
  module: "host",
  state: { look: look(), device: device(), top: "", map: parameter("map", "") },
  commands: {
    ready: () => ({}),
    cue: () => ({}),
    open: ({ screen, modal }: { screen: string; modal: boolean }, host: MockHost) => {
      setOpen(host, screen, true, modal);
      return {};
    },
    close: ({ screen }: { screen: string }, host: MockHost) => {
      setOpen(host, screen, false);
      return {};
    },
    texts: ({ keys }: { keys: string[] }) => keys.map((key) => texts[key] ?? key),
    text: ({ key, values }: { key: string; values: { name: string; value: string }[] }) =>
      filled(texts[key] ?? key, new Map(values.map(({ name, value }) => [name, value]))),
    languages: () =>
      Object.keys(texts).flatMap((key) => (key.startsWith(NATIVE) ? key.slice(NATIVE.length) : [])),
    prompt: ({ action }: { action: string }) => {
      if (action.startsWith(NAMED)) return controlOf(action.slice(NAMED.length));
      return player.pad ? padControl(action, player.pad) : keyOf(action);
    },
    image,
  },
  start: (host) => {
    addEventListener("keydown", ({ key }) => {
      const step = STEPS[key];
      if (step) host.emit("host.step", { step });
    });
    addEventListener("resize", () => host.set("host.look", look()));
  },
} satisfies AnyMock;
