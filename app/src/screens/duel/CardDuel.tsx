import { useHostState } from "@adoriona/orion-react";
import table from "../../assets/cards/table.png";
import { useStep } from "../../contract/game";
import { useSourceOr } from "../../parts/Sprite";
import { Stage, STAGE } from "../../parts/Stage";
import { Scrim } from "../../parts/Scrim";
import "../../styles/duel-table.css";
import "../../styles/duel-sides.css";
import "../../styles/duel-turn.css";
import "../../styles/duel-panels.css";
import { press, pressing, useNumber, useWord, type Who } from "./duel";
import { useDetail } from "./duel-cards";
import { DuellistFace, DuellistName } from "./Duellist";
import { Attacks, Damage, Fighter, SupportCard } from "./Fighter";
import { Hand, RivalHand } from "./Hands";
import { CardDetail, DeckView, DuelEnd, DuelMenu, Question } from "./OverTable";
import { DeckPile, DiscardPile, PointsPile } from "./Piles";
import { Band, Hint, NextButton, Note, StageMarks, useNotes } from "./Turn";

/** What the duel calls the steps it takes. */
const ACTIONS: Readonly<Record<string, string>> = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
  confirm: "confirm",
  cancel: "cancel",
  menu: "menu",
  card_look: "view",
  card_menu: "cancel",
  card_charge: "charge",
  card_redraw: "redraw",
  battle_slot_1: "attack:0",
  battle_slot_2: "attack:1",
  battle_slot_3: "attack:2",
};

const TABLE = { left: 0, top: 0, ...STAGE };

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

function Cloth({ box }: { box: Box }) {
  const path = useWord("table");
  const source = useSourceOr(path === "" ? "" : `${path}?downscale=smooth`, table);
  return source === null ? null : <img className="table-cloth" src={source} style={box} />;
}

/** The table again, as large as the window, for what the one with the cards leaves free. */
function ClothBehind() {
  const { width = STAGE.width, height = STAGE.height } = useHostState("host.look") ?? {};
  const scale = Math.max(width / STAGE.width, height / STAGE.height);
  const [across, down] = [STAGE.width * scale, STAGE.height * scale];
  const box = { left: (width - across) / 2, top: (height - down) / 2, width: across, height: down };
  return <Cloth box={box} />;
}

function TableSide({ who }: { who: Who }) {
  return (
    <>
      <DuellistFace who={who} />
      <DuellistName who={who} />
      <DeckPile who={who} />
      <DiscardPile who={who} />
      <PointsPile who={who} />
      <Fighter who={who} />
      <SupportCard who={who} />
      <Attacks who={who} />
    </>
  );
}

function DuelTable() {
  const told = useWord("note.kind") !== "";
  useNotes();
  return (
    <>
      <RivalHand />
      <TableSide who="rival" />
      <TableSide who="you" />
      <Hint />
      <Note />
      <Hand />
      <StageMarks />
      <NextButton />
      <Damage who="you" />
      <Damage who="rival" />
      {told && <div className="table-veil" onClick={pressing("confirm")} />}
      <Band />
    </>
  );
}

/** What covers the table while a duel is on. */
function DuelPanel() {
  const question = useWord("ask");
  const cursor = useNumber("menu");
  if (question !== "") return <Question name={question} />;
  return cursor >= 0 ? <DuelMenu cursor={cursor} /> : null;
}

/** The duel of the card game, and the deck looked at card by card. */
export function CardDuel() {
  const view = useWord("view");
  const detail = useDetail();
  const deck = view === "deck";
  const asked = useWord("ask") !== "";
  const menu = useNumber("menu") >= 0;
  const result = useWord("result");
  const ended = useNumber("notes") === 0 && result !== "" && result !== "playing";
  const covered = deck || detail !== null || asked || menu || ended;
  useStep((step) => {
    const action = ACTIONS[step];
    if (action) press(action);
  });
  if (view === "" || view === "closed") return null;
  return (
    <Scrim look="table-scrim" back={<ClothBehind />}>
      <Stage>
        <Cloth box={TABLE} />
        {!deck && <DuelTable />}
        {covered && <div className="table-shade" />}
        {deck && <DeckView />}
        {detail && <CardDetail card={detail} />}
        {!deck && <DuelPanel />}
        {!deck && ended && <DuelEnd />}
      </Stage>
    </Scrim>
  );
}
