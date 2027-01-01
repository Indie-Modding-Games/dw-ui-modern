import tablePicture from "../../assets/cards/table.png";
import { useEffect, useLayoutEffect } from "react";
import { tell, useStep } from "../../contract/game";
import { useWindow } from "../../contract/safe-area";
import { useSourceOr } from "../../parts/Sprite";
import { Stage, STAGE } from "../../parts/Stage";
import { useLanding } from "../../parts/motion/mover";
import { Scrim } from "../../parts/Scrim";
import "../../styles/duel-table.css";
import "../../styles/duel-sides.css";
import "../../styles/duel-turn.css";
import "../../styles/duel-panels.css";
import { tellDuel, useNumber, useWord, type Who } from "./duel";
import { press, pressing } from "./press";
import { useDetail } from "./duel-cards";
import { DuellistFace, DuellistName } from "./Duellist";
import { Attacks, Damage, Fighter, SupportCard } from "./Fighter";
import { Hand, RivalHand } from "./Hands";
import { CloserLook, DeckView, DuelEnd, DuelMenu, Question } from "./OverTable";
import { Cover } from "./Cover";
import { useGuide } from "./guide-pages";
import { GuideView } from "./GuideView";
import { Lesson } from "./Lesson";
import { LivingTable } from "./LivingTable";
import { sideOf } from "./living/scene";
import { Curtain, LooseCards } from "./Loose";
import { SHADE } from "./motion/covers";
import { table } from "./motion/table";
import { TableFollower } from "./TableFollower";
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
  const source = useSourceOr(path === "" ? "" : `${path}?downscale=smooth`, tablePicture);
  return source === null ? null : <img className="table-cloth" src={source} style={box} />;
}

/** What the table with the cards leaves free of the window: a dark picture of it, or the table again. */
function ClothBehind() {
  const side = sideOf(useWord("table"));
  const { width, height } = useWindow() ?? STAGE;
  const scale = Math.max(width / STAGE.width, height / STAGE.height);
  const [across, down] = [STAGE.width * scale, STAGE.height * scale];
  const box = {
    left: (width - across) / 2,
    top: (height - down) / 2,
    width: across,
    height: down,
  };
  return side ? <img className="table-cloth" src={side} style={box} /> : <Cloth box={box} />;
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
      <LooseCards />
      {told && <div className="table-veil" onClick={pressing("confirm")} />}
      <Band />
      <Lesson />
      <TableFollower />
    </>
  );
}

/** What covers the table while a duel is on; each keeps its last words while it leaves. */
function DuelPanels({ asked, menu, ended }: { asked: boolean; menu: boolean; ended: boolean }) {
  const question = useWord("ask");
  const cursor = useNumber("menu");
  return (
    <>
      <Cover id="ask" on={asked}>
        <Question name={question} />
      </Cover>
      <Cover id="menu" on={menu}>
        <DuelMenu cursor={cursor} />
      </Cover>
      <Cover id="end" on={ended}>
        <DuelEnd />
      </Cover>
    </>
  );
}

/** What is open over the table. */
function useCovers(view: string) {
  const duel = view === "duel";
  const question = useWord("ask");
  const cursor = useNumber("menu");
  const result = useWord("result");
  const pages = useNumber("notes");
  const taught = useWord("lesson.line");
  const guide = useNumber("guide");
  const looking = useDetail() !== null;
  const over = result !== "" && result !== "playing" && pages === 0 && taught === "";
  return {
    asked: duel && question !== "",
    menu: duel && cursor >= 0,
    ended: duel && over,
    guide: guide === 1 || view === "guide",
    looking,
  };
}

/** The fingers of the game are not drawn over the table, whose cards rise by themselves. */
function useOpening(view: string): void {
  useLayoutEffect(() => {
    tell("report.card_duel.fingers", { value: "own" });
    table.open();
  }, []);
  useEffect(() => {
    if (view === "duel") tellDuel("guide_ready");
  }, [view === "duel"]);
  useLanding(table);
}

/** The duel of the card game, the deck looked at card by card, and how to play. */
export function CardDuel() {
  const view = useWord("view");
  const covers = useCovers(view);
  const guide = useGuide(covers.guide);
  const deck = view === "deck";
  useOpening(view);
  useStep((step) => {
    const action = ACTIONS[step];
    if (action && !guide.takes(action)) press(action);
  });
  if (view === "" || view === "closed") return null;
  return (
    <Scrim look="table-scrim" back={<ClothBehind />}>
      <Stage>
        <Cloth box={TABLE} />
        {view === "duel" && <LivingTable />}
        {view === "duel" && <DuelTable />}
        <Cover id={SHADE} on={deck || Object.values(covers).includes(true)}>
          <div className="table-shade" ref={table.poses.ref(SHADE)} />
        </Cover>
        {deck && <DeckView />}
        <CloserLook deck={deck} />
        {covers.guide && <GuideView {...guide} />}
        <DuelPanels {...covers} />
        <Curtain />
      </Stage>
    </Scrim>
  );
}
