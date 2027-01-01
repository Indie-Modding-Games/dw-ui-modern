import { command } from "@adoriona/orion-host";
import { useEffect, useMemo, useState } from "react";
import { useSetting } from "../../contract/game";
import { useQuery } from "../../contract/query";
import { useRoom } from "../../contract/safe-area";
import { useTouch } from "../../contract/touch";
import { SideScroll, useTopRow } from "../../parts/SideScroll";
import { type PerSkin, useSkin } from "../../skins/use-skin";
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
import { useDeveloperOptions } from "./use-developer-options";
import { useFlagged } from "./use-flagged";
import { useOptionRoom } from "./option-room";
import { useValueColumn } from "./use-value-column";

/** From this size on, what a row does goes beside the list. */
const WIDE = { width: 1200, height: 700 };
/** The rows of the list there, alone and with the text under it. */
const WIDE_ROWS: PerSkin<{ alone: number; overText: number }> = {
  pixel: { alone: 15, overText: 12 },
  astra: { alone: 12, overText: 10 },
};
/** How many rows a window of this height leaves the list, as the panel stays inside it. */
const ROOM: readonly (readonly [number, number])[] = [
  [520, 5],
  [600, 7],
  [660, 9],
];
const MOST_ROWS = 11;
/** The rows are taller for a finger, so fewer fit. */
const TOUCH_ROOM: readonly (readonly [number, number])[] = [
  [520, 1],
  [600, 3],
  [700, 5],
];
const MOST_TOUCH_ROWS = 7;
const UNKNOWN = { width: 0, height: 0 };

function useOptions(): Option[] {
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
  const developer = useDeveloperOptions();
  const locked = useFlagged("options.locked.<name>", true);
  const hosted = useFlagged("options.host.<name>", true);
  const missing = useFlagged("options.available.<name>", false);
  const { width, height } = useRoom(UNKNOWN);
  const touch = useTouch();
  const wideRows = useSkin(WIDE_ROWS);
  const wide = !touch && width >= WIDE.width && height >= WIDE.height;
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
      ? wideRows.overText
      : wideRows.alone
    : touch
      ? (TOUCH_ROOM.find(([most]) => height <= most)?.[1] ?? MOST_TOUCH_ROWS)
      : (ROOM.find(([most]) => height <= most)?.[1] ?? MOST_ROWS);
  const top = useTopRow(option ? rowsShown.indexOf(option) : -1, room, rowsShown.length);
  const place = wide ? "beside" : touch ? "touch" : "over";
  const sizes = useOptionRoom(place, rowsShown.length > room, column.texts);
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
  const look = [
    wide && "wide",
    pictured && "pictured",
    touch && "touch",
    asking && "asking",
  ].filter(Boolean);
  return (
    <div className={`panel pause_menu options-panel ${look.join(" ")}`}>
      <OptionsHead actions={quick} rows={rows} />
      <Tabs tab={tab} onPick={(picked) => !asking && setTab(picked)} />
      {asking && (
        <ResetQuestion
          tab={tab}
          onNo={() => ask(false)}
          onYes={() => {
            reset([...rowsShown, ...developer.filter((option) => option.tab === tab)]);
            ask(false);
          }}
        />
      )}
      <div>
        <div className="option-room">
          <div className={`option-list rows-${room}`} style={{ width: sizes.list }}>
            <div style={{ transform: `translateY(${(top % 1) * sizes.row}px)` }}>
              {rowsShown.map((row) => (
                <OptionRow
                  key={row.name}
                  option={row}
                  locked={locked.has(row.name)}
                  rows={rows}
                  room={sizes}
                  report={column.report}
                />
              ))}
            </div>
          </div>
          <SideScroll top={top} shown={room} total={rowsShown.length} />
          {pictured && option && <StylePictures of={pictured} option={option} />}
          {wide && !pictured && info}
        </div>
        {(!wide || pictured) && info}
        <OptionsFoot rows={rows} wide={wide} onReset={() => ask(true)} onBack={onBack} />
      </div>
    </div>
  );
}
