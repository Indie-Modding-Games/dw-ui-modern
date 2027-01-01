import { useRef } from "react";
import { send, useControl, useSetting, useStep, useWheel } from "../../contract/game";
import { usePlaces } from "../../contract/places";
import { useText } from "../../contract/text";
import { DescriptionBox } from "../../parts/DescriptionBox";
import type { ListColumns } from "../../parts/GameList";
import { EmptyRow, type ListShape, ListWindow, rowsOf } from "../../parts/ListWindow";
import { KeyFace } from "../../parts/KeyFace";
import { SpeakerBox } from "../../parts/SpeakerBox";
import { PackIcon } from "../../parts/PackIcon";
import { type ListPlace, moveToRow, tapAnswer, useListTurns } from "../../parts/taps";
import "../../styles/item-keeper.css";

const ICON = 48;
const ROWS = 5;
const KEPT: ListShape = { look: "kept", shown: ROWS, cursorTop: 102, row: 57.75, track: 240 };
const BAG: ListShape = { ...KEPT, look: "kept bag" };
const BAG_SIDE = 1;
const KEPT_SIDE = 0;
type WindowSide = typeof KEPT_SIDE | typeof BAG_SIDE;
const WINDOWS: readonly string[] = ["windows", "description"];
/** What each key moves, in the words of the keeper. */
const HELP = [
  { action: "confirm", before: "item_keeper.help.use", after: "item_keeper.help.one", ink: "one" },
  { action: "alt", before: "item_keeper.help.use", after: "item_keeper.help.ten", ink: "ten" },
  { action: "extra", before: "item_keeper.help.and", after: "item_keeper.help.all", ink: "all" },
] as const;

const press = (step: string) => send("item_keeper_action", step);

function Item({ columns, at }: { columns: ListColumns; at: string }) {
  const name = useText(columns.name.text(at));
  const icon = columns.icon.text(at);
  const icons = useSetting("shop_extras") === true;
  return (
    <div className={`kept-row ${columns.choosable.on(at) ? "" : "stuck"}`}>
      {icons && (
        <div className="kept-icon">
          {icon !== "" && <PackIcon icon={icon} rect={columns.iconRect.text(at)} size={ICON} />}
        </div>
      )}
      <span className="kept-name">{name}</span>
      <span>{columns.count.text(at)}</span>
    </div>
  );
}

/** What the mouse or a finger does over one of the windows. */
interface Hand {
  onEnter: () => void;
  onRow: (row: number) => void;
}

interface ItemsProps {
  shape: ListShape;
  title: string;
  active: boolean;
  columns: ListColumns;
  place: ListPlace;
  hand: Hand;
}

function Items({ shape, title, active, columns, place, hand }: ItemsProps) {
  const labels = (
    <>
      <span className={`kept-title ${active ? "active" : ""}`}>{useText(title)}</span>
      <div className="kept-head" />
      <div className="kept-head second" />
      <span className="list-label">{useText("list_labels.menu")}</span>
      <span className="list-label second">{useText("list_labels.count")}</span>
    </>
  );
  return (
    <ListWindow shape={shape} labels={labels} {...place} {...hand}>
      {rowsOf(ROWS).map((at) =>
        columns.name.text(at) === "" ? (
          <EmptyRow key={at} />
        ) : (
          <Item key={at} columns={columns} at={at} />
        ),
      )}
    </ListWindow>
  );
}

type WindowProps = Pick<ItemsProps, "active" | "place" | "hand">;

function Kept({ active, place, hand }: WindowProps) {
  const columns = {
    name: usePlaces("item_keeper.kept.<n>.name"),
    count: usePlaces("item_keeper.kept.<n>.count"),
    choosable: usePlaces("item_keeper.kept.<n>.movable"),
    icon: usePlaces("item_keeper.kept.<n>.icon"),
    iconRect: usePlaces("item_keeper.kept.<n>.icon_rect"),
  };
  return (
    <Items
      shape={KEPT}
      title="item_keeper.kept_title"
      active={active}
      columns={columns}
      place={place}
      hand={hand}
    />
  );
}

