import type { ReactNode } from "react";
import { useTexts } from "../../contract/text";
import { FitText } from "../../parts/FitText";
import { Leaving } from "../../parts/motion/Leaving";
import {
  countTo,
  isOpen,
  press,
  useDeckName,
  useDeckPlaces,
  useDeckText,
  useNameOf,
  useNumber,
  useWord,
} from "./deck";
import { builder, NOTE, VEIL, WINDOW } from "./motion/builder";
import { useReadyNames } from "./ready-names";
import { BODY } from "../market/letters";

const NOTE_ROOM = 480;
/** The windows stand with their middle here. */
const MIDDLE = 340;
const ROW = { first: 48, down: 40, left: 18, across: 186, foot: 18 };
const ROOM = { title: 364, name: 330, row: 340, half: 156 };

/** What the last button answers. */
export function DeckNote() {
  const note = useWord("note");
  const card = useNameOf(useNumber("note.card"));
  const count = useNumber("note.count");
  const key = note === "too_many_copies" ? `fault.${note}` : `note.${note}`;
  const text = useDeckText(note === "" ? "" : key, { card, count });
  if (note === "") return null;
  return (
    <div className="deck-note market-body" ref={builder.poses.ref(NOTE)}>
      <FitText text={text} room={NOTE_ROOM} {...BODY} held="center" />
    </div>
  );
}

function Dialog({ title, lines, children }: { title: string; lines: number; children: ReactNode }) {
  const height = ROW.first + lines * ROW.down + ROW.foot;
  const open = isOpen(useWord("dialog"));
  return (
    <>
      <div
        className="deck-veil"
        ref={builder.poses.ref(VEIL)}
        onClick={() => {
          if (open) press("cancel");
        }}
      />
      <div
        className="market-box deck-dialog"
        ref={builder.poses.ref(WINDOW)}
        style={{ top: MIDDLE - height / 2, height }}
      >
        <div className="dialog-title market-title">
          <FitText text={title} room={ROOM.title} {...BODY} />
        </div>
        {children}
      </div>
    </>
  );
}

interface RowProps {
  text: string;
  chosen: boolean;
  line: number;
  off?: boolean;
  /** Which of the two in its line it is, for one half as wide. */
  half?: 0 | 1;
  onChoose: () => void;
}

function Row({ text, chosen, line, off = false, half, onChoose }: RowProps) {
  const look = [chosen && "chosen", off && "off", half !== undefined && "half"].filter(Boolean);
  return (
    <div
      className={`deck-choice deck-row market-body ${look.join(" ")}`}
      style={{ left: ROW.left + (half ?? 0) * ROW.across, top: ROW.first + line * ROW.down }}
      onClick={onChoose}
    >
      <FitText text={text} room={half === undefined ? ROOM.row : ROOM.half} {...BODY} />
    </div>
  );
}

const chooseRow = (row: number) => () => press(`row:${row}`);

function DeckMenu({ cursor }: { cursor: number }) {
  const title = useDeckName(useNumber("deck.cursor"));
  const ids = useDeckPlaces("menu.<n>.id");
  const enabled = useDeckPlaces("menu.<n>.enabled");
  const rows = countTo(useNumber("menu.count"));
  const words = useTexts(
    rows.map((row) => {
      const id = ids.text(`${row}`);
      return `card_deck.${id === "new" ? id : `menu.${id}`}`;
    }),
  );
  return (
    <Dialog title={title} lines={rows.length}>
      {rows.map((row) => (
        <Row
          key={row}
          text={words[row] ?? ""}
          line={row}
          chosen={row === cursor}
          off={!enabled.on(`${row}`)}
          onChoose={chooseRow(row)}
        />
      ))}
    </Dialog>
  );
}

/** The name as it is typed, or in grey what the deck is called without one, and the ready ones. */
function NameWindow({ cursor }: { cursor: number }) {
  const title = useDeckText("name.title");
  const typed = useWord("name");
  const without = useDeckText("number", { number: useNumber("deck.cursor") + 1 });
  const ready = useReadyNames();
  const typing = cursor === 0;
  return (
    <Dialog title={title} lines={Math.ceil(ready.length / 2) + 1}>
      <div
        className={`deck-choice deck-row typed market-body ${typed === "" ? "bare" : ""} ${typing ? "being-named" : ""}`}
        style={{ left: ROW.left, top: ROW.first }}
        onClick={chooseRow(0)}
      >
        <FitText text={typed || without} room={ROOM.name} {...BODY} />
        {typing && <span className="gold">_</span>}
      </div>
      {ready.map((name, at) => (
        <Row
          key={at}
          text={name}
          line={Math.floor(at / 2) + 1}
          half={(at % 2) as 0 | 1}
          chosen={at + 1 === cursor}
          onChoose={() => press(`name:${name}`)}
        />
      ))}
    </Dialog>
  );
}

function DeleteWindow({ cursor }: { cursor: number }) {
  const deck = useDeckName(useNumber("deck.cursor"));
  const title = useDeckText("delete.question", { deck });
  const words = [useDeckText("delete.no"), useDeckText("menu.delete")];
  return (
    <Dialog title={title} lines={words.length}>
      {words.map((text, row) => (
        <Row key={row} text={text} line={row} chosen={row === cursor} onChoose={chooseRow(row)} />
      ))}
    </Dialog>
  );
}

/** What opens over the builder: the deck's menu, its name, or the question before deleting it. */
export function DeckWindow() {
  const dialog = useWord("dialog");
  const cursor = useNumber("dialog.cursor");
  return (
    <Leaving mover={builder} id={WINDOW} on={isOpen(dialog)}>
      {dialog === "menu" && <DeckMenu cursor={cursor} />}
      {dialog === "name" && <NameWindow cursor={cursor} />}
      {dialog === "delete" && <DeleteWindow cursor={cursor} />}
    </Leaving>
  );
}
