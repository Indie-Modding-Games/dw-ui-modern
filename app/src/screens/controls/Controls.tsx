import { getState } from "@adoriona/orion-host";
import { useEffect, useMemo, useState } from "react";
import { cue, send, useSetting, useStep } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useRoom } from "../../contract/safe-area";
import { useText } from "../../contract/text";
import { useTouch } from "../../contract/touch";
import { Entry } from "../../parts/Entry";
import { FitText } from "../../parts/FitText";
import { Prompt } from "../../parts/Prompt";
import { Scrim } from "../../parts/Scrim";
import { useRing } from "../../parts/use-ring";
import { type Rows, useRows } from "../../parts/use-rows";
import { useActionNames } from "./action-names";
import { ControlGroups } from "./ControlGroups";
import { type Columns, ControlRow } from "./ControlRow";
import { ControlsNotice, type ControlsState } from "./ControlsNotice";
import { BACK, cellId, type Group, groupsOf, RESET, RESET_ALL, ringOf, SIDES } from "./groups";
import "../../styles/controls.css";

const UNKNOWN = { width: 0, height: 0 };
const PANEL = { most: 1080, share: 0.96, sides: 46 };
/** From this width of the panel on, the columns have their full size. */
const FULL = 1060;
const WIDE = { groups: 180, name: 210, cell: 244 };
const NARROW = { groups: 160, name: 170, cell: 200 };
const GAPS = { table: 14, column: 6, cell: 16, group: 28 };
const ARROWS: readonly string[] = ["up", "down", "left", "right"];

function layoutOf(window: number) {
  const width = Math.min(PANEL.most, Math.floor(window * PANEL.share));
  const { groups, name, cell } = width >= FULL ? WIDE : NARROW;
  const table = width - PANEL.sides - groups - GAPS.table;
  const left = table - name - GAPS.column - 2 * (cell + GAPS.column);
  const columns: Columns = { name, keys: cell - GAPS.cell, reset: left - GAPS.cell };
  return { width, columns, group: groups - GAPS.group, narrow: width < FULL };
}

function useControlsState(askingAll: boolean): ControlsState {
  const taken = useSetting("controls.taken") ?? "";
  const swaps = useSetting("controls.can_swap") === true && taken !== "";
  return {
    asked: askingAll ? "all" : swaps ? "swap" : "",
    capture: useSetting("controls.capture") ?? "",
    side: useSetting("controls.capture_side") ?? "",
    taken,
    takenBy: useSetting("controls.taken_by") ?? "",
  };
}

function Captions({ columns }: { columns: Columns }) {
  const captions = [useText("controls.keyboard"), useText("controls.gamepad")];
  return (
    <div className="control-row head">
      <div className="control-name" />
      {captions.map((caption, at) => (
        <div key={SIDES[at]} className="control-cell">
          <FitText text={caption} room={columns.keys} size={14} />
        </div>
      ))}
    </div>
  );
}

/** A row is as tall as a finger needs while all of them fit. */
const ROW = { height: 34, touch: 52, room: 474 };
const rowHeight = (rows: number, touch: boolean): number =>
  touch ? Math.min(ROW.touch, Math.floor(ROW.room / Math.max(1, rows)) - 1) : ROW.height;

interface TableProps {
  group: Group;
  changed: ReadonlySet<string>;
  state: ControlsState;
  columns: Columns;
  touch: boolean;
  rows: Rows;
}

function Table({ group, changed, state, columns, touch, rows }: TableProps) {
  const names = useActionNames(group.actions);
  const keyboard = usePlaces("controls.keyboard.<action>");
  const gamepad = usePlaces("controls.gamepad.<action>");
  const height = rowHeight(group.actions.length, touch);
  return (
    <div className="control-table">
      <Captions columns={columns} />
      {group.actions.map((action, at) => (
        <ControlRow
          key={action}
          action={action}
          name={names[at]}
          controls={{ keyboard: keyboard.text(action), gamepad: gamepad.text(action) }}
          changed={changed.has(action)}
          waiting={state.capture === action ? state.side : ""}
          columns={columns}
          height={height}
          rows={rows}
        />
      ))}
    </div>
  );
}

