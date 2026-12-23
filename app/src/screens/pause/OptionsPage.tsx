import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useEffect, useMemo, useState } from "react";
import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useRows } from "../../parts/use-rows";
import { ActionInfo, OptionInfo } from "./OptionInfo";
import { FOOT_HELP, GAME_ACTIONS, OptionsFoot, OptionsHead, TITLE_ACTIONS } from "./OptionActions";
import { OptionRow } from "./OptionRow";
import { Tabs, useTab } from "./OptionTabs";
import { displayOptions, type Option, optionOf, reset } from "./options";
import { ResetQuestion } from "./ResetQuestion";

/** How many rows a window of this height leaves the list, as the panel stays inside it. */
const ROOM: readonly (readonly [number, string])[] = [
  [520, "rows-5"],
  [600, "rows-7"],
  [660, "rows-9"],
];

function useOptions(): Option[] {
  const list = useQuery("options.list");
  const addons = useSetting("ui_addons") ?? "";
  const [languages, setLanguages] = useState<string[]>([]);
  useEffect(() => {
    void command("host.languages", {}).then(setLanguages);
  }, []);
  return useMemo(
    () =>
      list
        ? [...displayOptions(languages, addons.split(" ").filter(Boolean)), ...list.map(optionOf)]
        : [],
    [list, addons, languages],
  );
}

function useLocked(): ReadonlySet<string> {
  const rows = useSetting("options.locked.<name>");
  return useMemo(
    () => new Set((rows ?? []).filter((row) => row.value === true).map((row) => row.at)),
    [rows],
  );
}

interface OptionsPageProps {
  asking: boolean;
  ask: (asking: boolean) => void;
  atTitle: boolean;
  onBack: () => void;
}

export function OptionsPage({ asking, ask, atTitle, onBack }: OptionsPageProps) {
  const [tab, setTab] = useTab(!asking);
  const options = useOptions();
  const locked = useLocked();
  const height = useHostState("host.look")?.height ?? 0;
  const listed = options.filter((option) => option.tab === tab);
  const open = listed.filter((option) => !locked.has(option.name));
  const rowsShown = [...open, ...listed.filter((option) => locked.has(option.name))];
  const quick = atTitle ? TITLE_ACTIONS : GAME_ACTIONS;
  const first = rowsShown[0]?.name ?? "options-reset";
  const rows = useRows(first, !asking && options.length > 0);
  const { focused, focus } = rows;

  useEffect(() => {
    focus(first);
    // A new tab starts at its first row.
  }, [tab]);

  const option = rowsShown.find(({ name }) => name === focused);
  const actionHelp = quick.find(({ id }) => id === focused)?.help ?? FOOT_HELP[focused] ?? "";
  const room = ROOM.find(([most]) => height <= most)?.[1] ?? "rows-11";
  return (
    <div className="panel pause_menu options-panel" data-focus-wrap="vertical">
      <OptionsHead actions={quick} asking={asking} rows={rows} />
      <Tabs tab={tab} onPick={(picked) => !asking && setTab(picked)} />
      {asking && (
        <ResetQuestion
          tab={tab}
          onNo={() => ask(false)}
          onYes={() => {
            reset(rowsShown);
            ask(false);
          }}
        />
      )}
      <div className={asking ? "gone" : ""}>
        <div className={`option-list ${room}`}>
          {rowsShown.map((row) => (
            <OptionRow
              key={row.name}
              option={row}
              locked={locked.has(row.name)}
              focused={!asking && focused === row.name}
              focus={rows.row(row.name)}
            />
          ))}
        </div>
        {option ? (
          <OptionInfo option={option} locked={locked.has(option.name)} />
        ) : (
          <ActionInfo text={actionHelp} />
        )}
        <OptionsFoot rows={rows} onReset={() => ask(true)} onBack={onBack} />
      </div>
    </div>
  );
}
