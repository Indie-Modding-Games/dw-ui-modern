import { useHostState } from "@adoriona/orion-react";
import { useState } from "react";
import { cue, send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { CursorRow } from "../../parts/CursorRow";
import { FitText } from "../../parts/FitText";
import { Scrim } from "../../parts/Scrim";
import type { Face } from "../../parts/text-width";
import { type PerSkin, useSkin } from "../../skins/use-skin";
import "../../styles/save-slots.css";
import { Scenery } from "../title/Scenery";
import { isDimmed, type SlotRow, slotRows } from "./slot-rows";
import { type Slots, useSlotLines, useSlots } from "./slot-texts";

const SHOWN = 8;
const NOTHING_CHOSEN = -1;
const STEPS: Readonly<Record<string, number>> = { up: -1, down: 1, left: -SHOWN, right: SHOWN };

const DETAIL: PerSkin<{ room: number; size: number; face: Face }> = {
  pixel: { room: 632, size: 30, face: "body" },
  astra: { room: 806, size: 26, face: "small" },
};

/** The row taken last, for when a new game's next screens come back here. */
let taken = NOTHING_CHOSEN;

function leave(): void {
  taken = NOTHING_CHOSEN;
  send("slots_back", true);
}

function playWithoutSaving(): void {
  taken = NOTHING_CHOSEN;
  send("play_without_saving", true);
}

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(value, high));

/** Keeps the row in sight, moving the list as little as it can. */
const topFor = (top: number, at: number) => between(at - SHOWN + 1, top, at);

interface SlotListProps {
  slots: Slots;
  rows: readonly SlotRow[];
  mode: string;
}

/** The row to start on: the one taken last, the newest save to go on with, or the first of use. */
function useFirstRow({ slots, rows, mode }: SlotListProps): number {
  const fresh = useHostState("screen.save_slots")?.args.fresh === true;
  const newest = useSetting("save.slots.newest") ?? NOTHING_CHOSEN;
  if (fresh) taken = NOTHING_CHOSEN;
  if (taken !== NOTHING_CHOSEN && taken < rows.length) return taken;
  const last =
    mode === "continue" && newest >= 0 ? rows.findIndex((row) => row.entry === newest) : -1;
  if (last >= 0) return last;
  return Math.max(
    0,
    rows.findIndex((row) => !isDimmed(slots, row, mode)),
  );
}

function RowLabel({ row, mode }: { row: SlotRow; mode: string }) {
  const kind = mode === "new" ? "new_slot" : `${mode}_${row.kind}`;
  return <span>{useText(`save.slots.original.${kind}`, { number: row.number })}</span>;
}

/** What the slot under the cursor holds. */
function Detail({ slots, row, mode }: { slots: Slots; row: SlotRow; mode: string }) {
  const { room, size, face } = useSkin(DETAIL);
  const nothing = useText(mode === "new" ? "save.slots.original.in_use" : "save.slots.empty");
  const [first, second] = useSlotLines(slots, row.entry ?? NOTHING_CHOSEN);
  return (
    <div className="slot-detail">
      <FitText text={row.entry === undefined ? nothing : first} {...{ room, size, face }} />
      {row.entry !== undefined && second !== "" && (
        <div className="slot-when">
          <FitText text={second} {...{ room, size, face }} />
        </div>
      )}
    </div>
  );
}

function SlotList(props: SlotListProps) {
  const { slots, rows, mode } = props;
  const start = useFirstRow(props);
  const [{ at, top }, setPlace] = useState({ at: start, top: topFor(0, start) });
  const noSave = useText("save.slots.original.no_save");
  const last = mode === "new" ? rows.length : rows.length - 1;

  const pick = (to: number) =>
    setPlace((now) => ({ at: to, top: to < rows.length ? topFor(now.top, to) : now.top }));
  const page = (step: number) =>
    setPlace((now) => {
      const moved = between(0, now.top + step * SHOWN, Math.max(0, rows.length - SHOWN));
      const inBox = between(0, now.at - now.top, SHOWN - 1);
      return { at: Math.min(moved + inBox, rows.length - 1), top: moved };
    });
  const choose = (to: number) => {
    const row = rows[to];
    if (to === rows.length) playWithoutSaving();
    else if (row?.entry !== undefined && !isDimmed(slots, row, mode)) {
      taken = to;
      send("choose_slot", row.entry);
    }
  };
  useStep((step) => {
    const to = between(0, at + (STEPS[step] ?? 0), last);
    if (step === "cancel" || step === "menu") leave();
    else if (step === "confirm") choose(at);
    else if (to !== at) {
      pick(to);
      cue("move");
    }
  });

  const under = rows[at];
  return (
    <>
      <div className="save-list">
        {rows.slice(top, top + SHOWN).map((row, place) => (
          <CursorRow
            key={place}
            at={top + place === at}
            dimmed={isDimmed(slots, row, mode)}
            onEnter={() => pick(top + place)}
            onChoose={() => choose(top + place)}
          >
            <RowLabel row={row} mode={mode} />
          </CursorRow>
        ))}
        {mode === "new" && (
          <CursorRow
            at={at === rows.length}
            look="no-save"
            onEnter={() => pick(rows.length)}
            onChoose={playWithoutSaving}
          >
            <span>{noSave}</span>
          </CursorRow>
        )}
      </div>
      {top > 0 && <div className="slots-more up" onClick={() => page(-1)} />}
      {top + SHOWN < rows.length && <div className="slots-more down" onClick={() => page(1)} />}
      {under && <Detail slots={slots} row={under} mode={mode} />}
    </>
  );
}

/** The saves to go on with, or the slot of a new game. */
export function SaveSlots() {
  const count = useSetting("save.slots") ?? 0;
  const manual = useSetting("save.slots.manual") ?? 0;
  const mode = useSetting("save.slots.mode") ?? "continue";
  const slots = useSlots();
  const rows = slotRows(slots, count, manual, mode === "new");
  return (
    <Scrim look="scrim title-back" back={<Scenery soft />}>
      <SlotList key={mode} slots={slots} rows={rows} mode={mode} />
    </Scrim>
  );
}
