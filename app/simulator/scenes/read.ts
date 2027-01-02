import type { Recording } from "../../mocks/recorded/state";
import { type Language, type Spoken, spokenFor } from "../content/languages";

type Values = Record<string, unknown>;
export type Changes = Partial<Record<"setting" | "query", Values>>;
/** What the scene changes of the common one, and what another language changes of it. */
type Data = Changes & { [language in Spoken]?: Changes };

const FILES = import.meta.glob<Data>("./data/*.json", { import: "default" });

async function dataOf(name: string): Promise<Data> {
  const read = FILES[`./data/${name}.json`];
  if (!read) throw new Error(`The scene ${name} has no data`);
  return read();
}

/** null takes a name away. */
const over = (values: Values, changes: Values = {}): Values =>
  Object.fromEntries(
    Object.entries({ ...values, ...changes }).filter(([, value]) => value !== null),
  );

const changed = (state: Recording, { setting, query }: Changes): Recording => ({
  ...state,
  setting: over(state.setting, setting),
  query: over(state.query, query),
});

/** What the game publishes in a scene, in the words of a language. */
export async function readScene(
  name: string,
  language: Language,
  own: Changes = {},
): Promise<Recording> {
  const [common, scene] = await Promise.all([dataOf("common"), dataOf(name)]);
  const layers = [common, scene, scene[spokenFor(language)] ?? {}, own];
  return layers.reduce<Recording>(changed, { setting: {}, query: {}, screen: {} });
}
