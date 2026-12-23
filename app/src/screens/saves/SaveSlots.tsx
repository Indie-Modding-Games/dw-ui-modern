import { useHostState } from "@adoriona/orion-react";
import { useEffect, useRef } from "react";
import { send, useSetting, useStep } from "../../contract/game";
import { useText } from "../../contract/text";
import { Entry } from "../../parts/Entry";
import { Prompt, Prompts } from "../../parts/Prompt";
import { type Pages, pageStep, usePages } from "../../parts/use-pages";
import { useRows } from "../../parts/use-rows";
import "../../styles/save-slots.css";
import { SlotLabel, useSlots } from "./SlotLabel";

const PAGE_SIZE = 6;
const NOTHING_CHOSEN = -1;

/** The slot taken last, for when a new game's next screens come back here. */
let taken = NOTHING_CHOSEN;

function leave(): void {
  taken = NOTHING_CHOSEN;
  send("slots_back", true);
}

function choose(slot: number): void {
  taken = slot;
  send("choose_slot", `${slot}`);
}

function playWithoutSaving(): void {
  taken = NOTHING_CHOSEN;
  send("play_without_saving", true);
}

/** The slot to start on: the one taken last, or the newest save to go on with. */
function useFirstSlot(count: number, isNew: boolean): number {
  const fresh = useHostState("screen.save_slots")?.args.fresh === true;
  const newest = useSetting("save.slots.newest") ?? NOTHING_CHOSEN;
  if (fresh) taken = NOTHING_CHOSEN;
  if (taken !== NOTHING_CHOSEN && taken < count) return taken;
  return !isNew && newest < count ? newest : NOTHING_CHOSEN;
}

function PageTurn({ pages }: { pages: Pages }) {
  const { page, pages: count, turn } = pages;
  const label = useText("exploration.page", { page: page + 1, pages: count });
  const previous = useText("exploration.previous");
  const next = useText("exploration.next");
  return (
    <div className="page-turn">
      <button className="page-turn-button" tabIndex={-1} onClick={() => turn(-1)}>
        <span>{previous}</span>
      </button>
      <span className="page-turn-label">{label}</span>
      <button className="page-turn-button next" tabIndex={-1} onClick={() => turn(1)}>
        <span>{next}</span>
      </button>
    </div>
  );
}

/** The saves to go on with, or the slot of a new game. */
export function SaveSlots() {
  const count = useSetting("save.slots") ?? 0;
  const isNew = useSetting("save.slots.mode") === "new";
  const slots = useSlots();
  const start = useRef(useFirstSlot(count, isNew)).current;
  const pages = usePages(count, PAGE_SIZE, Math.max(0, Math.floor(start / PAGE_SIZE)));
  const nowhere = isNew ? "no-save" : "back";
  const rows = useRows(count > 0 ? `slot-${Math.max(0, start) % PAGE_SIZE}` : nowhere);
  const title = useText(isNew ? "save.slots.title_new" : "save.slots.title_continue");
  const full = useText("save.slots.full");
  useStep((step) => {
    if (step === "cancel" || step === "menu") leave();
    else if (pages.pages > 1 && pageStep(step) !== 0) pages.turn(pageStep(step));
  });
  useEffect(() => {
    if (rows.focused !== "") rows.focus("slot-0");
  }, [pages.page]);
  return (
    <div className="scrim dark">
      <div className="panel" data-focus-wrap="vertical">
        <span className="title ruled">{title}</span>
        {isNew && count === 0 && <span className="slots-full">{full}</span>}
        {pages.items.map((slot, at) => (
          <Entry
            key={at}
            id="save-slot"
            focus={rows.row(`slot-${at}`)}
            onChoose={() => choose(slot)}
          >
            <SlotLabel slots={slots} slot={slot} />
          </Entry>
        ))}
        {pages.pages > 1 && <PageTurn pages={pages} />}
        {isNew && (
          <Entry
            id="no-save"
            text="save.slots.no_save"
            focus={rows.row("no-save")}
            onChoose={playWithoutSaving}
          />
        )}
        <Entry id="leave" text="common.back" focus={rows.row("back")} onChoose={leave} />
        <Prompts>
          <Prompt action="confirm" text="common.accept" />
          <Prompt action="cancel" text="common.back" />
        </Prompts>
      </div>
    </div>
  );
}
