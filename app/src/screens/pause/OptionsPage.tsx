import { command } from "@adoriona/orion-host";
import { useHostState } from "@adoriona/orion-react";
import { useEffect, useMemo, useState } from "react";
import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { SideScroll, useTopRow } from "../../parts/SideScroll";
import { type Ring, useRing } from "../../parts/use-ring";
import { useRows } from "../../parts/use-rows";
import { ActionInfo, OptionInfo } from "./OptionInfo";
import {
  FOOT,
  FOOT_HELP,
  GAME_ACTIONS,
  OptionsFoot,
  OptionsHead,
  type QuickAction,
  TITLE_ACTIONS,
} from "./OptionActions";
import { OptionRow } from "./OptionRow";
import { Tabs, useTab } from "./OptionTabs";
import { displayOptions, type Option, optionOf, reset } from "./options";
import { ResetQuestion } from "./ResetQuestion";
import { picturedBy, styleGroup } from "./style-group";
import { StylePictures } from "./StylePictures";
import { useValueColumn } from "./use-value-column";

/** From this size on, what a row does goes beside the list. */
const WIDE = { width: 1200, height: 700 };
const WIDE_ROWS = 13;
const WIDE_ROWS_OVER_TEXT = 11;
/** How many rows a window of this height leaves the list, as the panel stays inside it. */
const ROOM: readonly (readonly [number, number])[] = [
  [520, 5],
  [600, 7],
  [660, 9],
];
const MOST_ROWS = 11;
/** The rows whose value takes a wide column, which the switches of the tab share. */
const WIDE_VALUES: readonly string[] = ["list", "info"];

function useOptions(): Option[] {
  const list = useQuery("options.list");
  const addons = useSetting("ui_addons") ?? "";
  const device = useSetting("graphics.gpu") ?? "";
  const [languages, setLanguages] = useState<string[]>([]);
  useEffect(() => {
    void command("host.languages", {}).then(setLanguages);
  }, []);
  return useMemo(
    () =>
      list
        ? [
            ...displayOptions(languages, addons.split(" ").filter(Boolean), device),
            ...list.map(optionOf),
          ]
        : [],
    [list, addons, device, languages],
  );
}

type OptionFlags = "options.locked.<name>" | "options.host.<name>" | "options.available.<name>";

/** The options a setting of one flag each gives this value. */
function useFlagged(flags: OptionFlags, wanted: boolean): ReadonlySet<string> {
  const rows = useSetting(flags);
  return useMemo(
    () => new Set((rows ?? []).filter((row) => row.value === wanted).map((row) => row.at)),
    [rows, wanted],
  );
}

/** The rows of a tab: the style's, those the player can change, then the locked ones. */
function rowsOf(tab: string, options: readonly Option[], locked: ReadonlySet<string>): Option[] {
  const listed = options.filter((option) => option.tab === tab);
  const alone = listed.filter((option) => !option.styled);
  return [
    ...styleGroup(listed),
    ...alone.filter((option) => !locked.has(option.name)),
    ...alone.filter((option) => locked.has(option.name)),
  ];
}

/** Down: the rows, Reset, Back, the game's actions over the tabs and round; up is the way back. */
function ringOf(rows: readonly Option[], actions: readonly QuickAction[]): Ring {
  const [defaults, back] = FOOT;
  const first = rows[0]?.name ?? defaults;
  const last = rows.at(-1)?.name ?? back;
  const toAll = (target: string) => Object.fromEntries(actions.map(({ id }) => [id, target]));
  return {
    down: { [last]: defaults, [defaults]: back, [back]: actions[0].id, ...toAll(first) },
    up: { [first]: actions[0].id, [defaults]: last, [back]: defaults, ...toAll(back) },
  };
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
  const locked = useFlagged("options.locked.<name>", true);
  const hosted = useFlagged("options.host.<name>", true);
  const missing = useFlagged("options.available.<name>", false);
  const { width = 0, height = 0 } = useHostState("host.look") ?? {};
  const wide = width >= WIDE.width && height >= WIDE.height;
  const rowsShown = rowsOf(
    tab,
    options.filter((option) => !missing.has(option.name)),
    locked,
  );
  const column = useValueColumn();
  const quick = atTitle ? TITLE_ACTIONS : GAME_ACTIONS;
  const first = rowsShown[0]?.name ?? "options-reset";
  const rows = useRows(first, !asking && options.length > 0);
  const { focused, focus } = rows;

  useRing(rows, ringOf(rowsShown, quick));

  useEffect(() => {
    focus(first);
    // A new tab starts at its first row.
  }, [tab]);

  const option = rowsShown.find(({ name }) => name === focused);
  const actionHelp = quick.find(({ id }) => id === focused)?.help ?? FOOT_HELP[focused] ?? "";
  const pictured = wide && option ? picturedBy(option, rowsShown) : null;
  const room = wide
    ? pictured
      ? WIDE_ROWS_OVER_TEXT
      : WIDE_ROWS
    : (ROOM.find(([most]) => height <= most)?.[1] ?? MOST_ROWS);
  const top = useTopRow(option ? rowsShown.indexOf(option) : -1, room, rowsShown.length);
  const listLook = [
    rowsShown.length > room && "scrolls",
    !rowsShown.some(({ kind }) => WIDE_VALUES.includes(kind)) && "narrow",
  ]
    .filter(Boolean)
    .join(" ");
  const info = option ? (
    <OptionInfo
      option={option}
      locked={locked.has(option.name)}
      hosted={hosted.has(option.name)}
      beside={wide && !pictured}
    />
  ) : (
    <ActionInfo text={actionHelp} beside={wide} />
  );
  return (
    <div
      className={`panel pause_menu options-panel ${wide ? "wide" : ""} ${pictured ? "pictured" : ""}`}
    >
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
        <div className="option-room">
          <div className={`option-list rows-${room} ${listLook}`}>
            {rowsShown.map((row) => (
              <OptionRow
                key={row.name}
                option={row}
                locked={locked.has(row.name)}
                focused={!asking && focused === row.name}
                focus={rows.row(row.name)}
                column={column}
              />
            ))}
          </div>
          <SideScroll top={top} shown={room} total={rowsShown.length} />
          {pictured && option && <StylePictures of={pictured} option={option} />}
          {wide && !pictured && info}
        </div>
        {(!wide || pictured) && info}
        <OptionsFoot rows={rows} onReset={() => ask(true)} onBack={onBack} />
      </div>
    </div>
  );
}