interface FootProps {
  all: boolean;
  touch: boolean;
  rows: Rows;
  onResetAll: () => void;
}

function Foot({ all, touch, rows, onResetAll }: FootProps) {
  return (
    <div className="controls-foot">
      {all && (
        <Entry
          id={RESET_ALL}
          text="pause_menu.options_reset"
          look="controls-button"
          focus={rows.row(RESET_ALL)}
          onChoose={onResetAll}
        />
      )}
      <Entry
        id={BACK}
        text="common.back"
        look="controls-button"
        focus={rows.row(BACK)}
        onChoose={() => send("controls_done")}
      />
      {!touch && (
        <div className="hints">
          <Prompt action="confirm" text="controls.open" />
          <Prompt action="cancel" text="common.back" />
        </div>
      )}
    </div>
  );
}

function useChanged(): ReadonlySet<string> {
  const changed = useSetting("controls.changed.<action>");
  return useMemo(
    () => new Set((changed ?? []).filter(({ value }) => value).map(({ at }) => at)),
    [changed],
  );
}

/** Each action with its keys and buttons, by groups; the game takes the next one pressed for the cell picked. */
export function Controls() {
  const list = useSetting("controls.actions") ?? "";
  const groups = useMemo(() => groupsOf(list), [list]);
  const [page, setPage] = useState(0);
  const [askingAll, setAskingAll] = useState(false);
  const state = useControlsState(askingAll);
  const changed = useChanged();
  const all = useSetting("controls.any_changed") === true;
  const [column, setColumn] = useState<string>(() =>
    getState("host.device") === "gamepad" ? "gamepad" : "keyboard",
  );
  const touch = useTouch();
  const { width, columns, group: groupRoom, narrow } = layoutOf(useRoom(UNKNOWN).width);

  const group = groups[page] ?? { name: "", actions: [] };
  const first = cellId(group.actions[0] ?? "", column);
  const asking = state.asked !== "";
  const rows = useRows(first, !asking && groups.length > 0);
  useRing(rows, ringOf(group.actions, changed, all));
  useEffect(() => rows.focus(first), [page]);
  useEffect(() => {
    const [action, of] = rows.focused.split("/");
    if (action === RESET_ALL && !all) rows.focus(BACK);
    else if (of === RESET && !changed.has(action)) rows.focus(cellId(action, "gamepad"));
  }, [changed, all]);

  // What the page says of the last control pressed goes away as the player moves on.
  const dropNotice = () => state.taken !== "" && send("controls_capture_cancel");
  const show = (at: number) => {
    if (asking || at === page) return;
    dropNotice();
    const [, kept = column] = rows.focused.split("/");
    setColumn(kept === RESET ? "gamepad" : kept);
    setPage(at);
  };
  const answer = (yes: boolean) => {
    if (!askingAll) return send(yes ? "controls_swap" : "controls_capture_cancel");
    setAskingAll(false);
    if (yes) send("controls_reset_all");
  };

  useStep((step) => {
    const leaves = step === "cancel" || step === "menu";
    if (asking) {
      if (leaves) answer(false);
    } else if (leaves) {
      send("controls_done");
    } else if (step === "tab_previous" || step === "tab_next") {
      show((page + (step === "tab_next" ? 1 : -1) + groups.length) % groups.length);
      cue("move");
    } else if (ARROWS.includes(step)) {
      dropNotice();
    }
  });

  const look = [touch && "touch", narrow && "narrow"];
  return (
    <Scrim look="controls-scrim">
      <div className={`controls-panel ${look.filter(Boolean).join(" ")}`} style={{ width }}>
        <div className="controls-title">{useText("controls.title")}</div>
        <div className="controls-page">
          <ControlGroups groups={groups} shown={page} room={groupRoom} onPick={show} />
          <Table
            group={group}
            changed={changed}
            state={state}
            columns={columns}
            touch={touch}
            rows={rows}
          />
        </div>
        <ControlsNotice state={state} width={width - PANEL.sides - GAPS.group} onAnswer={answer} />
        <Foot all={all} touch={touch} rows={rows} onResetAll={() => setAskingAll(true)} />
      </div>
    </Scrim>
  );
}
