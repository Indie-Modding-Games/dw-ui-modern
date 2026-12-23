import { useMemo } from "react";
import { useQueryWith } from "../../contract/query";
import { type Option, optionOf } from "./options";
import { useFlagged } from "./use-flagged";

const DEVELOPER = ["developer"] as const;

/** The options that only the developer's menu lists, of what is installed. */
export function useDeveloperOptions(): readonly Option[] {
  const list = useQueryWith("options.list", DEVELOPER);
  const missing = useFlagged("options.available.<name>", false);
  return useMemo(
    () => (list ?? []).map(optionOf).filter(({ name }) => !missing.has(name)),
    [list, missing],
  );
}
