import { getState, type StateKey } from "@adoriona/orion-host";
import { act, send } from "../../game";
import type { Row, SendName, SettingName } from "../../names";
import type { TextValues } from "../../text";
import { SKINS, skinOf } from "../../../skins/skins";

/** The row that puts several options on one side at once; the game keeps no setting for it. */
export const STYLE_ROW = "style";
/** How the game draws, which the player only reads. */
export const DEVICE_ROW = "graphics.mode";
/** The page where the player changes the keys, over this one. */
export const CONTROLS_ROW = "controls";
export const LANGUAGE_ROW = "language";
export type OptionName =
  (SettingName & SendName) | typeof STYLE_ROW | typeof DEVICE_ROW | typeof CONTROLS_ROW;
export type Value = boolean | number | string;

export interface ValueText {
  key: string;
  values?: TextValues;
}

export interface Option {
  name: OptionName;
  kind: string;
  label: string;
  help: string;
  helpPrompt: string;
  /** Says what each of its values is instead. */
  helpOf?: (value: string) => string;
  tab: string;
  /** The values as text, the way the contract lists them. */
  values: readonly string[];
  min: number;
  max: number;
  /** "" for a choice that has none, which a reset leaves alone. */
  fallback: string;
  original: string | null;
  /** Whether it changes the game, and so says if it plays as the original. */
  tagged: boolean;
  /** Whether the game's options hold it, or it is asked with a command of its own. */
  ofGame: boolean;
  /** Whether it is one of those the style puts on one side at once. */
  styled: boolean;
  /** The offered value that stands for another one the game may have saved. */
  offeredFor?: (value: string) => string;
  /** Instead of the next value. */
  turn?: (now: string, step: number) => void;
  /** Opens a page of its own instead of taking a value. */
  open?: () => void;
  textOf: (value: string) => ValueText;
}

export const TABS = ["game", "graphics", "sound", "interface"] as const;
const YES = "true";
const yesNo = (value: string): ValueText => ({
  key: value === YES ? "common.yes" : "common.no",
});

export function optionOf(row: Row<"options.list">): Option {
  const { kind, texts } = row;
  return {
    name: row.name as OptionName,
    kind,
    label: row.label_key,
    help: row.help_key,
    helpPrompt: row.help_prompt ?? "",
    tab: (TABS as readonly string[]).includes(row.tab) ? row.tab : TABS[0],
    values: row.values,
    min: row.min ?? 0,
    max: row.max ?? 0,
    fallback: row.default,
    original: row.original,
    tagged: true,
    ofGame: true,
    styled: row.classic !== null,
    textOf: (value) => (kind === "list" ? { key: `${texts ?? ""}.${value}` } : yesNo(value)),
  };
}

export const shown = {
  helpPrompt: "",
  values: [],
  min: 0,
  max: 0,
  fallback: "",
  original: null,
  tagged: false,
  ofGame: false,
  styled: false,
};

export const MINIMAP_OPTIONS: readonly Option[] = [
  {
    ...shown,
    name: "minimap",
    kind: "list",
    label: "pause_menu.minimap_mode",
    help: "",
    tab: "",
    values: ["on", "off"],
    fallback: "on",
    textOf: (value) => ({ key: `pause_menu.minimap_mode.${value}` }),
  },
  {
    ...shown,
    name: "minimap_size",
    kind: "list",
    label: "pause_menu.minimap_size",
    help: "",
    tab: "",
    values: ["small", "medium", "large"],
    fallback: "medium",
    textOf: (value) => ({ key: `pause_menu.minimap_size.${value}` }),
  },
];

const UI_SCALES = ["0.75", "0.9", "1", "1.15", "1.3", "1.5", "1.75", "2"];

const screenMode = (value: string): ValueText => ({
  key: `pause_menu.display_mode.${value === YES ? "fullscreen" : "window"}`,
});
const percent = (value: string): ValueText => ({
  key: "pause_menu.ui_scale.value",
  values: { percent: Math.round(Number(value) * 100) },
});

const touchPercent = (
  name: "touch_scale" | "touch_opacity",
  values: readonly string[],
): Option => ({
  ...shown,
  name,
  kind: "list",
  label: `pause_menu.${name}`,
  help: `pause_menu.help.${name}`,
  tab: "interface",
  values,
  fallback: "100",
  textOf: (value) => ({ key: "pause_menu.touch_percent", values: { percent: Number(value) } }),
});

/** What the machine has, and with it the options that make sense. */
export interface Machine {
  languages: readonly string[];
  addons: readonly string[];
  device: string;
  touchButtons: boolean;
  refreshRates: boolean;
}

