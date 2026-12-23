import { useText } from "../../contract/text";
import type { Option } from "./options";

/** The words of a value of an option. */
export function useValueText(option: Option, value: string): string {
  const { key, values } = option.textOf(value);
  const text = useText(key, values);
  if (option.kind === "range") return value;
  return key === "" ? String(values?.name ?? value) : text;
}