function Bag({ active, place, hand }: WindowProps) {
  const columns = {
    name: usePlaces("item_keeper.bag.<n>.name"),
    count: usePlaces("item_keeper.bag.<n>.count"),
    choosable: usePlaces("item_keeper.bag.<n>.movable"),
    icon: usePlaces("item_keeper.bag.<n>.icon"),
    iconRect: usePlaces("item_keeper.bag.<n>.icon_rect"),
  };
  return (
    <Items
      shape={BAG}
      title="item_keeper.bag_title"
      active={active}
      columns={columns}
      place={place}
      hand={hand}
    />
  );
}

function HelpLine({ action, before, after, ink }: (typeof HELP)[number]) {
  return (
    <div className="keeper-help">
      <span>{useText(before)}</span>
      <span className={`help-key ${ink}`}>
        <KeyFace of={useControl(action)} />
      </span>
      <span>{useText(after)}</span>
    </div>
  );
}

function Description() {
  const text = useSetting("item_keeper.description_key") ?? "";
  const species = useSetting("item_keeper.description_species_key") ?? "";
  return <DescriptionBox text={text} species={species} />;
}

/** Where items are left and taken back. */
export function ItemKeeper() {
  const phase = useSetting("item_keeper.phase") ?? "";
  const side = useSetting("item_keeper.side") ?? 0;
  const windows = WINDOWS.includes(phase);
  const line = useText(useSetting("item_keeper.line_key") ?? "");
  const answers = useText(useSetting("item_keeper.choices_key") ?? "");
  const chosen = useSetting("item_keeper.choice") ?? 0;
  const answering = phase === "choice";
  const said = answering ? answers : line;
  const places = [
    {
      cursor: useSetting("item_keeper.kept.cursor") ?? 0,
      top: useSetting("item_keeper.kept.top") ?? 0,
      total: useSetting("item_keeper.kept.total") ?? 0,
    },
    {
      cursor: useSetting("item_keeper.bag.cursor") ?? 0,
      top: useSetting("item_keeper.bag.top") ?? 0,
      total: useSetting("item_keeper.bag.total") ?? 0,
    },
  ] as const;
  const under = useRef<WindowSide>(KEPT_SIDE);
  const turns = [useListTurns(ROWS), useListTurns(ROWS)] as const;
  /** Takes the cursor to one of the windows: whether they are the ones to move in now. */
  const toSide = (to: WindowSide) => {
    if (phase !== "windows") return false;
    if (to !== side) press(to === KEPT_SIDE ? "left" : "right");
    return true;
  };
  const handOf = (of: WindowSide): Hand => ({
    onEnter: () => {
      under.current = of;
    },
    // A tap only chooses: the buttons say how many of the item to move.
    onRow: (row) => {
      if (toSide(of)) moveToRow(press, places[of], row);
    },
  });
  useStep(press);
  useWheel((down) => {
    const of = under.current;
    if (toSide(of)) turns[of](press, places[of], down);
  });
  return (
    <>
      {windows && (
        <Kept active={side !== BAG_SIDE} place={places[KEPT_SIDE]} hand={handOf(KEPT_SIDE)} />
      )}
      {windows && (
        <Bag active={side === BAG_SIDE} place={places[BAG_SIDE]} hand={handOf(BAG_SIDE)} />
      )}
      <SpeakerBox
        look="keeper"
        speaker={useText(useSetting("item_keeper.speaker") ?? "")}
        text={windows ? "" : said}
        chosen={answering ? chosen : undefined}
        onAnswer={(answer) => tapAnswer(press, chosen, answer)}
        hugs
        waits={phase === "ask" || phase === "farewell"}
      >
        {windows && HELP.map((help) => <HelpLine key={help.ink} {...help} />)}
      </SpeakerBox>
      {phase === "description" && <Description />}
    </>
  );
}
