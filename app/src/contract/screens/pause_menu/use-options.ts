import { command } from "@adoriona/orion-host";
import { useEffect, useMemo, useState } from "react";
import { useSetting } from "../../game";
import { useQuery } from "../../query";
import { displayOptions, type Option, optionOf } from "./options";
import { useFlagged } from "./use-flagged";

/** All that the game lists and the machine's own; with what is not installed. */
function useListed(): Option[] {
  const list = useQuery("options.list");
  const addons = useSetting("ui_addons") ?? "";
  const device = useSetting("graphics.gpu") ?? "";
  const touchButtons = useSetting("touch.available") === true;
  const refreshRates = useSetting("refresh_rate.available") === true;
  const [languages, setLanguages] = useState<string[]>([]);
  useEffect(() => {
    void command("host.languages", {}).then(setLanguages);
  }, []);
  return useMemo(
    () =>
      list
        ? [
            ...displayOptions({
              languages,
              addons: addons.split(" ").filter(Boolean),
              device,
              touchButtons,
              refreshRates,
            }),
            ...list.map(optionOf),
          ]
        : [],
    [list, addons, device, languages, touchButtons, refreshRates],
  );
}

export interface Options {
  /** Those of what is installed; none until the game answers. */
  options: readonly Option[];
  /** What the game's mode keeps at one value. */
  locked: ReadonlySet<string>;
  /** Locked at what the host of the room plays with. */
  hosted: ReadonlySet<string>;
}

export function useOptions(): Options {
  const listed = useListed();
  const locked = useFlagged("options.locked.<name>", true);
  const hosted = useFlagged("options.host.<name>", true);
  const missing = useFlagged("options.available.<name>", false);
  const options = useMemo(() => listed.filter(({ name }) => !missing.has(name)), [listed, missing]);
  return { options, locked, hosted };
}
