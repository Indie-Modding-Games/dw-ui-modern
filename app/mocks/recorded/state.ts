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
  const found = await fetch(`/${file}`);
  return found.ok ? ((await found.json()) as Kind) : otherwise;
}

/** The state the address names: `?state=partner-partner_open`. */
export const recording: Recording = address.has("state")
  ? await load(`states/${parameter("state", "")}.json`, EMPTY)
  : EMPTY;