/** The machine's own choices, which the game's list of options leaves out. */
export function displayOptions(machine: Machine): Option[] {
  const { languages, addons, device, touchButtons, refreshRates } = machine;
  const options: Option[] = [
    {
      ...shown,
      name: DEVICE_ROW,
      kind: "info",
      label: "pause_menu.graphics_device",
      help: "pause_menu.help.graphics_device",
      tab: "graphics",
      textOf: (value) => ({ key: `pause_menu.graphics_device.${value || "card"}` }),
    },
    {
      ...shown,
      name: "fullscreen",
      kind: "list",
      label: "pause_menu.display_mode",
      help: "pause_menu.help.display_mode",
      tab: "graphics",
      values: ["false", "true"],
      textOf: screenMode,
    },
    {
      ...shown,
      name: "vsync",
      kind: "toggle",
      label: "pause_menu.vsync",
      help: "pause_menu.help.vsync",
      tab: "graphics",
      fallback: YES,
      textOf: yesNo,
    },
    {
      ...shown,
      name: "refresh_rate",
      kind: "list",
      label: "pause_menu.refresh_rate",
      help: "pause_menu.help.refresh_rate",
      tab: "graphics",
      values: ["0", "60", "120"],
      fallback: "0",
      textOf: (value) => ({ key: `pause_menu.refresh_rate.${value}` }),
    },
    {
      ...shown,
      name: "ui_skin",
      kind: "list",
      label: "pause_menu.ui_skin",
      help: "",
      helpOf: (value) => `ui_skin.${skinOf(value).saved}.hint`,
      tab: "interface",
      values: SKINS.map(({ saved }) => saved),
      offeredFor: (value) => skinOf(value).saved,
      textOf: (value) => ({ key: "", values: { name: skinOf(value).name } }),
    },
    {
      ...shown,
      name: CONTROLS_ROW,
      kind: "info",
      label: "controls.title",
      help: "controls.help",
      tab: "interface",
      open: () => send("controls_open"),
      textOf: () => ({ key: "controls.open" }),
    },
    touchPercent("touch_scale", ["70", "80", "90", "100", "110", "120", "130"]),
    touchPercent("touch_opacity", ["30", "40", "50", "60", "70", "80", "90", "100"]),
    {
      ...shown,
      name: "ui_addon",
      kind: "list",
      label: "pause_menu.ui_addon",
      help: "pause_menu.help.ui_addon",
      tab: "interface",
      values: addons,
      textOf: addonText,
    },
    {
      ...shown,
      name: "ui_scale",
      kind: "list",
      label: "pause_menu.ui_scale",
      help: "pause_menu.help.ui_scale",
      tab: "interface",
      values: UI_SCALES,
      fallback: "1",
      textOf: percent,
    },
    {
      ...shown,
      name: LANGUAGE_ROW,
      kind: "list",
      label: "main_menu.language",
      help: "pause_menu.help.language",
      tab: "interface",
      values: languages,
      textOf: () => ({ key: "language.name" }),
    },
  ];
  const absent = [
    device === "" && DEVICE_ROW,
    addons.length < 2 && "ui_addon",
    !refreshRates && "refresh_rate",
    !touchButtons && "touch_scale",
    !touchButtons && "touch_opacity",
  ];
  return options.filter((option) => !absent.includes(option.name));
}

const DEFAULT_ADDON = "default";

function addonText(value: string): ValueText {
  if (value === DEFAULT_ADDON) return { key: "pause_menu.ui_addon.default" };
  const names = getState("setting.ui_addon.name.<id>") ?? [];
  return { key: "", values: { name: names.find((row) => row.at === value)?.value ?? value } };
}

const settingOf = (option: Option): unknown => getState(`setting.${option.name}` as StateKey);

export const valueOf = (option: Option, published: unknown): string =>
  option.offeredFor
    ? option.offeredFor(String(published ?? ""))
    : String(published ?? option.fallback);

/** A value as the setting types it. */
function typed(option: Option, value: string): Value {
  const known = settingOf(option);
  if (option.kind === "range" || typeof known === "number") return Number(value);
  if (option.kind === "toggle" || typeof known === "boolean") return value === YES;
  return value;
}

function askFor(option: Option, value: string): void {
  const wanted = typed(option, value);
  if (option.ofGame) act("options.set", option.name, wanted);
  else send(option.name as SendName, wanted as never);
}

function rangeStep(option: Option, now: number, step: number, clamp: boolean): number {
  const next = now + step;
  if (next > option.max) return now === option.max && !clamp ? option.min : option.max;
  return Math.max(option.min, next);
}

/** Asks for the value `step` places away; `clamp` stops a number at its ends. */
export function change(option: Option, step: number, clamp: boolean): void {
  const now = valueOf(option, settingOf(option));
  if (option.kind === "range") {
    const next = rangeStep(option, Number(now), step, clamp);
    if (next !== Number(now)) askFor(option, String(next));
  } else if (option.kind === "toggle") {
    askFor(option, String(now !== YES));
  } else if (option.values.length > 0) {
    const at = Math.max(0, option.values.indexOf(now));
    askFor(option, option.values.at((at + step) % option.values.length)!);
  }
}

export function reset(options: readonly Option[]): void {
  for (const option of options) {
    if (option.fallback !== "" && valueOf(option, settingOf(option)) !== option.fallback) {
      askFor(option, option.fallback);
    }
  }
}
