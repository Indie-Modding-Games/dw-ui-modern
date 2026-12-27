import { type TextValues, useText } from "../../contract/text";

/** A text of the menu, to be said later in the language of then. */
export interface Words {
  key?: string;
  values?: TextValues;
  /** The key of the text that fills {name}. */
  name?: string;
  /** What has no key: the name something has in the game. */
  plain?: string;
  after?: string;
}

export function useWords({ key = "", values, name = "", plain, after = "" }: Words): string {
  const named = useText(name);
  const text = useText(key, name === "" ? values : { ...values, name: named });
  return (plain ?? text) + after;
}
