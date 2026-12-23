import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnswerStore, type Notify } from "./store";

export type TextValues = Record<string, number | string>;

const KEY_SEPARATOR = "\n";
const texts = new AnswerStore<string>();
const asked = new Set<string>();
let waiting: string[] = [];

async function askWaiting(language: string): Promise<void> {
  await Promise.resolve();
  const keys = waiting;
  waiting = [];
  if (keys.length === 0) return;
  const found = await command("host.texts", { keys });
  keys.forEach((key, at) => texts.set(language + KEY_SEPARATOR + key, found[at] ?? ""));
}

function want(language: string, key: string): void {
  const place = language + KEY_SEPARATOR + key;
  if (key === "" || asked.has(place)) return;
  asked.add(place);
  waiting.push(key);
  void askWaiting(language);
}

const LIST_SEPARATOR = "\0";

/** Several texts at once, for a list compared as a whole. */
export function useTexts(keys: readonly string[]): string[] {
  const language = useHostState("host.look")?.language ?? "";
  const all = keys.join(LIST_SEPARATOR);
  const subscribe = useCallback(
    (notify: Notify) => {
      const asked = all.split(LIST_SEPARATOR);
      const places = asked.map((key) => language + KEY_SEPARATOR + key);
      places.forEach((place) => texts.listen(place, notify));
      asked.forEach((key) => want(language, key));
      return () => places.forEach((place) => void texts.leave(place, notify));
    },
    [all, language],
  );
  const read = () =>
    keys.map((key) => texts.get(language + KEY_SEPARATOR + key) ?? "").join(LIST_SEPARATOR);
  return useSyncExternalStore(subscribe, read).split(LIST_SEPARATOR);
}

/** The marks of the original's texts, which plain text turns into new lines and leaves out. */
const MARKS = ["br", "wait", "color:1", "color:7"].map((name) => ({ name, value: `{${name}}` }));

/** Several texts with their marks as written, or nothing until the game answers; "" for no key. */
export function useMarkedTexts(keys: readonly string[]): readonly string[] | null {
  const [found, setFound] = useState<readonly string[] | null>(null);
  useEffect(() => {
    let here = true;
    const asked = keys.map((key) =>
      key === "" ? Promise.resolve("") : command("host.text", { key, values: MARKS }),
    );
    void Promise.all(asked).then((answers) => {
      if (here) setFound(answers);
    });
    return () => {
      here = false;
    };
  }, [keys.join(LIST_SEPARATOR)]);
  return found;
}

/** A text whose words depend on a number: "{days:day|days}". */
const COUNTED = /\{\w+:[^}]*\|/;

async function askCounted(place: string, key: string, values: TextValues): Promise<void> {
  const named = Object.entries(values).map(([name, value]) => ({ name, value: String(value) }));
  texts.set(place, await command("host.text", { key, values: named }));
}

/** A text the game has to fill itself, as each language counts its own way. */
function useCounted(place: string, key: string, values: TextValues | undefined): string {
  const counted = values !== undefined && COUNTED.test(texts.get(place) ?? "");
  const full = counted ? place + KEY_SEPARATOR + JSON.stringify(values) : "";
  const subscribe = useCallback(
    (notify: Notify) => {
      if (full === "") return () => {};
      texts.listen(full, notify);
      if (!asked.has(full)) {
        asked.add(full);
        void askCounted(full, key, values ?? {});
      }
      return () => void texts.leave(full, notify);
    },
    [full, key],
  );
  return useSyncExternalStore(subscribe, () => (full === "" ? "" : (texts.get(full) ?? "")));
}

function filled(text: string, values: TextValues | undefined): string {
  return values ? text.replace(/\{(\w+)\}/g, (all, name) => String(values[name] ?? all)) : text;
}

/** The game's text of a key in the player's language, "" until the game answers. */
export function useText(key: string, values?: TextValues): string {
  const language = useHostState("host.look")?.language ?? "";
  const place = language + KEY_SEPARATOR + key;
  const subscribe = useCallback(
    (notify: Notify) => {
      texts.listen(place, notify);
      want(language, key);
      return () => void texts.leave(place, notify);
    },
    [place, language, key],
  );
  const text = useSyncExternalStore(subscribe, () => texts.get(place)) ?? "";
  const counted = useCounted(place, key, values);
  return values && COUNTED.test(text) ? counted : filled(text, values);
}
