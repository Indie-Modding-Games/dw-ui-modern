import { memo } from "react";
import { useStep } from "../../../contract/game";
import { usePlaces } from "../../../contract/places";
import { useText } from "../../../contract/text";
import { FitText } from "../../../parts/FitText";
import { PackIcon } from "../../../parts/PackIcon";
import { usePicture } from "../../../parts/Sprite";
import { useCursor } from "../../../parts/use-cursor";
import { TabPrompts } from "./TabPrompts";
import type { TabProps } from "./tabs";
import { useNumbers } from "./use-numbers";

const COLUMNS = 11;
const CARDS = 66;
const PLACES = Array.from({ length: CARDS }, (_, at) => at);
/** The small pictures: eight in a row, with a hidden one between them. */
const smallCard = (at: number) => `${(at % 8) * 32} ${Math.floor(at / 8) * 16} 16 16`;
const ICON = 48;
const PITCH = 72;
const PROMPTS_ROOM = 640;

const cellAt = (at: number, left: number, top: number) => ({
  left: left + (at % COLUMNS) * PITCH,
  top: top + Math.floor(at / COLUMNS) * PITCH,
});

interface CellProps {
  at: number;
  held: boolean;
  /** Of its pack, for a card that brings one. */
  own: string;
  palette: number;
}

const CardCell = memo(function CardCell({ at, held, own, palette }: CellProps) {
  const icon = own === "" ? `/texture/etcdat/sboy?palette=${palette}` : own;
  return (
    <div className="card-cell" style={cellAt(at, 57, 75)}>
      {held && <PackIcon icon={icon} rect={own === "" ? smallCard(at) : ""} size={ICON} />}
    </div>
  );
});

/** A held card as large as the page, with how many copies there are. */
function OpenCard({ at, copies }: { at: number; copies: number }) {
  const picture = usePicture(`/card/${String(at).padStart(3, "0")}`);
  return (
    <>
      <div className="card-large">
        {picture && <img className="card-picture" src={picture.src} />}
      </div>
      <div className="copies-box">{copies}</div>
    </>
  );
}

export function CardsTab({ mode, onMode }: TabProps) {
  const copies = useNumbers("player.cards.copies");
  const icons = usePlaces("player.card.<n>.icon");
  const palettes = usePlaces("player.card.<n>.palette");
  const cursor = useCursor(CARDS, CARDS / COLUMNS, COLUMNS);
  const held = copies[cursor.at] ?? 0;

  useStep((step) => {
    if (mode === "tabs") {
      if (step === "confirm") cursor.pick(0);
    } else if (step === "cancel") onMode(mode === "opened" ? "cursor" : "tabs");
    else if (mode === "cursor" && step === "confirm") {
      if (held > 0) onMode("opened");
    } else if (mode === "cursor") cursor.move(step);
  });

  return (
    <div className="cards-tab">
      <div className="tab-title cards held-center">
        <FitText text={useText("pause_menu.card_list")} room={216} size={30} held="center" />
      </div>
      {PLACES.map((at) => (
        <CardCell
          key={at}
          at={at}
          held={(copies[at] ?? 0) > 0}
          own={icons.text(`${at}`)}
          palette={Math.floor(palettes.number(`${at}`))}
        />
      ))}
      {mode !== "tabs" && <div className="tab-cursor" style={cellAt(cursor.at, 51, 72)} />}
      <TabPrompts of="cards" room={PROMPTS_ROOM} />
      {mode === "opened" && <OpenCard at={cursor.at} copies={held} />}
    </div>
  );
}
