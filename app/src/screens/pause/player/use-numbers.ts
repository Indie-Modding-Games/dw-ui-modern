import { useMemo } from "react";
import { useSetting } from "../../../contract/game";
import type { SettingName } from "../../../contract/names";

/** The numbers of a setting that has them in one text, by commas. */
export function useNumbers(name: SettingName): readonly number[] {
  const text = String(useSetting(name) ?? "");
  return useMemo(() => (text === "" ? [] : text.split(",").map(Number)), [text]);
}
