import { useMemo } from "react";
import { useSetting } from "../../contract/game";

type OptionFlags = "options.locked.<name>" | "options.host.<name>" | "options.available.<name>";

/** The options a setting of one flag each gives this value. */
export function useFlagged(flags: OptionFlags, wanted: boolean): ReadonlySet<string> {
  const rows = useSetting(flags);
  return useMemo(
    () => new Set((rows ?? []).filter((row) => row.value === wanted).map((row) => row.at)),
    [rows, wanted],
  );
}
