import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useCallback, useSyncExternalStore } from "react";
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
  return filled(useSyncExternalStore(subscribe, () => texts.get(place)) ?? "", values);
}
