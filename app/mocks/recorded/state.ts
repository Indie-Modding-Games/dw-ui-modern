/** What the game was publishing at a screenshot, as tools/preview/record.py keeps it. */
export interface Recording {
  setting: Record<string, unknown>;
  query: Record<string, unknown>;
  screen: Record<string, boolean>;
}

const EMPTY: Recording = { setting: {}, query: {}, screen: {} };
const address = new URLSearchParams(location.search);

export const parameter = (name: string, otherwise: string): string =>
  address.get(name) ?? otherwise;

export async function load<Kind>(file: string, otherwise: Kind): Promise<Kind> {
  const found = await fetch(file);
  return found.ok ? ((await found.json()) as Kind) : otherwise;
}

/** What a cut-out takes from the left, the top, the right and the bottom: `?cut=90,0,0,0`. */
function cutOut(): Record<string, number> {
  const taken = parameter("cut", "").split(",").map(Number);
  const sides = ["left", "top", "right", "bottom"];
  return Object.fromEntries(sides.map((side, at) => [`safe_area.${side}`, taken[at] || 0]));
}

const recorded = address.has("state")
  ? await load(`states/${parameter("state", "")}.json`, EMPTY)
  : EMPTY;

/** What the mocks answer with. The address names the first one: `?state=partner-partner_open`. */
export let recording: Recording = {
  ...recorded,
  setting: { ...recorded.setting, ...cutOut() },
};

/** Puts another one in its place. The settings still have to be published. */
export function play(state: Recording): void {
  recording = state;
}
