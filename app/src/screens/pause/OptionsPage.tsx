import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useEffect, useMemo, useState } from "react";
import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useRows } from "../../parts/use-rows";
import { ActionInfo, OptionInfo } from "./OptionInfo";
import {
  FOOT,
  FOOT_HELP,
  GAME_ACTIONS,
  OptionsFoot,
  OptionsHead,
  TITLE_ACTIONS,
} from "./OptionActions";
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
  active: boolean;
  asking: boolean;
  ask: (asking: boolean) => void;
  atTitle: boolean;
  onBack: () => void;
}

export function OptionsPage({ active, asking, ask, atTitle, onBack }: OptionsPageProps) {
  const [tab, setTab] = useTab(active && !asking);
  const options = useOptions();
  const locked = useLocked();
  const height = useHostState("host.look")?.height ?? 0;
  const listed = options.filter((option) => option.tab === tab);
  const open = listed.filter((option) => !locked.has(option.name));
  const rowsShown = [...open, ...listed.filter((option) => locked.has(option.name))];
  const quick = atTitle ? TITLE_ACTIONS : GAME_ACTIONS;
  const first = rowsShown[0]?.name ?? "options-reset";
  const ids = [...quick.map(({ id }) => id), ...rowsShown.map(({ name }) => name), ...FOOT];
  const rows = useRows(
    ids,
    active && !asking && options.length > 0,
    asking ? FOOT[0]! : first,
    FOOT,
  );
  const { focused, focus } = rows;

  useEffect(() => {
    if (active) focus(first);
    // A new tab starts at its first row.
  }, [tab]);

  const option = rowsShown.find(({ name }) => name === focused);
  const actionHelp = quick.find(({ id }) => id === focused)?.help ?? FOOT_HELP[focused] ?? "";
  const room = ROOM.find(([most]) => height <= most)?.[1] ?? "rows-11";
  return (
    <div className="panel pause_menu options-panel">
      <OptionsHead actions={quick} asking={asking} rows={rows} />
      <div className="rule" />
      <Tabs tab={tab} onPick={(picked) => !asking && setTab(picked)} />
      {asking && (
        <ResetQuestion
          active={active}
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
              focused={active && !asking && focused === row.name}
              focus={rows.row(row.name)}
            />
          ))}
        </div>
        {option ? (
          <OptionInfo option={option} locked={locked.has(option.name)} />
        ) : (
          <ActionInfo text={actionHelp} />
        )}
        <div className="rule" />
        <OptionsFoot rows={rows} onReset={() => ask(true)} onBack={onBack} />
      </div>
    </div>
  );
}
