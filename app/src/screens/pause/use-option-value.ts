import type { StateKey } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useQueryPart } from "../../contract/query";
import { type Option, STYLE_ROW, valueOf } from "./options";

/** The value of an option as text; the style is what the options of its group add up to. */
export function useOptionValue(option: Option): string {
  const published = useHostState(`setting.${option.name}` as StateKey);
  const style = useQueryPart("options.style", (now) => (option.name === STYLE_ROW ? now : ""));
  return option.name === STYLE_ROW ? (style ?? "") : valueOf(option, published);
}
